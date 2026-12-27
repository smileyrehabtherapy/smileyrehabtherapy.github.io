// Stylized Articulated 3D Ceramic Humanoid Trio for Smiley Rehab ("The Lifelong Bridge")
// Adapted from aa-animation-skill/lib/three_kits/human_actor_3d.js pivot hierarchy.
// Zero uncanny faces, warm satin ceramic materiality matching the M2 logo, pure deterministic math.
import * as THREE from "three";

function ceramic(hex, roughness = 0.28, clearcoat = 0.45, emissive = 0x000000, emissiveIntensity = 0) {
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    roughness,
    metalness: 0.03,
    clearcoat,
    clearcoatRoughness: 0.22,
    emissive,
    emissiveIntensity,
  });
}

function joint(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

function mkCap(r, len, mat, yShift = null) {
  const geo = new THREE.CapsuleGeometry(r, len, 8, 16);
  geo.translate(0, yShift !== null ? yShift : -(len * 0.5 + r * 0.2), 0);
  return new THREE.Mesh(geo, mat);
}

/**
 * Build one sleek ceramic figure facing +X (walking right along the M2 smile-bridge!).
 * Feet touch Y = 0 exactly.
 */
function buildFigure({
  scale = 1,
  headRadius = 0.145,
  bodyColor = 0x127391,
  limbColor = 0x1a2b49,
  skinColor = 0xf4d7bc,
  glowColor = 0xe08722,
  hasCane = false,
  lean = 0,
  isChild = false,
}) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  // Rotate body so default anatomy faces +X (walking left -> right along the bridge!)
  const rig = new THREE.Group();
  rig.rotation.y = Math.PI * 0.5;
  root.add(rig);

  const skinMat = ceramic(skinColor, 0.34, 0.25, glowColor, 0);
  const bodyMat = ceramic(bodyColor, 0.28, 0.42, glowColor, 0);
  const limbMat = ceramic(limbColor, 0.3, 0.38, glowColor, 0);

  // Feet sit cleanly at Y = 0 regardless of stride phase
  const legLen = isChild ? 0.28 : 0.44;
  const legR = isChild ? 0.056 : 0.062;
  const hipsRestY = legLen + legR * 1.18;
  const hips = joint(rig, 0, hipsRestY, 0);

  // Torso (smooth tapered rounded capsule)
  const torsoH = isChild ? 0.24 : 0.34;
  const torsoR = isChild ? 0.135 : 0.145;
  const torso = joint(hips, 0, 0.02, 0);
  torso.rotation.x = lean;
  const torsoMesh = new THREE.Mesh(new THREE.CapsuleGeometry(torsoR, torsoH, 10, 18), bodyMat);
  torsoMesh.position.y = torsoH * 0.5 + torsoR * 0.45;
  torso.add(torsoMesh);

  // Head (warm smooth ceramic sphere — serene & timeless)
  const neckY = torsoH + torsoR * 1.15;
  const head = joint(torso, 0, neckY, 0);
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(headRadius, 24, 20), skinMat);
  headMesh.position.y = headRadius * 0.92;
  head.add(headMesh);

  // Shoulders & arms
  const shX = torsoR + 0.03;
  const shY = torsoH + torsoR * 0.6;
  const armLen = isChild ? 0.2 : 0.3;
  const armR = isChild ? 0.048 : 0.05;

  const armL = joint(torso, shX, shY, 0);
  armL.add(mkCap(armR, armLen * 0.55, skinMat));
  const foreL = joint(armL, 0, -(armLen * 0.72), 0);
  foreL.add(mkCap(armR * 0.92, armLen * 0.42, skinMat));

  const armR_j = joint(torso, -shX, shY, 0);
  armR_j.add(mkCap(armR, armLen * 0.55, skinMat));
  const foreR = joint(armR_j, 0, -(armLen * 0.72), 0);
  foreR.add(mkCap(armR * 0.92, armLen * 0.42, skinMat));

  // Optional slender walnut/gold walking cane on elder's right hand!
  let caneGroup = null;
  if (hasCane) {
    caneGroup = new THREE.Group();
    caneGroup.position.set(0, -(armLen * 0.58), 0.03);
    const caneMat = ceramic(0xe08722, 0.28, 0.55);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.62, 12), caneMat);
    shaft.position.y = -0.3;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.017, 10, 18, Math.PI), caneMat);
    handle.rotation.z = Math.PI * 0.0;
    handle.rotation.y = Math.PI * 0.5;
    handle.position.set(0, 0.01, -0.042);
    caneGroup.add(shaft, handle);
    foreR.add(caneGroup);
  }

  // Legs (hip -> knee -> ankle)
  const hipX = isChild ? 0.078 : 0.088;

  const legL = joint(hips, hipX, 0, 0);
  legL.add(mkCap(legR, legLen * 0.44, limbMat));
  const kneeL = joint(legL, 0, -(legLen * 0.56), 0);
  kneeL.add(mkCap(legR * 0.88, legLen * 0.44, limbMat));

  const legR_j = joint(hips, -hipX, 0, 0);
  legR_j.add(mkCap(legR, legLen * 0.44, limbMat));
  const kneeR = joint(legR_j, 0, -(legLen * 0.56), 0);
  kneeR.add(mkCap(legR * 0.88, legLen * 0.44, limbMat));

  // ---------- Emissive Body-Region Symptom Glow Halos (hidden until Act 2/3!) ----------
  const mkHalo = (radius, tube, color) => {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 12, 40), mat);
    return { mesh, mat };
  };

  // Head / focus halo (Special Ed)
  const headHalo = mkHalo(headRadius * 1.45, 0.022, 0x127391);
  headHalo.mesh.rotation.x = Math.PI * 0.5;
  headHalo.mesh.position.y = headRadius * 0.95;
  head.add(headHalo.mesh);

  // Chest breathing ring (ABA / Emotional regulation)
  const chestHalo = mkHalo(torsoR * 1.65, 0.022, 0x24665c);
  chestHalo.mesh.rotation.x = Math.PI * 0.5;
  chestHalo.mesh.position.y = torsoH * 0.58;
  torso.add(chestHalo.mesh);

  // Voice / ear soundwave arcs (Speech & Language)
  const voiceArc1 = new THREE.Mesh(
    new THREE.TorusGeometry(headRadius * 1.15, 0.018, 10, 28, Math.PI * 0.72),
    new THREE.MeshBasicMaterial({ color: 0xdc6460, transparent: true, opacity: 0, depthWrite: false })
  );
  voiceArc1.rotation.set(0, Math.PI * 0.5, -0.35 * Math.PI);
  voiceArc1.position.set(0, headRadius * 0.85, headRadius * 1.25);
  head.add(voiceArc1);

  const voiceArc2 = new THREE.Mesh(
    new THREE.TorusGeometry(headRadius * 1.55, 0.016, 10, 28, Math.PI * 0.72),
    new THREE.MeshBasicMaterial({ color: 0x49b3cf, transparent: true, opacity: 0, depthWrite: false })
  );
  voiceArc2.rotation.set(0, Math.PI * 0.5, -0.35 * Math.PI);
  voiceArc2.position.set(0, headRadius * 0.85, headRadius * 1.42);
  head.add(voiceArc2);

  // Hands / wrist sensory rings (Occupational Therapy)
  const handRingL = mkHalo(0.095, 0.02, 0xe08722);
  handRingL.mesh.position.y = -(armLen * 0.52);
  foreL.add(handRingL.mesh);
  const handRingR = mkHalo(0.095, 0.02, 0xe08722);
  handRingR.mesh.position.y = -(armLen * 0.52);
  foreR.add(handRingR.mesh);

  // Ground balance ring (Early Intervention / Adult & Geriatric Mobility)
  const groundHalo = mkHalo(0.36, 0.024, glowColor);
  groundHalo.mesh.rotation.x = Math.PI * 0.5;
  groundHalo.mesh.position.y = 0.02;
  root.add(groundHalo.mesh);

  // Walk cycle animation (deterministic pure function of phase)
  const setWalk = (phase, stride = 1.0) => {
    const s = Math.sin(phase) * stride;
    const c = Math.cos(phase) * stride;
    legL.rotation.x = s * 0.42;
    legR_j.rotation.x = -s * 0.42;
    kneeL.rotation.x = Math.max(0, -c) * 0.42;
    kneeR.rotation.x = Math.max(0, c) * 0.42;

    armL.rotation.x = -s * 0.36;
    foreL.rotation.x = -0.18 - Math.max(0, s) * 0.25;
    if (hasCane) {
      armR_j.rotation.x = -0.22 + s * 0.16;
      foreR.rotation.x = -0.45;
      if (caneGroup) caneGroup.rotation.x = 0.52 - s * 0.14;
    } else {
      armR_j.rotation.x = s * 0.36;
      foreR.rotation.x = -0.18 - Math.max(0, -s) * 0.25;
    }
    hips.position.y = hipsRestY + Math.abs(Math.sin(phase)) * 0.022 * stride;
    torso.rotation.x = lean + Math.sin(phase * 2) * 0.02 * stride;
  };

  /**
   * Light up specific anatomical region for each discipline (0..1 strength).
   * mode: 'none' | 'absorb' | 'hands' | 'voice' | 'head' | 'chest' | 'star' | 'balance'
   */
  const setCue = (mode, strength = 0, t = 0, absorbHex = glowColor) => {
    const pulse = 0.78 + 0.22 * Math.sin(t * 3.6);
    const eColor = new THREE.Color(absorbHex);
    bodyMat.emissive.copy(eColor);
    skinMat.emissive.copy(eColor);
    limbMat.emissive.copy(eColor);

    const bodyGlow = mode === "none" ? 0 : strength * (mode === "absorb" ? 0.55 : 0.28) * pulse;
    bodyMat.emissiveIntensity = bodyGlow;
    skinMat.emissiveIntensity = bodyGlow * 0.45;
    limbMat.emissiveIntensity = bodyGlow * 0.35;

    const handS = mode === "hands" ? strength : 0;
    handRingL.mat.opacity = handS * 0.9 * pulse;
    handRingR.mat.opacity = handS * 0.9 * pulse;
    handRingL.mesh.scale.setScalar(1 + Math.sin(t * 3.2) * 0.15 * handS);
    handRingR.mesh.scale.setScalar(1 + Math.sin(t * 3.2) * 0.15 * handS);

    const voiceS = mode === "voice" ? strength : 0;
    voiceArc1.material.opacity = voiceS * 0.92 * (0.65 + 0.35 * Math.sin(t * 4.5));
    voiceArc2.material.opacity = voiceS * 0.78 * (0.65 + 0.35 * Math.sin(t * 4.5 - 0.9));

    const headS = mode === "head" ? strength : 0;
    headHalo.mat.opacity = headS * 0.88 * pulse;
    headHalo.mesh.scale.setScalar(1 + Math.sin(t * 2.5) * 0.1 * headS);

    const chestS = mode === "chest" ? strength : 0;
    chestHalo.mat.opacity = chestS * 0.9 * pulse;
    chestHalo.mesh.scale.setScalar(0.95 + Math.sin(t * 2.0) * 0.22 * chestS);

    const balS = mode === "balance" || mode === "star" ? strength : 0;
    groundHalo.mat.color.setHex(mode === "star" ? 0xf5ba28 : 0x127391);
    groundHalo.mat.opacity = balS * 0.85 * pulse;
    groundHalo.mesh.scale.setScalar(0.95 + Math.sin(t * 2.4) * 0.14 * balS);
  };

  return { root, setWalk, setCue, scale };
}

export function buildTrio() {
  const child = buildFigure({
    scale: 0.56,
    headRadius: 0.165,
    bodyColor: 0xe08722,
    limbColor: 0x1a2b49,
    skinColor: 0xf4d8bf,
    glowColor: 0xf5ba28,
    isChild: true,
    lean: 0.04,
  });

  const adult = buildFigure({
    scale: 0.78,
    headRadius: 0.135,
    bodyColor: 0x127391,
    limbColor: 0x1a2b49,
    skinColor: 0xf1d0b3,
    glowColor: 0x49b3cf,
    lean: 0.02,
  });

  const elder = buildFigure({
    scale: 0.72,
    headRadius: 0.138,
    bodyColor: 0xdc6460,
    limbColor: 0x263854,
    skinColor: 0xebd2bf,
    glowColor: 0x7bc1c9,
    hasCane: true,
    lean: 0.1,
  });

  return { child, adult, elder };
}
