// Smiley Rehab v6 — "One Continuous Living World" (Inspired by Ascend Choreography)
// - The 3D sculpted M2 Smile-Bridge + walking Child/Young Adult/Elder trio IS the persistent planetary body.
// - Smooth keyframed STOPS_X / STOPS_Y / STOPS_S let the logo follow you across every section (large -> small -> orbiting core -> compact crest -> luminous twilight globe).
// - All 6 Instrument Serif service cards literally ORBIT around the M2 logo in 3D, sweeping right across its front before settling into the 3x2 grid.
// - One continuous WebGL sky shader melts smoothly from sunlit Butter-Cream (#FCF0C1) to Coastal Twilight (#061829) with Ascend warp3d caustics, twinkling stars, additive atmosphere glow, and golden radar-ping sparkles — ZERO pasted separate video page!
import * as THREE from "three";
import { buildTrio } from "./humanoids3d.js";

const EMAIL = "SmileyRehabtherapy@gmail.com";

const SERVICES = [
  {
    num: "01",
    title: "Occupational Therapy",
    src: "assets/cards/svc-01.png",
    specialist: "Dr. Bharti · Occupational Therapist",
    chips: ["Grip & spoons", "Loud rooms", "Balance & dressing"],
    actor: "child",
    cue: "hands",
    glow: 0xe08722,
    body: "Restoring small daily victories: holding a spoon comfortably, building handwriting confidence, feeling steady in sensory spaces, and moving through everyday routines without exhaustion.",
  },
  {
    num: "02",
    title: "Speech & Language Therapy",
    src: "assets/cards/svc-02.png",
    specialist: "Sonakshi · Speech Therapist",
    chips: ["First words", "Unclear speech", "Post-illness voice"],
    actor: "adult",
    cue: "voice",
    glow: 0xdc6460,
    body: "Helping a child find their first clear words and helping adults recover natural conversation, listening, and voice after illness or injury.",
  },
  {
    num: "03",
    title: "Special Education & Learning Support",
    src: "assets/cards/svc-03.png",
    specialist: "Yashika Kalra · Special Educator",
    chips: ["Slow reading", "Classroom focus", "Writing strain"],
    actor: "child",
    cue: "head",
    glow: 0x127391,
    body: "Replacing frustration with steady confidence in reading, writing, numeracy, attention, and school readiness, shaped around how each mind learns best.",
  },
  {
    num: "04",
    title: "Behavioural Therapy & ABA",
    src: "assets/cards/svc-04.png",
    specialist: "Multidisciplinary Care Team",
    chips: ["Big overwhelm", "Routine shifts", "Waiting & sharing"],
    actor: "adult",
    cue: "chest",
    glow: 0x24665c,
    body: "Patient, structured support that brings calmer routines, emotional regulation, social ease, and practical independence for both children and families.",
  },
  {
    num: "05",
    title: "Early Intervention & Developmental Therapy",
    src: "assets/cards/svc-05.png",
    specialist: "Early Years Team",
    chips: ["Late first steps", "Eye contact", "Shared play"],
    actor: "child",
    cue: "star",
    glow: 0xf5ba28,
    body: "Play-led milestone care for infants and toddlers during their most responsive years, paired with simple daily guidance parents can carry home with confidence.",
  },
  {
    num: "06",
    title: "Adult & Geriatric Rehabilitation",
    src: "assets/cards/svc-06.png",
    specialist: "Adult & Senior Rehab Care",
    chips: ["Unsteady walk", "Post-stroke care", "Memory & routine"],
    actor: "elder",
    cue: "balance",
    glow: 0x127391,
    body: "Dignified recovery for walking, balance, hand function, memory, and daily independence after stroke, injury, or ageing.",
  },
];

const $ = (id) => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const out = (t) => 1 - (1 - t) ** 3;
const span = (p, a, b) => clamp((p - a) / (b - a));

// Ascend-style piecewise smoothstep keyframe sampler
function sample(stops, p) {
  if (p <= stops[0].p) return stops[0].v;
  if (p >= stops[stops.length - 1].p) return stops[stops.length - 1].v;
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i], b = stops[i + 1];
    if (p >= a.p && p <= b.p) {
      const t = (p - a.p) / (b.p - a.p);
      return mix(a.v, b.v, ease(t));
    }
  }
  return stops[stops.length - 1].v;
}

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const stage = $("stage");
const canvas = $("gl");

/* ---------- Renderer & Scene ---------- */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
renderer.setClearColor(0xfcf0c1, 1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

const scene = new THREE.Scene();
const CAM_Z = 8.2;
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 140);
camera.position.set(0, 0, CAM_Z);

