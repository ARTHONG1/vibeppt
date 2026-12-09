import { TAU, motionPref } from "./environment.js";
const concept = document.querySelector(".concept");
const galaxy = document.querySelector("#galaxy");
const sky = galaxy.getContext("2d");
const view = galaxy.parentElement;
const presetButtons = [...concept.querySelectorAll("[data-preset]")];
const toggle = concept.querySelector(".lab-toggle");
const presets = [
  {
    shape: "spiral",
    follow: false,
    caption: "나선팔을 따라 별이 회전합니다.",
    label: "나선형 은하",
  },
  {
    shape: "rings",
    follow: false,
    caption: "같은 별들이 여러 겹의 기울어진 궤도로 모입니다.",
    label: "여러 겹의 별 고리",
  },
  {
    shape: "rings",
    follow: true,
    caption: "오른쪽 화면을 터치하거나 포인터를 움직여 별을 끌어당겨 보세요.",
    label: "포인터를 향해 휘어지는 별 고리",
  },
];
let preset = 0,
  blend = 0,
  pull = 0,
  clockTime = 0,
  lastPaint = 0,
  skyFrame = 0;
let drifting = !motionPref.matches;
const pointer = { x: 610, y: 310, active: false };
let randomState = 92183;
function random() {
  randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
  return randomState / 4294967296;
}
function gaussian() {
  return (
    Math.sqrt(-2 * Math.log(Math.max(1e-8, random()))) *
    Math.cos(TAU * random())
  );
}
const tones = [
  "#fff5d9",
  "#fcc29a",
  "#ed8c66",
  "#ccabbf",
  "#adb8f5",
  "#ffedbe",
];
const stars = Array.from({ length: 10500 }, (_, index) => {
  const radius = 510 * Math.pow(random(), 0.8);
  const angle =
    ((index % 3) * TAU) / 3 +
    radius * 0.008 +
    gaussian() * (0.14 + radius / 3800);
  const depth = gaussian() * Math.max(6, 49 - radius * 0.075);
  const band = random();
  const ringRadius =
    (band < 0.48 ? 325 : band < 0.73 ? 394 : band < 0.89 ? 264 : 440) +
    gaussian() * (band < 0.48 ? 10 : 5);
  const ringAngle = random() * TAU;
  const size = random() ** 4 * 1.8 + 0.55;
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
    z: depth,
    rx: Math.cos(ringAngle) * ringRadius,
    ry: Math.sin(ringAngle) * ringRadius,
    rz: gaussian() * 4,
    size,
    tone: Math.floor(random() * tones.length),
    alpha: 0.25 + random() * 0.72,
  };
});
function glowSprite(color) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 72;
  const brush = sprite.getContext("2d"),
    g = brush.createRadialGradient(36, 36, 0, 36, 36, 36);
  for (const [position, alpha] of [
    [0, 0.94],
    [0.09, 0.83],
    [0.24, 0.43],
    [0.58, 0.095],
    [1, 0],
  ]) {
    g.addColorStop(position, "rgba(" + color + "," + alpha + ")");
  }
  brush.fillStyle = g;
  brush.fillRect(0, 0, 72, 72);
  return sprite;
}
const clouds = ["253,116,65", "145,153,236", "255,211,148"].map(glowSprite);
const backdrop = document.createElement("canvas");
backdrop.width = 1090;
backdrop.height = 825;
const back = backdrop.getContext("2d");
for (let i = 0; i < 470; i++) {
  const x = random() * 1090,
    y = random() * 825,
    s = 0.6 + random() ** 4 * 2;
  back.globalAlpha = 0.18 + random() * 0.55;
  back.fillStyle = tones[i % 6];
  back.fillRect(x, y, s, s);
}
function updateSky(dt) {
  const state = presets[preset],
    target = Number(state.shape === "rings");
  const attraction = Number(state.follow);
  const ease = motionPref.matches ? 1 : 1 - Math.exp(-dt * 4.5);
  blend += (target - blend) * ease;
  pull += (attraction - pull) * ease;
  if (drifting) clockTime += dt;
  const cosine = Math.cos(0.13 + clockTime * 0.038),
    sine = Math.sin(0.13 + clockTime * 0.038);
  sky.clearRect(0, 0, 1090, 825);
  sky.globalAlpha = 1;
  sky.drawImage(backdrop, 0, 0);
  sky.globalCompositeOperation = "lighter";
  const cx = 560,
    cy = 405;
  const focusX = pointer.active ? pointer.x : cx + 82,
    focusY = pointer.active ? pointer.y : cy - 42;
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    const x = s.x + (s.rx - s.x) * blend,
      y = s.y + (s.ry - s.y) * blend,
      z = s.z + (s.rz - s.z) * blend;
    const dx = x * cosine - y * sine,
      dy = (x * sine + y * cosine) * (0.61 - 0.25 * blend) + z;
    let px = cx + dx * 0.926 + dy * 0.377,
      py = cy - dx * 0.377 + dy * 0.926;
    if (pull > 0.001) {
      const ux = focusX - px,
        uy = focusY - py;
      const influence =
        pull * (0.14 + 0.79 * Math.exp(-(ux * ux + uy * uy) / 68000));
      px += ux * influence - uy * influence * 0.12;
      py += uy * influence + ux * influence * 0.12;
    }
    if (i % 17 === 0) {
      const scale = (20 + s.size * 13) * (1 - blend * 0.3);
      sky.globalAlpha = 0.115;
      sky.drawImage(
        clouds[i % 3],
        px - scale,
        py - scale,
        scale * 2,
        scale * 2,
      );
    }
    sky.globalAlpha = s.alpha;
    sky.fillStyle = tones[s.tone];
    sky.fillRect(px, py, s.size, s.size);
    if (i % 151 === 0) {
      sky.globalAlpha = 0.65;
      sky.drawImage(clouds[2], px - 9, py - 9, 18, 18);
      sky.globalAlpha = 0.4;
      sky.fillRect(px - 5, py, 11, 0.75);
      sky.fillRect(px, py - 5, 0.75, 11);
    }
  }
  const core = 1 - blend;
  if (core > 0.005) {
    sky.save();
    sky.translate(cx, cy);
    sky.rotate(-0.386);
    sky.scale(1, 0.54);
    sky.globalAlpha = 0.86 * core;
    sky.drawImage(clouds[0], -227, -155, 454, 310);
    sky.globalAlpha = 0.95 * core;
    sky.drawImage(clouds[2], -122, -79, 244, 158);
    sky.restore();
  }
  if (pull > 0.01) {
    sky.globalAlpha = pull * 0.86;
    sky.drawImage(clouds[1], focusX - 48, focusY - 48, 96, 96);
    sky.strokeStyle = "#ffdfbc";
    sky.lineWidth = 1.4;
    sky.beginPath();
    sky.arc(focusX, focusY, 15, 0, TAU);
    sky.stroke();
  }
  sky.globalAlpha = 1;
  sky.globalCompositeOperation = "source-over";
}
function inLab() {
  return concept.classList.contains("active") && !document.hidden;
}
function loopSky(now) {
  skyFrame = 0;
  if (!inLab()) return;
  const delta = now - lastPaint;
  if (delta >= 32) {
    updateSky(Math.min(0.08, delta / 1000));
    lastPaint = now;
  }
  const needsTransition =
    Math.abs(blend - Number(presets[preset].shape === "rings")) > 0.002 ||
    Math.abs(pull - Number(presets[preset].follow)) > 0.002;
  if (drifting || needsTransition) skyFrame = requestAnimationFrame(loopSky);
}
function wakeSky() {
  if (!inLab() || skyFrame) return;
  lastPaint = performance.now();
  updateSky(0.016);
  skyFrame = requestAnimationFrame(loopSky);
}
function choosePreset(index) {
  preset = index;
  pointer.active = false;
  const state = presets[index];
  presetButtons.forEach((b, i) =>
    b.setAttribute("aria-pressed", String(i === index)),
  );
  galaxy.setAttribute("aria-label", state.label);
  document.querySelector("#lab-code").textContent = state.follow
    ? "followPointer = true;"
    : 'shape = "' + state.shape + '";';
  document.querySelector("#lab-status").textContent = state.caption;
  view.style.cursor = state.follow ? "crosshair" : "default";
  wakeSky();
}
presetButtons.forEach((b, i) =>
  b.addEventListener("click", () => choosePreset(i)),
);
function setDrift(value) {
  drifting = value;
  toggle.textContent = value ? "회전 정지" : "회전 재생";
  toggle.setAttribute("aria-label", toggle.textContent);
  wakeSky();
}
toggle.addEventListener("click", () => setDrift(!drifting));
motionPref.addEventListener("change", () => setDrift(!motionPref.matches));
document.addEventListener("visibilitychange", wakeSky);
function pointAt(e) {
  if (!presets[preset].follow) return;
  const bounds = galaxy.getBoundingClientRect();
  pointer.x = ((e.clientX - bounds.left) * 1090) / bounds.width;
  pointer.y = ((e.clientY - bounds.top) * 825) / bounds.height;
  pointer.active = true;
  wakeSky();
}
view.addEventListener("pointermove", pointAt);
view.addEventListener("pointerdown", pointAt);
view.addEventListener("pointerleave", () => {
  if (pointer.active) {
    pointer.active = false;
    wakeSky();
  }
});
document.addEventListener("keydown", (e) => {
  if (!inLab() || e.altKey || e.ctrlKey || e.metaKey) return;
  if (["1", "2", "3"].includes(e.key)) {
    choosePreset(Number(e.key) - 1);
    return;
  }
  const offsets = { w: [0, -50], a: [-50, 0], s: [0, 50], d: [50, 0] };
  const shift = offsets[e.key.toLowerCase()];
  if (shift && presets[preset].follow) {
    e.preventDefault();
    pointer.active = true;
    pointer.x = Math.min(1040, Math.max(50, pointer.x + shift[0]));
    pointer.y = Math.min(780, Math.max(45, pointer.y + shift[1]));
    wakeSky();
  }
});
choosePreset(0);
setDrift(!motionPref.matches);
export function setGalaxyVisible(visible) {
  if (visible) wakeSky();
  else {
    cancelAnimationFrame(skyFrame);
    skyFrame = 0;
  }
}
