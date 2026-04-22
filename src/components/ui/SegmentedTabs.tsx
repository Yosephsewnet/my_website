import type { WorkspaceTab } from "../../types/domain";

interface SegmentedTabsProps {
  value: WorkspaceTab;
  onChange: (value: WorkspaceTab) => void;
  items: Array<{ id: WorkspaceTab; label: string }>;
}

export function SegmentedTabs({ value, onChange, items }: SegmentedTabsProps) {
  return (
    <div className="segmented-tabs" role="tablist" aria-label="Workspace sections">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={value === item.id ? "is-active" : ""}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
