const paths = {
  copy: "M9 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2ZM3 16V4a2 2 0 0 1 2-2h10",
  down: "M12 3v17m-7-7 7 7 7-7",
  chevron: "M5 9l7 7 7-7",
  prev: "M20 12H4m6-6-6 6 6 6",
  zoom: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6M10 7v6M7 10h6",
  chart: "M3 3v18h18M7 15l4-5 4 2 5-7",
  bars: "M3 4v16M7 7h13M7 12h8M7 17h11",
  light:
    "M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42m-11.3 11.3-1.42 1.42M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z",
  dark: "M20.8 14.1A9.1 9.1 0 0 1 9.9 3.2a9 9 0 1 0 10.9 10.9Z",
  system: "M4 4h16a2 2 0 0 1 2 2v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2ZM12 17v4m-4 0h8",
  sources: "M5 2h9l5 5v15H5Z M14 2v6h5M8.5 12h7m-7 4h5",
  pencil: "M14 5l5 5m-3-7 5 5L8 21H3v-5Z",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  target: "M12 2v5m0 10v5M2 12h5m10 0h5M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM12 12h.01",
  arrow: "M6 18 18 6M6 6h12v12",
  check: "m5 12 5 5 9-10",
  close: "m6 6 12 12M6 18 18 6",
  reset: "M4 5v6h6M4 11a8 8 0 1 1 2 7",
  difference: "M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4M3 3h2m14 18h2",
  code: "m7 6-6 6 6 6m10-12 6 6-6 6M14 4l-4 16",
  method: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  share: "M12 16V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2",
  link: "m9 15 6-6M7 12l-2 2a4 4 0 0 0 6 6l3-3m3-5 2-2a4 4 0 0 0-6-6l-3 3",
  download: "M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5",
  compare: "M3 7h18m-4-4 4 4-4 4m4 6H3m4 4-4-4 4-4",
  next: "M4 12h16m-6-6 6 6-6 6",
  equal: "M5 9h14M5 15h14",
};

export function Glyph({ name }: { name: keyof typeof paths }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
