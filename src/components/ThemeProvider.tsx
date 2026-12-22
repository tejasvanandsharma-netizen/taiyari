"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { Palette, Moon, Check } from "lucide-react";

export type AppTheme = "indigo" | "emerald" | "amber" | "teal" | "violet" | "dark";

export const THEME_OPTIONS: Array<{
  id: AppTheme;
  label: string;
  mode: "light" | "dark";
  swatch: string;
  bgSwatch: string;
}> = [
  { id: "indigo", label: "Indigo", mode: "light", swatch: "#1d4ed8", bgSwatch: "#f8f9fa" },
  { id: "emerald", label: "Emerald", mode: "light", swatch: "#15803d", bgSwatch: "#f4faf6" },
  { id: "amber", label: "Warm Amber", mode: "light", swatch: "#b45309", bgSwatch: "#fcf9f2" },
  { id: "teal", label: "Ocean Teal", mode: "light", swatch: "#0f766e", bgSwatch: "#f3faf9" },
  { id: "violet", label: "Royal Violet", mode: "light", swatch: "#6d28d9", bgSwatch: "#f8f6fc" },
  { id: "dark", label: "Dark Mode", mode: "dark", swatch: "#60a5fa", bgSwatch: "#0f172a" },
];

export const THEME_STORAGE_KEY = "taiyari_theme_v1";

const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function getClientSnapshot(): AppTheme {
  try {
    const val = window.localStorage.getItem(THEME_STORAGE_KEY) as AppTheme | null;
    if (val && THEME_OPTIONS.some((o) => o.id === val)) return val;
  } catch {
    // Ignore storage issues
  }
  return "indigo";
}

function getServerSnapshot(): AppTheme {
  return "indigo";
}

export function applyTheme(theme: AppTheme) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.style.colorScheme = theme === "dark" ? "dark" : "light";
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage issues
  }
  listeners.forEach((cb) => cb());
}

export function useAppTheme() {
  const theme = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme === "dark" ? "dark" : "light";
  }, [theme]);

  return { theme, setTheme: applyTheme };
}

export function ThemePickerButton() {
  const { theme, setTheme } = useAppTheme();
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, [open]);

  const active = THEME_OPTIONS.find((o) => o.id === theme) ?? THEME_OPTIONS[0];

  return (
    <div className="relative" ref={boxRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        aria-label="Choose theme"
        title="Change theme / Dark mode"
      >
        {theme === "dark" ? (
          <Moon className="w-3.5 h-3.5 text-[#1d4ed8]" />
        ) : (
          <Palette className="w-3.5 h-3.5 text-[#1d4ed8]" />
        )}
        <span className="hidden sm:inline">{active.label}</span>
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-lg p-2 z-50"
          role="menu"
        >
          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Light Color Themes (5)
          </div>
          <div className="space-y-0.5 mb-2">
            {THEME_OPTIONS.filter((o) => o.mode === "light").map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setTheme(opt.id);
                  setOpen(false);
                }}
                className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-700 hover:bg-slate-100"
              >
                <span className="inline-flex items-center gap-2">
                  <span
                    className="w-4 h-4 rounded-full border border-slate-300 inline-block"
                    style={{ background: `linear-gradient(135deg, ${opt.swatch} 55%, ${opt.bgSwatch} 55%)` }}
                  />
                  <span>{opt.label}</span>
                </span>
                {theme === opt.id && <Check className="w-3.5 h-3.5 text-[#1d4ed8]" />}
              </button>
            ))}
          </div>

          <div className="border-t border-slate-200 pt-1.5">
            <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Night Study
            </div>
            {THEME_OPTIONS.filter((o) => o.mode === "dark").map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setTheme(opt.id);
                  setOpen(false);
                }}
                className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-700 hover:bg-slate-100"
              >
                <span className="inline-flex items-center gap-2">
                  <Moon className="w-4 h-4 text-slate-500" />
                  <span>{opt.label}</span>
                </span>
                {theme === opt.id && <Check className="w-3.5 h-3.5 text-[#1d4ed8]" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ThemeSettingsGrid() {
  const { theme, setTheme } = useAppTheme();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
      {THEME_OPTIONS.map((opt) => {
        const selected = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTheme(opt.id)}
            className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-colors ${
              selected
                ? "border-[#1d4ed8] bg-[#eff6ff] ring-1 ring-[#1d4ed8]"
                : "border-slate-200 bg-white hover:bg-slate-50"
            }`}
          >
            <span
              className="w-6 h-6 rounded-full border border-slate-300 shrink-0"
              style={{
                background: `linear-gradient(135deg, ${opt.swatch} 55%, ${opt.bgSwatch} 55%)`,
              }}
            />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 truncate">{opt.label}</div>
              <div className="text-[10px] text-slate-500 capitalize">{opt.mode}</div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
