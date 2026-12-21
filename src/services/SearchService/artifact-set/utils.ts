import { BaseEntry } from "./types";

/**
 * Orders entries of equal score by their 2-piece score, highest first.
 * A set whose 2-piece bonus already fits is realistic to run in a 2+2 combination, which makes it the safer pick among equally scored sets.
 * Returns a negative number when `a` should come before `b`.
 */
export const compareByTwoPieceScore = (a: BaseEntry, b: BaseEntry) => b.twoPieceScore - a.twoPieceScore;
