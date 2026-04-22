import { useEffect, useState } from "react";
import type { PortfolioPreferences } from "../types/portfolio";

const STORAGE_KEY = "yosef-portfolio:preferences";

const defaultPreferences: PortfolioPreferences = {
  theme: "dark",
  projectFilter: "all",
  collaborationBrief: {
    projectType: "website",
    timeline: "balanced",
    focus: "ux",
  },
};

function loadPreferences(): PortfolioPreferences {
  if (typeof window === "undefined") {
    return defaultPreferences;
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return defaultPreferences;
  }

  try {
    const parsed = JSON.parse(stored) as Partial<PortfolioPreferences>;
    return {
      theme: parsed.theme ?? defaultPreferences.theme,
      projectFilter: parsed.projectFilter ?? defaultPreferences.projectFilter,
      collaborationBrief: {
        projectType:
          parsed.collaborationBrief?.projectType ??
          defaultPreferences.collaborationBrief.projectType,
        timeline:
          parsed.collaborationBrief?.timeline ??
          defaultPreferences.collaborationBrief.timeline,
        focus:
          parsed.collaborationBrief?.focus ??
          defaultPreferences.collaborationBrief.focus,
      },
    };
  } catch {
    return defaultPreferences;
  }
}

export function usePortfolioPreferences() {
  const [preferences, setPreferences] = useState<PortfolioPreferences>(loadPreferences);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  }, [preferences]);

  const updatePreferences = (patch: Partial<PortfolioPreferences>) => {
    setPreferences((current) => ({
      ...current,
      ...patch,
    }));
  };

  return {
    preferences,
    updatePreferences,
  };
}
