// Line icons follow the subjects of the diagrams in the reference slides.
const symbols = {
  chat: "M5 5h22v15H14l-7 6v-6H5z M10 12h1m5 0h1m5 0h1",
  laptop: "M5 5h22v16H5z M2 25h28 M12 10l-3 3 3 3m8-6 3 3-3 3",
  monitor: "M3 4h26v18H3z M16 22v5m-7 1h14 M12 9l-4 4 4 4m8-8 4 4-4 4",
  cycle: "M5 15A11 11 0 0 1 24 8l3 4m0-8v8h-8 M27 17A11 11 0 0 1 8 24l-3-4m0 8v-8h8",
  spark: "M16 2c2 8 6 12 14 14-8 2-12 6-14 14C14 22 10 18 2 16 10 14 14 10 16 2z",
  folder: "M3 9V6h9l4 4h13v16H3z M3 13h26",
  book: "M16 8C12 5 7 4 2 5v20c6-1 10 0 14 3 4-3 8-4 14-3V5c-5-1-10 0-14 3v20 M6 11l6 1m8 0 6-1m-20 6 6 1m8 0 6-1",
  plug: "M9 3v7m8-7v7 M6 10h14v4a7 7 0 0 1-14 0z M13 21v3a5 5 0 0 0 10 0v-5h5",
  harness: "M5 15a11 11 0 0 1 19-7l3 4m0-7v7h-7 M27 17a11 11 0 0 1-19 7l-3-4m0 7v-7h7 M11 16l3 3 7-7"
};
export function symbol(name) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 32 32");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("card-symbol");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", symbols[name]);
  svg.append(path);
  return svg;
}
