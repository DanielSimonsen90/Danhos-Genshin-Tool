import { useMemo } from "react";
import { ArtifactSet } from "@/common/models";

import RecommendationTabs, { RecommendationListOptions } from "@/components/domain/RecommendationTabs";
import SearchableCharacterList from "@/components/domain/SearchableList/SearchableLists/SearchableCharacterList";
import { RecommendedCharacterForSet } from "@/services/SearchService/artifact-set/types";
import { useArtifactData } from "@/stores";

import RecommendedSetScore from "../RecommendedSetScore";

type Props = {
  artifact: ArtifactSet;
};

const ALL_LABEL = 'All Characters';

const renderList = ({ items, showRarity }: RecommendationListOptions<RecommendedCharacterForSet>) => (
  <SearchableCharacterList
    items={items.map(result => result.character)}
    cardProps={{
      wrapInLink: true,
      showRarity,
      children: ({ character }) => {
        const result = items.find(item => item.character.name === character.name);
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

export default function RecommendedCharacters({ artifact }: Props) {
  const { getRecommendedCharactersForArtifactSet } = useArtifactData();
  const recommended = useMemo(() => (
    getRecommendedCharactersForArtifactSet(artifact.name)
  ), [artifact.name, getRecommendedCharactersForArtifactSet]);

  return (
    <RecommendationTabs
      recommended={recommended}
      className="artifact-recommended-characters"
      title="Suggested Characters"
      description="Scored from each character's playstyle, not from player usage rates."
      headingLevel="h3"
      allLabel={ALL_LABEL}
      renderList={renderList}
    />
  );
}
