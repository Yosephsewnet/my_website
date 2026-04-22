import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useEffectEvent,
  useReducer,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
} from "react";
import { appReducer, type AppAction } from "./reducer";
import {
  exportAppState,
  loadAppState,
  parseImportedState,
  saveAppState,
  STORAGE_NAMESPACE,
} from "../lib/storage/repository";
import type { AppState, SaveStatus } from "../types/domain";

interface AppStoreContextValue {
  state: AppState;
  dispatch: Dispatch<AppAction>;
  saveStatus: SaveStatus;
  syncMessage: string | null;
  exportState: () => string;
  importState: (raw: string) => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, loadAppState);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const didHydrateRef = useRef(false);
  const syncTimeoutRef = useRef<number | null>(null);

  const persistState = useEffectEvent((nextState: AppState) => {
    try {
      saveAppState(nextState);
      setSaveStatus("saved");
    } catch (error) {
      console.error(error);
      setSaveStatus("error");
    }
  });

  useEffect(() => {
    if (!didHydrateRef.current) {
      didHydrateRef.current = true;
      return;
    }

    setSaveStatus("saving");
    const timeout = window.setTimeout(() => {
      persistState(state);
    }, 280);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [persistState, state]);

  const handleStorage = useEffectEvent((event: StorageEvent) => {
    if (event.key && !event.key.startsWith(STORAGE_NAMESPACE)) {
      return;
    }

    dispatch({
      type: "app/replaceFromStorage",
      payload: loadAppState(),
    });
    setSyncMessage("Workspace updated from another browser tab.");

    if (syncTimeoutRef.current) {
      window.clearTimeout(syncTimeoutRef.current);
    }

    syncTimeoutRef.current = window.setTimeout(() => {
      setSyncMessage(null);
    }, 2400);
  });

  useEffect(() => {
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
      if (syncTimeoutRef.current) {
        window.clearTimeout(syncTimeoutRef.current);
      }
    };
  }, [handleStorage]);

  const value: AppStoreContextValue = {
    state,
    dispatch,
    saveStatus,
    syncMessage,
    exportState: () => exportAppState(state),
    importState: (raw: string) => {
      const imported = parseImportedState(raw);
      startTransition(() => {
        dispatch({
          type: "app/import",
          payload: imported,
        });
      });
    },
  };

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStoreContextValue {
  const value = useContext(AppStoreContext);

  if (!value) {
    throw new Error("useAppStore must be used within AppStoreProvider");
  }

  return value;
}
