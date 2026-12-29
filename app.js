// Smiley Rehab v2 — Seamless Scroll-Driven 3D Diorama Journey
// Powered by `aa-animation-skill` v6.9.0 (`StageCore` deterministic math, nudgeCurve,
// seeded PRNG, logZoom) + Three.js WebGL sunlight dust motes + self-drawing SVG ribbon path.
import * as THREE from "three";

const SC = window.StageCore;
const EMAIL = "SmileyRehabtherapy@gmail.com";

const STOPS = [
  {
    id: "hero",
    label: "Home",
    kind: "hero",
    img: "assets/dioramas/diorama_00_hero.webp",
    alt: "Miniature sunlit Smiley Rehab pavilion with warm ocean-teal arches and a welcoming therapist greeting a mother and child",
    x: 0,
    y: 95,
    s: 1.0,
    p: 0.0,
  },
  {
    id: "ot",
    label: "01",
    num: "01 / 06",
    kind: "service",
    title: "Occupational Therapy",
    shortDesc: "Everyday independence through play — holding spoons, handwriting confidence, balance, and feeling steady in busy spaces.",
    specialist: "Bharti · Occupational Therapist",
    chips: ["Grip & spoons", "Loud rooms", "Balance & dressing"],
    body: "Restoring small daily victories: holding a spoon comfortably, building handwriting confidence, feeling steady in sensory spaces, and moving through everyday routines without exhaustion.",
    img: "assets/dioramas/diorama_01_ot.webp",
    alt: "Indian occupational therapist guiding a smiling child with stacking blocks, pegboard, and lacing beads",
    x: 1200,
    y: 35,
    s: 1.06,
    p: 0.145,
  },
  {
    id: "speech",
    label: "02",
    num: "02 / 06",
    kind: "service",
    title: "Speech & Language Therapy",
    shortDesc: "Warm one-on-one coaching for first words, clear sounds, listening, and natural conversation at any age.",
    specialist: "Sonakshi Singh · Speech Therapist",
    chips: ["First words", "Unclear speech", "Post-illness voice"],
    body: "Helping a child find their first clear words and helping adults recover natural conversation, listening, and voice after illness or injury.",
    img: "assets/dioramas/diorama_02_speech.webp",
    alt: "Indian speech therapist working across a wooden table with a happy child using picture cards, a mirror, and a soft puppet",
    x: 2420,
    y: 165,
    s: 1.06,
    p: 0.285,
  },
  {
    id: "special-ed",
    label: "03",
    num: "03 / 06",
    kind: "service",
    title: "Special Education & Learning Support",
    shortDesc: "Patient, hands-on teaching built around how each child reads, counts, remembers, and finds confidence in class.",
    specialist: "Yashika Kalra · Special Educator",
    chips: ["Slow reading", "Classroom focus", "Writing strain"],
    body: "Replacing frustration with steady confidence in reading, writing, numeracy, attention, and school readiness, shaped around how each mind learns best.",
    img: "assets/dioramas/diorama_03_special_ed.webp",
    alt: "Indian special educator helping a smiling child at an oak desk with a wooden abacus and tactile blocks",
    x: 3640,
    y: 25,
    s: 1.06,
    p: 0.425,
  },
  {
    id: "aba",
    label: "04",
    num: "04 / 06",
    kind: "service",
    title: "Behavioural Therapy & ABA",
    shortDesc: "Positive, calm routines that celebrate small wins, support big feelings, and make daily life easier for families.",
    specialist: "Multidisciplinary Care Team",
    chips: ["Big overwhelm", "Routine shifts", "Waiting & sharing"],
    body: "Patient, structured support that brings calmer routines, emotional regulation, social ease, and practical independence for both children and families.",
    img: "assets/dioramas/diorama_04_aba.webp",
    alt: "Smiling Indian therapist giving an encouraging high-five to a joyful child next to a star token easel",
    x: 4860,
    y: 165,
    s: 1.06,
    p: 0.565,
  },
  {
    id: "early",
    label: "05",
    num: "05 / 06",
    kind: "service",
    title: "Early Intervention & Developmental Therapy",
    shortDesc: "Gentle play-led support for toddlers and parents during the earliest, most responsive years of growth.",
    specialist: "Early Years Team",
    chips: ["Late first steps", "Eye contact", "Shared play"],
    body: "Play-led milestone care for infants and toddlers during their most responsive years, paired with simple daily guidance parents can carry home with confidence.",
    img: "assets/dioramas/diorama_05_early.webp",
    alt: "Indian mother and therapist seated on a woven mat guiding a toddler reaching for pastel stacking rings",
    x: 6080,
    y: 35,
    s: 1.06,
    p: 0.705,
  },
  {
    id: "adult",
    label: "06",
    num: "06 / 06",
    kind: "service",
    title: "Adult & Geriatric Rehabilitation",
    shortDesc: "Dignified movement, balance, hand coordination, and memory recovery after stroke, injury, or ageing.",
    specialist: "Adult & Senior Rehab Care",
    chips: ["Unsteady walk", "Post-stroke care", "Memory & routine"],
    body: "Dignified recovery for walking, balance, hand function, memory, and daily independence after stroke, injury, or ageing.",
    img: "assets/dioramas/diorama_06_adult.webp",
    alt: "Indian therapist walking beside a smiling grandfather practicing balance steps on wooden parallel bars",
    x: 7300,
    y: 155,
    s: 1.06,
    p: 0.845,
  },
  {
    id: "finale",
    label: "Team",
    kind: "finale",
    img: "assets/dioramas/diorama_07_horizon.webp",
    alt: "Child, young adult, and elder standing hand-in-hand looking along a pastel curved path toward a golden sunrise",
    x: 8560,
    y: 165,
    s: 0.96,
    p: 1.0,
  },
];

