// Catalog metadata (TH-CAT-A1..A5 round-trip)
export interface EntityMetadata {
  description?: string | null;
  owner?: string | null;
  tags?: Record<string, string>;
  project?: string | null;
  deprecated?: boolean;
  deprecation_reason?: string | null;
  replacement?: string | null;
  created_at?: string;
  updated_at?: string;
  deprecated_at?: string | null;
}

// Featuresets
export interface PyCodeDef {
  entry_point: string;
  source_code: string;
  generated_code: string;
  imports: string;
}

export interface FeatureDef {
  name: string;
  dtype: string;
  description?: string | null;
  request?: boolean;
}

export interface LookupInfo {
  dataset_name: string;
  field_name: string;
  default?: string | number | boolean | null;
}

export interface DecisionQuestionDef {
  name: string;
  question: string;
  kind?: "choice" | "boolean" | "score" | string;
  options?: Record<string, string>;
  state?: string[];
  model?: string;
}

export interface DecisionDef {
  provider?: string;
  base_url?: string;
  model?: string;
  questions?: DecisionQuestionDef[];
  state_features?: string[];
  timeout_ms?: number;
  max_cost_usd?: number;
}

export interface PolicyRuleDef {
  action: string;
  when?: unknown;
  description?: string;
}

export interface PolicyDef {
  name?: string;
  version: number;
  fallback: string;
  rules: PolicyRuleDef[];
}

export interface ExtractorDef {
  name: string;
  inputs: string[];
  outputs: string[];
  deps: string[];
  pycode?: PyCodeDef;
  kind?: "PY_FUNC" | "LOOKUP" | "DECISION";
  lookup_info?: LookupInfo;
  decision?: DecisionDef;
}

export interface FeaturesetSpec {
  name: string;
  features: FeatureDef[];
  extractors: ExtractorDef[];
  pycode?: PyCodeDef;
  policies?: PolicyDef[];
  record_mode?: string;
}

export interface FeaturesetRecord {
  id: string;
  name: string;
  spec: FeaturesetSpec;
  metadata?: EntityMetadata;
}

// Pipeline operators
export interface AggregateOp {
  aggregate: { agg_type: string; field: string; window: string; output_field: string };
}
export interface FilterOp {
  filter: { expression: string };
}
export interface TransformOp {
  transform: { expression: string };
}
export interface GroupByOp {
  group_by: { keys: string[] };
}
export type PipelineOperator =
  | AggregateOp
  | FilterOp
  | TransformOp
  | GroupByOp
  | Record<string, unknown>;

// Jobs
export interface JobSpec {
  name: string;
  partition_count: number;
  input_topic: string;
  output_topic: string;
  replaylog_topic: string;
  pipeline_spec: {
    operators: PipelineOperator[];
    max_lateness?: string;
  };
}

export interface JobRecord {
  id: string;
  name: string;
  job_type: string;
  spec: JobSpec;
  partition_count: number;
  metadata?: EntityMetadata;
}

// Sources
export interface SourceRecord {
  id: string;
  dataset: string;
  connector_type: string;
  config: Record<string, unknown>;
  cursor_field: string;
  poll_interval: string;
  cursor_value: string;
  max_lateness?: string;
  cdc?: string;
  metadata?: EntityMetadata;
}

// Feature query/response
export interface FeatureQuery {
  entity_id: string;
  entity_type?: string;
  featureset?: string;
  timestamp?: string;
}

export interface FeatureResponse {
  entity_type: string;
  entity_id: string;
  features: Record<string, unknown>;
  mode: string;
}

// Status (dependency graph data)
export interface StatusDataset {
  name: string;
  version: number;
}

export interface StatusPipeline {
  name: string;
  version: number;
  input_datasets: string[];
  output_dataset: string;
}

export interface StatusFeatureset {
  name: string;
  feature_count: number;
}

export interface StatusResponse {
  datasets: StatusDataset[];
  pipelines: StatusPipeline[];
  featuresets: StatusFeatureset[];
  sources: Array<{ dataset: string; connector_type: string }>;
  jobs: unknown[];
  backfills: unknown[];
  latest_commit: Record<string, unknown> | null;
  recent_events: unknown[];
  physical_assets: unknown[];
}

// Events
export interface EventRecord {
  id: string;
  event_type: string;
  severity: string;
  source: string;
  subject: string;
  message: string;
  detail: Record<string, unknown> | null;
  created_at: string;
}

