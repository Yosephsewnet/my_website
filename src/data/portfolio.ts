import type {
  ProcessPillar,
  ProjectItem,
  ServiceItem,
  StatItem,
  TimelineItem,
} from "../types/portfolio";

export const navLinks = [
  { href: "#about", label: "About" },
  { href: "#services", label: "Services" },
  { href: "#work", label: "Work" },
  { href: "#lab", label: "Fit Desk" },
  { href: "#contact", label: "Contact" },
] as const;

export const statHighlights: StatItem[] = [
  {
    value: "3rd Year",
    label: "Software engineering student",
    note: "Still learning deeply while shipping real frontend work",
  },
  {
    value: "React",
    label: "Primary frontend stack",
    note: "Modern component systems, routing, state, and responsive UI",
  },
  {
    value: "Local-first",
    label: "Structured persistence",
    note: "Useful for demos, MVPs, and no-database product prototypes",
  },
];

export const services: ServiceItem[] = [
  {
    title: "Portfolio and personal brand sites",
    body: "Bold, polished sites for students, freelancers, or creators who need stronger first impressions and better conversion.",
    stack: "React, responsive UI, motion, storytelling",
  },
  {
    title: "SaaS-like frontend prototypes",
    body: "Interactive product concepts with dashboards, settings, filters, and local-first behavior before a real backend exists.",
    stack: "React, TypeScript, localStorage, reusable components",
  },
  {
    title: "Frontend redesigns for client work",
    body: "Cleaner layouts, stronger information hierarchy, and more trustworthy visual systems for existing products or business sites.",
    stack: "UI refinement, conversion-focused design, component cleanup",
  },
];

export const processPillars: ProcessPillar[] = [
  {
    index: "01",
    title: "Functionality",
    body: "I start with the real problem, user flow, and what success should look like before touching visuals.",
  },
  {
    index: "02",
    title: "Features",
    body: "I separate core features from advanced polish so the project can ship in layers without losing quality.",
  },
  {
    index: "03",
    title: "Architecture",
    body: "I think in components, state boundaries, reusable utilities, and data models that can grow into a fuller product.",
  },
  {
    index: "04",
    title: "UI and UX",
    body: "The interface should feel clear, intentional, fast, and memorable on both desktop and mobile.",
  },
  {
    index: "05",
    title: "Implementation",
    body: "I like step-by-step delivery: scaffold, core flows, persistence, polish, then testing and deployment.",
  },
];

export const featuredProjects: ProjectItem[] = [
  {
    name: "ScopeForge Studio",
    year: "2026",
    category: "product",
    summary: "A local-first SaaS concept that turns vague client requests into scoped deliverables, pricing tiers, and proposal-ready workspaces.",
    stack: "React, TypeScript, localStorage, modular state",
    outcome: "Shows product thinking, structured persistence, and dashboard UX",
    highlights: [
      "Split data into reusable collections instead of one large storage blob",
      "Used client-ready proposal previews and saved snapshots",
      "Designed like a real tool rather than a student exercise",
    ],
  },
  {
    name: "OrbitOps Console",
    year: "2026",
    category: "frontend",
    summary: "An internal operations dashboard concept focused on workflow visibility, metrics cards, and clean task monitoring.",
    stack: "React, chart-ready layout patterns, responsive dashboard design",
    outcome: "Demonstrates confidence with admin UI, hierarchy, and scalable component design",
    highlights: [
      "Created reusable KPI cards, activity feeds, and workspace layouts",
      "Focused on readability and speed over decoration",
      "Planned as a backend-ready interface from the start",
    ],
  },
  {
    name: "StudioLift Rebrand Site",
    year: "2025",
    category: "freelance",
    summary: "A client-style marketing site with stronger service framing, improved CTAs, and a more premium presentation layer.",
    stack: "React, landing page architecture, responsive content sections",
    outcome: "Built to improve trust and lead conversion for service-based brands",
    highlights: [
      "Used better section sequencing to guide users toward inquiry",
      "Improved visual contrast, spacing rhythm, and mobile readability",
      "Combined storytelling with performance-conscious frontend structure",
    ],
  },
  {
    name: "Creator Portfolio Rebuild",
    year: "2025",
    category: "frontend",
    summary: "A high-contrast portfolio with project filters, theme persistence, and sharper case-study presentation.",
    stack: "React, CSS system design, localStorage preferences",
    outcome: "Proves I can turn a personal site into a product-like experience",
    highlights: [
      "Added remembered theme and interaction state",
      "Organized content so recruiters can scan quickly",
      "Balanced personality with professional clarity",
    ],
  },
];

export const collaborationOptions = {
  projectType: {
    saas: "SaaS dashboard",
    website: "Business website",
    portfolio: "Personal portfolio",
    internal: "Internal tool",
  },
  timeline: {
    fast: "Fast sprint",
    balanced: "Balanced build",
    deep: "Deep product pass",
  },
  focus: {
    leads: "More leads",
    ux: "Better UX",
    mvp: "MVP delivery",
    brand: "Brand refresh",
  },
} as const;

export const skillGroups = [
  {
    title: "Frontend",
    items: ["React", "TypeScript", "JavaScript", "Responsive CSS", "Component systems"],
  },
  {
    title: "Workflow",
    items: ["UI architecture", "Local-first persistence", "Reusable layouts", "Product planning"],
  },
  {
    title: "Support stack",
    items: ["Vite", "Git", "Node.js basics", "Figma handoff thinking", "Clean project structure"],
  },
] as const;

export const timelineItems: TimelineItem[] = [
  {
    period: "Now",
    title: "3rd-year software engineering student",
    body: "Deepening software fundamentals while turning coursework into stronger frontend execution and portfolio projects.",
  },
  {
    period: "Current focus",
    title: "Freelance web developer",
    body: "Designing and building cleaner React interfaces for people who need trust, clarity, and better presentation online.",
  },
  {
    period: "Next step",
    title: "Open to internships and serious freelance work",
    body: "Especially opportunities involving frontend engineering, product UI, dashboards, and modern web experiences.",
  },
];

export const typeLabels = {
  all: "All",
  product: "Product concept",
  freelance: "Freelance style",
  frontend: "Frontend build",
} as const;