const $ = (id) => document.getElementById(id);
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const worldEl = $("world");
const dioLayer = $("diorama-layer");
const heroUI = $("hero-ui");
const stopUI = $("stop-ui");
const stopChips = $("stop-chips");
const finaleUI = $("finale-ui");
const railEl = $("rail");
const progEl = $("progress-line");
const nextBtn = $("next-stop-btn");

/* ---------- Build DOM Diorama Islands & Ribbon Path ---------- */
const stopNodes = [];
STOPS.forEach((st, idx) => {
  const el = document.createElement("div");
  el.className = `dio-stop${st.kind === "hero" ? " is-hero" : ""}${st.kind === "finale" ? " is-horizon" : ""}`;
  if (st.kind === "service") el.classList.add("dio-clickable");
  el.dataset.idx = idx;

  const tilt = document.createElement("div");
  tilt.className = "dio-tilt";
  const img = document.createElement("img");
  img.className = "dio-img";
  img.src = st.img;
  img.alt = st.alt;
  img.loading = idx <= 2 ? "eager" : "lazy";
  img.decoding = "async";
  tilt.appendChild(img);
  el.appendChild(tilt);

  if (st.kind === "service") {
    el.addEventListener("click", () => openDrawer(st));
  }
  dioLayer.appendChild(el);
  stopNodes.push({ el, tilt, st, hoverX: 0, hoverY: 0 });

  // Station scrubber button
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = st.label;
  btn.title = st.title || (st.kind === "hero" ? "Welcome Pavilion" : "Care Team & Card");
  btn.addEventListener("click", () => jumpToStop(idx));
  railEl.appendChild(btn);
});
const railBtns = [...railEl.querySelectorAll("button")];

// Smooth cubic ribbon path meandering through all 8 diorama floors
function buildRibbonD(yOffset = 0, amp = 0) {
  const pts = [
    { x: -750, y: 315 + yOffset },
    ...STOPS.map((s, i) => ({ x: s.x, y: s.y + (s.kind === "hero" ? 255 : 185) + yOffset + (i % 2 ? amp : -amp) })),
    { x: 9350, y: 275 + yOffset },
  ];
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const cx = (a.x + b.x) * 0.5;
    d += ` C ${cx} ${a.y}, ${cx} ${b.y}, ${b.x} ${b.y}`;
  }
  return d;
}

const ribButter = $("rib-butter");
const ribTeal = $("rib-teal");
const ribCoral = $("rib-coral");
const ribDraw = $("rib-draw");
ribButter.setAttribute("d", buildRibbonD(0, 12));
ribTeal.setAttribute("d", buildRibbonD(38, -22));
ribCoral.setAttribute("d", buildRibbonD(-30, 18));
ribDraw.setAttribute("d", buildRibbonD(8, -8));

