import { createCollection, nowIso, removeEntity, upsertEntity } from "../lib/collections";
import {
  createClient,
  createId,
  createProjectFromTemplate,
} from "../lib/project-factory";
import type {
  AppState,
  Client,
  Preferences,
  Project,
  ProjectSnapshot,
} from "../types/domain";

export type ProjectUpdater = (project: Project) => Project;

export type AppAction =
  | {
      type: "project/create";
      payload: {
        projectId: string;
        clientId: string;
        name: string;
        brief: string;
        company: string;
        contactName: string;
        email: string;
        templateId: string;
      };
    }
  | {
      type: "project/apply";
      payload: {
        projectId: string;
        updater: ProjectUpdater;
      };
    }
  | {
      type: "project/delete";
      payload: {
        projectId: string;
      };
    }
  | {
      type: "client/update";
      payload: {
        clientId: string;
        patch: Partial<Client>;
      };
    }
  | {
      type: "snapshot/create";
      payload: {
        projectId: string;
        name?: string;
      };
    }
  | {
      type: "preferences/update";
      payload: Partial<Preferences>;
    }
  | {
      type: "meta/update";
      payload: Partial<AppState["meta"]>;
    }
  | {
      type: "app/import";
      payload: AppState;
    }
  | {
      type: "app/replaceFromStorage";
      payload: AppState;
    };

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "project/create": {
      const client = createClient({
        clientId: action.payload.clientId,
        company: action.payload.company,
        contactName: action.payload.contactName,
        email: action.payload.email,
        stage: "discovery",
      });

      const project = createProjectFromTemplate({
        projectId: action.payload.projectId,
        clientId: action.payload.clientId,
        templateId: action.payload.templateId,
        name: action.payload.name,
        brief: action.payload.brief,
        stage: "discovery",
      });

      return {
        ...state,
        clients: upsertEntity(state.clients, client),
        projects: upsertEntity(state.projects, project),
        meta: {
          ...state.meta,
          lastOpenedProjectId: project.id,
          lastSyncedAt: nowIso(),
        },
      };
    }

    case "project/apply": {
      const current = state.projects.byId[action.payload.projectId];
      if (!current) {
        return state;
      }

      const nextProject = {
        ...action.payload.updater(current),
        updatedAt: nowIso(),
      };

      const nextClient =
        nextProject.clientId in state.clients.byId
          ? {
              ...state.clients.byId[nextProject.clientId],
              stage: nextProject.stage,
              updatedAt: nowIso(),
            }
          : null;

      return {
        ...state,
        clients: nextClient ? upsertEntity(state.clients, nextClient) : state.clients,
        projects: upsertEntity(state.projects, nextProject),
        meta: {
          ...state.meta,
          lastOpenedProjectId: nextProject.id,
          lastSyncedAt: nowIso(),
        },
      };
    }

    case "project/delete": {
      const nextProjects = removeEntity(state.projects, action.payload.projectId);
      return {
        ...state,
        projects: nextProjects,
        meta: {
          ...state.meta,
          lastOpenedProjectId: nextProjects.allIds[0] ?? null,
          lastSyncedAt: nowIso(),
        },
      };
    }

    case "client/update": {
      const client = state.clients.byId[action.payload.clientId];
      if (!client) {
        return state;
      }

      return {
        ...state,
        clients: upsertEntity(state.clients, {
          ...client,
          ...action.payload.patch,
          updatedAt: nowIso(),
        }),
        meta: {
          ...state.meta,
          lastSyncedAt: nowIso(),
        },
      };
    }

    case "snapshot/create": {
      const project = state.projects.byId[action.payload.projectId];
      if (!project) {
        return state;
      }

      const snapshot: ProjectSnapshot = {
        id: createId("snap"),
        projectId: project.id,
        name: action.payload.name ?? `Snapshot ${new Date().toLocaleTimeString()}`,
        summary: `${project.name} at ${project.stage} stage`,
        capturedAt: nowIso(),
        project,
      };

      return {
        ...state,
        snapshots: upsertEntity(state.snapshots, snapshot),
        projects: upsertEntity(state.projects, {
          ...project,
          snapshotIds: [snapshot.id, ...project.snapshotIds],
          updatedAt: nowIso(),
        }),
        meta: {
          ...state.meta,
          lastOpenedProjectId: project.id,
          lastSyncedAt: nowIso(),
        },
      };
    }

    case "preferences/update":
      return {
        ...state,
        preferences: {
          ...state.preferences,
          ...action.payload,
        },
        meta: {
          ...state.meta,
          lastSyncedAt: nowIso(),
        },
      };

    case "meta/update":
      return {
        ...state,
        meta: {
          ...state.meta,
          ...action.payload,
          lastSyncedAt: nowIso(),
        },
      };

    case "app/import":
    case "app/replaceFromStorage":
      return action.payload;

    default:
      return state;
  }
}

export function createEmptyState(): AppState {
  return {
    meta: {
      schemaVersion: 1,
      lastOpenedProjectId: null,
      lastSyncedAt: nowIso(),
    },
    clients: createCollection(),
    projects: createCollection(),
    templates: createCollection(),
    snapshots: createCollection(),
    preferences: {
      currency: "USD",
      compactMode: false,
      emphasizeMotion: true,
    },
  };
}
