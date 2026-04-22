export type ThemeMode = "dark" | "light";
export type ProjectCategory = "all" | "product" | "freelance" | "frontend";
export type ProjectType = "saas" | "website" | "portfolio" | "internal";
export type ProjectTimeline = "fast" | "balanced" | "deep";
export type ProjectFocus = "leads" | "ux" | "mvp" | "brand";

export interface CollaborationBrief {
  projectType: ProjectType;
  timeline: ProjectTimeline;
  focus: ProjectFocus;
}

export interface PortfolioPreferences {
  theme: ThemeMode;
  projectFilter: ProjectCategory;
  collaborationBrief: CollaborationBrief;
}

export interface InquiryFormState {
  name: string;
  email: string;
  company: string;
  project: string;
}

export interface ProjectItem {
  name: string;
  year: string;
  category: Exclude<ProjectCategory, "all">;
  summary: string;
  stack: string;
  outcome: string;
  highlights: string[];
}

export interface ServiceItem {
  title: string;
  body: string;
  stack: string;
}

export interface StatItem {
  value: string;
  label: string;
  note: string;
}

export interface TimelineItem {
  period: string;
  title: string;
  body: string;
}

export interface ProcessPillar {
  index: string;
  title: string;
  body: string;
}