const drawLen = ribDraw.getTotalLength();
ribDraw.style.strokeDasharray = `${drawLen}`;
ribDraw.style.strokeDashoffset = `${drawLen}`;

/* ---------- Position Dioramas on World Coordinates ---------- */
function layoutWorld() {
  stopNodes.forEach(({ el, st }) => {
    if (prefersReduced) {
      el.style.left = "";
      el.style.top = "";
      return;
    }
    el.style.left = `${st.x}px`;
    el.style.top = `${st.y}px`;
  });
}
layoutWorld();

/* ---------- Three.js WebGL Sunlight Dust Motes (aa-animation-skill seeded PRNG) ---------- */
let atmos = null;
function initAtmos() {
  if (prefersReduced) return;
  try {
    const canvas = $("gl-atmos");
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 100);
    camera.position.z = 14;

    const rng = SC.mulberry32(20261229);
    const count = 95;
    const pos = new Float32Array(count * 3);
    const phase = new Float32Array(count);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color("#E08722"),
      new THREE.Color("#127391"),
      new THREE.Color("#E99A8D"),
      new THREE.Color("#F2CF84"),
    ];
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 0] = (rng() - 0.5) * 34;
      pos[i * 3 + 1] = (rng() - 0.5) * 18;
      pos[i * 3 + 2] = (rng() - 0.5) * 10;
      phase[i] = rng() * Math.PI * 2;
      const c = palette[Math.floor(rng() * palette.length)];
      col[i * 3 + 0] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    geo.setAttribute("aCol", new THREE.BufferAttribute(col, 3));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 }, uScroll: { value: 0 }, uPointer: { value: new THREE.Vector2() } },
      vertexShader: `
        attribute float aPhase;
        attribute vec3 aCol;
        uniform float uTime, uScroll;
        uniform vec2 uPointer;
        varying vec3 vCol;
        varying float vAlpha;
        void main() {
          vCol = aCol;
          vec3 p = position;
          p.x = mod(p.x - uScroll * 28.0 + uPointer.x * 1.4 + 17.0, 34.0) - 17.0;
          p.y += sin(uTime * 0.45 + aPhase) * 0.42 + uPointer.y * 0.65;
          vAlpha = 0.20 + 0.16 * sin(uTime * 0.9 + aPhase * 2.0);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = clamp((135.0 / -mv.z), 4.0, 14.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec3 vCol;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          float a = smoothstep(0.5, 0.08, d) * vAlpha;
          if (a < 0.01) discard;
          gl_FragColor = vec4(vCol, a);
        }
      `,
    });

    const pts = new THREE.Points(geo, mat);
    scene.add(pts);

    const resize = () => {
      const w = window.innerWidth;
      const h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", resize);

    atmos = { renderer, scene, camera, mat, resize };
  } catch (_e) {
    atmos = null;
  }
}
initAtmos();

/* ---------- Optional Subtle Marimba Chime (off by default) ---------- */
let audioCtx = null;
let soundOn = false;
const CHIME_HZ = [392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99, 880.0];
function playChime(idx) {
  if (!soundOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(CHIME_HZ[idx % CHIME_HZ.length], t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.045, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.58);
  } catch (_e) {}
}

$("sound-btn").addEventListener("click", (e) => {
  soundOn = !soundOn;
  e.currentTarget.textContent = soundOn ? "Sound on" : "Sound off";
  e.currentTarget.setAttribute("aria-pressed", String(soundOn));
  if (soundOn) playChime(activeIdx);
});

/* ---------- Camera Keyframe Sampling via StageCore ---------- */
const camKeysX = STOPS.map((s) => [s.p, s.x]);
const camKeysY = STOPS.map((s) => [s.p, s.y]);

function stopScaleForViewport(st, vw, vh) {
  if (vh > vw * 1.1) {
    // Portrait tablet & phone: keep diorama generous & cleanly framed inside open middle band
    if (st.kind === "hero") return Math.min(vw / 1040, vh / 1280) * 1.10;
    if (st.kind === "finale") return Math.min(vw / 1080, vh / 1380) * 0.86;
    return Math.min(vw / 940, vh / 1150) * 1.14;
  }
  const base = Math.min(vw / 1380, vh / 800);
  if (st.kind === "hero") return base * 0.96;
  if (st.kind === "finale") return base * 0.88;
  return base * 1.00;
}

