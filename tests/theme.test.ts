import { expect, test } from "bun:test";
import { runInNewContext } from "node:vm";
import { darkQuery, modes, preference, themeInit, themeKey } from "../lib/theme";

function firstPaint(saved: string | null, dark: boolean, blocked = false) {
  const dataset = {};
  runInNewContext(themeInit, {
    document: { documentElement: { dataset } },
    localStorage: {
      getItem(key: string) {
        if (blocked) throw new Error("Storage disabled");
        return key === themeKey ? saved : null;
      },
    },
    matchMedia: (query: string) => ({ matches: dark && query === darkQuery }),
  });
  return dataset;
}

test("El primer render respeta la elección guardada y sigue al sistema por defecto", () => {
  for (const dark of [false, true]) {
    const system = dark ? "dark" : "light";
    for (const saved of [...modes, null, "unknown"]) {
      const mode = preference(saved);
      expect(firstPaint(saved, dark)).toEqual({ mode, theme: mode === "system" ? system : mode });
    }
    expect(firstPaint(null, dark, true)).toEqual({ mode: "system", theme: system });
  }
});
