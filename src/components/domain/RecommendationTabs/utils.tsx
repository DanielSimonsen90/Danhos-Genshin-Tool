import { rarityString } from "@/common/functions/strings";
import { List } from "@/common/models";
import { Rarity } from "@/common/types";
import RarityList from "@/components/common/media/icons/Rarity";
import { ModelRarityTabGroup } from "@/components/domain/ModelCard";
import { RecommendationEntry } from "./types";

/**
 * Groups recommendations into one tab per rarity, preceded by an "all" tab ordered by score.
 * Entries that are not `included` are left out, and rarities without any included entry get no tab.
 *
 * @param recommended Recommendations grouped by rarity, as returned by the search services
 * @param allLabel Key and title of the leading tab that holds every included entry
 */
export const createRecommendationGroups = <TEntry extends RecommendationEntry>(
  recommended: Map<Rarity, List<TEntry>> | undefined,
  allLabel: string,
): ModelRarityTabGroup<TEntry> => {
  const groups: ModelRarityTabGroup<TEntry> = new Map();
  if (!recommended) return groups;

  for (const [rarity, entries] of recommended) {
    const included = entries.filter(entry => entry.included);
    if (!included.length) continue;

    groups.set(rarityString(rarity), {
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

  if (!groups.size) return groups;

  const allItems = Array
    .from(groups.values())
    .flatMap(({ items }) => items)
    .sort((a, b) => b.score - a.score);

  return new Map([
    [allLabel, {
      title: <p>{allLabel}</p>,
      items: allItems,
      color: 'var(--text)',
      rarity: 0,
    }],
    ...groups,
  ]);
};
