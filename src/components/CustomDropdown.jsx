import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';
import { theme } from '../theme';

export function CustomDropdown({
  value = '',
  onChange,
  options = [],
  placeholder = 'Select...',
  required = false,
  disabled = false,
  className = '',
  triggerClassName = '',
  allowCustom = true,
  searchable = true,
  showChevron = true,
  portal = false,
  name,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value || '');
  const [isTyping, setIsTyping] = useState(false);
  const [portalCoords, setPortalCoords] = useState(null);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const inputRef = useRef(null);

  const computePortalCoords = () => {
    const el = triggerRef.current || containerRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const menuEstimatedHeight = 230;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < menuEstimatedHeight && rect.top > menuEstimatedHeight;
    const minW = Math.max(rect.width, 150);
    const clampedLeft = Math.min(rect.left, Math.max(8, window.innerWidth - minW - 12));
    return {
      left: clampedLeft,
      top: openUpward ? undefined : rect.bottom + 6,
      bottom: openUpward ? window.innerHeight - rect.top + 6 : undefined,
      minWidth: minW,
    };
  };

  // Sync internal input value with external value
  useEffect(() => {
    setInputValue(value || '');
    setIsTyping(false);
  }, [value]);

  // Keep portal coordinates anchored on scroll/resize
  useEffect(() => {
    if (!portal || !isOpen) return;

    const updateCoords = () => {
      const next = computePortalCoords();
      if (next) setPortalCoords(next);
    };

    updateCoords();
    window.addEventListener('resize', updateCoords);
    window.addEventListener('scroll', updateCoords, true);
    return () => {
      window.removeEventListener('resize', updateCoords);
      window.removeEventListener('scroll', updateCoords, true);
    };
  }, [portal, isOpen]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      const clickedTrigger = containerRef.current && containerRef.current.contains(e.target);
      const clickedMenu = menuRef.current && menuRef.current.contains(e.target);
      if (!clickedTrigger && !clickedMenu) {
        setIsOpen(false);
        setIsTyping(false);
        if (allowCustom && searchable && inputValue.trim() && inputValue.trim() !== (value || '')) {
          if (onChange) onChange(inputValue.trim());
        } else {
          setInputValue(value || '');
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, inputValue, value, onChange, allowCustom, searchable]);

  // Normalize options array
  const normalizedOptions = options.map((opt) =>
    typeof opt === 'string' ? { label: opt, value: opt } : opt
  );

  // Find display label when non-searchable (e.g. "All" -> "All Categories")
  const selectedOption = normalizedOptions.find(
    (opt) => opt.value.toLowerCase() === (value || '').toLowerCase()
  );
  const displayValue = !searchable && selectedOption ? selectedOption.label : inputValue;

  // If user is actively typing a different query, filter options; otherwise show ALL data
  const filteredOptions =
    searchable &&
    isTyping &&
    inputValue.trim() &&
    inputValue.trim().toLowerCase() !== (value || '').toLowerCase()
      ? normalizedOptions.filter((opt) =>
          opt.label.toLowerCase().includes(inputValue.toLowerCase().trim())
        )
      : normalizedOptions;

  const handleSelect = (val) => {
    setInputValue(val);
    setIsTyping(false);
    if (onChange) onChange(val);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative ${className || 'w-full'}`}>
      {/* Trigger Box */}
      <div
        ref={triggerRef}
        onClick={() => {
          if (disabled) return;
          const next = !isOpen;
          if (next && portal) {
            setPortalCoords(computePortalCoords());
          }
          setIsOpen(next);
          setIsTyping(false);
          if (next && searchable && inputRef.current) {
            inputRef.current.focus();
          }
        }}
        className={`${theme.dropdown.triggerBase} ${
          isOpen ? theme.dropdown.triggerOpen : theme.dropdown.triggerIdle
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${triggerClassName}`}
      >
        {searchable ? (
          <input
            ref={inputRef}
            type="text"
            name={name}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-autocomplete="none"
            data-form-type="other"
            data-lpignore="true"
            required={required && !value}
            value={inputValue}
            placeholder={placeholder}
            disabled={disabled}
            onChange={(e) => {
              const newVal = e.target.value;
              setInputValue(newVal);
              setIsTyping(true);
              if (!isOpen) setIsOpen(true);
              if (allowCustom && onChange) {
                onChange(newVal);
              }
            }}
            onFocus={() => {
              setIsOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (filteredOptions.length > 0) {
                  handleSelect(filteredOptions[0].value);
                } else if (allowCustom && inputValue.trim()) {
                  handleSelect(inputValue.trim());
                }
              } else if (e.key === 'Escape') {
                setIsOpen(false);
                setIsTyping(false);
                setInputValue(value || '');
              }
            }}
            style={{ backgroundColor: 'transparent' }}
            className="w-full bg-transparent custom-dropdown-input outline-none border-none p-0 text-sm text-[#12100D] font-medium placeholder-[#6E5D47]/70 cursor-pointer"
          />
        ) : (
          <span className={`truncate font-medium ${showChevron ? '' : 'mx-auto'}`}>
            {displayValue || <span className="text-[#6E5D47]/70">{placeholder}</span>}
          </span>
        )}

        {showChevron && (
          <div className="flex items-center shrink-0">
            <ChevronDown
              className={`w-4 h-4 text-[#8B5E0B] stroke-[2] transition-transform duration-200 ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          </div>
        )}
      </div>

      {/* Floating Options Menu */}
      {isOpen && (!portal || portalCoords) && (() => {
        const menuEl = (
          <div
            ref={menuRef}
            style={
              portal && portalCoords
                ? {
                    position: 'fixed',
                    top: portalCoords.top,
                    bottom: portalCoords.bottom,
                    left: portalCoords.left,
                    minWidth: portalCoords.minWidth,
                    zIndex: 9999,
                  }
                : undefined
            }
            className={`${
              portal ? theme.dropdown.menuPortal : theme.dropdown.menuInline
            }`}
          >
            <div className={theme.dropdown.menuList}>
              {filteredOptions.length === 0 ? (
                <div className="px-3 py-2.5 text-xs text-[#6E5D47]">
                  {allowCustom && inputValue.trim() ? (
                    <span>
                      Press Enter to use "<strong>{inputValue.trim()}</strong>"
                    </span>
                  ) : (
                    'No options available'
                  )}
                </div>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = (value || '').toLowerCase() === opt.value.toLowerCase();
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelect(opt.value)}
                      className={`${theme.dropdown.optionBase} ${
                        isSelected ? theme.dropdown.optionActive : theme.dropdown.optionIdle
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        );

        return portal && typeof document !== 'undefined'
          ? createPortal(menuEl, document.body)
          : menuEl;
      })()}
    </div>
  );
}

export default CustomDropdown;
