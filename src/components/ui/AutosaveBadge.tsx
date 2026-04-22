import type { SaveStatus } from "../../types/domain";

const statusLabel: Record<SaveStatus, string> = {
  saved: "All changes saved",
  saving: "Saving locally...",
  error: "Save error",
};

export function AutosaveBadge({ status }: { status: SaveStatus }) {
  return (
    <div className={`autosave-badge autosave-badge--${status}`}>
      <span className="autosave-badge__dot" />
      <span>{statusLabel[status]}</span>
    </div>
  );
}