function getYShiftForViewport(st, vw, vh) {
  if (vh > vw * 1.1) {
    if (st.kind === "hero") return vh * 0.14;
    if (st.kind === "finale") return vh * 0.025;
    return vh * 0.05;
  }
  if (st.kind === "hero") return vh * 0.14;
  if (st.kind === "finale") return vh * 0.18;
  return vh * 0.085;
}

function getXShiftForViewport(st, vw, vh) {
  if (vh <= vw * 1.1 && st.kind === "finale") return -vw * 0.14;
  return 0;
}

function travelArcDip(p) {
  // Subtle cinematic crane pull-back mid-flight between stops (aa-animation-skill Vector Law)
  let minD = 1;
  for (const s of STOPS) minD = Math.min(minD, Math.abs(p - s.p));
  const u = SC.clamp(minD / 0.07);
  return SC.easeInOutCubic(u) * 0.16;
}

function closestStop(p) {
  let best = 0;
  let bestD = Infinity;
  STOPS.forEach((s, i) => {
    const d = Math.abs(p - s.p);
    if (d < bestD) { bestD = d; best = i; }
  });
  return { idx: best, dist: bestD };
}

/* ---------- Core Render Frame (also exposed as window.seek(p) for Playwright QC) ---------- */
let targetP = 0;
let curP = 0;
let activeIdx = 0;
let ptrX = 0;
let ptrY = 0;
let smPtrX = 0;
let smPtrY = 0;
let lastServiceIdx = -1;

function scrollProgress() {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  return SC.clamp(window.scrollY / max);
}

function updateStopUI(idx) {
  if (idx < 1 || idx > 6 || idx === lastServiceIdx) return;
  lastServiceIdx = idx;
  const st = STOPS[idx];
  $("stop-num").textContent = st.num;
  $("stop-title").textContent = st.title;
  $("stop-desc").textContent = st.shortDesc;
  $("stop-specialist").textContent = st.specialist;
  $("stop-explore-btn").onclick = () => openDrawer(st);
  stopChips.innerHTML = st.chips.map((c) => `<span class="chip">${c}</span>`).join("");
}

