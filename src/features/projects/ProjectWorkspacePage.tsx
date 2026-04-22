import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { EmptyState } from "../../components/ui/EmptyState";
import { ProposalPreview } from "../../components/ui/ProposalPreview";
import { SectionCard } from "../../components/ui/SectionCard";
import { SegmentedTabs } from "../../components/ui/SegmentedTabs";
import { TagInput } from "../../components/ui/TagInput";
import {
  calculateCompletionScore,
  calculateTierHours,
  calculateTierPrice,
  calculateTimelineDays,
  stageLabel,
} from "../../lib/calculations";
import { moduleCatalog } from "../../lib/catalog";
import { downloadJson } from "../../lib/export";
import { formatCurrency, formatDate } from "../../lib/format";
import { createId, reconcilePricingTiers } from "../../lib/project-factory";
import { useAppStore } from "../../state/AppStoreProvider";
import type { Project, ScopeModule, WorkspaceTab } from "../../types/domain";

const workspaceTabs: Array<{ id: WorkspaceTab; label: string }> = [
  { id: "discovery", label: "Discovery" },
  { id: "scope", label: "Scope & pricing" },
  { id: "plan", label: "Plan & risks" },
  { id: "proposal", label: "Proposal view" },
];

export function ProjectWorkspacePage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { state, dispatch } = useAppStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const project = projectId ? state.projects.byId[projectId] : null;
  const client = project ? state.clients.byId[project.clientId] : null;
  const template = project ? state.templates.byId[project.templateId] : null;
  const [customModule, setCustomModule] = useState({
    label: "",
    description: "",
    category: "Custom",
    baseHours: 8,
  });
  const [newMilestone, setNewMilestone] = useState({
    title: "",
    deliverable: "",
    days: 3,
  });
  const [newRisk, setNewRisk] = useState({
    label: "",
    mitigation: "",
  });

  const activeTab = (searchParams.get("tab") as WorkspaceTab) || "discovery";
  const snapshots = project
    ? project.snapshotIds
        .map((snapshotId) => state.snapshots.byId[snapshotId])
        .filter(Boolean)
    : [];

  useEffect(() => {
    if (project?.id) {
      dispatch({
        type: "meta/update",
        payload: { lastOpenedProjectId: project.id },
      });
    }
  }, [dispatch, project?.id]);

  if (!projectId || !project) {
    return (
      <EmptyState
        title="Workspace not found"
        body="This project may have been removed from local storage. Head back to the studio overview and open another workspace."
        action={
          <button type="button" className="button" onClick={() => navigate("/")}>
            Back to dashboard
          </button>
        }
      />
    );
  }

  const updateProject = (updater: (current: Project) => Project) => {
    dispatch({
      type: "project/apply",
      payload: {
        projectId: project.id,
        updater,
      },
    });
  };

  const commitModules = (nextModules: ScopeModule[]) => {
    updateProject((current) => ({
      ...current,
      scopeModules: nextModules,
      pricingTiers: reconcilePricingTiers(nextModules, current.pricingTiers),
    }));
  };

  const availableModules = moduleCatalog.filter(
    (catalogEntry) =>
      !project.scopeModules.some((module) => module.label === catalogEntry.label),
  );
  const totalTimelineDays = calculateTimelineDays(project.milestones);
  const completionScore = calculateCompletionScore(project);

  return (
    <div className="workspace-page">
      <section className="workspace-hero-card">
        <div>
          <p className="eyebrow">{client?.company ?? "Client workspace"}</p>
          <h2>{project.name}</h2>
          <p>{project.brief}</p>
        </div>
        <div className="workspace-hero-card__controls">
          <label>
            Stage
            <select
              value={project.stage}
              onChange={(event) =>
                updateProject((current) => ({
                  ...current,
                  stage: event.target.value as Project["stage"],
                }))
              }
            >
              {Object.entries(stageLabel).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Base rate
            <input
              type="number"
              min={20}
              value={project.baseRate}
              onChange={(event) =>
                updateProject((current) => ({
                  ...current,
                  baseRate: Number(event.target.value) || current.baseRate,
                }))
              }
            />
          </label>
          <button
            type="button"
            className="button button--secondary"
            onClick={() =>
              dispatch({
                type: "snapshot/create",
                payload: { projectId: project.id },
              })
            }
          >
            Save snapshot
          </button>
          <button
            type="button"
            className="button"
            onClick={() =>
              downloadJson(
                `${project.name.toLowerCase().replace(/\s+/g, "-")}.json`,
                JSON.stringify(project, null, 2),
              )
            }
          >
            Export project
          </button>
        </div>
      </section>

      <section className="mini-stat-row">
        <span className="pill pill--proposal-ready">{completionScore}% ready</span>
        <span className="pill pill--neutral">{project.scopeModules.length} modules</span>
        <span className="pill pill--neutral">{totalTimelineDays} delivery days</span>
        <span className="pill pill--neutral">{snapshots.length} snapshots</span>
      </section>

      <SegmentedTabs
        value={activeTab}
        onChange={(value) => setSearchParams({ tab: value })}
        items={workspaceTabs}
      />

      {activeTab === "discovery" ? (
        <div className="workspace-grid">
          <SectionCard
            title="Project framing"
            eyebrow="Context"
            description="Shape the story before scope and pricing start drifting."
          >
            <div className="form-grid">
              <label className="form-grid__wide">
                Client company
                <input
                  value={client?.company ?? ""}
                  onChange={(event) =>
                    client
                      ? dispatch({
                          type: "client/update",
                          payload: { clientId: client.id, patch: { company: event.target.value } },
                        })
                      : null
                  }
                />
              </label>
              <label>
                Contact
                <input
                  value={client?.name ?? ""}
                  onChange={(event) =>
                    client
                      ? dispatch({
                          type: "client/update",
                          payload: { clientId: client.id, patch: { name: event.target.value } },
                        })
                      : null
                  }
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  value={client?.email ?? ""}
                  onChange={(event) =>
                    client
                      ? dispatch({
                          type: "client/update",
                          payload: { clientId: client.id, patch: { email: event.target.value } },
                        })
                      : null
                  }
                />
              </label>
              <label className="form-grid__wide">
                Project brief
                <textarea
                  rows={3}
                  value={project.brief}
                  onChange={(event) =>
                    updateProject((current) => ({ ...current, brief: event.target.value }))
                  }
                />
              </label>
              <label className="form-grid__wide">
                Discovery summary
                <textarea
                  rows={5}
                  value={project.discovery.summary}
                  onChange={(event) =>
                    updateProject((current) => ({
                      ...current,
                      discovery: { ...current.discovery, summary: event.target.value },
                    }))
                  }
                />
              </label>
            </div>
          </SectionCard>

          <SectionCard
            title="Discovery boards"
            eyebrow="Signal capture"
            description="Capture client goals, audiences, systems, and constraints in structured lists."
          >
            <div className="tag-grid">
              <TagInput
                label="Goals"
                items={project.discovery.goals}
                placeholder="Increase qualified demo calls"
                onChange={(items) =>
                  updateProject((current) => ({
                    ...current,
                    discovery: { ...current.discovery, goals: items },
                  }))
                }
              />
              <TagInput
                label="Audience"
                items={project.discovery.audience}
                placeholder="Startup founders"
                onChange={(items) =>
                  updateProject((current) => ({
                    ...current,
                    discovery: { ...current.discovery, audience: items },
                  }))
                }
              />
              <TagInput
                label="Integrations"
                items={project.discovery.integrations}
                placeholder="Stripe"
                onChange={(items) =>
                  updateProject((current) => ({
                    ...current,
                    discovery: { ...current.discovery, integrations: items },
                  }))
                }
              />
              <TagInput
                label="Constraints"
                items={project.discovery.constraints}
                placeholder="Launch in 4 weeks"
                onChange={(items) =>
                  updateProject((current) => ({
                    ...current,
                    discovery: { ...current.discovery, constraints: items },
                  }))
                }
              />
              <TagInput
                label="Success metrics"
                items={project.discovery.successMetrics}
                placeholder="Proposal turnaround under 24 hours"
                onChange={(items) =>
                  updateProject((current) => ({
                    ...current,
                    discovery: { ...current.discovery, successMetrics: items },
                  }))
                }
              />
              <TagInput
                label="References"
                items={project.discovery.references}
                placeholder="Linear"
                onChange={(items) =>
                  updateProject((current) => ({
                    ...current,
                    discovery: { ...current.discovery, references: items },
                  }))
                }
              />
            </div>
            {template ? (
              <div className="callout">
                <p className="callout__eyebrow">Template prompts</p>
                <ul>
                  {template.discoveryPrompts.map((prompt) => (
                    <li key={prompt}>{prompt}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </SectionCard>
        </div>
      ) : null}

      {activeTab === "scope" ? (
        <div className="workspace-grid">
          <SectionCard
            title="Deliverable stack"
            eyebrow="Scope modules"
            description="Edit the deliverables directly and keep the pricing tiers synced to what is actually included."
          >
            <div className="module-list">
              {project.scopeModules.map((module) => (
                <article key={module.id} className="module-card">
                  <div className="module-card__header">
                    <input
                      value={module.label}
                      onChange={(event) =>
                        commitModules(
                          project.scopeModules.map((entry) =>
                            entry.id === module.id
                              ? { ...entry, label: event.target.value }
                              : entry,
                          ),
                        )
                      }
                    />
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() =>
                        commitModules(project.scopeModules.filter((entry) => entry.id !== module.id))
                      }
                    >
                      Remove
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={module.description}
                    onChange={(event) =>
                      commitModules(
                        project.scopeModules.map((entry) =>
                          entry.id === module.id
                            ? { ...entry, description: event.target.value }
                            : entry,
                        ),
                      )
                    }
                  />
                  <div className="module-card__meta">
                    <label>
                      Category
                      <input
                        value={module.category}
                        onChange={(event) =>
                          commitModules(
                            project.scopeModules.map((entry) =>
                              entry.id === module.id
                                ? { ...entry, category: event.target.value }
                                : entry,
                            ),
                          )
                        }
                      />
                    </label>
                    <label>
                      Complexity
                      <select
                        value={module.complexity}
                        onChange={(event) =>
                          commitModules(
                            project.scopeModules.map((entry) =>
                              entry.id === module.id
                                ? {
                                    ...entry,
                                    complexity: event.target.value as ScopeModule["complexity"],
                                  }
                                : entry,
                            ),
                          )
                        }
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </label>
                    <label>
                      Base hours
                      <input
                        type="number"
                        min={1}
                        value={module.baseHours}
                        onChange={(event) =>
                          commitModules(
                            project.scopeModules.map((entry) =>
                              entry.id === module.id
                                ? { ...entry, baseHours: Number(event.target.value) || 1 }
                                : entry,
                            ),
                          )
                        }
                      />
                    </label>
                  </div>
                </article>
              ))}
            </div>

            <div className="stacked-actions">
              <div className="suggestion-row">
                {availableModules.map((catalogEntry) => (
                  <button
                    key={catalogEntry.label}
                    type="button"
                    className="tag tag--action"
                    onClick={() =>
                      commitModules([
                        ...project.scopeModules,
                        {
                          id: createId("mod"),
                          label: catalogEntry.label,
                          description: catalogEntry.description,
                          category: catalogEntry.category,
                          complexity: catalogEntry.complexity,
                          baseHours: catalogEntry.baseHours,
                          selected: catalogEntry.defaultSelected,
                          notes: "",
                        },
                      ])
                    }
                  >
                    Add {catalogEntry.label}
                  </button>
                ))}
              </div>

              <div className="custom-module-card">
                <h3>Add custom module</h3>
                <div className="form-grid">
                  <label>
                    Label
                    <input
                      value={customModule.label}
                      onChange={(event) =>
                        setCustomModule((current) => ({
                          ...current,
                          label: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    Category
                    <input
                      value={customModule.category}
                      onChange={(event) =>
                        setCustomModule((current) => ({
                          ...current,
                          category: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    Hours
                    <input
                      type="number"
                      min={1}
                      value={customModule.baseHours}
                      onChange={(event) =>
                        setCustomModule((current) => ({
                          ...current,
                          baseHours: Number(event.target.value) || 1,
                        }))
                      }
                    />
                  </label>
                  <label className="form-grid__wide">
                    Description
                    <input
                      value={customModule.description}
                      onChange={(event) =>
                        setCustomModule((current) => ({
                          ...current,
                          description: event.target.value,
                        }))
                      }
                    />
                  </label>
                </div>
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={() => {
                    if (!customModule.label.trim()) {
                      return;
                    }

                    commitModules([
                      ...project.scopeModules,
                      {
                        id: createId("mod"),
                        label: customModule.label,
                        description: customModule.description,
                        category: customModule.category,
                        complexity: "medium",
                        baseHours: customModule.baseHours,
                        selected: true,
                        notes: "",
                      },
                    ]);
                    setCustomModule({
                      label: "",
                      description: "",
                      category: "Custom",
                      baseHours: 8,
                    });
                  }}
                >
                  Add custom module
                </button>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Pricing architecture"
            eyebrow="Offer design"
            description="Treat pricing like product packaging by curating what each tier includes."
          >
            <div className="tier-list">
              {project.pricingTiers.map((tier) => (
                <article key={tier.id} className="tier-card">
                  <div className="tier-card__header">
                    <input
                      value={tier.name}
                      onChange={(event) =>
                        updateProject((current) => ({
                          ...current,
                          pricingTiers: current.pricingTiers.map((entry) =>
                            entry.id === tier.id
                              ? { ...entry, name: event.target.value }
                              : entry,
                          ),
                        }))
                      }
                    />
                    <strong>{formatCurrency(calculateTierPrice(project, tier), project.currency)}</strong>
                  </div>
                  <textarea
                    rows={2}
                    value={tier.summary}
                    onChange={(event) =>
                      updateProject((current) => ({
                        ...current,
                        pricingTiers: current.pricingTiers.map((entry) =>
                          entry.id === tier.id
                            ? { ...entry, summary: event.target.value }
                            : entry,
                        ),
                      }))
                    }
                  />
                  <div className="tier-card__meta">
                    <label>
                      Multiplier
                      <input
                        type="number"
                        step="0.05"
                        min="1"
                        value={tier.multiplier}
                        onChange={(event) =>
                          updateProject((current) => ({
                            ...current,
                            pricingTiers: current.pricingTiers.map((entry) =>
                              entry.id === tier.id
                                ? {
                                    ...entry,
                                    multiplier: Number(event.target.value) || 1,
                                  }
                                : entry,
                            ),
                          }))
                        }
                      />
                    </label>
                    <label>
                      Delivery days
                      <input
                        type="number"
                        min={1}
                        value={tier.deliveryDays}
                        onChange={(event) =>
                          updateProject((current) => ({
                            ...current,
                            pricingTiers: current.pricingTiers.map((entry) =>
                              entry.id === tier.id
                                ? {
                                    ...entry,
                                    deliveryDays: Number(event.target.value) || 1,
                                  }
                                : entry,
                            ),
                          }))
                        }
                      />
                    </label>
                    <span>{calculateTierHours(project, tier)} hours</span>
                  </div>
                  <div className="checkbox-grid">
                    {project.scopeModules.map((module) => {
                      const checked = tier.includedModuleIds.includes(module.id);
                      return (
                        <label key={module.id} className="checkbox-chip">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              updateProject((current) => ({
                                ...current,
                                pricingTiers: current.pricingTiers.map((entry) =>
                                  entry.id === tier.id
                                    ? {
                                        ...entry,
                                        includedModuleIds: checked
                                          ? entry.includedModuleIds.filter((id) => id !== module.id)
                                          : [...entry.includedModuleIds, module.id],
                                      }
                                    : entry,
                                ),
                              }))
                            }
                          />
                          <span>{module.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </article>
              ))}
            </div>
          </SectionCard>
        </div>
      ) : null}

      {activeTab === "plan" ? (
        <div className="workspace-grid">
          <SectionCard
            title="Milestone planner"
            eyebrow="Delivery sequence"
            description="Keep the operational side of the proposal visible while you scope."
          >
            <div className="module-list">
              {project.milestones.map((milestone) => (
                <article key={milestone.id} className="module-card">
                  <div className="module-card__header">
                    <input
                      value={milestone.title}
                      onChange={(event) =>
                        updateProject((current) => ({
                          ...current,
                          milestones: current.milestones.map((entry) =>
                            entry.id === milestone.id
                              ? { ...entry, title: event.target.value }
                              : entry,
                          ),
                        }))
                      }
                    />
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() =>
                        updateProject((current) => ({
                          ...current,
                          milestones: current.milestones.filter((entry) => entry.id !== milestone.id),
                        }))
                      }
                    >
                      Remove
                    </button>
                  </div>
                  <input
                    value={milestone.deliverable}
                    onChange={(event) =>
                      updateProject((current) => ({
                        ...current,
                        milestones: current.milestones.map((entry) =>
                          entry.id === milestone.id
                            ? { ...entry, deliverable: event.target.value }
                            : entry,
                        ),
                      }))
                    }
                  />
                  <div className="module-card__meta">
                    <label>
                      Days
                      <input
                        type="number"
                        min={1}
                        value={milestone.days}
                        onChange={(event) =>
                          updateProject((current) => ({
                            ...current,
                            milestones: current.milestones.map((entry) =>
                              entry.id === milestone.id
                                ? { ...entry, days: Number(event.target.value) || 1 }
                                : entry,
                            ),
                          }))
                        }
                      />
                    </label>
                    <label>
                      Status
                      <select
                        value={milestone.status}
                        onChange={(event) =>
                          updateProject((current) => ({
                            ...current,
                            milestones: current.milestones.map((entry) =>
                              entry.id === milestone.id
                                ? {
                                    ...entry,
                                    status: event.target.value as typeof milestone.status,
                                  }
                                : entry,
                            ),
                          }))
                        }
                      >
                        <option value="planned">Planned</option>
                        <option value="active">Active</option>
                        <option value="done">Done</option>
                      </select>
                    </label>
                  </div>
                </article>
              ))}
            </div>
            <div className="custom-module-card">
              <h3>Add milestone</h3>
              <div className="form-grid">
                <label>
                  Title
                  <input
                    value={newMilestone.title}
                    onChange={(event) =>
                      setNewMilestone((current) => ({
                        ...current,
                        title: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  Deliverable
                  <input
                    value={newMilestone.deliverable}
                    onChange={(event) =>
                      setNewMilestone((current) => ({
                        ...current,
                        deliverable: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  Days
                  <input
                    type="number"
                    min={1}
                    value={newMilestone.days}
                    onChange={(event) =>
                      setNewMilestone((current) => ({
                        ...current,
                        days: Number(event.target.value) || 1,
                      }))
                    }
                  />
                </label>
              </div>
              <button
                type="button"
                className="button button--secondary"
                onClick={() => {
                  if (!newMilestone.title.trim()) {
                    return;
                  }

                  updateProject((current) => ({
                    ...current,
                    milestones: [
                      ...current.milestones,
                      {
                        id: createId("mile"),
                        title: newMilestone.title,
                        deliverable: newMilestone.deliverable,
                        days: newMilestone.days,
                        status: "planned",
                      },
                    ],
                  }));
                  setNewMilestone({ title: "", deliverable: "", days: 3 });
                }}
              >
                Add milestone
              </button>
            </div>
          </SectionCard>

          <SectionCard
            title="Risk board"
            eyebrow="Scope safety"
            description="Make the proposal feel experienced by naming delivery risks and responses upfront."
          >
            <div className="risk-list">
              {project.risks.map((risk) => (
                <article key={risk.id} className="risk-card">
                  <div className="module-card__header">
                    <input
                      value={risk.label}
                      onChange={(event) =>
                        updateProject((current) => ({
                          ...current,
                          risks: current.risks.map((entry) =>
                            entry.id === risk.id
                              ? { ...entry, label: event.target.value }
                              : entry,
                          ),
                        }))
                      }
                    />
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() =>
                        updateProject((current) => ({
                          ...current,
                          risks: current.risks.filter((entry) => entry.id !== risk.id),
                        }))
                      }
                    >
                      Remove
                    </button>
                  </div>
                  <div className="module-card__meta">
                    <label>
                      Severity
                      <select
                        value={risk.severity}
                        onChange={(event) =>
                          updateProject((current) => ({
                            ...current,
                            risks: current.risks.map((entry) =>
                              entry.id === risk.id
                                ? {
                                    ...entry,
                                    severity: event.target.value as typeof risk.severity,
                                  }
                                : entry,
                            ),
                          }))
                        }
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </label>
                    <label className="form-grid__wide">
                      Mitigation
                      <input
                        value={risk.mitigation}
                        onChange={(event) =>
                          updateProject((current) => ({
                            ...current,
                            risks: current.risks.map((entry) =>
                              entry.id === risk.id
                                ? { ...entry, mitigation: event.target.value }
                                : entry,
                            ),
                          }))
                        }
                      />
                    </label>
                  </div>
                </article>
              ))}
            </div>
            <div className="custom-module-card">
              <h3>Add risk</h3>
              <div className="form-grid">
                <label>
                  Risk
                  <input
                    value={newRisk.label}
                    onChange={(event) =>
                      setNewRisk((current) => ({ ...current, label: event.target.value }))
                    }
                  />
                </label>
                <label className="form-grid__wide">
                  Mitigation
                  <input
                    value={newRisk.mitigation}
                    onChange={(event) =>
                      setNewRisk((current) => ({
                        ...current,
                        mitigation: event.target.value,
                      }))
                    }
                  />
                </label>
              </div>
              <button
                type="button"
                className="button button--secondary"
                onClick={() => {
                  if (!newRisk.label.trim()) {
                    return;
                  }

                  updateProject((current) => ({
                    ...current,
                    risks: [
                      ...current.risks,
                      {
                        id: createId("risk"),
                        label: newRisk.label,
                        mitigation: newRisk.mitigation,
                        severity: "medium",
                      },
                    ],
                  }));
                  setNewRisk({ label: "", mitigation: "" });
                }}
              >
                Add risk
              </button>
            </div>
          </SectionCard>
        </div>
      ) : null}

      {activeTab === "proposal" ? (
        <div className="workspace-grid">
          <SectionCard
            title="Proposal preview"
            eyebrow="Client mode"
            description="A presentation layer that turns structured scope data into something client-facing."
          >
            <ProposalPreview project={project} client={client} />
          </SectionCard>

          <SectionCard
            title="Snapshot history"
            eyebrow="Version log"
            description="Use snapshots to save stable versions before major proposal changes."
          >
            <div className="activity-list">
              {snapshots.map((snapshot) => (
                <article key={snapshot.id} className="activity-item">
                  <div>
                    <p>{snapshot.name}</p>
                    <span>{snapshot.summary}</span>
                  </div>
                  <small>{formatDate(snapshot.capturedAt)}</small>
                </article>
              ))}
              {snapshots.length === 0 ? (
                <p className="inline-note">No snapshots yet. Capture one before making major edits.</p>
              ) : null}
            </div>
          </SectionCard>
        </div>
      ) : null}
    </div>
  );
}
