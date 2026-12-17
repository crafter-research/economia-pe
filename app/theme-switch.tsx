"use client";

import { useEffect, useState } from "react";
import { darkQuery, type Mode, modes, preference, themeKey } from "../lib/theme";
import { Glyph } from "./glyph";

function apply(mode: Mode) {
  const root = document.documentElement;
  root.dataset.mode = mode;
  root.dataset.theme =
    mode === "system" ? (matchMedia(darkQuery).matches ? "dark" : "light") : mode;
  const bar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (bar) bar.content = getComputedStyle(root).getPropertyValue("--paper").trim();
}

export function ThemeSwitch({ en = false }: { en?: boolean }) {
  const [mode, setMode] = useState<Mode>("system");
  const title = en ? "Appearance" : "Apariencia";
  const names = en ? ["Light", "Dark", "System"] : ["Claro", "Oscuro", "Sistema"];

  useEffect(() => {
    const media = matchMedia(darkQuery);
    const sync = () => {
      const selected = preference(document.documentElement.dataset.mode);
      setMode(selected);
      apply(selected);
    };
    const storage = (event: StorageEvent) => {
      if (event.key !== themeKey && event.key !== null) return;
      const selected = preference(event.newValue);
      setMode(selected);
      apply(selected);
    };
    sync();
    media.addEventListener("change", sync);
    window.addEventListener("storage", storage);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("storage", storage);
    };
  }, []);

  function choose(next: Mode) {
    setMode(next);
    apply(next);
    try {
      if (next === "system") localStorage.removeItem(themeKey);
      else localStorage.setItem(themeKey, next);
    } catch {}
  }

  return (
    <div className="appearance">
      <fieldset aria-label={title}>
        {modes.map((value, i) => (
          <label key={value} data-label={names[i]}>
            <input
              type="radio"
              name="theme"
              value={value}
              aria-label={names[i]}
              checked={mode === value}
              onChange={() => choose(value)}
            />
            <Glyph name={value} />
          </label>
        ))}
      </fieldset>
      <div className="compact-theme">
        <Glyph name="light" />
        <Glyph name="dark" />
        <select
          aria-label={title}
          value={mode}
          onChange={(e) => choose(preference(e.target.value))}
        >
          {modes.map((value, i) => (
            <option key={value} value={value}>
              {names[i]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
