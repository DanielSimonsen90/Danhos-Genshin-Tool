import { useMemo } from "react";
import { ArtifactSet } from "@/common/models";
import { Functionable } from "@/common/types";
import { ArtifactImage } from "@/components/common/media/Images";
import ArtifactSets from "../ArtifactSets";
import ArtifactDetails from "../ArtifactDetails";
import RecommendedCharacters from "../RecommendedCharacters";
import DomainList from "../../Domain/DomainList";
import ModelCard, { BaseModelCardProps } from "@/components/domain/ModelCard";
import { plural } from "@/common/functions/strings";

export interface Props extends BaseModelCardProps {
  artifact: ArtifactSet;
  children?: Functionable<React.ReactNode, [props: { artifact: ArtifactSet }]>;

  showSetDescriptions?: boolean;
  showCharacterSets?: boolean;
  showRecommendedCharacters?: boolean;
  showDomainList?: boolean;

  showDomainRewards?: boolean;
  showCraftable?: boolean;
  showRegion?: boolean;
}

export default function ArtifactCard({
  artifact, children,
  showSetDescriptions, showCharacterSets, showRecommendedCharacters, showDomainList,
  showDomainRewards, showCraftable, showRegion,
  ...props
}: Props) {
  const { name } = artifact;
  const resolvedChildren = useMemo(() => (
    typeof children === 'function' ? children({ artifact }) : children
  ), [children, artifact]);
  const hasContent = (
    showCharacterSets
    || showRecommendedCharacters
    || showDomainList
    || resolvedChildren
  );

  return (
    <ModelCard
      model="Artifact"
      item={artifact}
      nameTag={showSetDescriptions ? 'h1' : 'h2'}
      {...props}
      renderImage={() => <ArtifactImage set={name} piece="Flower" />}
      renderHeaderContent={showSetDescriptions || showRegion ? (() => <ArtifactDetails showDescriptions={showSetDescriptions} {...{ artifact, showCraftable, showRegion }} />) : undefined}
      renderContent={() => hasContent ? (
        <section className="artifact-content">
          {showCharacterSets && <ArtifactSets artifact={artifact} />}
          {showRecommendedCharacters && <RecommendedCharacters artifact={artifact} />}
          {showDomainList && <DomainList artifactSetName={name} domainNames={artifact.domainNames} title={plural(artifact.domainNames.length, 'Found in domain', 'Found in domains')} />}
          {resolvedChildren}
        </section>
      ) : null}
    />
  );
}
