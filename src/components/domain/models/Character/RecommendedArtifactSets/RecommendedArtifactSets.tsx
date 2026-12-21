import { useMemo } from "react";
import { Character } from "@/common/models";

import RecommendationTabs, { RecommendationListOptions } from "@/components/domain/RecommendationTabs";
import SearchableArtifactList from "@/components/domain/SearchableList/SearchableLists/SearchableArtifactList";
import RecommendedSetScore from "@/components/domain/models/Artifacts/RecommendedSetScore";
import { RecommendedSetForCharacter } from "@/services/SearchService/artifact-set/types";
import { useCharacterData } from "@/stores";

type Props = {
  character: Character;
  showRecommendedArtifactSets: boolean | undefined;
};

const ALL_LABEL = 'All Sets';

const renderList = ({ items, showRarity }: RecommendationListOptions<RecommendedSetForCharacter>) => (
  <SearchableArtifactList
    items={items.map(result => result.set)}
    cardProps={{
      wrapInLink: true,
      showRarity,
      children: ({ artifact }) => {
        const result = items.find(item => item.set.name === artifact.name);
        if (!result) return null;

        return (
          <RecommendedSetScore
            score={result.score}
            twoPieceScore={result.twoPieceScore}
            fourPieceScore={result.fourPieceScore}
          />
        );
      },
    }}
  />
);

export default function RecommendedArtifactSets({
  character,
  showRecommendedArtifactSets,
}: Props) {
  const { getRecommendedArtifactSetsForCharacter } = useCharacterData();
  const recommended = useMemo(() => (
    showRecommendedArtifactSets
      ? getRecommendedArtifactSetsForCharacter(character.name)
      : undefined
  ), [character.name, getRecommendedArtifactSetsForCharacter, showRecommendedArtifactSets]);

  return (
    <RecommendationTabs
      recommended={recommended}
      className="character-recommended-artifact-sets"
      title="Suggested Artifact Sets"
      description={`Scored from ${character.name}'s playstyle, not from player usage rates.`}
      headingLevel="h4"
      allLabel={ALL_LABEL}
      renderList={renderList}
    />
  );
}
