import { useMemo } from "react";
import { rarityString } from "@/common/functions/strings";
import { ArtifactSet, List } from "@/common/models";

import RarityList from "@/components/common/media/icons/Rarity";
import { Badge } from "@/components/common/media/icons";
import TabBar from "@/components/common/TabBar";
import { ModelRarityTabGroup } from "@/components/domain/ModelCard";
import SearchableCharacterList from "@/components/domain/SearchableList/SearchableLists/SearchableCharacterList";
import { RecommendedCharacterForSet } from "@/services/SearchService/artifact-set/types";
import { useArtifactData } from "@/stores";

import RecommendedSetScore from "../RecommendedSetScore";

type Props = {
  artifact: ArtifactSet;
};

export default function RecommendedCharacters({ artifact }: Props) {
  const { getRecommendedCharactersForArtifactSet } = useArtifactData();

  const characters = useMemo(() => {
    const recommended = getRecommendedCharactersForArtifactSet(artifact.name);
    const result: ModelRarityTabGroup<RecommendedCharacterForSet> = new Map();

    for (const [rarity, characters] of recommended.entries()) {
      const included = characters.filter(result => result.included);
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

    list.unshift(['All Characters', {
      title: <p>All Characters</p>,
      items: list
        .flatMap(([, { items }]) => items)
        .sort((a, b) => b.score - a.score),
      color: 'var(--text)',
      rarity: 0,
    }]);

    return list;
  }, [artifact.name, getRecommendedCharactersForArtifactSet]);

  const tabs = useMemo(() => characters.mapToArray(([key, { title, items, color, rarity }]) => ([
    key,
    {
      title: (
        <div data-rarity={rarityString(rarity)} style={{ color }}>
          {title}
        </div>
      ),
      content: <SearchableCharacterList items={items.map(result => result.character)}
        cardProps={{
          wrapInLink: true,
          showRarity: key === 'All Characters',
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
      />,
    },
  ] as const)), [characters]);

  return !characters.length ? null : (
    <div className="artifact-recommended-characters">
      <h3>
        <Badge variant="beta" />
        Suggested Characters
      </h3>
      <p className="muted">Scored from each character's playstyle, not from player usage rates.</p>
      <TabBar cacheContent tabs={tabs} />
    </div>
  );
}
