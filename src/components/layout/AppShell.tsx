import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { getPipelineValue } from "../../lib/calculations";
import { formatCurrency } from "../../lib/format";
import { useAppStore } from "../../state/AppStoreProvider";
import { AutosaveBadge } from "../ui/AutosaveBadge";
import { CommandPalette, type CommandAction } from "../ui/CommandPalette";

export function AppShell() {
  const { state, dispatch, saveStatus, syncMessage } = useAppStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const currentProjectId =
    location.pathname.startsWith("/projects/")
      ? location.pathname.split("/")[2] ?? null
      : null;
  const currentProject = currentProjectId ? state.projects.byId[currentProjectId] : null;
  const lastProject = state.meta.lastOpenedProjectId
    ? state.projects.byId[state.meta.lastOpenedProjectId]
    : null;

  const actions: CommandAction[] = [
    {
      id: "home",
      label: "Go to studio overview",
      subtitle: "Return to the dashboard and pipeline summary.",
      hotkey: "G D",
      onSelect: () => navigate("/"),
    },
    {
      id: "last-workspace",
      label: "Open last workspace",
      subtitle: lastProject
        ? `Jump back into ${lastProject.name}.`
        : "Open the most recently visited project.",
      hotkey: "G W",
      onSelect: () => {
        if (lastProject) {
          navigate(`/projects/${lastProject.id}`);
        }
      },
    },
    {
      id: "snapshot",
      label: "Capture proposal snapshot",
      subtitle: currentProject
        ? `Freeze the current state of ${currentProject.name}.`
        : "Create a snapshot from the active project.",
      hotkey: "S",
      onSelect: () => {
        if (currentProjectId) {
          dispatch({
            type: "snapshot/create",
            payload: { projectId: currentProjectId },
          });
        }
      },
    },
    {
      id: "compact-mode",
      label: state.preferences.compactMode ? "Disable compact mode" : "Enable compact mode",
      subtitle: "Tighten layout density for more dashboard information at once.",
      hotkey: "M",
      onSelect: () =>
        dispatch({
          type: "preferences/update",
          payload: { compactMode: !state.preferences.compactMode },
        }),
    },
  ];

  return (
    <div className={`app-shell ${state.preferences.compactMode ? "app-shell--compact" : ""}`}>
      <aside className="sidebar">
        <div className="brand-block">
          <div className="brand-block__mark">SF</div>
          <div>
            <p>ScopeForge</p>
            <span>Freelance scoping studio</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/" end>
            Studio Overview
          </NavLink>
          {lastProject ? (
            <NavLink to={`/projects/${lastProject.id}`}>Last Workspace</NavLink>
          ) : null}
        </nav>

        <div className="sidebar-panel">
          <p className="sidebar-panel__eyebrow">Local-first state</p>
          <h3>Structured persistence</h3>
          <p>
            Projects, clients, templates, snapshots, and preferences are stored in separate
            `localStorage` keys for cleaner scaling and migration paths.
          </p>
        </div>

        <div className="sidebar-stats">
          <div>
            <span>Pipeline value</span>
            <strong>{formatCurrency(getPipelineValue(state), state.preferences.currency)}</strong>
          </div>
          <div>
            <span>Active workspaces</span>
            <strong>{state.projects.allIds.length}</strong>
          </div>
        </div>

        <div className="sidebar-footer">
          <button
            type="button"
            className="button button--secondary"
            onClick={() => setPaletteOpen(true)}
          >
            Quick actions
          </button>
        </div>
      </aside>

      <div className="shell-main">
        <header className="topbar">
          <div>
            <p className="eyebrow">
              {currentProject ? "Project workspace" : "Portfolio-grade product demo"}
            </p>
            <h1>{currentProject ? currentProject.name : "Scope, price, and present work clearly"}</h1>
          </div>
          <div className="topbar__actions">
            {syncMessage ? <div className="sync-banner">{syncMessage}</div> : null}
            <AutosaveBadge status={saveStatus} />
            <button type="button" className="button" onClick={() => setPaletteOpen(true)}>
              Command Menu
            </button>
          </div>
        </header>

        <main className="page-frame">
          <Outlet />
        </main>
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} actions={actions} />
    </div>
  );
}