// Query runs — metadata-only audit records of every CLI/SDK query.
export type QueryRunKind = "online" | "batch" | "offline" | "lookup";

export interface QueryRun {
  id: string;
  featureset: string;
  entity_ids: string[];
  requested_timestamp: string | null;
  kind: QueryRunKind | string;
  row_count: number;
  hit_count: number;
  latency_ms: number;
  api_key_fingerprint: string | null;
  error: string | null;
  created_at: string;
}

export interface QueryRunsListResponse {
  runs: QueryRun[];
}

export interface ReplayResponse {
  kind: string;
  result: unknown;
}

// Datasets and pipelines — wire shapes returned by /api/v1/search (TH-CAT-C1)
// and the future per-kind list endpoints. Mirrors crates/definition-service/
// src/metadata.rs:951 / :965.
export interface DatasetRecord {
  id: string;
  name: string;
  version: number;
  schema: Record<string, unknown>;
  primary_keys: string[];
  time_field: string;
  metadata?: EntityMetadata;
}

export interface PipelineRecord {
  id: string;
  name: string;
  version: number;
  input_datasets: string[];
  output_dataset: string;
}

// Server-backed catalog search (TH-CAT-C1 backend + TH-CAT-C4 hooks).
export interface FacetCount {
  name: string;
  count: number;
}

export interface SearchParams {
  q?: string;
  kinds?: string[];
  tags?: string[];
  owners?: string[];
  project?: string;
  limit?: number;
}

export interface SearchResponse {
  featuresets: FeaturesetRecord[];
  datasets: DatasetRecord[];
  pipelines: PipelineRecord[];
  sources: SourceRecord[];
  tags: FacetCount[];
  owners: FacetCount[];
  projects: FacetCount[];
}

// Catalog projects (TH-CAT-D2 backend + TH-CAT-D3 frontend).
// `member_count` is per metadata-bearing kind (pipelines deliberately omitted —
// no @pipeline metadata decorator). `freshness` buckets entity `updated_at`
// across all kinds: fresh < 24h, stale 24h..7d, broken > 7d.
export interface ProjectMemberCount {
  featuresets: number;
  datasets: number;
  sources: number;
}

export interface ProjectFreshness {
  fresh: number;
  stale: number;
  broken: number;
}

export interface ProjectSummary {
  id: string;
  name: string;
  description?: string | null;
  owner?: string | null;
  member_count: ProjectMemberCount;
  freshness: ProjectFreshness;
  created_at: string;
  updated_at: string;
}

export interface ProjectMembers {
  featuresets: FeaturesetRecord[];
  datasets: DatasetRecord[];
  sources: SourceRecord[];
}

export interface ProjectDetail {
  id: string;
  name: string;
  description?: string | null;
  owner?: string | null;
  created_at: string;
  updated_at: string;
  members: ProjectMembers;
  freshness: ProjectFreshness;
}

// Featureset versioning (TH-CAT-E2/E3)
export interface FeaturesetVersionSummary {
  version: number;
  parent_version: number | null;
  created_at: string;
  graph_commit_id: string | null;
}

export interface FeaturesetVersionsResponse {
  name: string;
  versions: FeaturesetVersionSummary[];
}

export interface FeaturesetVersionDetail {
  name: string;
  version: number;
  parent_version: number | null;
  spec: FeaturesetSpec;
  metadata: Record<string, unknown>;
  created_at: string;
  graph_commit_id: string | null;
}

// Featureset deprecation (TH-CAT-E5/E6)
export interface DeprecateRequest {
  reason?: string | null;
  replacement?: string | null;
}

export interface DeprecateResult {
  name: string;
  deprecated_at: string;
  deprecation_reason: string | null;
  replacement: string | null;
}

// Featureset diff (TH-CAT-E2/E4)
export interface DiffFeatureAddRemove {
  name: string;
  dtype: string;
}

export interface DiffFeatureChange {
  name: string;
  from_dtype: string;
  to_dtype: string;
}

export interface FeaturesetDiff {
  name: string;
  from: number;
  to: number;
  added: DiffFeatureAddRemove[];
  removed: DiffFeatureAddRemove[];
  changed: DiffFeatureChange[];
  extractors_added: string[];
  extractors_removed: string[];
  extractors_changed: string[];
}

// Reverse lineage (TH-CAT-B2)
export type DependentsKind = "featuresets" | "datasets" | "pipelines" | "sources";

export type DependentEdgeType =
  | "pipeline_input"
  | "source_feeds"
  | "featureset_lookup"
  | "featureset_dep";

