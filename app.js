// Smiley Rehab v4 — Living GLSL Silk Atmosphere + 180 Bokeh Motes (InstancedMesh)
// + Sculpted 3D Ceramic M2 + Curved 6-Card Ribbon + Spatial Grid + Velorah Video Ending
import * as THREE from "three";

const EMAIL = "SmileyRehabtherapy@gmail.com";

const SERVICES = [
  {
    num: "01",
    title: "Occupational Therapy",
    src: "assets/cards/svc-01.png",
    specialist: "Dr. Bharti · Occupational Therapist",
    body: "Restoring small daily victories: holding a spoon comfortably, building handwriting confidence, feeling safe in sensory spaces, and moving through everyday routines without exhaustion.",
  },
  {
    num: "02",
    title: "Speech & Language Therapy",
    src: "assets/cards/svc-02.png",
    specialist: "Sonakshi · Speech Therapist",
    body: "Helping a child find their first clear words and helping adults recover natural conversation, listening, and voice after illness or injury.",
  },
  {
    num: "03",
    title: "Special Education & Learning Support",
    src: "assets/cards/svc-03.png",
    specialist: "Yashika Kalra · Special Educator",
    body: "Replacing frustration with steady confidence in reading, writing, numeracy, attention, and school readiness, shaped around how each mind learns best.",
  },
  {
    num: "04",
    title: "Behavioural Therapy & ABA",
    src: "assets/cards/svc-04.png",
    specialist: "Multidisciplinary Care Team",
    body: "Patient, structured support that brings calmer routines, emotional regulation, social ease, and practical independence for both children and families.",
  },
  {
    num: "05",
    title: "Early Intervention & Developmental Therapy",
    src: "assets/cards/svc-05.png",
    specialist: "Early Years Team",
    body: "Play-led milestone care for infants and toddlers during their most responsive years, paired with simple daily guidance parents can carry home with confidence.",
  },
  {
    num: "06",
    title: "Adult & Geriatric Rehabilitation",
    src: "assets/cards/svc-06.png",
    specialist: "Adult & Senior Rehab Care",
    body: "Dignified recovery for walking, balance, hand function, memory, and daily independence after stroke, injury, or ageing.",
  },
];

const $ = (id) => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const out = (t) => 1 - (1 - t) ** 3;
const span = (p, a, b) => clamp((p - a) / (b - a));

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const stage = $("stage");
const canvas = $("gl");

/* ---------- Renderer & Scene ---------- */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
renderer.setClearColor(0xfcf0c1, 1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
const FOV = 35;
const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 120);

