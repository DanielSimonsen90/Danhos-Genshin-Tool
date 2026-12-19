import { ArtifactSet, Character, CharacterArtifactSet, List } from "@/common/models";
import { Rarity } from "@/common/types";
import BaseSearchService from "../base/BaseSearchService";
import {
  ARTIFACT_SET_CRIT_STAT_PATTERN,
  ARTIFACT_SET_SCORE_THRESHOLD,
  ARTIFACT_SET_VARIABLE_SCORES,
} from "./constants";
import {
  LastResult,
  RecommendedCharacterForSet,
  RecommendedSetForCharacter,
  SetPieces,
} from "./types";

type SetEntry = Omit<RecommendedSetForCharacter, 'set'>;

/**
 * Algorithmic artifact set recommendations.
 *
 * Scores are derived from the character's playstyle and each set's own `checkIsGood` callback.
 * They never read or write `CharacterArtifactSet.effectiveness`, so they stay independent from the real usage rates.
 */
export const ArtifactSetSearchService = new class ArtifactSetSearchService extends BaseSearchService<LastResult> {
  /**
   * Scores every given set for the character, grouped by set rarity (highest first) and ordered by score within each group.
   */
  public searchFromCharacter(character: Character, sets: List<ArtifactSet>): Map<Rarity, List<RecommendedSetForCharacter>> {
    return sets
      .map(set => ({
        set,
        ...this.getEntry(set, character),
      }))
      .orderBy(
        (a, b) => b.set.rarity - a.set.rarity,
        (a, b) => b.score - a.score,
      )
      .groupBy(result => result.set.rarity);
  }

  /**
   * Scores every given character for the set, grouped by character rarity (highest first) and ordered by score within each group.
   */
  public searchFromSet(set: ArtifactSet, characters: List<Character>): Map<Rarity, List<RecommendedCharacterForSet>> {
    return characters
      .map(character => ({
        character,
        ...this.getEntry(set, character),
      }))
      .orderBy(
        (a, b) => b.character.rarity - a.character.rarity,
        (a, b) => b.score - a.score,
      )
      .groupBy(result => result.character.rarity);
  }

  private getEntry(set: ArtifactSet, character: Character): SetEntry {
    const twoPieceScore = this.getPieceScore(set, character, 2);
    const fourPieceScore = this.getPieceScore(set, character, 4);
    const score = Math.max(twoPieceScore, fourPieceScore);

    return {
      twoPieceScore,
      fourPieceScore,
      score,
      bestPieces: fourPieceScore >= twoPieceScore ? 4 : 2,
      included: score >= ARTIFACT_SET_SCORE_THRESHOLD,
    };
  }

  private getPieceScore(set: ArtifactSet, character: Character, pieces: SetPieces): number {
    const scoreModifiers = [
      this.getRarityScore(set),
      this.getStatMatchScore(set, character),
      this.getSetMatchScore(set, character, pieces),
    ];

    return Math.round(scoreModifiers.reduce((score, modifier) => score + modifier, 0));
  }

  private getRarityScore(set: ArtifactSet): number {
    return set.rarity * ARTIFACT_SET_VARIABLE_SCORES.RARITY_MULTIPLIER;
  }

  private getStatMatchScore(set: ArtifactSet, character: Character): number {
    if (!character.playstyle) return 0;

    const { talentStats, onField } = character.playstyle;

    const talentStatScore = talentStats.reduce((score, stat, index) => {
      const statName = stat.replace(' Bonus', '');
      if (!set.doesTwoPieceStatIncrease(statName)) return score;

      const rankWeight = talentStats.length - index;
      return score + rankWeight * ARTIFACT_SET_VARIABLE_SCORES.DESIRED_STAT_MATCH_MULTIPLIER;
    }, 0);

    const elementScore = set.doesTwoPieceStatIncrease(`${character.element} DMG`)
      ? ARTIFACT_SET_VARIABLE_SCORES.ELEMENTAL_DMG_BONUS_MATCH
      : 0;

    const critScore = onField && set.doesTwoPieceStatIncrease(ARTIFACT_SET_CRIT_STAT_PATTERN)
      ? ARTIFACT_SET_VARIABLE_SCORES.CRIT_MATCH
      : 0;

    return talentStatScore + elementScore + critScore;
  }

  private getSetMatchScore(set: ArtifactSet, character: Character, pieces: SetPieces): number {
    if (!character.playstyle) return 0;

    return set.checkIsGood(character, new CharacterArtifactSet(set, pieces, 0));
  }
};
