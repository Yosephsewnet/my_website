import { templateCatalog } from "./catalog";
import { createCollection, nowIso, upsertEntity } from "./collections";
import { createClient, createProjectFromTemplate, createId } from "./project-factory";
import type { AppState, ProjectSnapshot } from "../types/domain";

export function seedAppState(): AppState {
  const demoClient = createClient({
    clientId: "cli_demo_nexa",
    company: "Nexa Studio",
    contactName: "Amina Yusuf",
    email: "amina@nexa.example",
    stage: "proposal",
  });

  const demoProject = {
    ...createProjectFromTemplate({
      projectId: "prj_demo_nexa",
      clientId: demoClient.id,
      templateId: "tmpl_launch_sprint",
      name: "Nexa Studio Repositioning",
      brief:
        "Turn fragmented service notes into a tighter positioning story, proposal engine, and launch plan.",
      stage: "proposal",
    }),
    discovery: {
      summary:
        "Nexa wants a tighter narrative, faster lead qualification, and proposals that feel premium instead of improvised.",
      goals: ["Increase qualified inquiries", "Reduce back-and-forth during scoping"],
      audience: ["Startup founders", "Operations leads"],
      integrations: ["Calendly", "Slack", "Stripe"],
      constraints: ["Launch within 4 weeks", "Minimal revision loops"],
      successMetrics: ["3 new qualified leads per week", "Proposal turnaround under 24 hours"],
      references: ["Linear", "Pitch", "Notion AI"],
    },
  };

  const secondClient = createClient({
    clientId: "cli_demo_tela",
    company: "Tela House",
    contactName: "Jonah Bekele",
    email: "jonah@tela.example",
    stage: "discovery",
  });

  const secondProject = {
    ...createProjectFromTemplate({
      projectId: "prj_demo_tela",
      clientId: secondClient.id,
      templateId: "tmpl_member_hub",
      name: "Tela House Member Hub",
      brief: "Build a membership-first experience with a credible launch proposal and rollout plan.",
      stage: "discovery",
    }),
    discovery: {
      summary:
        "Tela House needs a member experience that feels curated, handles payments cleanly, and gives the team an internal view of growth.",
      goals: ["Sell memberships", "Simplify onboarding"],
      audience: ["Design community members", "Program leads"],
      integrations: ["Stripe", "ConvertKit"],
      constraints: ["Small internal team", "Need reusable content blocks"],
      successMetrics: ["50 paid members in first quarter", "Shorter onboarding time"],
      references: ["Superhuman", "Memberstack", "Contra"],
    },
  };

  const snapshot: ProjectSnapshot = {
    id: createId("snap"),
    projectId: demoProject.id,
    name: "Client-ready proposal",
    summary: "Balanced offer with clear launch path and scoped modules.",
    capturedAt: nowIso(),
    project: demoProject,
  };

  const snapshotCollection = createCollection([snapshot]);
  const projects = upsertEntity(
    createCollection([secondProject]),
    {
      ...demoProject,
      snapshotIds: [snapshot.id],
    },
  );

  return {
    meta: {
      schemaVersion: 1,
      lastOpenedProjectId: demoProject.id,
      lastSyncedAt: nowIso(),
    },
    clients: createCollection([demoClient, secondClient]),
    projects,
    templates: createCollection(templateCatalog),
    snapshots: snapshotCollection,
    preferences: {
      currency: "USD",
      compactMode: false,
      emphasizeMotion: true,
    },
  };
}
