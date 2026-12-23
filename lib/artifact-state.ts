export type ArtifactState = "reference" | "product" | "dreaming" | "considering" | "committed" | "owned";
export type LegacyArtifactKind = "reference" | "product" | "owned";
export type LegacyArtifactState = "dreaming" | "considering" | "committed";
export type ArtifactKind = LegacyArtifactKind;
export type ProductDecisionState = LegacyArtifactState;

export const ARTIFACT_STATES: ArtifactState[] = [
  "reference",
  "dreaming",
  "considering",
  "committed",
  "owned",
];

export const PRODUCT_DECISION_STATES: ProductDecisionState[] = [
  "dreaming",
  "considering",
  "committed",
];

export const ARTIFACT_KINDS: ArtifactKind[] = ["reference", "product", "owned"];

export function normalizeArtifactState(
  state?: string | null,
  kind?: string | null
): ArtifactState {
  if (kind === "owned" || state === "owned") return "owned";
  if (kind === "reference" || state === "reference") return "reference";
  if (state === "product") return "dreaming";
  if (state && ARTIFACT_STATES.includes(state as ArtifactState)) {
    return state as ArtifactState;
  }
  if (state === "committed") return "committed";
  if (state === "considering") return "considering";
  if (state === "dreaming") return "dreaming";
  return kind === "product" ? "dreaming" : "reference";
}

export function normalizeArtifactKind(
  kind?: string | null,
  state?: string | null
): ArtifactKind {
  if (kind === "owned" || state === "owned") return "owned";
  if (kind === "reference" || state === "reference") return "reference";
  if (
    kind === "product" ||
    state === "product" ||
    state === "dreaming" ||
    state === "considering" ||
    state === "committed"
  ) {
    return "product";
  }
  return "reference";
}

export function legacyKindForState(state: ArtifactState): LegacyArtifactKind {
  if (state === "owned") return "owned";
  if (state === "reference") return "reference";
  return "product";
}

export function legacyStageForState(state: ArtifactState): LegacyArtifactState {
  if (state === "committed") return "committed";
  if (state === "considering") return "considering";
  return "dreaming";
}

export function isProductDecisionState(value?: string | null): value is ProductDecisionState {
  return PRODUCT_DECISION_STATES.includes(value as ProductDecisionState);
}

export function productStateForPersistence(
  state?: string | null,
  kind?: string | null
): ProductDecisionState {
  const normalized = normalizeArtifactState(state, kind);
  if (normalized === "committed") return "committed";
  if (normalized === "considering") return "considering";
  return "dreaming";
}

export function isFinanciallyCommitted(state?: string | null) {
  return state === "committed";
}