/* ---------- Layer 3: Unified Sky Shader (Sunlit Butter-Cream -> Sunset -> Coastal Twilight Caustics!) ---------- */
const skyUniforms = {
  uTime: { value: 0 },
  uDark: { value: 0 },
  uPointer: { value: new THREE.Vector2(0.5, 0.5) },
};
const skyMat = new THREE.ShaderMaterial({
  depthWrite: false,
  uniforms: skyUniforms,
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform float uTime;
    uniform float uDark;
    uniform vec2 uPointer;
    varying vec2 vUv;

    float wave(vec2 p, float t) {
      return sin(p.x * 3.1 + t * 0.42 + cos(p.y * 2.4 - t * 0.31)) * 0.5 +
             sin(p.y * 4.2 - t * 0.28 + sin(p.x * 2.7 + t * 0.22)) * 0.5;
    }

    // Ascend warp3d organic light ribbons (re-tinted to Smiley Rehab teal + sky + sun whisper!)
    vec3 warp3d(vec3 pos, float t) {
      float curv = 0.8, a = 1.9, b = 0.25;
      pos *= 2.0;
      pos.x += curv * sin(t + a * pos.y) + t * b;
      pos.y += curv * cos(t + a * pos.x);
      pos.y += curv * sin(t + a * pos.z) + t * b;
      pos.z += curv * cos(t + a * pos.y);
      pos.z += curv * sin(t + a * pos.x) + t * b;
      pos.x += curv * cos(t + a * pos.z);
      return 0.5 + 0.5 * cos(pos.xyz + vec3(1.0, 2.0, 4.0));
    }

    void main() {
      vec2 uv = vUv;
      vec2 p = uv - 0.5;
      vec2 cUv = 2.0 * uv - 1.0;

      // Day: warm sunlit butter-cream silk
      float w1 = wave(p * vec2(1.5, 1.0) * 1.15 + (uPointer - 0.5) * 0.28, uTime);
      float w2 = wave(p * vec2(1.5, 1.0) * 1.9 - vec2(w1 * 0.26), uTime * 0.78 + 2.1);
      float silk = smoothstep(-0.6, 0.9, (w1 + w2) * 0.55);
      vec3 butter = vec3(0.988, 0.941, 0.757); // #FCF0C1
      vec3 cream  = vec3(1.000, 0.984, 0.941); // #FFFBF0
      vec3 blush  = vec3(0.969, 0.855, 0.824);
      vec3 dayCol = mix(butter, cream, silk * 0.76);
      dayCol = mix(dayCol, blush, smoothstep(0.28, 0.95, sin(uv.x * 3.14 + uTime * 0.14) * (1.0 - uv.y)) * 0.28);
      dayCol += vec3(0.035, 0.025, 0.01) * exp(-length(uv - uPointer) * 3.2);

      // Two-stage vibrant sunset transition (Butter -> Warm Apricot Coral -> Coastal Teal -> Rich Twilight — zero muddy gray!)
      vec3 sunsetLow = vec3(0.957, 0.675, 0.478); // warm peach-amber horizon
      vec3 sunsetTop = vec3(0.118, 0.345, 0.478); // luminous slate-teal zenith
      vec3 duskCol   = mix(sunsetLow, sunsetTop, smoothstep(0.08, 0.85, uv.y));

      // Twilight: deep coastal navy with Ascend warp3d organic caustic ribbons
      vec3 nightBase = vec3(0.022, 0.088, 0.156) * (1.0 - 0.34 * length(cUv));
      vec3 wc = pow(warp3d(vec3(cUv.x, sin(cUv.y), cUv.y), uTime * 0.22), vec3(1.5));
      vec3 tealGlow = vec3(0.071, 0.451, 0.569);  // #127391
      vec3 skyGlow  = vec3(0.482, 0.824, 0.922);  // #7bd2eb
      vec3 sunEmber = vec3(0.878, 0.529, 0.133);  // #e08722
      vec3 flame = 1.5 * tealGlow * wc.x * wc.y + skyGlow * wc.z * 0.66;
      flame *= smoothstep(0.12, 1.0, abs(cUv.y) * 0.9 + abs(cUv.x) * 0.25);
      float emberMask = smoothstep(0.2, 1.0, (1.0 - uv.y) * (1.0 - abs(cUv.x + 0.35)));
      vec3 nightCol = nightBase + flame * 0.32 + sunEmber * emberMask * 0.16;

      float s1 = smoothstep(0.0, 0.52, uDark);
      float s2 = smoothstep(0.44, 1.0, uDark);
      vec3 col = mix(dayCol, duskCol, s1);
      col = mix(col, nightCol, s2);
      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
const skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(140, 120), skyMat);
skyMesh.position.set(0, 0, -34);
scene.add(skyMesh);

/* ---------- Studio Lighting Rig (smoothly transitions warm daylight -> moonlit teal/amber rim!) ---------- */
const hemiLight = new THREE.HemisphereLight(0xfffdf5, 0xf2dda8, 1.45);
scene.add(hemiLight);
const keyLight = new THREE.DirectionalLight(0xfff6e0, 2.05);
keyLight.position.set(4.5, 5.5, 6.2);
scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0x7fd2e8, 1.25);
rimLight.position.set(-5.2, 2.5, 3.6);
scene.add(rimLight);
const fillLight = new THREE.DirectionalLight(0xf6b8a8, 0.65);
fillLight.position.set(0.6, -3.5, 4.0);
scene.add(fillLight);

/* ---------- Twinkling Starfield (adapted from Ascend — fades in as twilight arrives!) ---------- */
const STAR_N = 900;
const starPos = new Float32Array(STAR_N * 3);
const starSeed = new Float32Array(STAR_N);
const starBright = new Float32Array(STAR_N);
for (let i = 0; i < STAR_N; i++) {
  const th = Math.random() * Math.PI * 2;
  const ph = Math.acos(2 * Math.random() - 1);
  const r = 24 + Math.random() * 8;
  starPos[i * 3] = Math.sin(ph) * Math.cos(th) * r;
  starPos[i * 3 + 1] = Math.cos(ph) * r * 0.72;
  starPos[i * 3 + 2] = -10 - Math.abs(Math.sin(ph) * Math.sin(th)) * 18;
  starSeed[i] = Math.random() * Math.PI * 2;
  starBright[i] = 0.35 + Math.random() * 0.65;
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
starGeo.setAttribute("seed", new THREE.BufferAttribute(starSeed, 1));
starGeo.setAttribute("bright", new THREE.BufferAttribute(starBright, 1));
const starUniforms = {
  uTime: { value: 0 },
  uOpacity: { value: 0 },
  uSize: { value: 3.2 },
  uResY: { value: window.innerHeight },
};
const stars = new THREE.Points(
  starGeo,
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: starUniforms,
    vertexShader: `
      attribute float seed; attribute float bright;
      uniform float uTime; uniform float uSize; uniform float uResY;
      varying float vTw;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vTw = bright * (0.62 + 0.38 * sin(uTime * 1.4 + seed));
        gl_PointSize = max(uSize * uResY / 900.0 * (26.0 / max(-mv.z, 1.0)), 1.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying float vTw;
      void main() {
        float l = length(gl_PointCoord - 0.5);
        if (l > 0.5) discard;
        float core = smoothstep(0.5, 0.0, l);
        gl_FragColor = vec4(vec3(0.84, 0.92, 1.0), core * vTw * uOpacity);
      }
    `,
  })
);
scene.add(stars);

