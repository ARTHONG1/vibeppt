import { TAU, motionPref } from "./environment.js";
const slide = document.querySelector(".slide");
// A tiny, deterministic paper grain tile is generated in memory.
const tile = document.createElement("canvas");
tile.width = tile.height = 160;
const ink = tile.getContext("2d"),
  pixels = ink.createImageData(160, 160);
let seed = 41;
for (let p = 0; p < pixels.data.length; p += 4) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  pixels.data[p] = pixels.data[p + 1] = pixels.data[p + 2] = seed >>> 24;
  pixels.data[p + 3] = 255;
}
ink.putImageData(pixels, 0, 0);
document.querySelector("#grain").style.backgroundImage =
  "url(" + tile.toDataURL() + ")";

const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (v) => {
  const d = Math.hypot(...v) || 1;
  return v.map((x) => x / d);
};
function spine(t) {
  const r = 1.07 + 0.41 * Math.cos(3 * t);
  return [r * Math.cos(2 * t), r * Math.sin(2 * t), 0.57 * Math.sin(3 * t)];
}
const vertices = [],
  indices = [],
  rings = 320,
  sides = 48;
for (let i = 0; i <= rings; i++) {
  const u = i / rings,
    t = u * TAU,
    center = spine(t);
  const before = spine(t - 0.0001),
    after = spine(t + 0.0001);
  const tangent = unit(after.map((v, k) => v - before[k]));
  const a = unit(cross(tangent, [0, 0, 1])),
    b = unit(cross(tangent, a));
  for (let j = 0; j <= sides; j++) {
    const v = j / sides,
      angle = TAU * v;
    const normal = a.map(
      (x, k) => x * Math.cos(angle) + b[k] * Math.sin(angle),
    );
    const radius = 0.326 + 0.035 * Math.sin(t * 3 + 0.6);
    vertices.push(
      ...center.map((x, k) => x + radius * normal[k]),
      ...normal,
      ...tangent,
      u,
      v,
    );
    if (i < rings && j < sides) {
      const k = i * (sides + 1) + j;
      indices.push(
        k,
        k + sides + 1,
        k + 1,
        k + 1,
        k + sides + 1,
        k + sides + 2,
      );
    }
  }
}
let canvas = document.querySelector("#object");
const gl = canvas.getContext("webgl", {
  alpha: true,
  antialias: true,
  premultipliedAlpha: false,
});
const vertexSource = `
attribute vec3 pt,norm,tanV;attribute vec2 uv;
uniform mat3 turn;varying vec3 N,T,P;varying vec2 U;
void main(){P=turn*pt;N=turn*norm;T=turn*tanV;U=uv;
float w=1.-P.z*.060;
gl_Position=vec4(.315*w+P.x*.326, .09*w+P.y*.57956, -P.z*.21,w);}
`;
const fragmentSource = `
precision highp float;
varying vec3 N,T,P;varying vec2 U;
void main(){
  float phase=6.2831853*(U.x*161.+U.y*2.);
  float wave=sin(phase);
  vec3 n=normalize(normalize(N)+normalize(T)*(.195*wave));
  vec3 eye=normalize(vec3(-P.x*.060,-P.y*.060,1.));
  vec3 r=reflect(-eye,n);
  float rim=pow(1.-abs(dot(n,eye)),2.);
  float horizon=smoothstep(-.65,.90,r.y);
  vec3 color=mix(vec3(.11,.044,.050),vec3(.44,.27,.26),horizon);
  float hot=exp(-4.2*pow(r.x+.52+.21*r.y,2.))*smoothstep(-.96,.3,r.y);
  color+=hot*vec3(.96,.237,.049);
  float pale=exp(-19.*pow(r.x-.46+.32*r.y,2.))*smoothstep(-.76,.44,r.y);
  color+=pale*vec3(1.09,1.00,.83);
  float violet=exp(-11.*pow(r.y+.32-r.x*.16,2.))*smoothstep(-.86,.55,r.x);
  color+=violet*vec3(.32,.32,.51);
  float strip=exp(-120.*pow(r.y-.70+.17*r.x,2.));
  color+=strip*vec3(.62,.46,.34);
  float notch=pow(.5+.5*cos(phase),5.);
  color*=1.-.37*notch;
  color+=rim*vec3(.25,.13,.1);
  color*=.90+.10*P.z;
  gl_FragColor=vec4(clamp(color,0.,1.),1.);
}`;
function shader(type, source) {
  const s = gl.createShader(type);
  gl.shaderSource(s, source);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
    throw new Error(gl.getShaderInfoLog(s));
  return s;
}
let turnLocation, program;
function setup() {
  program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragmentSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  turnLocation = gl.getUniformLocation(program, "turn");
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  for (const [name, length, offset] of [
    ["pt", 3, 0],
    ["norm", 3, 3],
    ["tanV", 3, 6],
    ["uv", 2, 9],
  ]) {
    const loc = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, length, gl.FLOAT, false, 44, offset * 4);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ELEMENT_ARRAY_BUFFER,
    new Uint16Array(indices),
    gl.STATIC_DRAW,
  );
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
}
let gpu = Boolean(gl);
if (gpu) {
  try {
    setup();
  } catch {
    gpu = false;
  }
}
let ctx = null;
if (!gpu) {
  if (gl) {
    const alternative = canvas.cloneNode(false);
    canvas.replaceWith(alternative);
    canvas = alternative;
  }
  ctx = canvas.getContext("2d");
}
function rotation(ax, ay, az) {
  const c = Math.cos,
    s = Math.sin,
    A = c(ax),
    B = s(ax),
    C = c(ay),
    D = s(ay),
    E = c(az),
    F = s(az);
  return [
    E * C,
    F * C,
    -D,
    E * D * B - F * A,
    F * D * B + E * A,
    C * B,
    E * D * A + F * B,
    F * D * A - E * B,
    C * A,
  ];
}
function rotate(v, m) {
  return [0, 1, 2].map((k) => m[k] * v[0] + m[k + 3] * v[1] + m[k + 6] * v[2]);
}
// Software rendering uses depth-sorted cross sections for browsers without WebGL.
function fallback(m) {
  const bands = [];
  for (let i = 0; i < rings; i++) {
    const points = [];
    for (let j = 0; j < sides; j += 2) {
      const k = (i * (sides + 1) + j) * 11,
        p = rotate(vertices.slice(k, k + 3), m),
        w = 1 - p[2] * 0.06;
      points.push([1262.4 + (313 * p[0]) / w, 491.4 - (313 * p[1]) / w, p[2]]);
    }
    bands.push({
      points,
      z: points.reduce((v, p) => v + p[2], 0) / points.length,
    });
  }
  ctx.clearRect(0, 0, 1920, 1080);
  for (const { points, z } of bands.sort((a, b) => a.z - b.z)) {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    const [x, y] = points[0];
    const grad = ctx.createLinearGradient(x - 45, y - 50, x + 80, y + 60);
    grad.addColorStop(0, "#382029");
    grad.addColorStop(0.31, "#fb7441");
    grad.addColorStop(0.53, "#edccb8");
    grad.addColorStop(0.71, "#7a5c70");
    grad.addColorStop(1, "#3d2528");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,214,181," + (0.25 + 0.06 * z) + ")";
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
}
let elapsed = 0,
  tiltX = 0,
  tiltY = 0,
  targetX = 0,
  targetY = 0;
