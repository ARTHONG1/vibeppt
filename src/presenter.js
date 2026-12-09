import "./lesson-view.js";
import { TAU } from "./environment.js";
import { renderCover, refreshCover } from "./cover.js";
import { setGalaxyVisible } from "./galaxy.js";
const stage = document.querySelector(".deck-stage"),
  slide = document.querySelector(".slide");
const $tool = (id) => document.getElementById(id);
const zoomLevels = [1, 1.25, 1.5, 2];
let zoomIndex = 0,
  offsetX = 0,
  offsetY = 0,
  fitScale = 1;
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
function fit() {
  const baseScale = Math.min(innerWidth / 1920, innerHeight / 1080);
  // Keep type and artwork proportional. Give landscape slides the extra
  // layout space of the projector instead of leaving bars at the edges.
  const landscape = innerWidth >= innerHeight;
  const layoutWidth = landscape ? innerWidth / baseScale : 1920;
  const layoutHeight = landscape ? innerHeight / baseScale : 1080;
  stage.style.setProperty("--layout-width", layoutWidth + "px");
  stage.style.setProperty("--layout-height", layoutHeight + "px");
  fitScale = baseScale * zoomLevels[zoomIndex];
  const w = layoutWidth * fitScale,
    h = layoutHeight * fitScale;
  const maxX = Math.max(0, (w - innerWidth) / 2),
    maxY = Math.max(0, (h - innerHeight) / 2);
  offsetX = clamp(offsetX, -maxX, maxX);
  offsetY = clamp(offsetY, -maxY, maxY);
  stage.style.transform =
    "translate(" +
    ((innerWidth - w) / 2 + offsetX) +
    "px," +
    ((innerHeight - h) / 2 + offsetY) +
    "px) scale(" +
    fitScale +
    ")";
  stage.classList.toggle("enlarged", zoomIndex > 0);
  $tool("zoom-reset").textContent =
    Math.round(zoomLevels[zoomIndex] * 100) + "%";
  $tool("zoom-out").disabled = zoomIndex === 0;
  $tool("zoom-in").disabled = zoomIndex === zoomLevels.length - 1;
}
function setZoom(i) {
  zoomIndex = clamp(i, 0, zoomLevels.length - 1);
  fit();
}
fit();
addEventListener("resize", fit);
const title = document.querySelector("h1");
document.title = title.textContent.trim();
const full = document.querySelector("#full");
let exitingWithButton = false;
async function enterScreen() {
  setZoom(0);
  await document.documentElement.requestFullscreen();
  // In supporting fullscreen browsers, allow Ctrl+1 to reach the slide.
  // Browsers without Keyboard Lock still have P and the toolbar button.
  navigator.keyboard?.lock?.(["Digit1", "Numpad1"]).catch(() => {});
}
async function enlarge() {
  if (!document.fullscreenElement && zoomIndex === 0) {
    try {
      await enterScreen();
      return;
    } catch {
      /* Embedded browser: zoom locally. */
    }
  }
  setZoom(zoomIndex + 1);
}
full.onclick = async () => {
  try {
    if (document.fullscreenElement) {
      exitingWithButton = true;
      await document.exitFullscreen();
    } else await enterScreen();
  } catch {
    exitingWithButton = false;
    full.title = "브라우저 메뉴에서 전체 화면을 선택하세요.";
  }
};
document.addEventListener("fullscreenchange", () => {
  full.textContent = document.fullscreenElement ? "화면 복귀" : "전체 화면";
  if (!document.fullscreenElement) {
    navigator.keyboard?.unlock?.();
    // A browser may consume Escape itself while leaving fullscreen.
    if (!exitingWithButton) dismissInk();
    exitingWithButton = false;
    setZoom(0);
  }
  fit();
});
const pages = [...document.querySelectorAll(".deck-stage > section")];
pages.forEach((page, index) => {
  const footer = page.querySelector("footer");
  footer.setAttribute(
    "aria-label",
    pages.length + "장 중 " + (index + 1) + "장",
  );
  footer.querySelector(".count").textContent = String(pages.length).padStart(
    2,
    "0",
  );
});
function editingField(event) {
  return (
    event.isComposing ||
    event.target.closest("input, textarea, select, [contenteditable=true]")
  );
}
function pageIndex() {
  const n = Number(location.hash.slice(1));
  return Number.isInteger(n) && n >= 1 && n <= pages.length ? n - 1 : 0;
}
const bar = document.querySelector(".presenter-bar");
const notePages = pages.map((page) => {
  const canvas = document.createElement("canvas");
  canvas.className = "ink-layer";
  canvas.width = 1920;
  canvas.height = 1080;
  canvas.setAttribute("aria-hidden", "true");
  page.append(canvas);
  return { canvas, context: canvas.getContext("2d"), strokes: [] };
});
let penOn = false,
  stroke = null,
  pan = null,
  hideTimer = 0;
