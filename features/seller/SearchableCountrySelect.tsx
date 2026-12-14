"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { WORLD_COUNTRIES, type WorldCountry } from "@/lib/countries-worldwide";

interface SearchableCountrySelectProps {
  id: string;
  mode: "dialCode" | "nationality";
  /** For dialCode mode: ISO country code (e.g. "LK"). For nationality mode: country name (e.g. "Sri Lanka"). */
  value: string;
  onSelectCountry: (country: WorldCountry) => void;
  placeholder: string;
  searchPlaceholder?: string;
  hasError?: boolean;
  ariaLabel: string;
}

export function SearchableCountrySelect({
  id,
  mode,
  value,
  onSelectCountry,
  placeholder,
  searchPlaceholder = "Search country...",
  hasError = false,
  ariaLabel,
}: SearchableCountrySelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const selectedCountry = useMemo(() => {
    if (!value) return undefined;
    if (mode === "dialCode") {
      return WORLD_COUNTRIES.find((c) => c.code === value);
    }
    return WORLD_COUNTRIES.find((c) => c.name.toLowerCase() === value.toLowerCase());
  }, [mode, value]);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WORLD_COUNTRIES;
    return WORLD_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.dialCode.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      const frame = requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [open]);

  const handleToggle = () => {
    setOpen((prev) => {
      if (!prev) setQuery("");
      return !prev;
    });
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={handleToggle}
        className={`flex h-[42px] w-full items-center justify-between gap-2 rounded-xl border px-3 text-start text-sm transition focus:outline-none ${
          hasError
            ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
            : open
            ? "border-slate-900 bg-white ring-2 ring-slate-900/10"
            : "border-slate-200 bg-white hover:border-slate-300"
        }`}
      >
        <span className="min-w-0 truncate">
          {selectedCountry ? (
            mode === "dialCode" ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
                <span aria-hidden="true">{selectedCountry.flag}</span>
                <span>{selectedCountry.dialCode}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 font-medium text-slate-900">
                <span aria-hidden="true">{selectedCountry.flag}</span>
                <span className="truncate">{selectedCountry.name}</span>
              </span>
            )
          ) : (
            <span className="text-slate-400">{placeholder}</span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
            open ? "rotate-180 text-slate-700" : ""
          }`}
        />
      </button>

      {open && (
        <div
          className={`absolute start-0 z-50 mt-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl ${
            mode === "dialCode"
              ? "w-72 max-w-[calc(100vw-2.5rem)] sm:w-80"
              : "w-full min-w-[260px]"
          }`}
        >
          <div className="relative mb-2 flex items-center">
            <Search className="pointer-events-none absolute start-3 h-3.5 w-3.5 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 ps-8 pe-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="absolute end-2 rounded p-0.5 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div
            role="listbox"
            aria-label={ariaLabel}
            className="max-h-60 space-y-0.5 overflow-y-auto pe-1"
          >
            {filteredCountries.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-slate-500">
                No matching countries found.
              </div>
            ) : (
              filteredCountries.map((country) => {
                const isSelected = selectedCountry?.code === country.code;
                return (
                  <button
                    key={country.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onSelectCountry(country);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-start text-xs transition-colors ${
                      isSelected
                        ? "bg-teal-50 font-semibold text-teal-900"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span aria-hidden="true" className="shrink-0 text-sm">
                        {country.flag}
                      </span>
                      <span className="truncate">{country.name}</span>
                      {mode === "dialCode" && (
                        <span className="shrink-0 font-semibold text-slate-500">
                          ({country.dialCode})
                        </span>
                      )}
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-teal-700" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
