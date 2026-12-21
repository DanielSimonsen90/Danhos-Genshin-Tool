import { ArtifactSet, Character } from "@/common/models";

export type LastResult = {
  search: unknown;
};

export type SetPieces = 2 | 4;

export interface BaseEntry {
  twoPieceScore: number;
  fourPieceScore: number;
  score: number;
  included: boolean;
}

export interface RecommendedSetForCharacter extends BaseEntry {
  set: ArtifactSet;
}

export interface RecommendedCharacterForSet extends BaseEntry {
  character: Character;
}
