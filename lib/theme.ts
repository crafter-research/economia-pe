export const modes = ["light", "dark", "system"] as const;
export type Mode = (typeof modes)[number];
export const themeKey = "economia-pe:theme";
export const darkQuery = "(prefers-color-scheme: dark)";

export function preference(value: string | null | undefined): Mode {
  return value === "light" || value === "dark" ? value : "system";
}

export const themeInit = `(() => {
  let mode;
  try { mode = localStorage.getItem("${themeKey}") } catch {}
  const root = document.documentElement;
  root.dataset.mode = mode === "dark" || mode === "light" ? mode : "system";
  root.dataset.theme = root.dataset.mode === "system" ? (matchMedia("${darkQuery}").matches ? "dark" : "light") : mode;
})()`;
