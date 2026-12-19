import { useMemo } from "react";
import { rarityString } from "@/common/functions/strings";
import { Character, List } from "@/common/models";

import RarityList from "@/components/common/media/icons/Rarity";
import { Badge } from "@/components/common/media/icons";
import TabBar from "@/components/common/TabBar";
import { ModelRarityTabGroup } from "@/components/domain/ModelCard";
import SearchableArtifactList from "@/components/domain/SearchableList/SearchableLists/SearchableArtifactList";
import RecommendedSetScore from "@/components/domain/models/Artifacts/RecommendedSetScore";
import { RecommendedSetForCharacter } from "@/services/SearchService/artifact-set/types";
import { useCharacterData } from "@/stores";

type Props = {
  character: Character;
  showRecommendedArtifactSets: boolean | undefined;
};

export default function RecommendedArtifactSets({
  character,
  showRecommendedArtifactSets,
}: Props) {
  const { getRecommendedArtifactSetsForCharacter } = useCharacterData();

  const sets = useMemo(() => {
    if (!showRecommendedArtifactSets) return List.from([]);

    const recommended = getRecommendedArtifactSetsForCharacter(character.name);
    const result: ModelRarityTabGroup<RecommendedSetForCharacter> = new Map();

    for (const [rarity, sets] of recommended.entries()) {
      const included = sets.filter(result => result.included);
      if (!included.length) continue;

      result.set(rarityString(rarity), {
        title: (
          <>
            <RarityList rarity={rarity} onlyOne />
            <p>{rarityString(rarity)}</p>
          </>
        ),
        items: included,
        color: 'var(--rarity)',
        rarity,
      });
    }

    const list = List.from(result);
    if (!list.length) return list;

    list.unshift(['All Sets', {
      title: <p>All Sets</p>,
      items: list
        .flatMap(([, { items }]) => items)
        .sort((a, b) => b.score - a.score),
      color: 'var(--text)',
      rarity: 0,
    }]);

    return list;
  }, [character.name, getRecommendedArtifactSetsForCharacter, showRecommendedArtifactSets]);

  const tabs = useMemo(() => sets.mapToArray(([key, { title, items, color, rarity }]) => ([
    key,
    {
      title: (
        <div data-rarity={rarityString(rarity)} style={{ color }}>
          {title}
        </div>
      ),
      content: <SearchableArtifactList items={items.map(result => result.set)}
        cardProps={{
          wrapInLink: true,
          showRarity: key === 'All Sets',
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
      />,
    },
  ] as const)), [sets]);

  return !sets.length ? null : (
    <div className="character-recommended-artifact-sets">
      <h4>
        <Badge variant="beta" />
        Suggested Artifact Sets
      </h4>
      <p className="muted">Scored from {character.name}'s playstyle, not from player usage rates.</p>
      <TabBar cacheContent tabs={tabs} />
    </div>
  );
}
