import { List } from "@/common/models";
import { Rarity } from "@/common/types";

export type RecommendationEntry = {
  score: number;
  included: boolean;
};

export type RecommendationListOptions<TEntry extends RecommendationEntry> = {
  items: Array<TEntry>;
  showRarity: boolean;
};

export type Props<TEntry extends RecommendationEntry> = {
  recommended: Map<Rarity, List<TEntry>> | undefined;
  className: string;
  title: string;
  description: string;
  headingLevel: 'h3' | 'h4';
  allLabel: string;
  renderList: (options: RecommendationListOptions<TEntry>) => React.JSX.Element;
};