/* ---------- LAYER 3: Living GLSL Organic Silk-Caustics Atmospheric Sky ---------- */
const skyUniforms = {
  uTime: { value: 0 },
  uScroll: { value: 0 },
  uPointer: { value: new THREE.Vector2(0.5, 0.5) },
};
const skyGeo = new THREE.PlaneGeometry(110, 96, 1, 1);
const skyMat = new THREE.ShaderMaterial({
  depthWrite: false,
  uniforms: skyUniforms,
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform float uTime;
    uniform float uScroll;
    uniform vec2 uPointer;
    varying vec2 vUv;

    float wave(vec2 p, float t) {
      return sin(p.x * 3.1 + t * 0.42 + cos(p.y * 2.4 - t * 0.31)) * 0.5 +
             sin(p.y * 4.2 - t * 0.28 + sin(p.x * 2.7 + t * 0.22)) * 0.5;
    }

    void main() {
      vec2 uv = vUv;
      vec2 p = uv - 0.5;
      p.x *= 1.5;

      // Subtle breathing caustic folds responding to cursor
      float w1 = wave(p * 1.15 + (uPointer - 0.5) * 0.35, uTime);
      float w2 = wave(p * 1.9 - vec2(w1 * 0.28), uTime * 0.8 + 2.1);
      float silk = smoothstep(-0.6, 0.9, (w1 + w2) * 0.55);

      // Warm morning cream / butter-yellow / blush-coral / serene mist palette
      vec3 butter = vec3(0.988, 0.941, 0.757);
      vec3 cream  = vec3(1.000, 0.984, 0.941);
      vec3 blush  = vec3(0.969, 0.855, 0.824);
      vec3 skyMst = vec3(0.863, 0.933, 0.961);

      vec3 col = mix(butter, cream, silk * 0.78);
      col = mix(col, blush, smoothstep(0.3, 0.95, sin(uv.x * 3.14 + uTime * 0.14) * (1.0 - uv.y)) * 0.34);
      col = mix(col, skyMst, smoothstep(0.35, 1.0, uv.y * 0.85 + uv.x * 0.3) * 0.28 * smoothstep(0.05, 0.55, uScroll));

      // Gentle cursor sun-glow
      float glow = exp(-length(uv - uPointer) * 3.4);
      col += vec3(0.045, 0.032, 0.01) * glow;

      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
const skyMesh = new THREE.Mesh(skyGeo, skyMat);
skyMesh.position.set(0, 0, -28);
scene.add(skyMesh);

/* ---------- Studio Daylight Rig ---------- */
scene.add(new THREE.HemisphereLight(0xfffdf5, 0xf2dda8, 1.38));
const keyLight = new THREE.DirectionalLight(0xfff6e0, 2.05);
keyLight.position.set(4.5, 5.5, 6.2);
scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0x7fd2e8, 1.25);
rimLight.position.set(-5.0, 2.4, 3.8);
scene.add(rimLight);
const fillLight = new THREE.DirectionalLight(0xf6b8a8, 0.68);
fillLight.position.set(0.4, -3.5, 4.0);
scene.add(fillLight);

/* ---------- LAYER 1: 180 Luminous Floating Bokeh Motes (aa-animation-skill InstancedMesh!) ---------- */
const MOTE_COUNT = 160;
const moteGeo = new THREE.SphereGeometry(0.045, 10, 8);
const moteMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.48 });
const motes = new THREE.InstancedMesh(moteGeo, moteMat, MOTE_COUNT);
const moteData = [];
const dummy = new THREE.Object3D();
const tmpCol = new THREE.Color();
const MOTE_HEX = [0xf5ba28, 0x7bc1c9, 0xe89c8a, 0xfffbf0, 0x8ac9ac];
for (let i = 0; i < MOTE_COUNT; i++) {
  const x = (Math.random() - 0.5) * 18;
  const y = (Math.random() - 0.5) * 10;
  const z = -2.2 - Math.random() * 14;
  const sc = 0.45 + Math.random() * 1.4;
  const sp = 0.3 + Math.random() * 0.7;
  const ph = Math.random() * Math.PI * 2;
  moteData.push({ x, y, z, sc, sp, ph });
  tmpCol.setHex(MOTE_HEX[i % MOTE_HEX.length]);
  motes.setColorAt(i, tmpCol);
}
if (motes.instanceColor) motes.instanceColor.needsUpdate = true;
scene.add(motes);

/* ---------- LAYER 2: Tactile 3D Ceramic M2 Sculpture ---------- */
const ceramic = (hex, roughness = 0.25, clearcoat = 0.58) =>
  new THREE.MeshPhysicalMaterial({ color: hex, roughness, metalness: 0.04, clearcoat, clearcoatRoughness: 0.2 });

function makeCappedTube(points, radius, material, segs = 64) {
  const g = new THREE.Group();
  const c = new THREE.CubicBezierCurve3(...points);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(c, segs, radius, 26, false), material));
  const cap = new THREE.SphereGeometry(radius, 22, 16);
  const s = new THREE.Mesh(cap, material); s.position.copy(c.getPoint(0));
  const e = new THREE.Mesh(cap, material); e.position.copy(c.getPoint(1));
  g.add(s, e);
  return g;
}

const m2Root = new THREE.Group();
m2Root.position.set(0, -0.28, -6.2);
scene.add(m2Root);

const sx = (x) => (x - 100) * 0.0215;
const sy = (y) => (88 - y) * 0.0215;

const sunPts = [];
for (let i = 0; i <= 40; i++) {
  const a = Math.PI - (i / 40) * Math.PI;
  sunPts.push(new THREE.Vector3(sx(100 + 33 * Math.cos(a)), sy(68 - 33 * Math.sin(a)), 0));
}
const sunCurve = new THREE.CatmullRomCurve3(sunPts);
const sunMat = ceramic(0xe08722, 0.24, 0.62);
const sunG = new THREE.Group();
sunG.add(new THREE.Mesh(new THREE.TubeGeometry(sunCurve, 48, 0.135, 22, false), sunMat));
const sunCap = new THREE.SphereGeometry(0.135, 20, 16);
const sc0 = new THREE.Mesh(sunCap, sunMat); sc0.position.copy(sunCurve.getPoint(0));
const sc1 = new THREE.Mesh(sunCap, sunMat); sc1.position.copy(sunCurve.getPoint(1));
sunG.add(sc0, sc1);
m2Root.add(sunG);