function renderState(p, timeSec = 0) {
  const vw = window.innerWidth;
  const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;

  if (prefersReduced) return;

  // Interpolate world camera smoothly with StageCore asymmetric easing
  const cx = SC.kf(p, camKeysX, SC.easeInOutCubic);
  const cy = SC.kf(p, camKeysY, SC.easeInOutCubic);

  // Per-stop viewport framing
  const scaleKeys = STOPS.map((s) => [s.p, stopScaleForViewport(s, vw, vh)]);
  const xOffKeys = STOPS.map((s) => [s.p, getXShiftForViewport(s, vw, vh)]);
  const yOffKeys = STOPS.map((s) => [s.p, getYShiftForViewport(s, vw, vh)]);

  // Log-space zoom with mid-flight crane pull-back (aa-animation-skill Vector Law)
  const baseS = SC.kf(p, scaleKeys, SC.easeInOutCubic);
  const zoomS = baseS * (1.0 - travelArcDip(p));
  const xOff = SC.kf(p, xOffKeys, SC.easeInOutCubic);
  const yOff = SC.kf(p, yOffKeys, SC.easeInOutCubic);

  worldEl.style.transform = `translate3d(${xOff.toFixed(1)}px, ${yOff.toFixed(1)}px, 0) scale(${zoomS.toFixed(4)}) translate3d(${(-cx).toFixed(1)}px, ${(-cy).toFixed(1)}px, 0)`;

  // Self-drawing SVG journey ribbon scrubbed directly to scroll progress
  const ribProg = SC.clamp(p * 1.06 + 0.03);
  ribDraw.style.strokeDashoffset = `${(drawLen * (1 - ribProg)).toFixed(1)}`;
  progEl.style.transform = `scaleX(${p.toFixed(4)})`;

  // Diorama island breathing + soft distance focus + 2.5D pointer tilt
  const { idx: nearIdx } = closestStop(p);
  stopNodes.forEach(({ el, tilt, st }, i) => {
    const d = Math.abs(p - st.p);
    const focus = SC.clamp(1 - (d - 0.03) / 0.14);
    const floatY = Math.sin(timeSec * 1.15 + i * 1.35) * 4.5 * (0.4 + 0.6 * focus);
    const breathe = 1 + Math.sin(timeSec * 0.85 + i * 1.1) * 0.008;
    const scaleLocal = st.s * SC.lerp(0.90, 1.0, SC.easeOutCubic(focus)) * breathe;
    el.style.opacity = `${SC.lerp(0.32, 1.0, SC.easeOutCubic(focus)).toFixed(3)}`;
    el.style.transform = `translate(-50%, -50%) translate3d(0, ${floatY.toFixed(1)}px, 0) scale(${scaleLocal.toFixed(4)})`;

    if (i === nearIdx) {
      const rx = (-smPtrY * 2.4).toFixed(2);
      const ry = (smPtrX * 2.8).toFixed(2);
      tilt.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    } else {
      tilt.style.transform = "rotateX(0deg) rotateY(0deg)";
    }
  });

  // Hero UI fade out cleanly as camera departs pavilion
  const heroVis = SC.clamp(1 - SC.seg(p, 0.035, 0.095));
  heroUI.style.opacity = heroVis.toFixed(3);
  heroUI.style.transform = `translateX(-50%) translate3d(0, ${((1 - heroVis) * -28).toFixed(1)}px, 0)`;
  heroUI.style.pointerEvents = heroVis > 0.25 ? "auto" : "none";

  // Active Therapy Stop UI (01–06) with StageCore nudgeCurve arrival
  let svcVis = 0;
  let svcIdx = -1;
  for (let i = 1; i <= 6; i++) {
    const d = Math.abs(p - STOPS[i].p);
    const v = SC.clamp(1 - (d - 0.025) / 0.048);
    if (v > svcVis) { svcVis = v; svcIdx = i; }
  }
  if (svcIdx > 0) updateStopUI(svcIdx);
  const svcE = SC.nudgeCurve(svcVis);
  stopUI.style.opacity = svcVis.toFixed(3);
  stopUI.style.transform = `translate3d(0, ${((1 - svcE) * 18).toFixed(1)}px, 0)`;
  stopUI.style.pointerEvents = svcVis > 0.35 ? "auto" : "none";

  stopChips.style.opacity = SC.clamp((svcVis - 0.2) / 0.8).toFixed(3);
  stopChips.style.transform = `translateX(-50%) translate3d(0, ${((1 - svcE) * 14).toFixed(1)}px, 0)`;

  // Finale Horizon + Option B Botanical Wave Visiting Card
  const finVis = SC.clamp(SC.seg(p, 0.905, 0.968));
  const finE = SC.easeOutCubic(finVis);
  finaleUI.style.opacity = finE.toFixed(3);
  finaleUI.style.transform = `translate3d(0, ${((1 - finE) * 26).toFixed(1)}px, 0)`;
  finaleUI.style.pointerEvents = finVis > 0.3 ? "auto" : "none";

  // Active scrubber pill & chime
  if (nearIdx !== activeIdx) {
    activeIdx = nearIdx;
    railBtns.forEach((b, k) => b.classList.toggle("is-active", k === activeIdx));
    if (activeIdx > 0) playChime(activeIdx);
  }
  nextBtn.textContent = activeIdx >= STOPS.length - 1 ? "Back to top ↑" : "Next room →";

  // WebGL dust motes sync
  if (atmos) {
    atmos.mat.uniforms.uTime.value = timeSec;
    atmos.mat.uniforms.uScroll.value = p;
    atmos.mat.uniforms.uPointer.value.set(smPtrX, smPtrY);
    atmos.renderer.render(atmos.scene, atmos.camera);
  }
}