/* ---------- Layer 1: 150 Ambient Bokeh Motes ---------- */
const MOTE_N = 150;
const moteMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.44 });
const motes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.04, 8, 8), moteMat, MOTE_N);
const moteData = [];
const MOTE_HEX = [0xf5ba28, 0x7bc1c9, 0xe89c8a, 0xfffbf0, 0x8ac9ac];
const dummy = new THREE.Object3D();
const tmpCol = new THREE.Color();
for (let i = 0; i < MOTE_N; i++) {
  moteData.push({
    x: (Math.random() - 0.5) * 18,
    y: (Math.random() - 0.5) * 10,
    z: -2.2 - Math.random() * 14,
    sc: 0.4 + Math.random() * 1.35,
    sp: 0.28 + Math.random() * 0.62,
    ph: Math.random() * Math.PI * 2,
  });
  tmpCol.setHex(MOTE_HEX[i % MOTE_HEX.length]);
  motes.setColorAt(i, tmpCol);
}
if (motes.instanceColor) motes.instanceColor.needsUpdate = true;
scene.add(motes);

/* ---------- Persistent Hero Planet Body: Sculpted 3D Ceramic M2 Logo + Walking Trio ---------- */
const ceramic = (hex, roughness = 0.25, clearcoat = 0.6) =>
  new THREE.MeshPhysicalMaterial({ color: hex, roughness, metalness: 0.04, clearcoat, clearcoatRoughness: 0.2, emissive: 0x000000, emissiveIntensity: 0 });

const sx = (x) => (x - 100) * 0.023;
const sy = (y) => (88 - y) * 0.023;

const bridgeCurve = new THREE.CubicBezierCurve3(
  new THREE.Vector3(sx(24), sy(92), 0),
  new THREE.Vector3(sx(56), sy(134), 0),
  new THREE.Vector3(sx(128), sy(134), 0),
  new THREE.Vector3(sx(162), sy(76), 0)
);

// Raised sun arch so all three figures walk cleanly underneath with generous air gap on both desktop & mobile!
const sunPts = [];
for (let i = 0; i <= 44; i++) {
  const a = Math.PI - (i / 44) * Math.PI;
  sunPts.push(new THREE.Vector3(sx(94 + 34 * Math.cos(a)), sy(52 - 34 * Math.sin(a)), 0));
}
const sunCurve = new THREE.CatmullRomCurve3(sunPts);

const baseCurve = new THREE.CubicBezierCurve3(
  new THREE.Vector3(sx(52), sy(127), 0),
  new THREE.Vector3(sx(80), sy(145), 0),
  new THREE.Vector3(sx(122), sy(145), 0),
  new THREE.Vector3(sx(148), sy(127), 0)
);

const worldRoot = new THREE.Group();
scene.add(worldRoot);