const curveG = makeCappedTube(
  [new THREE.Vector3(sx(24), sy(88), 0), new THREE.Vector3(sx(56), sy(130), 0), new THREE.Vector3(sx(128), sy(130), 0), new THREE.Vector3(sx(162), sy(72), 0)],
  0.155,
  ceramic(0x1a2b49, 0.22, 0.64)
);
m2Root.add(curveG);

const baseG = makeCappedTube(
  [new THREE.Vector3(sx(52), sy(122), 0), new THREE.Vector3(sx(80), sy(140), 0), new THREE.Vector3(sx(122), sy(140), 0), new THREE.Vector3(sx(148), sy(122), 0)],
  0.108,
  ceramic(0x127391, 0.24, 0.54)
);
m2Root.add(baseG);

const coralBall = new THREE.Mesh(new THREE.SphereGeometry(0.24, 34, 26), ceramic(0xdc6460, 0.16, 0.88));
coralBall.position.set(sx(170), sy(54), 0.22);
m2Root.add(coralBall);

const haloMat = new THREE.MeshStandardMaterial({ color: 0xcc5e58, roughness: 0.6, transparent: true, opacity: 0.45 });
const haloRing = new THREE.Mesh(new THREE.TorusGeometry(1.94, 0.022, 14, 96), haloMat);
haloRing.rotation.set(0.28, -0.2, 0.1);
haloRing.position.z = -0.55;
m2Root.add(haloRing);

const orbitRingMat = new THREE.MeshStandardMaterial({ color: 0x127391, roughness: 0.55, transparent: true, opacity: 0.24 });
const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.014, 12, 96), orbitRingMat);
orbitRing.rotation.set(1.18, 0.24, 0.18);
m2Root.add(orbitRing);

const tokens = [];
const addToken = (mesh, pos, speed, amp, rx, ry) => {
  mesh.position.set(...pos);
  m2Root.add(mesh);
  tokens.push({ mesh, base: pos, speed, amp, rx, ry, ph: Math.random() * Math.PI * 2 });
};
addToken(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), ceramic(0x7bc1c9, 0.3, 0.35)), [-2.08, 0.82, -0.22], 1.1, 0.14, 0.004, 0.006);
addToken(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), ceramic(0xf5ba28, 0.28, 0.4)), [-1.62, 1.24, 0.28], 1.3, 0.11, -0.005, 0.004);
addToken(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.32, 4), ceramic(0xeb8682, 0.32, 0.3)), [-2.05, -0.82, 0.28], 0.9, 0.13, 0.003, -0.007);
const waveRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.055, 16, 40), ceramic(0x8ac9ac, 0.28, 0.45));
waveRing.rotation.set(0.35, 0.72, 0.12);
addToken(waveRing, [2.16, 0.62, -0.06], 1.12, 0.13, 0.004, 0.003);
addToken(new THREE.Mesh(new THREE.SphereGeometry(0.16, 26, 20), ceramic(0xfce2e4, 0.24, 0.6)), [1.78, -0.94, 0.36], 1.35, 0.12, 0, 0);
addToken(new THREE.Mesh(new THREE.SphereGeometry(0.13, 22, 18), ceramic(0xd8eef6, 0.24, 0.6)), [-1.32, -1.2, -0.18], 0.95, 0.13, 0, 0);

/* ---------- Vante 3D Curved Sweeping Ribbon ---------- */
let path, PATH_L = 1;
const SAMPLES = 1200, pathP = [], pathT = [];
const PH0 = -1.45, PH1 = Math.PI * 2 + 1.3;

function buildPath() {
  const pts = [];
  for (let i = 0; i <= 160; i++) {
    const t = i / 160, ph = mix(PH0, PH1, t), cs = Math.cos(ph), u = 2 * t - 1;
    const depth = cs > 0 ? 7.2 + 8.8 * cs ** 0.85 : 7.2 + 1.8 * cs;
    const edge = 0.88 + 0.42 * span(0.14 - t, 0, 0.14) + 0.65 * span(t, 0.85, 1);
    pts.push(new THREE.Vector3(edge * Math.sin(ph) * depth * 0.56, 0.28 * Math.sign(u) * Math.abs(u) ** 1.3 * depth * 0.54, -depth));
  }
  path = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  path.arcLengthDivisions = 1500;
  PATH_L = path.getLength();
  pathP.length = pathT.length = 0;
  for (let i = 0; i <= SAMPLES; i++) {
    const u = i / SAMPLES;
    pathP.push(path.getPointAt(u));
    pathT.push(path.getTangentAt(u));
  }
}

