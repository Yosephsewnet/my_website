import { createCollection, nowIso } from "../collections";
import { seedAppState } from "../seed-data";
import type {
  AppState,
  Client,
  EntityCollection,
  MetaState,
  Preferences,
  Project,
  ProjectSnapshot,
  ProjectTemplate,
} from "../../types/domain";

export const STORAGE_NAMESPACE = "scopeforge";
export const STORAGE_KEYS = {
  meta: `${STORAGE_NAMESPACE}:meta`,
  clients: `${STORAGE_NAMESPACE}:clients`,
  projects: `${STORAGE_NAMESPACE}:projects`,
  templates: `${STORAGE_NAMESPACE}:templates`,
  snapshots: `${STORAGE_NAMESPACE}:snapshots`,
  preferences: `${STORAGE_NAMESPACE}:preferences`,
} as const;

function readJson<T>(key: string): T | null {
  if (typeof window === "undefined") {
    return null;
  }

  const value = window.localStorage.getItem(key);
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function writeJson<T>(key: string, value: T): void {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function ensureCollection<T extends { id: string }>(
  value: EntityCollection<T> | undefined,
): EntityCollection<T> {
  if (!value || !value.byId || !Array.isArray(value.allIds)) {
    return createCollection<T>();
  }

  return {
    byId: value.byId,
    allIds: value.allIds,
    updatedAt: value.updatedAt ?? nowIso(),
  };
}

function migrateAppState(candidate: Partial<AppState> | null): AppState {
  const fallback = seedAppState();

  if (!candidate) {
    return fallback;
  }

  return {
    meta: {
      schemaVersion: candidate.meta?.schemaVersion ?? 1,
      lastOpenedProjectId:
        candidate.meta?.lastOpenedProjectId ?? fallback.meta.lastOpenedProjectId,
      lastSyncedAt: candidate.meta?.lastSyncedAt ?? nowIso(),
    },
    clients: ensureCollection<Client>(candidate.clients) || fallback.clients,
    projects: ensureCollection<Project>(candidate.projects) || fallback.projects,
    templates:
      candidate.templates && candidate.templates.allIds.length > 0
        ? ensureCollection<ProjectTemplate>(candidate.templates)
        : fallback.templates,
    snapshots: ensureCollection<ProjectSnapshot>(candidate.snapshots),
    preferences: {
      currency: candidate.preferences?.currency ?? "USD",
      compactMode: candidate.preferences?.compactMode ?? false,
      emphasizeMotion: candidate.preferences?.emphasizeMotion ?? true,
    },
  };
}

export function loadAppState(): AppState {
  if (typeof window === "undefined") {
    return seedAppState();
  }

  const meta = readJson<MetaState>(STORAGE_KEYS.meta);
  const clients = readJson<EntityCollection<Client>>(STORAGE_KEYS.clients);
  const projects = readJson<EntityCollection<Project>>(STORAGE_KEYS.projects);
  const templates = readJson<EntityCollection<ProjectTemplate>>(STORAGE_KEYS.templates);
  const snapshots = readJson<EntityCollection<ProjectSnapshot>>(STORAGE_KEYS.snapshots);
  const preferences = readJson<Preferences>(STORAGE_KEYS.preferences);

  if (!meta && !clients && !projects) {
    return seedAppState();
  }

  return migrateAppState({
    meta: meta ?? undefined,
    clients: clients ?? undefined,
    projects: projects ?? undefined,
    templates: templates ?? undefined,
    snapshots: snapshots ?? undefined,
    preferences: preferences ?? undefined,
  });
}

export function saveAppState(state: AppState): void {
  writeJson(STORAGE_KEYS.meta, {
    ...state.meta,
    lastSyncedAt: nowIso(),
  });
  writeJson(STORAGE_KEYS.clients, state.clients);
  writeJson(STORAGE_KEYS.projects, state.projects);
  writeJson(STORAGE_KEYS.templates, state.templates);
  writeJson(STORAGE_KEYS.snapshots, state.snapshots);
  writeJson(STORAGE_KEYS.preferences, state.preferences);
}

export function exportAppState(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function parseImportedState(raw: string): AppState {
  const parsed = JSON.parse(raw) as Partial<AppState>;
  return migrateAppState(parsed);
}
