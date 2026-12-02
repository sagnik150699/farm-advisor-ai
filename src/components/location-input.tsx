'use client';

import { useState, useRef, useEffect, useCallback, useId } from 'react';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';
import { useI18n } from '@/context/i18n-provider';
import { trackAnalyticsEvent } from '@/lib/analytics';
import { getHtmlLang } from '@/lib/i18n';
import { searchPlaces, type PlaceSuggestion } from '@/lib/places';

interface LocationInputProps {
  value: string;
  onChange: (value: string) => void;
  onLocationSelect?: (location: string, lat?: number, lng?: number) => void;
  placeholder?: string;
  disabled?: boolean;
  onBlur?: () => void;
  // Set by the form field around it, so the label and error text reach the input.
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
}

/** Pause after the last keystroke before asking the map service, to stay well within its fair-use limits. */
const SEARCH_DELAY_MS = 600;

/**
 * A text input with place suggestions from OpenStreetMap Nominatim.
 * No API key required; places anywhere in the world. Any text is accepted:
 * the suggestions are a help, not a requirement.
 */
export function LocationInput({
  value,
  onChange,
  onLocationSelect,
  placeholder,
  disabled,
  onBlur,
  id,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
}: LocationInputProps) {
  const { language } = useI18n();
  const listId = useId();
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  // The suggestion highlighted with the arrow keys; -1 for none.
  const [active, setActive] = useState(-1);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Only the answer to the latest search may update the list.
  const searchIdRef = useRef(0);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    },
    []
  );

  const fetchSuggestions = useCallback(async (query: string) => {
    searchIdRef.current += 1;
    const searchId = searchIdRef.current;

    if (query.trim().length < 3) {
      setSuggestions([]);
      setOpen(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    const results = await searchPlaces(query.trim(), getHtmlLang(language));
    if (searchIdRef.current !== searchId) return;
    setSuggestions(results);
    setActive(-1);
    // An answer that arrives after the farmer moved on must not pop the list open.
    setOpen(results.length > 0 && document.activeElement === inputRef.current);
    setLoading(false);
  }, [language]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    onChange(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(val), SEARCH_DELAY_MS);
  };

  const handleSelect = (suggestion: PlaceSuggestion) => {
    void trackAnalyticsEvent('location_suggestion_selected');
    // A pending search must not reopen the list after a choice was made.
    if (debounceRef.current) clearTimeout(debounceRef.current);
    searchIdRef.current += 1;
    onChange(suggestion.place);
    setSuggestions([]);
    setActive(-1);
    setOpen(false);
    setLoading(false);
    // Pass the coordinates so upstream can fill in the weather pattern.
    onLocationSelect?.(suggestion.place, suggestion.latitude, suggestion.longitude);
  };

  const listOpen = open && suggestions.length > 0;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!listOpen) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((current) => (current + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((current) => (current <= 0 ? suggestions.length - 1 : current - 1));
    } else if (e.key === 'Enter' && active >= 0) {
      // Choose the highlighted place instead of submitting the form.
      e.preventDefault();
      handleSelect(suggestions[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Input
          type="text"
          ref={inputRef}
          id={id}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          onFocus={() => {
            if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
          }}
          onBlur={() => {
            // Close a little later, so a tap on a suggestion still registers
            // on browsers that move the focus before the tap arrives.
            closeTimerRef.current = setTimeout(() => setOpen(false), 200);
            onBlur?.();
          }}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={listOpen}
          aria-controls={listOpen ? listId : undefined}
          aria-activedescendant={listOpen && active >= 0 ? `${listId}-${active}` : undefined}
          aria-describedby={describedBy}
          aria-invalid={invalid}
        />
        {loading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
        )}
      </div>
      {listOpen && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-50 mt-1 w-full rounded-md border border-border bg-popover text-popover-foreground shadow-md overflow-hidden"
        >
          {suggestions.map((s, index) => (
            <li
              key={`${s.id}-${index}`}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              className={`cursor-pointer px-3 py-2 text-sm transition-colors line-clamp-1 hover:bg-accent hover:text-accent-foreground ${
                index === active ? 'bg-accent text-accent-foreground' : ''
              }`}
              onMouseDown={(e) => {
                e.preventDefault(); // prevent input blur before click registers
                handleSelect(s);
              }}
              title={s.label}
            >
              {s.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