const at = (s, op, ot) => {
  const f = clamp(s / PATH_L) * SAMPLES;
  const i = Math.min(SAMPLES - 1, Math.floor(f));
  const k = f - i;
  op.lerpVectors(pathP[i], pathP[i + 1], k);
  ot.lerpVectors(pathT[i], pathT[i + 1], k).normalize();
};

const CARD_W = 2.15, CARD_H = 1.34, GAP = 0.08, STEP = CARD_W + GAP, NX = 28, NY = 3;
const vs = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const fs = `uniform sampler2D map;uniform float aspect,opacity,radius,hover;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=fwidth(d),a=(1.-smoothstep(-px,px,d))*opacity;
  if(a<.01)discard;
  vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
  vec3 c=texture2D(map,uv).rgb;
  float edge=smoothstep(-.014-px,-.014,d);
  c=mix(c,vec3(.99,.97,.91),edge*.28);
  c+=hover*.045;
  gl_FragColor=vec4(c,a);
}`;

const loader = new THREE.TextureLoader();
const cards = SERVICES.map((svc, i) => {
  const tex = loader.load(svc.src);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
  const mat = new THREE.ShaderMaterial({
    vertexShader: vs,
    fragmentShader: fs,
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: { map: { value: tex }, aspect: { value: CARD_W / CARD_H }, opacity: { value: 1 }, radius: { value: 0.032 }, hover: { value: 0 } },
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  return { i, svc, geo, mat, mesh, rect: null, hover: 0 };
});

/* ---------- Responsive Resize ---------- */
const GZ = 7.9;
let W = 1, H = 1, asp = 1, cols = 3, rows = 2, tanH = 0.3153;
function resize() {
  W = window.innerWidth; H = window.innerHeight; asp = W / H;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(W, H, false);
  camera.aspect = asp;
  camera.fov = asp < 16 / 9 ? Math.atan(0.561 / asp) * 360 / Math.PI : FOV;
  camera.updateProjectionMatrix();
  tanH = Math.tan(camera.fov * Math.PI / 360);
  cols = asp < 0.9 ? 2 : 3;
  rows = asp < 0.9 ? 3 : 2;
}
window.addEventListener("resize", resize);
resize();
buildPath();

function gridSlot(i) {
  const vh = 2 * GZ * tanH, vw = vh * asp, gw = vw * (cols === 3 ? 0.74 : 0.88), gap = gw * 0.022;
  const cw = (gw - gap * (cols - 1)) / cols, ch = cw / (CARD_W / CARD_H), gh = ch * rows + gap * 1.45 * (rows - 1);
  const c = i % cols, r = Math.floor(i / cols);
  return { x: -gw / 2 + cw / 2 + c * (cw + gap), y: gh / 2 - ch / 2 - r * (ch + gap * 1.45) - vh * 0.035, w: cw, h: ch, vw, vh, c, r };
}

const op = new THREE.Vector3(), ot = new THREE.Vector3(), up = new THREE.Vector3();
const Y = new THREE.Vector3(0, 1, 0), vp = new THREE.Vector3();

function poseRibbon(c, head) {
  const pos = c.geo.attributes.position, centre = head - c.i * STEP;
  for (let iy = 0; iy <= NY; iy++) for (let ix = 0; ix <= NX; ix++) {
    const k = iy * (NX + 1) + ix, lu = ix / NX - 0.5, lv = 0.5 - iy / NY;
    at(centre + lu * CARD_W, op, ot);
    up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
    vp.copy(op).addScaledVector(up, lv * CARD_H);
    pos.setXYZ(k, vp.x, vp.y, vp.z);
  }
  pos.needsUpdate = true;
}

function poseGrid(c, q, outFade, liftY) {
  const g = gridSlot(c.i), pos = c.geo.attributes.position;
  const dx = (g.c - (cols - 1) / 2) * 1.15, dy = g.r < rows / 2 ? 1 : -1;
  const ox = dx * g.vw * 0.58 * (1 - q), oy = dy * g.vh * (g.c === 1 ? 0.9 : 0.36) * (1 - q);
  const tilt = (1 - q) * 0.22 * (g.c - 1 || 0.5) * dy, cs = Math.cos(tilt), sn = Math.sin(tilt);
  const zBoost = c.hover * 0.24;
  for (let iy = 0; iy <= NY; iy++) for (let ix = 0; ix <= NX; ix++) {
    const k = iy * (NX + 1) + ix, x = (ix / NX - 0.5) * g.w, y = (0.5 - iy / NY) * g.h;
    pos.setXYZ(k, g.x + ox + x * cs - y * sn, g.y + oy + x * sn + y * cs + liftY, -GZ - (1 - q) * 0.6 * Math.sin((ix / NX) * Math.PI) + zBoost);
  }
  pos.needsUpdate = true;
  c.mat.uniforms.opacity.value = outFade;
  c.rect = { ...g, y: g.y + liftY };
}

/* ---------- Controls: Scroll + Drag Spin + Pager + Drawer + 3D Card Flip ---------- */
let target = 0, p = 0;
let ptrX = 0, ptrY = 0, dragX = 0, dragY = 0, dragging = false, lx = 0, ly = 0;
let hitCard = null;

const readScroll = () => {
  const t = $("track");
  target = clamp(window.scrollY / Math.max(1, t.offsetHeight - window.innerHeight));
};
window.addEventListener("scroll", readScroll, { passive: true });
readScroll();

const STOPS = [0, 0.34, 0.69, 0.98];
document.querySelectorAll("#pager button").forEach((btn, idx) => {
  btn.addEventListener("click", () => {
    const t = $("track");
    window.scrollTo({ top: (t.offsetHeight - window.innerHeight) * STOPS[idx], behavior: "smooth" });
  });
});

canvas.addEventListener("pointerdown", (e) => {
  if (hitCard && p > 0.60 && p < 0.80) { openDrawer(hitCard.svc); return; }
  if (p < 0.26) { dragging = true; lx = e.clientX; ly = e.clientY; canvas.classList.add("is-dragging"); }
});
window.addEventListener("pointerup", () => { dragging = false; canvas.classList.remove("is-dragging"); });

const hoverPill = $("hover-pill");
canvas.addEventListener("pointermove", (e) => {
  ptrX = e.clientX / W - 0.5;
  ptrY = e.clientY / H - 0.5;
  skyUniforms.uPointer.value.set(e.clientX / W, 1 - e.clientY / H);

  if (dragging) {
    dragY += (e.clientX - lx) * 0.0085;
    dragX = clamp(dragX + (e.clientY - ly) * 0.0065, -0.65, 0.65);
    lx = e.clientX; ly = e.clientY;
    return;
  }

  let found = null;
  if (p > 0.60 && p < 0.80) {
    const nx = e.clientX / W - 0.5, ny = 0.5 - e.clientY / H;
    for (const c of cards) {
      const g = c.rect;
      if (!g) continue;
      if (Math.abs(nx * g.vw - g.x) < g.w / 2 && Math.abs(ny * g.vh - g.y) < g.h / 2) found = c;
    }
  }
  hitCard = found;
  canvas.classList.toggle("is-pointer", Boolean(found));
  hoverPill.style.opacity = found ? "1" : "0";
  if (found) {
    hoverPill.textContent = `${found.svc.num} · ${found.svc.title}  ↗`;
    hoverPill.style.transform = `translate3d(${e.clientX + 16}px, ${e.clientY + 14}px, 0)`;
  }
});

// Interactive 3D flip card inside Velorah ocean-navy ending
const cardTilt = $("end-card-tilt");
const cardInner = $("end-card-inner");
const flipBtn = $("end-flip-btn");
const cardSideLabel = $("end-card-label");
let cardFlipped = false;
const toggleCard = () => {
  cardFlipped = !cardFlipped;
  cardInner.classList.toggle("is-flipped", cardFlipped);
  flipBtn.textContent = cardFlipped ? "Show front" : "Flip card";
  cardSideLabel.textContent = cardFlipped ? "Back · Team & email contact" : "Front · Services & email";
};
if (flipBtn) flipBtn.addEventListener("click", toggleCard);
if (cardTilt) {
  cardTilt.addEventListener("click", toggleCard);
  if (!prefersReduced) {
    cardTilt.addEventListener("pointermove", (e) => {
      const r = cardTilt.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      cardTilt.style.transform = `rotateX(${(-ny * 14).toFixed(2)}deg) rotateY(${(nx * 16).toFixed(2)}deg)`;
    });
    cardTilt.addEventListener("pointerleave", () => { cardTilt.style.transform = ""; });
  }
}

// Drawer
const drawer = $("drawer-backdrop");
function openDrawer(svc) {
  $("dw-num").textContent = `${svc.num} / 06`;
  $("dw-title").textContent = svc.title;
  $("dw-body").textContent = svc.body;
  $("dw-lead").textContent = svc.specialist;
  $("dw-mail").href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Enquiry — ${svc.title} at Smiley Rehab`)}`;
  drawer.classList.add("is-open");
}
const closeDrawer = () => drawer.classList.remove("is-open");
$("dw-close").addEventListener("click", closeDrawer);
drawer.addEventListener("click", (e) => { if (e.target === drawer) closeDrawer(); });
window.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });

