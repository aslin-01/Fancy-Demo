import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { theme } from "@/theme";

/**
 * Searchable suggestion dropdown input matching site form tokens.
 * Allows selecting from filtered suggestions or entering custom text.
 */
export function SuggestionInput({
  label,
  value = "",
  onChange,
  onSelect,
  options = [],
  placeholder = "",
  error = "",
  emptyText = "No matching suggestions — type custom name",
  autoComplete = "off",
}) {
  const [open, setOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const containerRef = useRef(null);

  const normalizedOptions = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === "string" ? { value: opt, label: opt } : opt
      ),
    [options]
  );

  const filtered = useMemo(() => {
    const query = String(value || "").trim().toLowerCase();
    if (!query) return normalizedOptions;
    const startsWith = [];
    const contains = [];
    for (const item of normalizedOptions) {
      const target = String(item.label || "").toLowerCase();
      if (target.startsWith(query)) startsWith.push(item);
      else if (target.includes(query)) contains.push(item);
    }
    return [...startsWith, ...contains];
  }, [normalizedOptions, value]);

  useEffect(() => {
    setHighlightIndex(0);
  }, [value, open]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [open]);

  const handleChoose = (item) => {
    if (onSelect) {
      onSelect(item);
    } else if (onChange) {
      onChange({ target: { value: item.value } });
    }
    setOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setOpen(true);
      return;
    }
    if (!open) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filtered.length > 0) {
        setHighlightIndex((i) => (i + 1) % filtered.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length > 0) {
        setHighlightIndex((i) => (i - 1 + filtered.length) % filtered.length);
      }
    } else if (e.key === "Enter" && filtered[highlightIndex]) {
      e.preventDefault();
      handleChoose(filtered[highlightIndex]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <label className={theme.forms.label}>{label}</label>
      <div className="relative mt-1.5">
        <input
          type="text"
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange?.(e);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-autocomplete="list"
          aria-expanded={open}
          className={`${error ? theme.forms.inputError : theme.forms.input} pr-9`}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Toggle ${label} suggestions`}
          onClick={() => setOpen((v) => !v)}
          className="absolute inset-y-0 right-0 flex items-center px-2.5 text-muted-foreground hover:text-[#B87D14] cursor-pointer"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-150 ${
              open ? "rotate-180 text-[#B87D14]" : ""
            }`}
          />
        </button>

        {open && (
          <ul
            role="listbox"
            className="absolute left-0 right-0 top-full z-30 mt-1 max-h-56 overflow-y-auto rounded-md border border-[#E6D5B8] bg-white py-1 shadow-lg"
          >
            {filtered.length > 0 ? (
              filtered.slice(0, 60).map((item, idx) => {
                const isSelected =
                  String(value || "").trim().toLowerCase() ===
                  String(item.value).toLowerCase();
                const isHighlighted = idx === highlightIndex;
                return (
                  <li key={`${item.value}-${item.meta || idx}`}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleChoose(item)}
                      onMouseEnter={() => setHighlightIndex(idx)}
                      className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#FAF7F2] font-semibold text-[#8B5E0B]"
                          : isHighlighted
                            ? "bg-[#FAF7F2] text-[#12100D]"
                            : "text-foreground hover:bg-[#FAF7F2]"
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      <span className="flex shrink-0 items-center gap-1.5">
                        {item.meta && (
                          <span className="text-[11px] text-muted-foreground">
                            {item.meta}
                          </span>
                        )}
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 text-[#B87D14]" />
                        )}
                      </span>
                    </button>
                  </li>
                );
              })
            ) : (
              <li className="px-3 py-2.5 text-xs text-muted-foreground">
                {emptyText}
              </li>
            )}
          </ul>
        )}
      </div>
      {error && <p className={theme.forms.errorText}>{error}</p>}
    </div>
  );
}

export default SuggestionInput;
