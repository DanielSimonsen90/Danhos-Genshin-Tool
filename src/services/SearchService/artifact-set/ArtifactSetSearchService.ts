import { ArtifactSet, Character, CharacterArtifactSet, List } from "@/common/models";
import { Rarity } from "@/common/types";
import BaseSearchService from "../base/BaseSearchService";
import {
  ARTIFACT_SET_SCORE_THRESHOLD,
  ARTIFACT_SET_VARIABLE_SCORES,
} from "./constants";
import { compareByTwoPieceScore } from "./utils";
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
 * A score is the set's rarity, plus the set's own `checkIsGood` callback which alone scores the set's 2-piece and 4-piece bonuses, minus a penalty when the set is bound to another element than the character's.
 * Rarity is weighted heavily because it stands in for the end stats, which are not tracked.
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
        compareByTwoPieceScore,
        (a, b) => a.set.name.localeCompare(b.set.name),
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
        compareByTwoPieceScore,
        (a, b) => a.character.name.localeCompare(b.character.name),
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
      included: score >= ARTIFACT_SET_SCORE_THRESHOLD,
    };
  }

  private getPieceScore(set: ArtifactSet, character: Character, pieces: SetPieces): number {
    return Math.round(
      this.getRarityScore(set)
      + this.getSetMatchScore(set, character, pieces)
      - this.getOffElementPenalty(set, character)
    );
  }

  private getOffElementPenalty(set: ArtifactSet, character: Character): number {
    const boundElement = set.getBoundElement();
    if (!boundElement) return 0;
    else if (boundElement === character.element) return 0;

    return ARTIFACT_SET_VARIABLE_SCORES.OFF_ELEMENT_PENALTY;
  }

  private getRarityScore(set: ArtifactSet): number {
    return set.rarity * ARTIFACT_SET_VARIABLE_SCORES.RARITY_MULTIPLIER;
  }

  private getSetMatchScore(set: ArtifactSet, character: Character, pieces: SetPieces): number {
    if (!character.playstyle) return 0;

    return set.checkIsGood(character, new CharacterArtifactSet(set, pieces, 0));
  }
};
