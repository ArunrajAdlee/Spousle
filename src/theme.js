import { useState } from "react";

// The colour theme is a per-device preference (each phone can pick its own).
const KEY = "spousle-theme";

export const THEMES = [
  ["system", "Auto"],
  ["light", "☀️ Light"],
  ["dark", "🌙 Dark"],
  ["christmas", "🎄 Christmas"],
];

export function getTheme() {
  const saved = localStorage.getItem(KEY);
  return THEMES.some(([t]) => t === saved) ? saved : "system";
}

// styles.css switches palettes on <html data-theme="…">.
export const applyTheme = (theme) => (document.documentElement.dataset.theme = theme);

export function useTheme() {
  const [theme, setTheme] = useState(getTheme);
  const choose = (t) => {
    localStorage.setItem(KEY, t);
    applyTheme(t);
    setTheme(t);
  };
  return [theme, choose];
}