function render() {
  const m = rotation(
    -0.29 + 0.09 * Math.sin(elapsed * 0.16) + tiltY,
    0.28 + 0.18 * Math.sin(elapsed * 0.2) + tiltX,
    -0.25 + 0.045 * Math.sin(elapsed * 0.19),
  );
  if (gpu) {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(turnLocation, false, m);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
  } else fallback(m);
}

let playing = !motionPref.matches,
  frame = 0,
  previous = 0;
function tick(now) {
  if (!playing || document.hidden) {
    frame = 0;
    return;
  }
  if (now - previous >= (gpu ? 32 : 98)) {
    elapsed += Math.min((now - previous) / 1000, 0.12);
    previous = now;
    tiltX += (targetX - tiltX) * 0.07;
    tiltY += (targetY - tiltY) * 0.07;
    render();
  }
  frame = requestAnimationFrame(tick);
}
function refresh() {
  cancelAnimationFrame(frame);
  frame = 0;
  previous = performance.now();
  const button = document.querySelector("#motion"),
    label = playing ? "모션 일시정지" : "모션 재생";
  button.textContent = playing ? "Ⅱ" : "▷";
  button.setAttribute("aria-label", label);
  button.title = label + " (Space)";
  if (playing && !document.hidden && slide.classList.contains("active"))
    frame = requestAnimationFrame(tick);
}
render();
refresh();
document.addEventListener("visibilitychange", refresh);
motionPref.addEventListener("change", () => {
  playing = !motionPref.matches;
  refresh();
});
document.querySelector("#motion").onclick = () => {
  playing = !playing;
  refresh();
};
slide.addEventListener("pointermove", (e) => {
  targetX = (e.clientX / innerWidth - 0.5) * 0.16;
  targetY = (e.clientY / innerHeight - 0.5) * 0.1;
});
slide.addEventListener("pointerleave", () => {
  targetX = 0;
  targetY = 0;
});
export { render as renderCover, refresh as refreshCover };
