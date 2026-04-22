export type ProjectStage =
  | "inquiry"
  | "discovery"
  | "proposal"
  | "won"
  | "paused";

export type ScopeComplexity = "low" | "medium" | "high";
export type RiskSeverity = "low" | "medium" | "high";
export type MilestoneStatus = "planned" | "active" | "done";
export type WorkspaceTab = "discovery" | "scope" | "plan" | "proposal";
export type SaveStatus = "saved" | "saving" | "error";

export interface EntityCollection<T extends { id: string }> {
  byId: Record<string, T>;
  allIds: string[];
  updatedAt: string;
}

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  stage: ProjectStage;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface DiscoveryBoard {
  summary: string;
  goals: string[];
  audience: string[];
  integrations: string[];
  constraints: string[];
  successMetrics: string[];
  references: string[];
}

export interface ScopeModule {
  id: string;
  label: string;
  description: string;
  category: string;
  complexity: ScopeComplexity;
  baseHours: number;
  selected: boolean;
  notes: string;
}

export interface TemplateScopeModule {
  label: string;
  description: string;
  category: string;
  complexity: ScopeComplexity;
  baseHours: number;
  defaultSelected: boolean;
}

export interface PricingTier {
  id: string;
  name: string;
  summary: string;
  includedModuleIds: string[];
  multiplier: number;
  deliveryDays: number;
  accent: string;
}

export interface Milestone {
  id: string;
  title: string;
  deliverable: string;
  days: number;
  status: MilestoneStatus;
}

export interface Risk {
  id: string;
  label: string;
  severity: RiskSeverity;
  mitigation: string;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  category: string;
  accent: string;
  description: string;
  defaultRate: number;
  discoveryPrompts: string[];
  modules: TemplateScopeModule[];
}

export interface Project {
  id: string;
  clientId: string;
  templateId: string;
  name: string;
  brief: string;
  stage: ProjectStage;
  accent: string;
  baseRate: number;
  currency: string;
  discovery: DiscoveryBoard;
  scopeModules: ScopeModule[];
  pricingTiers: PricingTier[];
  milestones: Milestone[];
  risks: Risk[];
  snapshotIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ProjectSnapshot {
  id: string;
  projectId: string;
  name: string;
  summary: string;
  capturedAt: string;
  project: Project;
}

export interface Preferences {
  currency: string;
  compactMode: boolean;
  emphasizeMotion: boolean;
}

export interface MetaState {
  schemaVersion: number;
  lastOpenedProjectId: string | null;
  lastSyncedAt: string;
}

export interface AppState {
  meta: MetaState;
  clients: EntityCollection<Client>;
  projects: EntityCollection<Project>;
  templates: EntityCollection<ProjectTemplate>;
  snapshots: EntityCollection<ProjectSnapshot>;
  preferences: Preferences;
}
