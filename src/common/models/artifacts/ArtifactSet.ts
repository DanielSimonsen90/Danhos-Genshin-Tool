import { Element, Nullable, Rarity } from '@/common/types';
import Character from '../characters/Character';
import { CharacterArtifactSet } from '../characters/CharacterArtifactSet';
import Material from '../materials/Material';
import { ModelKeys } from '../Model';

export class ArtifactSet extends Material {
  public static isArtifactSet(obj: any): obj is ArtifactSet {
    return obj instanceof ArtifactSet;
  }
  
  public static bonusDescription(set: ArtifactSet, pieces: number): Nullable<string> {
    return (
      pieces < 2 ? null :
      pieces < 4 ? set.twoPieceSetDescription :
      set.fourPieceSetDescription
    );
  }
  constructor(
    public name: string,
    public twoPieceSetDescription: string,
    public fourPieceSetDescription: string,
    public rarity: Rarity,
    public domainNames: string[],
    public isCraftable: boolean,
    /**
     * Scores how well the set suits the character at the given piece count.
     * The callback alone is in charge of scoring the set's bonuses: the 2-piece bonus at every piece count, and the 4-piece bonus when `set.pieces` is 4.
     * Nothing else scores stats, so a bonus the callback leaves out is worth nothing.
     * Sets bound to an element (see `getBoundElement`) are penalized for other elements by the search service, so the callback does not need to subtract for them.
     */
    public checkIsGood: (character: Character, set: CharacterArtifactSet) => number
  ) {
    super(
      name, 
      `2-piece bonus: ${twoPieceSetDescription}\n4-piece bonus: ${fourPieceSetDescription}`, 
      undefined,
      rarity
    );
  }

  public includes(query: string | RegExp): boolean {
    const keys = [
      this.name,
      this.twoPieceSetDescription,
      this.fourPieceSetDescription,
    ];
    return keys.some(key => (
      typeof query === 'string'
        ? key.toLowerCase().includes(query.toLowerCase())
        : key.match(query) !== null
    ));
  }

  public doesStatIncrease(stat?: string) {
    return this.rarity > Rarity.Rare && this.includes(
      new RegExp(`${stat ?? '\\w+'}(?:\\s+\\((?:ult|ability)\\))?(?:\\s+(?:DMG|Bonus|Effectiveness|Strength))?\\s+\\+\\d+`, 'i')
    );
  }

  public doesTwoPieceStatIncrease(stat?: string) {
    const query = new RegExp(`${stat ?? '\\w+'}(?:\\s+\\((?:ult|ability)\\))?(?:\\s+(?:DMG|Bonus|Effectiveness|Strength))?\\s+\\+\\d+`, 'i');
    return this.rarity > Rarity.Rare && query.test(this.twoPieceSetDescription);
  }

  /**
   * The element the set is built for, read from a 2-piece bonus of `<Element> DMG Bonus` or `<Element> RES`.
   * Returns `undefined` for sets that are not bound to an element, such as `ATK +18%` sets.
   *
   * @example
   * ViridescentVenerer.getBoundElement(); // 'Anemo'
   * NoblesseOblige.getBoundElement(); // undefined
   */
  public getBoundElement(): Element | undefined {
    const match = this.twoPieceSetDescription.match(/^(Anemo|Pyro|Hydro|Electro|Cryo|Geo|Dendro) (?:DMG Bonus|RES)/);
    return match?.[1] as Element | undefined;
  }

  public getModelKey(): ModelKeys {
    return 'Artifact';
  }
}

export default ArtifactSet;