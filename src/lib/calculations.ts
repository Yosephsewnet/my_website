import type {
  AppState,
  Milestone,
  PricingTier,
  Project,
  ProjectStage,
  ScopeComplexity,
  ScopeModule,
} from "../types/domain";
import { collectionToArray } from "./collections";

const complexityFactor: Record<ScopeComplexity, number> = {
  low: 0.85,
  medium: 1,
  high: 1.35,
};

export const stageLabel: Record<ProjectStage, string> = {
  inquiry: "Inquiry",
  discovery: "Discovery",
  proposal: "Proposal",
  won: "Won",
  paused: "Paused",
};

export function getStageTone(stage: ProjectStage): string {
  switch (stage) {
    case "won":
      return "success";
    case "proposal":
      return "info";
    case "paused":
      return "warning";
    case "inquiry":
      return "neutral";
    default:
      return "accent";
  }
}

export function calculateModuleHours(module: ScopeModule): number {
  return Math.round(module.baseHours * complexityFactor[module.complexity]);
}

export function calculateTierHours(project: Project, tier: PricingTier): number {
  return project.scopeModules
    .filter((module) => tier.includedModuleIds.includes(module.id))
    .reduce((sum, module) => sum + calculateModuleHours(module), 0);
}

export function calculateTierPrice(project: Project, tier: PricingTier): number {
  const hours = calculateTierHours(project, tier);
  return Math.round(hours * project.baseRate * tier.multiplier);
}

export function calculateProjectValue(project: Project): number {
  const preferredTier = project.pricingTiers[1] ?? project.pricingTiers[0];
  return preferredTier ? calculateTierPrice(project, preferredTier) : 0;
}

export function calculateTimelineDays(milestones: Milestone[]): number {
  return milestones.reduce((sum, milestone) => sum + milestone.days, 0);
}

export function calculateCompletionScore(project: Project): number {
  const discoveryPoints =
    Number(project.discovery.summary.trim().length > 40) +
    Number(project.discovery.goals.length > 0) +
    Number(project.discovery.audience.length > 0) +
    Number(project.discovery.successMetrics.length > 0);
  const scopePoints = Number(project.scopeModules.length > 2) + Number(project.pricingTiers.length > 0);
  const planPoints = Number(project.milestones.length > 1) + Number(project.risks.length > 0);

  return Math.round(((discoveryPoints + scopePoints + planPoints) / 8) * 100);
}

export function getPipelineValue(state: AppState): number {
  return collectionToArray(state.projects).reduce(
    (sum, project) => sum + calculateProjectValue(project),
    0,
  );
}

export function getWonValue(state: AppState): number {
  return collectionToArray(state.projects)
    .filter((project) => project.stage === "won")
    .reduce((sum, project) => sum + calculateProjectValue(project), 0);
}
