import { useDeferredValue, useEffect, useEffectEvent, useState } from "react";

export interface CommandAction {
  id: string;
  label: string;
  subtitle: string;
  hotkey?: string;
  onSelect: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  actions: CommandAction[];
}

export function CommandPalette({
  open,
  onOpenChange,
  actions,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const visibleActions = actions.filter((action) => {
    const content = `${action.label} ${action.subtitle}`.toLowerCase();
    return content.includes(deferredQuery.toLowerCase());
  });

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const wantsPalette =
      (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
    if (wantsPalette) {
      event.preventDefault();
      onOpenChange(!open);
    }

    if (event.key === "Escape") {
      onOpenChange(false);
    }
  });

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown]);

  useEffect(() => {
    if (!open) {
      setQuery("");
    }
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <div className="palette-backdrop" onClick={() => onOpenChange(false)}>
      <div
        className="palette"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Quick actions"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const firstAction = visibleActions[0];
            if (!firstAction) {
              return;
            }

            firstAction.onSelect();
            onOpenChange(false);
          }}
        >
          <input
            autoFocus
            value={query}
            placeholder="Jump to a page, create a snapshot, toggle compact mode..."
            onChange={(event) => setQuery(event.target.value)}
          />
        </form>
        <div className="palette__results">
          {visibleActions.map((action) => (
            <button
              key={action.id}
              type="button"
              className="palette__action"
              onClick={() => {
                action.onSelect();
                onOpenChange(false);
              }}
            >
              <div>
                <strong>{action.label}</strong>
                <span>{action.subtitle}</span>
              </div>
              {action.hotkey ? <kbd>{action.hotkey}</kbd> : null}
            </button>
          ))}
          {visibleActions.length === 0 ? (
            <p className="palette__empty">No commands match that search yet.</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
