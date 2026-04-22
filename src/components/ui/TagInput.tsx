import { useId, useState } from "react";

interface TagInputProps {
  label: string;
  items: string[];
  placeholder: string;
  onChange: (nextItems: string[]) => void;
}

export function TagInput({ label, items, placeholder, onChange }: TagInputProps) {
  const [draft, setDraft] = useState("");
  const inputId = useId();

  const addItem = () => {
    const value = draft.trim();
    if (!value || items.includes(value)) {
      setDraft("");
      return;
    }

    onChange([...items, value]);
    setDraft("");
  };

  return (
    <div className="tag-input">
      <label htmlFor={inputId}>{label}</label>
      <div className="tag-input__row">
        <input
          id={inputId}
          value={draft}
          placeholder={placeholder}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addItem();
            }
          }}
        />
        <button type="button" className="button button--secondary" onClick={addItem}>
          Add
        </button>
      </div>
      <div className="tag-list">
        {items.map((item) => (
          <button
            key={item}
            type="button"
            className="tag"
            onClick={() => onChange(items.filter((entry) => entry !== item))}
            title="Remove item"
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
