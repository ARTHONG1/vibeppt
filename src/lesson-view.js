import lessons from "./lessons.js";
import { symbol } from "./lesson-symbols.js";

const stage = document.querySelector(".deck-stage");
const originalButton = document.getElementById("show-original");
const slideViews = [];
let cropNumber = 0;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function appendText(parent, className, value, inline = false) {
  if (value) parent.append(element(inline ? "span" : "p", className, value));
}

// The SVG viewport clips the original, keeping tiny labels and screenshots intact.
function artwork(url, box, description) {
  const ns = "http://www.w3.org/2000/svg";
  const frame = document.createElementNS(ns, "svg");
  frame.setAttribute("viewBox", box.join(" "));
  frame.setAttribute("role", "img");
  frame.setAttribute("aria-label", description);
  frame.classList.add("lesson-art");
  const image = document.createElementNS(ns, "image");
  image.setAttribute("width", "1672");
  image.setAttribute("height", "941");
  image.setAttribute("href", url);
  const clip = document.createElementNS(ns, "clipPath");
  clip.id = "lesson-crop-" + ++cropNumber;
  const rect = document.createElementNS(ns, "rect");
  ["x", "y", "width", "height"].forEach((name, i) => rect.setAttribute(name, box[i]));
  clip.append(rect);
  image.setAttribute("clip-path", "url(#" + clip.id + ")");
  frame.append(clip, image);
  return frame;
}

function makeCard(card, url) {
  const button = element("button", "lesson-card");
  button.type = "button";
  button.title = card.title + " 확대";
  if (card.icon) button.append(symbol(card.icon));
  appendText(button, "card-label", card.label, true);
  appendText(button, "card-title", card.title, true);
  appendText(button, "card-lead", card.lead, true);
  appendText(button, "card-intro", card.intro, true);
  if (card.image) {
    const media = element("span", "card-media");
    media.append(artwork(url, card.image, card.alt));
    button.append(media);
  }
  if (card.image) appendText(button, "card-detail", card.detail, true);
  if (card.lines) {
    const list = element("span", "card-lines");
    for (const line of card.lines) appendText(list, "card-line", line, true);
    button.append(list);
  }
  if (!card.image) appendText(button, "card-detail", card.detail, true);
  appendText(button, "card-end", card.end, true);
  return button;
}

function buildLesson(lesson, index) {
  const number = index + 3;
  const url = "./assets/references/slide-" + String(number).padStart(2, "0") + ".webp";
  const section = element("section", "slide lesson lesson-" + lesson.layout);
  section.inert = true;
  const sheet = element("div", "lesson-sheet");
  section.append(sheet);
  const head = element("header", "lesson-head");
  const meta = element("div", "lesson-meta");
  appendText(meta, "", lesson.label || "AI AGENT로 바이브코딩하기", true);
  appendText(meta, "lesson-folio", String(number).padStart(2, "0") + " / 10", true);
  head.append(meta);
  const title = element("h2", "", lesson.title);
  title.id = "lesson-title-" + number;
  section.setAttribute("aria-labelledby", title.id);
  head.append(title);
  appendText(head, "lesson-subtitle", lesson.subtitle);
  appendText(head, "lesson-intro", lesson.intro);
  sheet.append(head);
  const body = element("div", "lesson-body");
  sheet.append(body);
  const cards = lesson.cards.map((card, i) => {
    if (lesson.divider && i === 2) body.append(element("h3", "lesson-divider", lesson.divider));
    const button = makeCard(card, url);
    button.dataset.position = i + 1;
    body.append(button);
    return button;
  });
  if (lesson.strip) {
    const strip = element("div", "lesson-strip");
    lesson.strip.forEach(item => appendText(strip, "", item, true));
    sheet.append(strip);
  }
  appendText(sheet, "lesson-takeaway", lesson.takeaway);
  const footer = element("footer", "lesson-source", lesson.source);
  footer.append(element("span", "count"));
  sheet.append(footer);
  const reader = element("div", "lesson-reader");
  reader.hidden = true;
  reader.setAttribute("role", "group");
  reader.setAttribute("aria-label", "자료 확대");
  const picture = element("div", "reader-picture");
  const notes = element("div", "reader-note");
  const regions = element("div", "reader-regions");
  const controls = element("div", "reader-controls");
  const previous = element("button", "", "‹ 이전");
  const caption = element("span", "");
  caption.setAttribute("aria-live", "polite");
  const next = element("button", "", "다음 ›");
  const closeButton = element("button", "", "닫기 ×");
  controls.append(previous, caption, next, closeButton);
  reader.append(picture, notes, regions, controls);
  section.append(reader);
  stage.append(section);
  let selected = -1;
  let trigger;
  function show(i) {
    selected = i;
    const card = lesson.cards[i];
    const box = card ? (card.image || card.box) : [0, 0, 1672, 941];
    picture.replaceChildren(artwork(url, box, card?.alt || card?.title || lesson.title));
    caption.textContent = card ? (i + 1) + " / " + cards.length + "　" + card.title : lesson.title + "　·　원본";
    regions.replaceChildren();
    regions.hidden = !card?.regions;
    if (card?.regions) {
      for (const [label, area] of [["전체", box], ...card.regions]) {
        const control = element("button", "", label);
        control.setAttribute("aria-pressed", String(area === box));
        control.onclick = () => {
          for (const sibling of regions.children) sibling.setAttribute("aria-pressed", String(sibling === control));
          picture.replaceChildren(artwork(url, area, label));
        };
        regions.append(control);
      }
    }
    notes.replaceChildren();
    if (card?.note) card.note.forEach(note => appendText(notes, "", note));
    notes.hidden = !card?.note;
    previous.hidden = next.hidden = !card;
    previous.disabled = i <= 0;
    next.disabled = i >= cards.length - 1;
    reader.hidden = false;
    sheet.inert = true;
    closeButton.focus({ preventScroll: true });
  }
  function open(i, source) {
    trigger = source;
    show(i);
  }
  function close(restore = true) {
    if (reader.hidden) return;
    reader.hidden = true;
    picture.replaceChildren();
    sheet.inert = false;
    if (restore && !section.inert) (trigger?.closest("[inert]") ? title : trigger)?.focus({ preventScroll: true });
  }
  cards.forEach((card, i) => {
    card.onclick = () => open(lesson.layout === "shell" && i === 1 ? 2 : i, card);
  });
  previous.onclick = () => show(selected - 1);
  next.onclick = () => show(selected + 1);
  closeButton.onclick = () => close();
  reader.onclick = e => { if (e.target === picture || e.target === reader) close(); };
  return { section, close, original: () => open(-1, title), run: () => open(2, cards[1]) };
}

lessons.forEach((lesson, i) => slideViews.push(buildLesson(lesson, i)));
function current() {
  return slideViews.find(view => view.section.classList.contains("active"));
}
originalButton.onclick = () => current()?.original();
window.addEventListener("hashchange", () => {
  slideViews.forEach(view => view.close(false));
});
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || e.isComposing) return;
  const view = current();
  if (!view) return;
  if (e.key === "Escape") view.close();
  if (stage.classList.contains("pen-on") || e.target.closest("input,textarea,select")) return;
  if (e.key.toLowerCase() === "o") {
    e.preventDefault();
    if (view.section.querySelector(".lesson-reader").hidden) view.original();
    else view.close();
  }
  if (e.key === "Enter" && view.section.classList.contains("lesson-shell") &&
      view.section.querySelector(".lesson-reader").hidden && !e.target.closest("button,a")) {
    e.preventDefault();
    view.run();
  }
});