function currentNotes() {
  return notePages[pageIndex()];
}
function updateTools() {
  const i = pageIndex(),
    ink = currentNotes();
  $tool("page-number").textContent = i + 1 + " / " + pages.length;
  $tool("prev-page").disabled = i === 0;
  $tool("next-page").disabled = i === pages.length - 1;
  $tool("motion").hidden = i !== 0;
  $tool("show-original").hidden = i < 2;
  $tool("pen").setAttribute("aria-pressed", String(penOn));
  for (const id of ["ink-undo", "ink-clear"]) {
    $tool(id).hidden = !penOn;
    $tool(id).disabled = !ink.strokes.length;
  }
}
function goPage(index) {
  location.hash = String(clamp(index, 0, pages.length - 1) + 1);
}
$tool("prev-page").onclick = () => goPage(pageIndex() - 1);
$tool("next-page").onclick = () => goPage(pageIndex() + 1);
$tool("zoom-out").onclick = () => setZoom(zoomIndex - 1);
$tool("zoom-in").onclick = enlarge;
$tool("zoom-reset").onclick = () => setZoom(0);
function hideTools() {
  clearTimeout(hideTimer);
  if (bar.contains(document.activeElement)) document.activeElement.blur();
  bar.classList.remove("open");
  bar.inert = true;
}
function showTools(keyboard = false) {
  bar.inert = false;
  bar.classList.add("open");
  clearTimeout(hideTimer);
  if (keyboard) {
    bar.querySelector("button:not(:disabled)").focus();
    return;
  }
  hideTimer = setTimeout(hideTools, 2300);
}
const access = document.querySelector(".tool-access");
access.onclick = () => showTools(true);
document.addEventListener("pointermove", (e) => {
  if (stroke || pan || e.buttons) return;
  if (e.clientY >= innerHeight - 36 || bar.contains(e.target)) showTools();
});
document.addEventListener("pointerdown", (e) => {
  if (bar.contains(e.target)) {
    showTools();
    return;
  }
  if (e.pointerType === "touch" && e.clientY > innerHeight - 30 && !penOn)
    showTools();
  else if (bar.classList.contains("open")) hideTools();
});
bar.addEventListener("keydown", () => clearTimeout(hideTimer));
bar.addEventListener("focusout", (e) => {
  if (!bar.contains(e.relatedTarget)) {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hideTools, 900);
  }
});
function setPen(on) {
  penOn = on;
  stage.classList.toggle("pen-on", on);
  if (!on) endStroke();
  updateTools();
}
$tool("pen").onclick = () => setPen(!penOn);
function dismissInk() {
  endStroke();
  for (const ink of notePages) {
    if (!ink.strokes.length) continue;
    ink.strokes.length = 0;
    ink.context.clearRect(0, 0, ink.canvas.width, ink.canvas.height);
  }
  setPen(false);
  setZoom(0);
  hideTools();
}
window.addEventListener(
  "keydown",
  (event) => {
    if (event.isComposing) return;
    if (event.key === "Escape") {
      dismissInk();
      return;
    }
    if (
      event.ctrlKey &&
      !event.altKey &&
      !event.metaKey &&
      !event.shiftKey &&
      (event.key === "1" || event.code === "Digit1" || event.code === "Numpad1")
    ) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) {
        if (document.activeElement instanceof HTMLElement)
          document.activeElement.blur();
        setPen(!penOn);
        hideTools();
      }
    }
  },
  true,
);
function inkPoint(e, canvas) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (1920 * (e.clientX - r.left)) / r.width,
    y: (1080 * (e.clientY - r.top)) / r.height,
  };
}
function drawSegment(ctx, a, b) {
  ctx.fillStyle = ctx.strokeStyle = "#ff393b";
  ctx.lineWidth = 5.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (!b) {
    ctx.arc(a.x, a.y, 2.75, 0, TAU);
    ctx.fill();
  } else {
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
}
function redraw(ink) {
  ink.context.clearRect(0, 0, 1920, 1080);
  for (const line of ink.strokes) {
    drawSegment(ink.context, line[0]);
    for (let i = 1; i < line.length; i++)
      drawSegment(ink.context, line[i - 1], line[i]);
  }
}
function endStroke() {
  if (!stroke) return;
  const { canvas } = stroke.ink,
    id = stroke.id;
  stroke = null;
  if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
}
for (const ink of notePages) {
  ink.canvas.addEventListener("pointerdown", (e) => {
    if (!penOn || e.button !== 0 || stroke) return;
    e.preventDefault();
    hideTools();
    const p = inkPoint(e, ink.canvas),
      points = [p];
    ink.strokes.push(points);
    stroke = { ink, id: e.pointerId, points };
    ink.canvas.setPointerCapture(e.pointerId);
    drawSegment(ink.context, p);
    updateTools();
  });
  ink.canvas.addEventListener("pointermove", (e) => {
    if (!stroke || stroke.id !== e.pointerId || stroke.ink !== ink) return;
    const samples = e.getCoalescedEvents?.() || [];
    for (const event of samples.length ? samples : [e]) {
      const p = inkPoint(event, ink.canvas);
      drawSegment(ink.context, stroke.points.at(-1), p);
      stroke.points.push(p);
    }
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
    ink.canvas.addEventListener(event, (e) => {
      if (stroke?.id === e.pointerId) endStroke();
    });
  }
}
function undoInk() {
  endStroke();
  const ink = currentNotes();
  ink.strokes.pop();
  redraw(ink);
  updateTools();
}
$tool("ink-undo").onclick = undoInk;
$tool("ink-clear").onclick = () => {
  endStroke();
  const ink = currentNotes();
  ink.strokes = [];
  redraw(ink);
  updateTools();
};
stage.addEventListener("pointerdown", (e) => {
  if (
    !zoomIndex ||
    penOn ||
    e.button !== 0 ||
    e.target.closest("button,a,input,select,textarea,label,.galaxy-view")
  )
    return;
  e.preventDefault();
  pan = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    ox: offsetX,
    oy: offsetY,
  };
  stage.classList.add("dragging");
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener("pointermove", (e) => {
  if (!pan || e.pointerId !== pan.id) return;
  offsetX = pan.ox + e.clientX - pan.x;
  offsetY = pan.oy + e.clientY - pan.y;
  fit();
});
for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
  stage.addEventListener(event, (e) => {
    if (e.pointerId === pan?.id) {
      pan = null;
      stage.classList.remove("dragging");
    }
  });
document.addEventListener("keydown", (e) => {
  if (editingField(e)) return;
  const key = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && key === "z" && penOn) {
    e.preventDefault();
    undoInk();
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (key === "p") {
    e.preventDefault();
    setPen(!penOn);
  }
  if (key === "t") {
    e.preventDefault();
    if (bar.classList.contains("open")) hideTools();
    else showTools(true);
  }
  if (key === "+" || key === "=") {
    e.preventDefault();
    enlarge();
  }
  if (key === "-") {
    e.preventDefault();
    setZoom(zoomIndex - 1);
  }
  if (key === "0") {
    e.preventDefault();
    setZoom(0);
  }
});
function syncPage() {
  endStroke();
  setZoom(0);
  updateTools();
  hideTools();
  const current = pages[pageIndex()];
  for (const page of pages) {
    const active = page === current;
    page.classList.toggle("active", active);
    page.inert = !active;
    page.setAttribute("aria-hidden", String(!active));
  }
  refreshCover();
  setGalaxyVisible(current.classList.contains("concept"));
  if (current === slide) renderCover();
}
addEventListener("hashchange", () => {
  syncPage();
  const heading = document.querySelector(".slide.active :is(h1,h2)");
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
});
syncPage();
document.addEventListener("keydown", (e) => {
  if (editingField(e)) return;
  if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  const destinations = {
    ArrowRight: pageIndex() + 2,
    ArrowDown: pageIndex() + 2,
    ArrowUp: pageIndex(),
    PageDown: pageIndex() + 2,
    ArrowLeft: pageIndex(),
    PageUp: pageIndex(),
    Home: 1,
    End: pages.length,
  };
  if (Object.hasOwn(destinations, e.key)) {
    e.preventDefault();
    location.hash = String(
      Math.max(1, Math.min(pages.length, destinations[e.key])),
    );
  }
  if (
    e.key === " " &&
    slide.classList.contains("active") &&
    !e.target.closest("button,a")
  ) {
    e.preventDefault();
    document.querySelector("#motion").click();
  }
  if (e.key.toLowerCase() === "f") {
    e.preventDefault();
    full.click();
  }
});