// Soft billboard atmospheric glow halo behind the M2 planet (Ascend glowMesh, glows strongest in twilight!)
const atmoUniforms = {
  uColor: { value: new THREE.Color(0x127391) },
  uIntensity: { value: 0.08 },
};
const atmoGlow = new THREE.Mesh(
  new THREE.PlaneGeometry(6.4, 6.4),
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: atmoUniforms,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uIntensity; varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float a = pow(clamp(1.0 - d, 0.0, 1.0), 2.3);
        gl_FragColor = vec4(uColor * a * uIntensity, a * uIntensity);
      }
    `,
  })
);
atmoGlow.position.set(0, 0.1, -0.7);
worldRoot.add(atmoGlow);

const logoTilt = new THREE.Group();
worldRoot.add(logoTilt);

function makeTube(curve, radius, mat) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 56, radius, 24, false), mat));
  const cap = new THREE.SphereGeometry(radius, 20, 14);
  const a = new THREE.Mesh(cap, mat); a.position.copy(curve.getPoint(0));
  const b = new THREE.Mesh(cap, mat); b.position.copy(curve.getPoint(1));
  g.add(a, b);
  return g;
}

const sunMat = ceramic(0xe08722, 0.24, 0.62);
const navyMat = ceramic(0x1a2b49, 0.22, 0.65);
const tealMat = ceramic(0x127391, 0.24, 0.58);
const coralMat = ceramic(0xdc6460, 0.16, 0.88);

const sunG = makeTube(sunCurve, 0.132, sunMat);
const bridgeG = makeTube(bridgeCurve, 0.16, navyMat);
const baseG = makeTube(baseCurve, 0.104, tealMat);
const coralBall = new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 24), coralMat);
coralBall.position.set(sx(170), sy(58), 0.12);
logoTilt.add(sunG, bridgeG, baseG, coralBall);

const haloMat = new THREE.MeshBasicMaterial({ color: 0xcc5e58, transparent: true, opacity: 0.34, depthWrite: false });
const haloRing = new THREE.Mesh(new THREE.TorusGeometry(2.18, 0.017, 12, 96), haloMat);
haloRing.position.z = -0.45;
logoTilt.add(haloRing);

/* ---------- Golden Radar-Ping Sparkles on the M2 Smile-Bridge (inspired by Ascend land markers!) ---------- */
const PING_N = 10;
const pingPos = new Float32Array(PING_N * 3);
const pingSeed = new Float32Array(PING_N);
const tmpPt = new THREE.Vector3(), tmpTan = new THREE.Vector3(), tmpNorm = new THREE.Vector3();
for (let i = 0; i < PING_N; i++) {
  const onSun = i % 3 === 0;
  const u = onSun ? (i + 1) / (PING_N + 1) : 0.08 + (i / (PING_N - 1)) * 0.84;
  (onSun ? sunCurve : bridgeCurve).getPointAt(clamp(u, 0.06, 0.94), tmpPt);
  pingPos[i * 3] = tmpPt.x;
  pingPos[i * 3 + 1] = tmpPt.y;
  pingPos[i * 3 + 2] = 0.2;
  pingSeed[i] = i * 0.37;
}
const pingGeo = new THREE.BufferGeometry();
pingGeo.setAttribute("position", new THREE.BufferAttribute(pingPos, 3));
pingGeo.setAttribute("seed", new THREE.BufferAttribute(pingSeed, 1));
const pingUniforms = {
  uTime: { value: 0 },
  uSize: { value: 26 },
  uResY: { value: window.innerHeight },
  uOpacity: { value: 0.45 },
};
const pings = new THREE.Points(
  pingGeo,
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: pingUniforms,
    vertexShader: `
      attribute float seed; uniform float uSize; uniform float uResY;
      varying float vSeed;
      void main() {
        vSeed = seed;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = max(uSize * uResY / 900.0 * (8.0 / max(-mv.z, 1.0)), 4.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime; uniform float uOpacity;
      varying float vSeed;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        float core = smoothstep(0.32, 0.0, d) * 1.1;
        float ph = fract(uTime * 0.42 + vSeed);
        float ring = smoothstep(0.11, 0.0, abs(d - ph)) * (1.0 - ph);
        gl_FragColor = vec4(vec3(1.0, 0.824, 0.478), clamp(core + ring, 0.0, 1.0) * uOpacity);
      }
    `,
  })
);
logoTilt.add(pings);

/* ---------- Articulated 3D Ceramic Trio walking smoothly across the M2 bridge ---------- */
const trio = buildTrio();
const actors = [trio.child, trio.adult, trio.elder];
actors.forEach((a) => logoTilt.add(a.root));

/* ---------- 6 Service Cards that ORBIT right around & in front of the M2 Logo, then settle into the 3x2 grid! ---------- */
const CARD_W = 2.08, CARD_H = 1.3, NX = 24, NY = 2;
const cardVS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const cardFS = `uniform sampler2D map; uniform float aspect, opacity, radius, hover; varying vec2 vUv;
void main(){
  vec2 q = (abs(vUv - 0.5) - 0.5) * vec2(aspect, 1.0) + radius;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  float px = fwidth(d), a = (1.0 - smoothstep(-px, px, d)) * opacity;
  if (a < 0.01) discard;
  vec2 uv = vUv; if (!gl_FrontFacing) uv.x = 1.0 - uv.x;
  vec3 c = texture2D(map, uv).rgb;
  float edge = smoothstep(-0.015 - px, -0.015, d);
  c = mix(c, vec3(0.99, 0.97, 0.91), edge * 0.34);
  c += hover * 0.05;
  gl_FragColor = vec4(c, a);
}`;

const loader = new THREE.TextureLoader();
const cards = SERVICES.map((svc, i) => {
  const tex = loader.load(svc.src);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
  const mat = new THREE.ShaderMaterial({
    vertexShader: cardVS,
    fragmentShader: cardFS,
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: { map: { value: tex }, aspect: { value: CARD_W / CARD_H }, opacity: { value: 1 }, radius: { value: 0.032 }, hover: { value: 0 } },
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  return { i, svc, geo, mat, mesh, rect: null, hover: 0, basePos: new THREE.Vector3() };
});

/* ---------- Responsive Resize & Frustum Helpers (uses visualViewport/stage rect so Android toolbar collapse never leaves gaps!) ---------- */
let W = 1, H = 1, asp = 1, cols = 3, rows = 2, tanH = 0.3153;
function resize() {
  const rect = stage.getBoundingClientRect();
  W = Math.max(1, Math.round(rect.width || window.innerWidth));
  H = Math.max(1, Math.round(rect.height || window.innerHeight));
  asp = W / H;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(W, H, false);
  camera.aspect = asp;
  // Smooth FOV clamp on portrait phones & tablets so the 3D logo stays balanced with zero fisheye
  camera.fov = asp < 0.85 ? 50 : asp < 16 / 9 ? Math.atan(0.561 / asp) * 360 / Math.PI : 35;
  camera.updateProjectionMatrix();
  tanH = Math.tan(camera.fov * Math.PI / 360);
  cols = asp < 0.9 ? 2 : 3;
  rows = asp < 0.9 ? 3 : 2;
  starUniforms.uResY.value = H;
  pingUniforms.uResY.value = H;
}
window.addEventListener("resize", resize);
if (window.visualViewport) window.visualViewport.addEventListener("resize", resize);
resize();

function gridSlot(i) {
  // Exact 3x2 grid seated cleanly beneath the compact lifted M2 crest & "Six disciplines" title!
  const vh = 2 * CAM_Z * tanH;
  const vw = vh * asp;
  const gw = vw * (cols === 3 ? 0.65 : 0.88);
  const gap = gw * 0.024;
  const cw = (gw - gap * (cols - 1)) / cols;
  const ch = cw / (CARD_W / CARD_H);
  const gh = ch * rows + gap * 1.45 * (rows - 1);
  const c = i % cols, r = Math.floor(i / cols);
  const yCenterShift = cols === 3 ? -vh * 0.145 : -vh * 0.1;
  return {
    x: -gw / 2 + cw / 2 + c * (cw + gap),
    y: gh / 2 - ch / 2 - r * (ch + gap * 1.45) + yCenterShift,
    w: cw,
    h: ch,
    vw,
    vh,
    c,
    r,
  };
}

/* ---------- Ascend-Style Continuous Keyframes for the M2 Logo-Planet ---------- */
// p: 0.00-0.14 Hero | 0.16-0.62 Orbiting Cards circling the logo | 0.62-0.78 3x2 Grid | 0.78-1.00 Seamless Twilight Ending
const STOPS_X = [
  { p: 0.00, v: 0.0 },
  { p: 0.15, v: 0.0 },
  { p: 0.28, v: -0.68 },
  { p: 0.44, v: 0.56 },
  { p: 0.58, v: -0.25 },
  { p: 0.70, v: 0.0 },
  { p: 0.82, v: 0.0 },
  { p: 1.00, v: -2.05 }, // Rests grandly behind the left unboxed copy in Twilight Finale (0 on portrait!)
];
const STOPS_Y = [
  { p: 0.00, v: -0.02 },
  { p: 0.16, v: 0.28 },
  { p: 0.34, v: 0.48 },
  { p: 0.54, v: 0.44 },
  { p: 0.70, v: 2.06 }, // Compact crest with generous gap ABOVE "Six disciplines"
  { p: 0.84, v: 0.62 },
  { p: 1.00, v: 0.26 },
];
const STOPS_S = [
  { p: 0.00, v: 0.92 }, // Hero: monumental centered globe!
  { p: 0.18, v: 0.74 },
  { p: 0.34, v: 0.68 }, // Orbits comfortably inside the circling service ring!
  { p: 0.52, v: 0.72 },
  { p: 0.70, v: 0.27 }, // Compact crest clearly above "Six disciplines"
  { p: 0.85, v: 0.66 },
  { p: 1.00, v: 1.02 }, // Finale: grows large & luminous in twilight sky!
];

/* ---------- Optional Web Audio Chime (Muted by Default, 0 KB) ---------- */
let audioCtx = null, soundOn = false, lastBeatChime = -1;
const soundBtn = $("sound-btn");
if (soundBtn) {
  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    soundBtn.classList.toggle("is-on", soundOn);
    soundBtn.textContent = soundOn ? "Sound on" : "Sound off";
    if (soundOn && !audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      playChime(523.25);
    }
  });
}
function playChime(freq) {
  if (!soundOn || !audioCtx) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.045, audioCtx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.05);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 1.1);
  } catch {}
}

/* ---------- Interactions ---------- */
let target = 0, p = 0;
let curX = STOPS_X[0].v, curY = STOPS_Y[0].v, curS = STOPS_S[0].v;
let ptrX = 0, ptrY = 0, dragX = 0, dragY = 0, dragging = false, lx = 0, ly = 0;
let hitCard = null, activeChipIdx = -1;

// Ascend 1.9s one-time float-up entrance on initial paint (skipped under reduced motion)
const ENTRY_DUR = 1.9;
const ENTRY_START_Y = -4.2;
let entryT = prefersReduced ? ENTRY_DUR : 0;

const readScroll = () => {
  const t = $("track");
  target = clamp(window.scrollY / Math.max(1, t.offsetHeight - window.innerHeight));
};
window.addEventListener("scroll", readScroll, { passive: true });
readScroll();

const STOPS_JUMP = [0, 0.25, 0.45, 0.72, 1.0];
document.querySelectorAll("#pager button").forEach((btn, idx) => {
  btn.addEventListener("click", () => {
    const t = $("track");
    window.scrollTo({ top: (t.offsetHeight - window.innerHeight) * STOPS_JUMP[idx], behavior: "smooth" });
  });
});

canvas.addEventListener("pointerdown", (e) => {
  if (hitCard && p > 0.20 && p < 0.80) { openDrawer(hitCard.svc); return; }
  if (p < 0.16) { dragging = true; lx = e.clientX; ly = e.clientY; canvas.classList.add("is-dragging"); }
});
window.addEventListener("pointerup", () => { dragging = false; canvas.classList.remove("is-dragging"); });

const hoverPill = $("hover-pill");
const projVec = new THREE.Vector3();
canvas.addEventListener("pointermove", (e) => {
  ptrX = e.clientX / W - 0.5;
  ptrY = e.clientY / H - 0.5;
  skyUniforms.uPointer.value.set(e.clientX / W, 1 - e.clientY / H);

  if (dragging) {
    dragY += (e.clientX - lx) * 0.0085;
    dragX = clamp(dragX + (e.clientY - ly) * 0.006, -0.5, 0.5);
    lx = e.clientX; ly = e.clientY;
    return;
  }

  let found = null;
  if (p > 0.22 && p < 0.79) {
    const nx = e.clientX / W - 0.5, ny = 0.5 - e.clientY / H;
    let bestZ = -999;
    for (const c of cards) {
      if (!c.mesh.visible || !c.rect) continue;
      const g = c.rect;
      if (Math.abs(nx * g.vw - g.x) < g.w / 2 && Math.abs(ny * g.vh - g.y) < g.h / 2) {
        if ((g.z ?? 0) > bestZ) { bestZ = g.z ?? 0; found = c; }
      }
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

// 3D Organic-Wave Card Flip
const cardTilt = $("end-card-tilt"), cardInner = $("end-card-inner"), flipBtn = $("end-flip-btn"), cardSideLabel = $("end-card-label");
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
      cardTilt.style.transform = `rotateX(${(-((e.clientY - r.top) / r.height - 0.5) * 14).toFixed(2)}deg) rotateY(${(((e.clientX - r.left) / r.width - 0.5) * 16).toFixed(2)}deg)`;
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
  $("dw-signs").innerHTML = svc.chips.map((c) => `<span class="sym-chip">${c}</span>`).join("");
  $("dw-mail").href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Enquiry — ${svc.title} at Smiley Rehab`)}`;
  drawer.classList.add("is-open");
}
$("dw-close").addEventListener("click", () => drawer.classList.remove("is-open"));
drawer.addEventListener("click", (e) => { if (e.target === drawer) drawer.classList.remove("is-open"); });
window.addEventListener("keydown", (e) => { if (e.key === "Escape") drawer.classList.remove("is-open"); });

const copyBtn = $("copy-email-btn"), endNote = $("end-note");
if (copyBtn) {
  copyBtn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(EMAIL); endNote.textContent = `Copied: ${EMAIL}`; }
    catch { endNote.textContent = EMAIL; }
    setTimeout(() => { endNote.textContent = `${EMAIL} · Enquiries by email only`; }, 3200);
  });
}

const botCta = $("bot-cta");
if (botCta) {
  botCta.addEventListener("click", () => {
    const t = $("track");
    window.scrollTo({ top: p > 0.8 ? 0 : (t.offsetHeight - window.innerHeight) * 0.25, behavior: "smooth" });
  });
}

/* ---------- Main Deterministic Continuous-World Animation Loop ---------- */
const clock = new THREE.Clock();
let lastT = performance.now();
const colDayHemiTop = new THREE.Color(0xfffdf5);
const colNightHemiTop = new THREE.Color(0x9bd7ee);
const colDayHemiBot = new THREE.Color(0xf2dda8);
const colNightHemiBot = new THREE.Color(0x13384f);
const colDayRim = new THREE.Color(0x7fd2e8);
const colNightRim = new THREE.Color(0xc1faff);

function poseCardPlanar(card, cx, cy, cz, w, h, yaw, curveAmt, opacity) {
  const pos = card.geo.attributes.position;
  const cs = Math.cos(yaw), sn = Math.sin(yaw);
  for (let iy = 0; iy <= NY; iy++) {
    for (let ix = 0; ix <= NX; ix++) {
      const k = iy * (NX + 1) + ix;
      const lx = (ix / NX - 0.5) * w;
      const ly = (0.5 - iy / NY) * h;
      // Gentle cylindrical wrap around the M2 logo while orbiting!
      const lz = -Math.sin((ix / NX) * Math.PI) * curveAmt;
      const wx = cx + lx * cs + lz * sn;
      const wy = cy + ly;
      const wz = cz - lx * sn + lz * cs;
      pos.setXYZ(k, wx, wy, wz);
    }
  }
  pos.needsUpdate = true;
  card.mat.uniforms.opacity.value = opacity;

  // Store approximate screen-plane rect for clean pointer hover & click picking
  const dist = Math.max(1.2, CAM_Z - cz);
  const vhAtZ = 2 * dist * tanH;
  const vwAtZ = vhAtZ * asp;
  projVec.set(cx, cy, cz);
  card.rect = {
    x: cx,
    y: cy,
    w: w * Math.max(0.35, Math.abs(cs)),
    h,
    vw: vwAtZ,
    vh: vhAtZ,
    z: cz,
  };
}

function renderScene(time, dt) {
  const pp = p;
  const isPortrait = asp < 0.92;
  const isTabletPortrait = isPortrait && W >= 540;
  // Balanced responsive scale across phone / portrait tablet / desktop (zero tiny shrunk globe on iPad/Android tablets!)
  const mobileScale = asp < 0.58 ? 0.58 : asp < 0.92 ? 0.76 : asp < 1.15 ? 0.86 : 1.0;

  // Day -> Vibrant Sunset -> Coastal Twilight unified sky morph
  const uDark = ease(span(pp, 0.76, 0.87));
  skyUniforms.uTime.value = time;
  skyUniforms.uDark.value = uDark;
  // Sync html/body/stage fallback background smoothly so even extreme OS overscroll never flashes wrong yellow!
  const bgSync = uDark > 0.5 ? "#061829" : "#fcf0c1";
  if (document.documentElement.style.backgroundColor !== bgSync) {
    document.documentElement.style.backgroundColor = bgSync;
    document.body.style.backgroundColor = bgSync;
    stage.style.backgroundColor = bgSync;
  }

  // Lighting smoothly shifts to luminous moonlit teal/amber rim in twilight finale!
  hemiLight.color.lerpColors(colDayHemiTop, colNightHemiTop, uDark);
  hemiLight.groundColor.lerpColors(colDayHemiBot, colNightHemiBot, uDark);
  hemiLight.intensity = mix(1.45, 0.92, uDark);
  keyLight.intensity = mix(2.05, 1.55, uDark);
  rimLight.color.lerpColors(colDayRim, colNightRim, uDark);
  rimLight.intensity = mix(1.25, 2.7, uDark);
  fillLight.intensity = mix(0.65, 0.45, uDark);

  // Subtle self-illumination on the M2 sun & coral spark in twilight (lighthouse warmth!)
  sunMat.emissive.setHex(0xe08722);
  sunMat.emissiveIntensity = uDark * 0.45;
  coralMat.emissive.setHex(0xdc6460);
  coralMat.emissiveIntensity = uDark * 0.42;
  tealMat.emissive.setHex(0x127391);
  tealMat.emissiveIntensity = uDark * 0.35;
  navyMat.emissive.setHex(0x28567c);
  navyMat.emissiveIntensity = uDark * 0.25;
  haloMat.opacity = mix(0.34, 0.22, uDark);
  haloMat.color.setHex(uDark > 0.5 ? 0x7bd2eb : 0xcc5e58);

  // Atmosphere halo billboard & twinkling stars & radar pings
  atmoUniforms.uIntensity.value = mix(0.06, 0.58, uDark);
  atmoGlow.quaternion.copy(camera.quaternion);
  starUniforms.uTime.value = time;
  starUniforms.uOpacity.value = ease(span(pp, 0.77, 0.93)) * 0.88;
  pingUniforms.uTime.value = time;
  pingUniforms.uOpacity.value = mix(0.32, 0.82, uDark);

  // Drifting ambient motes
  moteMat.opacity = mix(0.42, 0.62, uDark);
  for (let i = 0; i < MOTE_N; i++) {
    const m = moteData[i];
    dummy.position.set(m.x + Math.sin(time * m.sp * 0.6 + m.ph) * 0.25, m.y + Math.sin(time * m.sp + m.ph) * 0.4, m.z);
    dummy.scale.setScalar(m.sc * (0.85 + Math.sin(time * m.sp * 1.4 + m.ph) * 0.16));
    dummy.updateMatrix();
    motes.setMatrixAt(i, dummy.matrix);
  }
  motes.instanceMatrix.needsUpdate = true;

  // Act 1 pure hero split words ("SMILEY" / "REHAB" ONLY!)
  const hFade = 1 - span(pp, 0.08, 0.17);
  const hShift = span(pp, 0, 0.22) * 32;
  $("hero-l1").style.opacity = hFade;
  $("hero-l1").style.transform = `translate3d(${hShift}vw, 0, 0)`;
  $("hero-l2").style.opacity = hFade;
  $("hero-l2").style.transform = `translate3d(${-hShift}vw, 0, 0)`;
  $("cross").style.opacity = hFade * 0.85;

  // One-time float-up entrance (Ascend signature opening!)
  entryT = Math.min(ENTRY_DUR, entryT + dt);
  const entryU = entryT / ENTRY_DUR;
  const entryY = (1 - (1 - entryU) ** 3) * (0 - ENTRY_START_Y) + ENTRY_START_Y;

  // Continuous Ascend-style damped following of the M2 Logo-Planet!
  const sideScale = isPortrait ? 0.0 : clamp(W / 1200, 0.48, 1.0);
  const tx = sample(STOPS_X, pp) * sideScale;
  const mobGridLift = isPortrait && pp > 0.62 && pp < 0.80 ? (isTabletPortrait ? -0.35 : -0.18) : 0;
  // Anchor portrait finale M2 crest cleanly in the open twilight space right ABOVE the ending content (zero dead void!)
  const endElCopy = document.querySelector(".end-copy");
  let portraitEndY = isTabletPortrait ? 1.85 : 2.38;
  if (isPortrait && endElCopy) {
    const cr = endElCopy.getBoundingClientRect();
    if (cr.top > 90 && cr.height > 80) {
      const headerBot = 58;
      const targetPxY = (headerBot + cr.top) * 0.5;
      const vhWorld = 2 * CAM_Z * tanH;
      portraitEndY = (0.5 - targetPxY / H) * vhWorld;
    }
  }
  const baseY = sample(STOPS_Y, pp);
  const endBlend = isPortrait ? ease(span(pp, 0.82, 0.92)) : 0;
  const ty = mix(baseY + mobGridLift, portraitEndY, endBlend);
  const portEndScale = isPortrait ? mix(1.0, isTabletPortrait ? 0.86 : 0.62, span(pp, 0.84, 0.94)) : 1.0;
  const ts = sample(STOPS_S, pp) * mobileScale * portEndScale;
  const damp = prefersReduced ? 1 : Math.min(1, dt * 6.5);
  curX += (tx - curX) * damp;
  curY += (ty - curY) * damp;
  curS += (ts - curS) * damp;

  worldRoot.position.set(curX, curY + (prefersReduced ? 0 : entryY), 0);
  worldRoot.scale.setScalar(curS);

  // Subtle responsive gaze + gentle scroll-turn so the ceramic 3D M2 always feels alive!
  const gazeX = pp < 0.16 ? 0.04 + ptrY * 0.18 + dragX : 0.03;
  const gazeY = pp < 0.16 ? -0.04 + ptrX * 0.28 + dragY + Math.sin(time * 0.35) * 0.06 : Math.sin(pp * Math.PI * 2.0) * 0.22 + Math.sin(time * 0.32) * 0.04;
  logoTilt.rotation.x += (gazeX - logoTilt.rotation.x) * 0.08;
  logoTilt.rotation.y += (gazeY - logoTilt.rotation.y) * 0.08;
  haloRing.rotation.z = time * 0.07;

  // ---------- Walking Trio: Perpendicular foot planting cleanly ON TOP of the navy smile-bridge ----------
  const orbitP = span(pp, 0.22, 0.62);
  const inOrbit = pp > 0.18 && pp < 0.66;
  const orbitAngleBase = orbitP * Math.PI * 2 * (5 / 6); // 0 -> card 0 at front ... 1 -> card 5 at front!

  // Find which card is closest to camera (highest cos(theta)) right now!
  let frontIdx = 0, bestCos = -999;
  for (let i = 0; i < cards.length; i++) {
    const theta = (i * (Math.PI * 2)) / 6 - orbitAngleBase;
    const cs = Math.cos(theta);
    if (cs > bestCos) { bestCos = cs; frontIdx = i; }
  }
  const activeSvc = SERVICES[frontIdx];
  const bridgeUs = [0.22, 0.45, 0.66];
  const actorMap = { child: 0, adult: 1, elder: 2 };
  const spotIdx = actorMap[activeSvc.actor];

  actors.forEach((actor, idx) => {
    actor.root.visible = true;
    const walkLoop = prefersReduced ? 0 : Math.sin(time * 0.3 + idx * 0.4) * 0.035;
    const u = clamp(bridgeUs[idx] + walkLoop, 0.16, 0.80);
    bridgeCurve.getPointAt(u, tmpPt);
    bridgeCurve.getTangentAt(u, tmpTan);
    // Outward UP normal perpendicular to the navy tube curve
    tmpNorm.set(-tmpTan.y, tmpTan.x, 0).normalize();
    if (tmpNorm.y < 0) tmpNorm.negate();
    actor.root.position.set(
      tmpPt.x + tmpNorm.x * 0.155,
      tmpPt.y + tmpNorm.y * 0.155,
      0.03
    );
    actor.root.rotation.set(0, 0, Math.atan2(tmpTan.y, tmpTan.x) * 0.24);
    actor.setWalk(time * (idx === 0 ? 4.2 : idx === 1 ? 3.3 : 2.5) + idx * 1.4, prefersReduced ? 0 : 0.78);
    const cueOn = inOrbit && idx === spotIdx;
    actor.setCue(cueOn ? activeSvc.cue : "none", cueOn ? 1.0 : 0, time, activeSvc.glow);
  });

  // ---------- 6 Editorial Service Cards: Orbit RIGHT AROUND & IN FRONT OF the M2 Logo -> Smoothly land in 3x2 Grid! ----------
  const orbitIn = out(span(pp, 0.15, 0.25));
  const gridIn = ease(span(pp, 0.61, 0.71));
  const gridLeave = ease(span(pp, 0.75, 0.80));
  const rx = asp < 0.58 ? 1.44 : isPortrait ? 2.08 : 2.95;
  const rz = asp < 0.58 ? 1.85 : isPortrait ? 2.05 : 2.35;
  const orbitCardW = asp < 0.58 ? 1.44 : isPortrait ? 1.82 : 2.02;
  const orbitCardH = orbitCardW / (CARD_W / CARD_H);

  cards.forEach((c) => {
    c.hover += ((c === hitCard ? 1 : 0) - c.hover) * 0.14;
    c.mat.uniforms.hover.value = c.hover;

    if (pp < 0.14 || gridLeave > 0.99) {
      c.mesh.visible = false;
      c.rect = null;
      return;
    }

    // Saturn-tilted planetary orbit centered right around the living M2 logo!
    const theta = (c.i * (Math.PI * 2)) / 6 - orbitAngleBase;
    const cs = Math.cos(theta);
    const sn = Math.sin(theta);

    const orbX = curX + sn * rx * (0.35 + 0.65 * orbitIn);
    const orbY = curY - (isPortrait ? 0.68 : 0.68) - cs * 0.36;
    const orbZ = cs * rz * orbitIn;
    const orbScale = mix(0.74, 1.06, (cs + 1) * 0.5) * orbitIn;
    const orbYaw = -sn * 0.42;
    const orbOpacity = mix(0.32, 1.0, smooth01((cs + 0.72) / 1.55)) * orbitIn;

    // 3x2 Landing Grid Slot
    const g = gridSlot(c.i);
    const fx = mix(orbX, g.x, gridIn);
    const fy = mix(orbY, g.y, gridIn) + gridLeave * 2.8;
    const fz = mix(orbZ, 0.0 + c.hover * 0.25, gridIn);
    const fw = mix(orbitCardW * orbScale, g.w, gridIn);
    const fh = mix(orbitCardH * orbScale, g.h, gridIn);
    const fyaw = mix(orbYaw, 0, gridIn);
    const fcurve = mix(0.14, 0.0, gridIn);
    const fop = mix(orbOpacity, 1.0, gridIn) * (1 - gridLeave);

    c.mesh.visible = fop > 0.015;
    if (c.mesh.visible) poseCardPlanar(c, fx, fy, fz, fw, fh, fyaw, fcurve, fop);
  });

  // Act 3 Whisper Symptom Chips (max 3 chips, 2-4 words each!)
  const chipBar = $("chip-bar");
  const showChips = pp > 0.22 && pp < 0.61;
  chipBar.style.opacity = showChips ? 1 : 0;
  if (showChips && frontIdx !== activeChipIdx) {
    activeChipIdx = frontIdx;
    $("chip-disc").textContent = `${activeSvc.num} · ${activeSvc.title}`;
    $("chip-row").innerHTML = activeSvc.chips.map((txt) => `<span class="sym-chip">${txt}</span>`).join("");
    if (soundOn && lastBeatChime !== frontIdx) {
      lastBeatChime = frontIdx;
      playChime(392 + frontIdx * 48);
    }
  }

  $("rule").style.transform = `scaleX(${ease(span(pp, 0.62, 0.71)) * (1 - gridLeave)})`;
  $("grid-head").style.opacity = ease(span(pp, 0.65, 0.72)) * (1 - span(pp, 0.75, 0.79));

  // Act 5 Seamless Transparent Ending (waits for sunset dusk to finish -> zero triple-ghosting!)
  const endIn = ease(span(pp, 0.85, 0.93));
  const endEl = $("ending");
  endEl.style.opacity = endIn;
  endEl.style.visibility = endIn > 0.01 ? "visible" : "hidden";
  endEl.style.transform = `translate3d(0, ${(1 - endIn) * 26}px, 0)`;
  const isEnd = endIn > 0.45;
  endEl.classList.toggle("is-active", isEnd);
  stage.classList.toggle("is-dark", uDark > 0.36);

  // HUD state
  const pIdx = pp < 0.16 ? 0 : pp < 0.30 ? 1 : pp < 0.62 ? 2 : pp < 0.80 ? 3 : 4;
  document.querySelectorAll("#pager button").forEach((b, i) => b.classList.toggle("is-active", i === pIdx));
  $("progress-bar").style.transform = `scaleX(${pp})`;
  if (botCta) botCta.textContent = pp > 0.82 ? "BACK TO TOP ↑" : "SCROLL TO EXPLORE";

  // WebGL stays ON at 100% through ALL acts — zero hard cut to a pasted page!
  renderer.render(scene, camera);
}

function smooth01(x) {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
}

function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  p = prefersReduced ? target : p + (target - p) * (1 - Math.exp(-dt * 5.2));
  if (Math.abs(target - p) < 0.00005) p = target;
  renderScene(clock.getElapsedTime(), dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
