import { useMemo } from "react";
import { rarityString } from "@/common/functions/strings";
import { Badge } from "@/components/common/media/icons";
import TabBar from "@/components/common/TabBar";

import { Props, RecommendationEntry } from "./types";
import { createRecommendationGroups } from "./utils";

export default function RecommendationTabs<TEntry extends RecommendationEntry>({
  recommended,
  className,
  title,
  description,
  headingLevel: Heading,
  allLabel,
  renderList,
}: Props<TEntry>) {
  const groups = useMemo(() => createRecommendationGroups(recommended, allLabel), [recommended, allLabel]);

  const tabs = useMemo(() => Array.from(groups, ([key, group]) => ([
    key,
    {
      title: (
        <div data-rarity={rarityString(group.rarity)} style={{ color: group.color }}>
          {group.title}
        </div>
      ),
      content: renderList({
        items: group.items,
        showRarity: key === allLabel,
      }),
    },
  ] as const)), [groups, allLabel, renderList]);

  if (!tabs.length) return null;

  return (
    <div className={`recommendation-tabs ${className}`}>
      <Heading>
        <Badge variant="beta" />
        {title}
      </Heading>
      <p className="muted">{description}</p>
      <TabBar cacheContent tabs={tabs} />
    </div>
  );
}
