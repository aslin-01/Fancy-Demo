import React, { useState, useRef, useEffect } from 'react';
import { CalendarDays as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { theme } from '../theme';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function formatYMD(date) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function parseYMD(value) {
  if (!value) return null;
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

/** Flat Heritage Gold calendar popover filter supporting single-date selection. */
export function CalendarPicker({
  value = '',
  onChange,
  placeholder = 'dd/mm/yyyy',
  className = '',
}) {
  const initialDate = parseYMD(value) || new Date();
  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const containerRef = useRef(null);

  useEffect(() => {
    const parsed = parseYMD(value);
    if (parsed) {
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const todayYMD = formatYMD(new Date());
  const selectedObj = parseYMD(value);
  const displayLabel = selectedObj
    ? `${String(selectedObj.getDate()).padStart(2, '0')}/${String(
        selectedObj.getMonth() + 1
      ).padStart(2, '0')}/${selectedObj.getFullYear()}`
    : '';

  const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectDay = (day) => {
    const picked = formatYMD(new Date(viewYear, viewMonth, day));
    if (onChange) onChange(picked);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Trigger (Calendar format + right-corner icon) */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`${theme.calendar.trigger} ${
          isOpen ? theme.dropdown.triggerOpen : theme.dropdown.triggerIdle
        }`}
      >
        <span
          className={`truncate tabular-nums tracking-wide ${
            displayLabel ? 'text-[#12100D] font-semibold' : 'text-[#6E5D47]/80'
          }`}
        >
          {displayLabel || placeholder}
        </span>

        <span className="flex items-center gap-1.5 shrink-0">
          {value && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Clear date filter"
              onClick={(e) => {
                e.stopPropagation();
                if (onChange) onChange('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  if (onChange) onChange('');
                }
              }}
              className="p-0.5 rounded-full text-[#6E5D47] hover:text-[#12100D] hover:bg-[#FAF7F2] transition-colors"
            >
              <X className="w-3 h-3" />
            </span>
          )}
          <CalendarIcon className="w-4 h-4 text-[#8B5E0B]" />
        </span>
      </button>

      {/* Calendar Popover */}
      {isOpen && (
        <div className={theme.calendar.popover}>
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={handlePrevMonth}
              className={theme.calendar.navBtn}
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-[#12100D] tracking-wide">
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              className={theme.calendar.navBtn}
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
            {WEEKDAYS.map((day) => (
              <span key={day} className="text-[11px] font-semibold text-[#6E5D47] py-1">
                {day}
              </span>
            ))}
          </div>

          {/* Days Grid (Round Circles + #8B5E0B Active) */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <span key={`empty-${i}`} className="h-8" />
            ))}
            {Array.from({ length: daysInMonth }, (_, idx) => {
              const day = idx + 1;
              const ymd = formatYMD(new Date(viewYear, viewMonth, day));
              const isSelected = value === ymd;
              const isToday = todayYMD === ymd;

              return (
                <div key={ymd} className="flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => selectDay(day)}
                    className={`${theme.calendar.dayBase} ${
                      isSelected
                        ? theme.calendar.dayActive
                        : isToday
                        ? theme.calendar.dayToday
                        : theme.calendar.dayIdle
                    }`}
                  >
                    {day}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Footer Shortcuts */}
          <div className="mt-3 pt-2.5 border-t border-[#E6D5B8]/80 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                setViewYear(now.getFullYear());
                setViewMonth(now.getMonth());
                if (onChange) onChange(formatYMD(now));
                setIsOpen(false);
              }}
              className="text-[11px] font-semibold text-[#8B5E0B] hover:underline cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => {
                if (onChange) onChange('');
                setIsOpen(false);
              }}
              className="text-[11px] font-medium text-[#6E5D47] hover:text-[#12100D] cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CalendarPicker;