/* ---------- Navigation & Interactions ---------- */
function jumpToStop(idx) {
  const target = STOPS[SC.clamp(idx, 0, STOPS.length - 1)];
  if (prefersReduced) {
    stopNodes[idx].el.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  window.scrollTo({ top: target.p * max, behavior: "smooth" });
}

$("brand-home").addEventListener("click", (e) => { e.preventDefault(); jumpToStop(0); });
$("hero-start-btn").addEventListener("click", () => jumpToStop(1));
$("jump-card-btn").addEventListener("click", () => jumpToStop(STOPS.length - 1));
nextBtn.addEventListener("click", () => jumpToStop(activeIdx >= STOPS.length - 1 ? 0 : activeIdx + 1));

// Pointer parallax
window.addEventListener("pointermove", (e) => {
  ptrX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
  ptrY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
}, { passive: true });

// Visiting card 3D flip & gentle hover tilt
const cardInner = $("card-inner");
const cardTilt = $("card-tilt");
const cardLabel = $("card-label");
let cardFlipped = false;
function toggleCard() {
  cardFlipped = !cardFlipped;
  cardInner.classList.toggle("is-flipped", cardFlipped);
  cardLabel.textContent = cardFlipped ? "Back · Bharti, Sonakshi Singh & Yashika Kalra" : "Front · Services & email";
}
$("card-flip-btn").addEventListener("click", toggleCard);
cardTilt.addEventListener("click", toggleCard);
cardTilt.addEventListener("pointermove", (e) => {
  const r = cardTilt.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  cardTilt.style.transform = `rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg)`;
});
cardTilt.addEventListener("pointerleave", () => { cardTilt.style.transform = ""; });

// Copy email
$("copy-email-btn").addEventListener("click", async () => {
  const note = $("finale-note");
  try {
    await navigator.clipboard.writeText(EMAIL);
    note.textContent = `Copied ${EMAIL} to your clipboard.`;
  } catch (_e) {
    note.textContent = EMAIL;
  }
  setTimeout(() => { note.textContent = `${EMAIL} · WhatsApp & email`; }, 2600);
});

// Enquire Contact Modal (Email + Direct WhatsApp Links)
const enqBackdrop = $("enquire-backdrop");
function openEnquire(e) {
  if (e) e.preventDefault();
  closeDrawer();
  enqBackdrop.classList.add("is-open");
}
function closeEnquire() { enqBackdrop.classList.remove("is-open"); }
$("enquire-btn").addEventListener("click", openEnquire);
$("hero-write-btn").addEventListener("click", openEnquire);
$("finale-enquire-btn").addEventListener("click", openEnquire);
$("enq-close").addEventListener("click", closeEnquire);
enqBackdrop.addEventListener("click", (e) => { if (e.target === enqBackdrop) closeEnquire(); });
$("enq-copy-btn").addEventListener("click", async () => {
  const status = $("enq-copied");
  try {
    await navigator.clipboard.writeText(EMAIL);
    status.textContent = `Copied ${EMAIL}`;
  } catch (_e) {
    status.textContent = EMAIL;
  }
  setTimeout(() => { status.textContent = ""; }, 2400);
});

// Service detail drawer
const dwBackdrop = $("drawer-backdrop");
function openDrawer(st) {
  $("dw-num").textContent = st.num;
  $("dw-title").textContent = st.title;
  $("dw-body").textContent = st.body;
  $("dw-img").src = st.img;
  $("dw-img").alt = st.alt;
  $("dw-signs").innerHTML = st.chips.map((c) => `<span>${c}</span>`).join("");
  $("dw-lead").textContent = `Led by: ${st.specialist}`;
  $("dw-mail").href = `mailto:${EMAIL}?subject=${encodeURIComponent("Enquiry — " + st.title)}`;
  dwBackdrop.classList.add("is-open");
}
function closeDrawer() { dwBackdrop.classList.remove("is-open"); }
$("dw-close").addEventListener("click", closeDrawer);
dwBackdrop.addEventListener("click", (e) => { if (e.target === dwBackdrop) closeDrawer(); });
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { closeDrawer(); closeEnquire(); }
});

/* ---------- Deterministic Scroll Seek + Smooth Animation Loop ---------- */
let seekLocked = false;
window.seek = (p) => {
  seekLocked = true;
  curP = targetP = SC.clamp(p);
  renderState(curP, 1.2);
};

window.addEventListener("scroll", () => {
  if (seekLocked) seekLocked = false;
  targetP = scrollProgress();
}, { passive: true });
window.addEventListener("resize", () => {
  layoutWorld();
  renderState(curP, performance.now() * 0.001);
});

// Initialize Stop 0 immediately (Frame 0 is the poster!)
railBtns[0].classList.add("is-active");
renderState(0, 0);

function tick(now) {
  if (!prefersReduced && !seekLocked) {
    curP += (targetP - curP) * 0.10;
    if (Math.abs(targetP - curP) < 0.0001) curP = targetP;
    smPtrX += (ptrX - smPtrX) * 0.08;
    smPtrY += (ptrY - smPtrY) * 0.08;
    renderState(curP, now * 0.001);
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
