import StoreBuilder from "@/stores/_baseStore/StoreBuilder";
import artifactsSlice from "../models/artifacts.slice";
import charactersSlice from "../models/characters.slice";
import memoSlice from "../memo.slice";
import { ArtifactSetSearchService } from "@/services/SearchService";
import { Rarity } from "@/common/types";
import { List } from "@/common/models";
import { RecommendedCharacterForSet, RecommendedSetForCharacter } from "@/services/SearchService/artifact-set/types";

export default new StoreBuilder()
  .addSlice(artifactsSlice)
  .addSlice(charactersSlice)
  .addSlice(memoSlice)
  .addApi(({ get, api }) => {
    function getRecommendedArtifactSetsForCharacter(characterName: string) {
      return api.memoize(
        cacheKeys => cacheKeys.recommendedArtifactSetsForCharacter(characterName),
        () => {
          const character = api.findCharacterByName(characterName);
          if (!character) return new Map<Rarity, List<RecommendedSetForCharacter>>();

          return ArtifactSetSearchService.searchFromCharacter(character, get().Artifacts);
        }
      );
    }

    function getRecommendedCharactersForArtifactSet(artifactName: string) {
      return api.memoize(
        cacheKeys => cacheKeys.recommendedCharactersForArtifactSet(artifactName),
        () => {
          const artifact = api.findArtifactByName(artifactName);
          if (!artifact) return new Map<Rarity, List<RecommendedCharacterForSet>>();

          return ArtifactSetSearchService.searchFromSet(artifact, get().Characters);
        }
      );
    }

    return {
      getRecommendedArtifactSetsForCharacter,
      getRecommendedCharactersForArtifactSet,
    };
  });
