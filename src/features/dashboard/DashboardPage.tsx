import { useDeferredValue, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { EmptyState } from "../../components/ui/EmptyState";
import { SectionCard } from "../../components/ui/SectionCard";
import { StatCard } from "../../components/ui/StatCard";
import {
  calculateCompletionScore,
  calculateProjectValue,
  getPipelineValue,
  getWonValue,
  stageLabel,
} from "../../lib/calculations";
import { collectionToArray } from "../../lib/collections";
import { downloadJson, readJsonFile } from "../../lib/export";
import { formatCurrency, formatRelativeTime } from "../../lib/format";
import { createId } from "../../lib/project-factory";
import { useAppStore } from "../../state/AppStoreProvider";

export function DashboardPage() {
  const { state, dispatch, exportState, importState } = useAppStore();
  const navigate = useNavigate();
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [search, setSearch] = useState("");
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const deferredSearch = useDeferredValue(search);
  const templates = collectionToArray(state.templates);
  const projects = collectionToArray(state.projects).filter((project) => {
    const client = state.clients.byId[project.clientId];
    const haystack = `${project.name} ${project.brief} ${client?.company ?? ""}`.toLowerCase();
    return haystack.includes(deferredSearch.toLowerCase());
  });
  const snapshots = collectionToArray(state.snapshots).slice(0, 3);
  const [form, setForm] = useState({
    name: "Signal Workshop Revamp",
    brief: "Transform a vague request into a structured proposal the client can approve quickly.",
    company: "Signal Workshop",
    contactName: "Liya Mekonnen",
    email: "liya@signal.example",
    templateId: templates[0]?.id ?? "",
  });

  const pipelineValue = getPipelineValue(state);
  const wonValue = getWonValue(state);
  const stageCounts = projects.reduce<Record<string, number>>((counts, project) => {
    counts[project.stage] = (counts[project.stage] ?? 0) + 1;
    return counts;
  }, {});

  const createWorkspace = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const projectId = createId("prj");
    const clientId = createId("cli");

    dispatch({
      type: "project/create",
      payload: {
        projectId,
        clientId,
        name: form.name,
        brief: form.brief,
        company: form.company,
        contactName: form.contactName,
        email: form.email,
        templateId: form.templateId || templates[0]?.id || "tmpl_launch_sprint",
      },
    });

    navigate(`/projects/${projectId}`);
  };

  return (
    <div className="dashboard-page">
      <section className="hero-panel">
        <div className="hero-panel__copy">
          <p className="eyebrow">Real product workflow</p>
          <h2>Turn freelance discovery notes into priced, proposal-ready workspaces.</h2>
          <p>
            ScopeForge is built like a lean SaaS tool: structured state, reusable templates,
            workflow views, snapshots, and a polished client preview without relying on a backend.
          </p>
        </div>
        <div className="hero-panel__actions">
          <button
            type="button"
            className="button"
            onClick={() =>
              downloadJson(
                `scopeforge-backup-${new Date().toISOString().slice(0, 10)}.json`,
                exportState(),
              )
            }
          >
            Export backup
          </button>
          <button
            type="button"
            className="button button--secondary"
            onClick={() => importInputRef.current?.click()}
          >
            Import JSON
          </button>
          <input
            ref={importInputRef}
            hidden
            type="file"
            accept="application/json"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) {
                return;
              }

              const raw = await readJsonFile(file);
              importState(raw);
              setImportMessage("Backup imported. Your dashboard is now using the new local state.");
              event.target.value = "";
            }}
          />
          {importMessage ? <p className="inline-note">{importMessage}</p> : null}
        </div>
      </section>

      <section className="stats-grid">
        <StatCard
          label="Pipeline"
          value={formatCurrency(pipelineValue, state.preferences.currency)}
          hint="Preferred-tier value across all projects"
        />
        <StatCard
          label="Closed Won"
          value={formatCurrency(wonValue, state.preferences.currency)}
          hint="Potential showcase revenue if signed projects close"
          tone="success"
        />
        <StatCard
          label="Templates"
          value={String(templates.length)}
          hint="Reusable starting points for different service offers"
          tone="neutral"
        />
        <StatCard
          label="Snapshots"
          value={String(state.snapshots.allIds.length)}
          hint="Proposal versions captured for safe iteration"
          tone="warning"
        />
      </section>

      <div className="dashboard-grid">
        <SectionCard
          title="Create a new workspace"
          eyebrow="Lead intake"
          description="Spin up a new client engagement from a reusable template and jump into the editor immediately."
        >
          <form className="form-grid" onSubmit={createWorkspace}>
            <label>
              Project name
              <input
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              />
            </label>
            <label>
              Client company
              <input
                value={form.company}
                onChange={(event) =>
                  setForm((current) => ({ ...current, company: event.target.value }))
                }
              />
            </label>
            <label>
              Contact name
              <input
                value={form.contactName}
                onChange={(event) =>
                  setForm((current) => ({ ...current, contactName: event.target.value }))
                }
              />
            </label>
            <label>
              Contact email
              <input
                type="email"
                value={form.email}
                onChange={(event) =>
                  setForm((current) => ({ ...current, email: event.target.value }))
                }
              />
            </label>
            <label>
              Template
              <select
                value={form.templateId}
                onChange={(event) =>
                  setForm((current) => ({ ...current, templateId: event.target.value }))
                }
              >
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-grid__wide">
              Brief
              <textarea
                rows={4}
                value={form.brief}
                onChange={(event) =>
                  setForm((current) => ({ ...current, brief: event.target.value }))
                }
              />
            </label>
            <button type="submit" className="button">
              Create workspace
            </button>
          </form>
        </SectionCard>

        <SectionCard
          title="Template library"
          eyebrow="Reusable product thinking"
          description="Each template seeds discovery prompts, modules, pricing tiers, and delivery assumptions."
        >
          <div className="template-grid">
            {templates.map((template) => (
              <article key={template.id} className="template-card">
                <div className="template-card__accent" style={{ background: template.accent }} />
                <p className="template-card__meta">
                  {template.category} · ${template.defaultRate}/hr
                </p>
                <h3>{template.name}</h3>
                <p>{template.description}</p>
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={() => setForm((current) => ({ ...current, templateId: template.id }))}
                >
                  Use this template
                </button>
              </article>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="dashboard-grid">
        <SectionCard
          title="Active workspaces"
          eyebrow="Pipeline board"
          description="Search across projects and clients, then jump into the relevant workspace."
          actions={
            <input
              value={search}
              placeholder="Search projects or companies..."
              onChange={(event) => setSearch(event.target.value)}
            />
          }
        >
          {projects.length === 0 ? (
            <EmptyState
              title="No workspaces yet"
              body="Create your first project from the intake form and this board will start filling with scoped engagements."
            />
          ) : (
            <div className="workspace-list">
              {projects.map((project) => {
                const client = state.clients.byId[project.clientId];
                return (
                  <article key={project.id} className="workspace-card">
                    <div className="workspace-card__header">
                      <div>
                        <p className="workspace-card__meta">{client?.company}</p>
                        <h3>{project.name}</h3>
                      </div>
                      <span className={`pill pill--${project.stage}`}>{stageLabel[project.stage]}</span>
                    </div>
                    <p>{project.brief}</p>
                    <div className="workspace-card__stats">
                      <span>{calculateCompletionScore(project)}% proposal-ready</span>
                      <span>
                        Preferred tier {formatCurrency(calculateProjectValue(project), project.currency)}
                      </span>
                      <span>Updated {formatRelativeTime(project.updatedAt)}</span>
                    </div>
                    <button
                      type="button"
                      className="button"
                      onClick={() => navigate(`/projects/${project.id}`)}
                    >
                      Open workspace
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Recent proposal activity"
          eyebrow="Version history"
          description="Captured snapshots help show iteration discipline and give you safe rollback points."
        >
          <div className="mini-stat-row">
            {Object.entries(stageCounts).map(([stage, count]) => (
              <span key={stage} className={`pill pill--${stage}`}>
                {stageLabel[stage as keyof typeof stageLabel]} {count}
              </span>
            ))}
          </div>
          <div className="activity-list">
            {snapshots.map((snapshot) => {
              const project = state.projects.byId[snapshot.projectId];
              return (
                <article key={snapshot.id} className="activity-item">
                  <div>
                    <p>{snapshot.name}</p>
                    <span>{project?.name ?? "Archived project"}</span>
                  </div>
                  <small>{formatRelativeTime(snapshot.capturedAt)}</small>
                </article>
              );
            })}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