export interface DependentRecord {
  kind: string;
  name: string;
  edge_type: DependentEdgeType;
}

export interface DependentsResponse {
  kind: string;
  name: string;
  dependents: DependentRecord[];
}

// Decisions (Phase 6)
export type DecisionStatus = "ok" | "fallback" | "error" | "external" | string;

export interface DecisionRecord {
  decision_id: string;
  featureset: string;
  entity_id: string;
  decided_at: string;
  replica_id: string;
  state: string;
  state_hash: string;
  renderer_version: number;
  feature_versions: string;
  questions_hash: string;
  model_alias: string;
  model_version: string;
  judgments: string;
  policy_version: number;
  rule_fired: string;
  action: string;
  status: DecisionStatus;
  latency_ms: number;
  cost_usd?: number | null;
  idempotency_key?: string | null;
}

export interface DecisionOutcomeRecord {
  outcome_id: string;
  decision_id?: string | null;
  featureset: string;
  entity_id: string;
  outcome: string;
  value?: number | null;
  occurred_at: string;
  recorded_at: string;
}

export interface DecisionsListResponse {
  decisions: DecisionRecord[];
}

export interface DecisionOutcomesForIdResponse {
  decision_id: string;
  outcomes: DecisionOutcomeRecord[];
}

export interface DecisionOutcomesListResponse {
  outcomes: DecisionOutcomeRecord[];
}

export interface ReliabilityBin {
  bin_index: number;
  lower: number;
  upper: number;
  count: number;
  positives: number;
  mean_predicted: number | null;
  empirical_rate: number | null;
}

export interface CalibrationMetrics {
  count: number;
  positives: number;
  brier_score: number | null;
  ece: number | null;
  bins: ReliabilityBin[];
}

export interface CalibrationReport {
  featureset: string | null;
  question: string;
  positive_outcome: string;
  attached_count: number;
  unattached_count: number;
  overall: CalibrationMetrics;
  by_model: Record<string, CalibrationMetrics>;
}

export interface BacktestRequest {
  featureset: string;
  mode: "policy" | "reask";
  records?: DecisionRecord[];
  from?: string;
  to?: string;
  limit?: number;
  policy?: PolicyDef;
  samples?: number;
  model?: string;
  provider?: string;
}

export interface BacktestItemResult {
  decision_id: string;
  entity_id: string;
  decided_at: string;
  live_action: string;
  live_rule_fired: string;
  candidate_action: string;
  candidate_rule_fired: string;
  changed: boolean;
  action_counts?: Record<string, number>;
  majority_share?: number;
  change_label?: "model_change" | "within_noise" | "policy_change" | "unchanged" | string;
  state_hash?: string;
}

export interface BacktestResponse {
  featureset: string;
  mode: string;
  policy_version: number;
  samples: number;
  total: number;
  changed: number;
  transition_matrix?: Record<string, Record<string, number>>;
  rows: BacktestItemResult[];
}

// Live service metrics (Prometheus scrape via /api/proxy/metrics)
export interface ServiceMetricsSnapshot {
  service: string;
  reachable: boolean;
  scrapedAt: string;
  error?: string;
  metrics: Record<string, number>;
  series: Array<{
    name: string;
    labels: Record<string, string>;
    value: number;
  }>;
}

export interface LiveMetricsResponse {
  scrapedAt: string;
  services: ServiceMetricsSnapshot[];
}

// Benchmark runs explorer
export interface BenchmarkCheck {
  name: string;
  compared: number;
  mismatches: number;
  samples?: unknown[];
}

export interface BenchmarkNodeGroup {
  capacity_type?: string;
  count?: number;
  instance_type?: string;
}

export interface BenchmarkRunSummary {
  id: string;
  filename: string;
  target: "local" | "aws";
  timestamp: string;
  workload: string;
  profile: string;
  gitSha: string;
  gitDirty: boolean;
  passed: boolean;
  alertsFired: string[];
  errors: string[];
  checks: BenchmarkCheck[];
  metrics: Record<string, number>;
  host: {
    target?: string;
    region?: string;
    batch?: string;
    cpus?: number;
    mem_gib?: number;
    kernel?: string;
    nodes?: Record<string, BenchmarkNodeGroup>;
  };
}

export interface BenchmarksResponse {
  enabled: boolean;
  runsDirLabel: string;
  runs: BenchmarkRunSummary[];
  message?: string;
}
