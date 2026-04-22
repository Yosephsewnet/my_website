import { templateCatalog } from "./catalog";
import { nowIso } from "./collections";
import type {
  Client,
  Milestone,
  PricingTier,
  Project,
  ProjectTemplate,
  ScopeModule,
} from "../types/domain";

export function createId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
}

function buildScopeModules(template: ProjectTemplate): ScopeModule[] {
  return template.modules.map((module) => ({
    id: createId("mod"),
    label: module.label,
    description: module.description,
    category: module.category,
    complexity: module.complexity,
    baseHours: module.baseHours,
    selected: module.defaultSelected,
    notes: "",
  }));
}

export function buildDefaultPricingTiers(scopeModules: ScopeModule[]): PricingTier[] {
  const allIds = scopeModules.map((module) => module.id);
  const selectedIds = scopeModules
    .filter((module) => module.selected)
    .map((module) => module.id);
  const launchIds = (selectedIds.length > 0 ? selectedIds : allIds).slice(
    0,
    Math.max(2, Math.ceil(scopeModules.length / 2)),
  );
  const growthIds = allIds.slice(0, Math.max(3, Math.ceil(scopeModules.length * 0.8)));

  return [
    {
      id: createId("tier"),
      name: "Launch",
      summary: "Lean scope for fast momentum and a clear first release.",
      includedModuleIds: launchIds,
      multiplier: 1.08,
      deliveryDays: 14,
      accent: "#7ee787",
    },
    {
      id: createId("tier"),
      name: "Growth",
      summary: "Balanced package with stronger content, polish, and handoff quality.",
      includedModuleIds: growthIds,
      multiplier: 1.18,
      deliveryDays: 24,
      accent: "#56d3ff",
    },
    {
      id: createId("tier"),
      name: "Flagship",
      summary: "Complete engagement with deeper systems thinking and launch support.",
      includedModuleIds: allIds,
      multiplier: 1.3,
      deliveryDays: 36,
      accent: "#ff8a5b",
    },
  ];
}

function buildDefaultMilestones(): Milestone[] {
  return [
    {
      id: createId("mile"),
      title: "Discovery and framing",
      deliverable: "Shared scope outline and experience priorities",
      days: 4,
      status: "active",
    },
    {
      id: createId("mile"),
      title: "UI direction and build",
      deliverable: "Approved interface and production-ready implementation",
      days: 9,
      status: "planned",
    },
    {
      id: createId("mile"),
      title: "QA and launch prep",
      deliverable: "Final QA pass, deployment, and client handoff",
      days: 3,
      status: "planned",
    },
  ];
}

export function createClient(input: {
  clientId: string;
  company: string;
  contactName: string;
  email: string;
  stage?: Project["stage"];
}): Client {
  const timestamp = nowIso();

  return {
    id: input.clientId,
    name: input.contactName,
    company: input.company,
    email: input.email,
    stage: input.stage ?? "inquiry",
    notes: "",
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function createProjectFromTemplate(input: {
  projectId: string;
  clientId: string;
  templateId: string;
  name: string;
  brief: string;
  stage?: Project["stage"];
}): Project {
  const template =
    templateCatalog.find((entry) => entry.id === input.templateId) ?? templateCatalog[0];
  const scopeModules = buildScopeModules(template);
  const pricingTiers = buildDefaultPricingTiers(scopeModules);
  const timestamp = nowIso();

  return {
    id: input.projectId,
    clientId: input.clientId,
    templateId: template.id,
    name: input.name,
    brief: input.brief,
    stage: input.stage ?? "discovery",
    accent: template.accent,
    baseRate: template.defaultRate,
    currency: "USD",
    discovery: {
      summary: template.discoveryPrompts.join(" "),
      goals: [],
      audience: [],
      integrations: [],
      constraints: [],
      successMetrics: [],
      references: [],
    },
    scopeModules,
    pricingTiers,
    milestones: buildDefaultMilestones(),
    risks: [
      {
        id: createId("risk"),
        label: "Client content approvals could slow design lock.",
        severity: "medium",
        mitigation: "Use milestone signoff dates and placeholder content paths.",
      },
    ],
    snapshotIds: [],
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function reconcilePricingTiers(
  scopeModules: ScopeModule[],
  pricingTiers: PricingTier[],
): PricingTier[] {
  const validIds = new Set(scopeModules.map((module) => module.id));
  const fallback = buildDefaultPricingTiers(scopeModules);

  return pricingTiers.map((tier, index) => {
    const filteredIds = tier.includedModuleIds.filter((moduleId) => validIds.has(moduleId));
    const fallbackTier = fallback[index] ?? fallback[fallback.length - 1];

    return {
      ...tier,
      includedModuleIds:
        filteredIds.length > 0 ? filteredIds : fallbackTier.includedModuleIds,
    };
  });
}