// Copy email & scroll-to-top CTA
const copyBtn = $("copy-email-btn");
const endNote = $("end-note");
if (copyBtn) {
  copyBtn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(EMAIL); endNote.textContent = `Copied: ${EMAIL}`; }
    catch { endNote.textContent = EMAIL; }
    setTimeout(() => { endNote.textContent = "Panchkula & Chandigarh · Enquiries by email only"; }, 3200);
  });
}

const botCta = $("bot-cta");
if (botCta) {
  botCta.addEventListener("click", () => {
    const t = $("track");
    window.scrollTo({ top: p > 0.8 ? 0 : (t.offsetHeight - window.innerHeight) * 0.34, behavior: "smooth" });
  });
}

// Ensure background video plays gracefully once ending enters view
const bgVideo = $("bg-video");
let endingVisible = false;

/* ---------- Main Animation Loop ---------- */
const RIB_A = 0.14, RIB_B = 0.56;
const clock = new THREE.Clock();
let lastT = performance.now();

function renderScene(time) {
  const pp = p;

  // Update living atmospheric sky & bokeh dust motes
  skyUniforms.uTime.value = time;
  skyUniforms.uScroll.value = pp;

  for (let i = 0; i < MOTE_COUNT; i++) {
    const m = moteData[i];
    dummy.position.set(m.x + Math.sin(time * m.sp * 0.6 + m.ph) * 0.25, m.y + Math.sin(time * m.sp + m.ph) * 0.42, m.z);
    dummy.scale.setScalar(m.sc * (0.85 + Math.sin(time * m.sp * 1.4 + m.ph) * 0.18));
    dummy.updateMatrix();
    motes.setMatrixAt(i, dummy.matrix);
  }
  motes.instanceMatrix.needsUpdate = true;

  // Chapter 01 Opening Overlay
  const hOut = 1 - span(pp, 0.05, 0.14);
  $("hero-overlay").style.opacity = hOut;
  $("hero-overlay").style.transform = `translate3d(0, ${-span(pp, 0.05, 0.16) * 44}px, 0)`;
  $("cross").style.opacity = hOut * 0.9;

  // Chapter 02 Kinetic Words framing the ribbon cleanly (never covering cards)
  const mIn = out(span(pp, 0.14, 0.22));
  const mOut = 1 - span(pp, 0.50, 0.58);
  const mRun = mix(-32, 34, span(pp, 0.12, 0.58));
  $("mid-l1").style.opacity = mIn * mOut * 0.28;
  $("mid-l1").style.transform = `translate3d(${mRun}vw, 0, 0)`;
  $("mid-l2").style.opacity = mIn * mOut * 0.28;
  $("mid-l2").style.transform = `translate3d(${-mRun}vw, 0, 0)`;

  // Sculpted 3D M2 Ceramic Mark
  const m2Sep = ease(span(pp, 0.05, 0.28));
  const m2Scale = mix(W < 760 ? 0.68 : 0.68, 0.44, ease(span(pp, 0.08, 0.28)));
  const m2Fade = 1 - span(pp, 0.54, 0.66);
  m2Root.visible = m2Fade > 0.01;
  if (m2Root.visible) {
    m2Root.scale.setScalar(m2Scale);
    m2Root.position.z = mix(-6.2, -10.8, m2Sep);
    m2Root.position.y = mix(W < 760 ? 0.0 : -0.34, 0.0, m2Sep) + Math.sin(time * 1.15) * 0.07;
    const gx = 0.06 + ptrY * 0.26 + dragX + m2Sep * 0.16;
    const gy = -0.14 + ptrX * 0.42 + dragY + Math.sin(time * 0.38) * 0.14;
    m2Root.rotation.x += (gx - m2Root.rotation.x) * 0.07;
    m2Root.rotation.y += (gy - m2Root.rotation.y) * 0.07;
    sunG.position.z = -0.18 - m2Sep * 1.15;
    curveG.position.z = 0.06 + m2Sep * 0.05;
    baseG.position.z = 0.30 + m2Sep * 0.85;
    coralBall.position.z = 0.24 + m2Sep * 1.25;
    coralBall.position.y = sy(54) + Math.sin(time * 1.8) * 0.08;
    haloRing.rotation.z = 0.1 + time * 0.07;
    orbitRing.rotation.z = 0.18 - time * 0.12;
    haloMat.opacity = 0.45 * m2Fade;
    orbitRingMat.opacity = 0.24 * m2Fade;
    tokens.forEach((tk) => {
      tk.mesh.position.y = tk.base[1] + Math.sin(time * tk.speed + tk.ph) * tk.amp;
      tk.mesh.rotation.x += tk.rx;
      tk.mesh.rotation.y += tk.ry;
    });
  }

  // Curved Ribbon -> 3x2 Spatial Grid
  const pr = span(pp, RIB_A, RIB_B);
  const head = mix(0, PATH_L + cards.length * STEP, pr);
  const gridLeave = ease(span(pp, 0.75, 0.84));
  const liftY = gridLeave * 3.6;
  const gridFade = 1 - gridLeave;

  for (const c of cards) {
    c.hover += ((c === hitCard ? 1 : 0) - c.hover) * 0.14;
    c.mat.uniforms.hover.value = c.hover;
    const s = head - c.i * STEP, end = PATH_L - CARD_W;
    if (s < end) {
      c.mesh.visible = pp >= RIB_A - 0.01 && s > CARD_W * 0.2;
      c.rect = null;
      c.mat.uniforms.opacity.value = 1;
      if (c.mesh.visible) poseRibbon(c, head);
    } else {
      const st = mix(RIB_A, RIB_B, (end + c.i * STEP) / (PATH_L + cards.length * STEP));
      const q = out(span(pp, st, st + 0.11));
      c.mesh.visible = q > 0.001 && gridFade > 0.01;
      if (c.mesh.visible) poseGrid(c, q, gridFade, liftY);
    }
  }

  $("rule").style.transform = `scaleX(${ease(span(pp, 0.56, 0.68)) * (1 - gridLeave)})`;
  const ghIn = ease(span(pp, 0.60, 0.68)) * (1 - span(pp, 0.74, 0.80));
  $("grid-head").style.opacity = ghIn;
  $("grid-head").style.transform = `translate3d(0, ${(1 - ghIn) * 14}px, 0)`;

  // Chapter 04: Velorah Fullscreen Ocean-Navy Video Ending + Liquid Glass + 3D Card
  const endIn = ease(span(pp, 0.76, 0.86));
  const endEl = $("ending");
  endEl.style.opacity = endIn;
  endEl.style.visibility = endIn > 0.01 ? "visible" : "hidden";
  endEl.style.transform = `translate3d(0, ${(1 - endIn) * 20}px, 0)`;
  const isEnd = endIn > 0.45;
  endEl.classList.toggle("is-active", isEnd);
  stage.classList.toggle("is-dark", isEnd);

  if (isEnd && !endingVisible) {
    endingVisible = true;
    bgVideo?.play().catch(() => {});
  } else if (!isEnd && endingVisible) {
    endingVisible = false;
  }

  // Pager & Progress
  const idx = pp < 0.14 ? 0 : pp < 0.56 ? 1 : pp < 0.76 ? 2 : 3;
  document.querySelectorAll("#pager button").forEach((b, i) => b.classList.toggle("is-active", i === idx));
  $("progress-bar").style.transform = `scaleX(${pp})`;
  if (botCta) botCta.textContent = pp > 0.8 ? "BACK TO TOP ↑" : "SCROLL TO EXPLORE";

  // Pause expensive 3D draw once fully covered by ending video!
  if (endIn < 0.995) renderer.render(scene, camera);
}

function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  p = prefersReduced ? target : p + (target - p) * (1 - Math.exp(-dt * 7));
  if (Math.abs(target - p) < 0.00005) p = target;
  renderScene(clock.getElapsedTime());
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
