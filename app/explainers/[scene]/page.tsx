import { notFound } from "next/navigation";
import {
  CategoryComparisonExplainer,
  ContextRotExplainer,
  DecisionMemoryLoopExplainer,
  DecisionRecordAnatomyExplainer,
  DeploymentBoundaryExplainer,
  DiyGlueExplosionExplainer,
  KnowledgeTimeExplainer,
  OneLayerThreeConsumersExplainer,
  ThreeContextSourcesExplainer,
  type ExplainerTheme,
} from "@/components/explainers";
import {
  SparkovBenchmarkChart,
  SparkovStateExplainer,
} from "@/components/explainers/sparkov-explainers";

const VALID_SCENES = new Set([
  "state-vs-stateless",
  "knowledge-time",
  "decision-memory-loop",
  "sparkov-matrix",
  "one-layer-three-consumers",
  "deployment-boundary",
  "three-context-sources",
  "diy-glue-explosion",
  "category-comparison",
  "context-rot",
  "decision-record-anatomy",
]);

export default async function ExplainerCanvasPage({
  params,
  searchParams,
}: {
  params: Promise<{ scene: string }>;
  searchParams: Promise<{ theme?: string; beat?: string }>;
}) {
  const { scene } = await params;
  if (!VALID_SCENES.has(scene)) notFound();

  const qp = await searchParams;
  const theme: ExplainerTheme = qp.theme === "dark" ? "dark" : "light";
  const parsedBeat = qp.beat !== undefined ? Number.parseInt(qp.beat, 10) : undefined;
  const controlledBeat =
    parsedBeat !== undefined && Number.isFinite(parsedBeat) && parsedBeat >= 0
      ? parsedBeat
      : undefined;

  return (
    <main
      className="min-h-screen flex items-center justify-center p-6"
      style={{ backgroundColor: theme === "dark" ? "#0d1710" : "#f4efe2" }}
      data-capture-ready="true"
    >
      <div className="w-full max-w-5xl" data-capture-target="true">
        {scene === "state-vs-stateless" && (
          <SparkovStateExplainer initialTheme={theme} controlledBeat={controlledBeat} />
        )}
        {scene === "knowledge-time" && (
          <KnowledgeTimeExplainer initialTheme={theme} controlledBeat={controlledBeat} />
        )}
        {scene === "decision-memory-loop" && (
          <DecisionMemoryLoopExplainer initialTheme={theme} controlledBeat={controlledBeat} />
        )}
        {scene === "sparkov-matrix" && <SparkovBenchmarkChart />}
        {scene === "one-layer-three-consumers" && (
          <OneLayerThreeConsumersExplainer initialTheme={theme} controlledBeat={controlledBeat} />
        )}
        {scene === "deployment-boundary" && (
          <DeploymentBoundaryExplainer initialTheme={theme} controlledBeat={controlledBeat} />
        )}
        {scene === "three-context-sources" && (
          <ThreeContextSourcesExplainer initialTheme={theme} controlledBeat={controlledBeat} />
        )}
        {scene === "diy-glue-explosion" && (
          <DiyGlueExplosionExplainer initialTheme={theme} controlledBeat={controlledBeat} />
        )}
        {scene === "category-comparison" && (
          <CategoryComparisonExplainer initialTheme={theme} controlledBeat={controlledBeat} />
        )}
        {scene === "context-rot" && (
          <ContextRotExplainer initialTheme={theme} controlledBeat={controlledBeat} />
        )}
        {scene === "decision-record-anatomy" && (
          <DecisionRecordAnatomyExplainer initialTheme={theme} controlledBeat={controlledBeat} />
        )}
      </div>
    </main>
  );
}
