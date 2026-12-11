import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';

const CAMERA_KEYFRAMES = [
  { p: 0.0, pos: [0.0, 0.08, 6.55], look: [0.0, -0.05, 0.0], rot: [0.12, -0.24, 0.0], explode: 0.0 },
  { p: 0.25, pos: [1.15, -0.62, 3.45], look: [0.1, -0.38, 0.1], rot: [0.18, 0.3, -0.04], explode: 0.1 },
  { p: 0.5, pos: [4.1, 0.52, 4.85], look: [0.0, -0.35, 0.0], rot: [0.08, -0.4, 0.04], explode: 1.0 },
  { p: 0.75, pos: [0.15, 3.65, 4.15], look: [0.0, 0.0, 0.0], rot: [-0.28, 0.16, 0.0], explode: 0.15 },
  { p: 1.0, pos: [1.35, 0.12, 6.1], look: [0.95, 0.0, 0.0], rot: [0.1, -0.32, 0.0], explode: 0.0 },
];

const ATMO_STOPS = [
  { p: 0.0, bg: new THREE.Color('#07080b'), rim: new THREE.Color('#d4b07d') },
  { p: 0.25, bg: new THREE.Color('#0d121a'), rim: new THREE.Color('#8eb4e6') },
  { p: 0.5, bg: new THREE.Color('#16110d'), rim: new THREE.Color('#e0b37a') },
  { p: 0.75, bg: new THREE.Color('#090e18'), rim: new THREE.Color('#85a9e0') },
  { p: 1.0, bg: new THREE.Color('#060709'), rim: new THREE.Color('#d4b07d') },
];

function sampleKeyframes(frames, progress) {
  const t = gsap.utils.clamp(0, 1, progress);
  for (let i = 0; i < frames.length - 1; i++) {
    const a = frames[i];
    const b = frames[i + 1];
    if (t >= a.p && t <= b.p) {
      const local = (t - a.p) / Math.max(0.0001, b.p - a.p);
      const smooth = local * local * (3 - 2 * local);
      return { a, b, alpha: smooth };
    }
  }
  const last = frames[frames.length - 1];
  return { a: last, b: last, alpha: 0 };
}

export function initSpatialStage({ canvas, getScrollProgress }) {
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 40);
  camera.position.set(0, 0.15, 5.4);

  // Studio Environment Lighting
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const keyLight = new THREE.DirectionalLight('#fff2df', 2.4);
  keyLight.position.set(4, 5, 6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#d4b07d', 2.8);
  rimLight.position.set(-5, 2, -4);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight('#6488c4', 1.4, 14);
  fillLight.position.set(0, -3.5, 3.5);
  scene.add(fillLight);

  // Materials
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: '#9aa0a8',
    metalness: 0.92,
    roughness: 0.24,
  });
  const darkPlateMat = new THREE.MeshStandardMaterial({
    color: '#1b1e24',
    metalness: 0.84,
    roughness: 0.36,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#d8b47c',
    metalness: 0.95,
    roughness: 0.18,
  });
  const bluedMat = new THREE.MeshStandardMaterial({
    color: '#4e78b5',
    metalness: 0.92,
    roughness: 0.2,
  });
  const sapphireMat = new THREE.MeshPhysicalMaterial({
    color: '#dce9ff',
    transparent: true,
    opacity: 0.18,
    roughness: 0.06,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });

  // Master Timepiece Assembly (Calibre CA-09)
  const watchRoot = new THREE.Group();
  scene.add(watchRoot);

  // 1. Caseback & Côtes de Genève Rotor
  const casebackGroup = new THREE.Group();
  const backRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.12, 20, 64), titaniumMat);
  const backDisk = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.1, 48), darkPlateMat);
  backDisk.rotation.x = Math.PI / 2;
  const rotor = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.06, 12, 32, Math.PI * 1.1), goldMat);
  rotor.position.z = -0.06;
  casebackGroup.add(backRing, backDisk, rotor);
  watchRoot.add(casebackGroup);

  // 2. Tourbillon & Balance Assembly (6 o'clock aperture + skeletonized barrel bridge)
  const tourbillonGroup = new THREE.Group();
  const mainplate = new THREE.Mesh(new THREE.RingGeometry(0.58, 1.24, 48), darkPlateMat);
  const subBridgeRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.022, 12, 40), titaniumMat);
  subBridgeRing.position.set(0, 0.42, 0.04);
  const barrelGear = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 10, 24), goldMat);
  barrelGear.position.set(0, 0.42, 0.02);
  const bridgeLeft = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.055, 0.06), titaniumMat);
  bridgeLeft.position.set(-0.62, 0.28, 0.04);
  bridgeLeft.rotation.z = -0.35;
  const bridgeRight = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.055, 0.06), titaniumMat);
  bridgeRight.position.set(0.62, 0.28, 0.04);
  bridgeRight.rotation.z = 0.35;

  const tourbillonCage = new THREE.Group();
  tourbillonCage.position.set(0, -0.58, 0.08);
  const cageRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 14, 40), goldMat);
  const balanceWheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.018, 12, 32), bluedMat);
  const crossbarA = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.025, 0.02), goldMat);
  const crossbarB = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.6, 0.02), goldMat);
  const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), new THREE.MeshStandardMaterial({
    color: '#c92a42',
    metalness: 0.4,
    roughness: 0.15,
  }));
  tourbillonCage.add(cageRing, balanceWheel, crossbarA, crossbarB, jewel);
  tourbillonGroup.add(mainplate, subBridgeRing, barrelGear, bridgeLeft, bridgeRight, tourbillonCage);
  watchRoot.add(tourbillonGroup);

  // 3. Dial, Applied Baton Indices & Hands
  const dialGroup = new THREE.Group();
  const chapterRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.045, 16, 64), darkPlateMat);
  chapterRing.position.z = 0.14;
  dialGroup.add(chapterRing);

  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const isQuarter = i % 3 === 0;
    const idx = new THREE.Mesh(
      new THREE.BoxGeometry(isQuarter ? 0.045 : 0.026, isQuarter ? 0.18 : 0.12, 0.03),
      goldMat
    );
    idx.position.set(Math.sin(angle) * 1.04, Math.cos(angle) * 1.04, 0.16);
    idx.rotation.z = -angle;
    dialGroup.add(idx);
  }

  const hourHandPivot = new THREE.Group();
  hourHandPivot.position.z = 0.2;
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.65, 0.022), goldMat);
  hourHand.position.y = 0.26;
  hourHandPivot.add(hourHand);
  hourHandPivot.rotation.z = -0.8;

  const minuteHandPivot = new THREE.Group();
  minuteHandPivot.position.z = 0.23;
  const minuteHand = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.96, 0.022), goldMat);
  minuteHand.position.y = 0.42;
  minuteHandPivot.add(minuteHand);
  minuteHandPivot.rotation.z = 0.65;

  const centerPinion = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 20), titaniumMat);
  centerPinion.rotation.x = Math.PI / 2;
  centerPinion.position.z = 0.22;

  dialGroup.add(hourHandPivot, minuteHandPivot, centerPinion);
  watchRoot.add(dialGroup);

  // 4. Titanium Outer Bezel, Lugs & Fluted Crown
  const bezelGroup = new THREE.Group();
  const outerBezel = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.14, 24, 72), titaniumMat);
  outerBezel.position.z = 0.24;
  const innerFlange = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.05, 16, 64), goldMat);
  innerFlange.position.z = 0.26;

  // 4 architectural lugs
  [
    [-0.95, 1.48],
    [0.95, 1.48],
    [-0.95, -1.48],
    [0.95, -1.48],
  ].forEach(([lx, ly]) => {
    const lug = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.24), titaniumMat);
    lug.position.set(lx, ly, 0.1);
    bezelGroup.add(lug);
  });

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 20), titaniumMat);
  crown.rotation.z = Math.PI / 2;
  crown.position.set(1.64, 0, 0.12);
  bezelGroup.add(outerBezel, innerFlange, crown);
  watchRoot.add(bezelGroup);

  // 5. Domed Sapphire Crystal
  const sapphireGroup = new THREE.Group();
  const crystal = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.05, 48), sapphireMat);
  crystal.rotation.x = Math.PI / 2;
  crystal.position.z = 0.34;
  sapphireGroup.add(crystal);
  watchRoot.add(sapphireGroup);

  // Floating Micro-Glint Particle Field (160 points)
  const particleCount = 160;
  const pPositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPositions[i * 3] = (Math.random() - 0.5) * 9.5;
    pPositions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
    pPositions[i * 3 + 2] = (Math.random() - 0.5) * 5.0 - 0.5;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: '#d4b07d',
    size: 0.032,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Pointer & Drag Orbit Interaction
  const pointer = { tx: 0, ty: 0, cx: 0, cy: 0 };
  const drag = { down: false, lastX: 0, lastY: 0, spinX: 0, spinY: 0, targetSpinX: 0, targetSpinY: 0 };

  const onPointerMove = (e) => {
    pointer.tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    pointer.ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    if (drag.down) {
      const dx = e.clientX - drag.lastX;
      const dy = e.clientY - drag.lastY;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      drag.targetSpinY += dx * 0.008;
      drag.targetSpinX = gsap.utils.clamp(-0.6, 0.6, drag.targetSpinX + dy * 0.006);
    }
  };
  const onPointerDown = (e) => {
    if (e.target.closest('button, a, select, input')) return;
    drag.down = true;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
  };
  const onPointerUp = () => {
    drag.down = false;
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });

  const onResize = () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', onResize, { passive: true });

  let tabHidden = document.hidden;
  const onVisibility = () => {
    tabHidden = document.hidden;
  };
  document.addEventListener('visibilitychange', onVisibility);

  // Damped Camera & Atmosphere State
  const camPos = new THREE.Vector3(0, 0.15, 5.4);
  const camLook = new THREE.Vector3(0, 0, 0);
  const targetPos = new THREE.Vector3();
  const targetLook = new THREE.Vector3();
  const currentBg = new THREE.Color('#07080b');
  const currentRim = new THREE.Color('#d4b07d');
  let smoothExplode = 0;
  let active = true;
  const startTime = performance.now();

  const tick = () => {
    if (!active || tabHidden) return;

    const elapsed = (performance.now() - startTime) * 0.001;
    const progress = getScrollProgress ? getScrollProgress() : 0;

    // 1. Sample 5-keyframe camera & watch spline
    const kf = sampleKeyframes(CAMERA_KEYFRAMES, progress);
    targetPos.set(
      gsap.utils.interpolate(kf.a.pos[0], kf.b.pos[0], kf.alpha),
      gsap.utils.interpolate(kf.a.pos[1], kf.b.pos[1], kf.alpha),
      gsap.utils.interpolate(kf.a.pos[2], kf.b.pos[2], kf.alpha)
    );
    targetLook.set(
      gsap.utils.interpolate(kf.a.look[0], kf.b.look[0], kf.alpha),
      gsap.utils.interpolate(kf.a.look[1], kf.b.look[1], kf.alpha),
      gsap.utils.interpolate(kf.a.look[2], kf.b.look[2], kf.alpha)
    );
    const targetRotX = gsap.utils.interpolate(kf.a.rot[0], kf.b.rot[0], kf.alpha);
    const targetRotY = gsap.utils.interpolate(kf.a.rot[1], kf.b.rot[1], kf.alpha);
    const targetRotZ = gsap.utils.interpolate(kf.a.rot[2], kf.b.rot[2], kf.alpha);
    const targetExplode = gsap.utils.interpolate(kf.a.explode, kf.b.explode, kf.alpha);

    camPos.lerp(targetPos, 0.07);
    camLook.lerp(targetLook, 0.07);
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // 2. Continuous Color/Light Interpolation (THREE.Color.lerp)
    const atmo = sampleKeyframes(ATMO_STOPS, progress);
    currentBg.copy(atmo.a.bg).lerp(atmo.b.bg, atmo.alpha);
    currentRim.copy(atmo.a.rim).lerp(atmo.b.rim, atmo.alpha);
    rimLight.color.copy(currentRim);
    particleMat.color.copy(currentRim);
    document.documentElement.style.setProperty('--atmo-bg', `#${currentBg.getHexString()}`);

    // 3. Pointer Tilt + Drag Orbit + Exploded Sub-Assemblies
    pointer.cx += (pointer.tx - pointer.cx) * 0.08;
    pointer.cy += (pointer.ty - pointer.cy) * 0.08;
    if (!drag.down) {
      drag.targetSpinX *= 0.96;
      drag.targetSpinY *= 0.96;
    }
    drag.spinX += (drag.targetSpinX - drag.spinX) * 0.1;
    drag.spinY += (drag.targetSpinY - drag.spinY) * 0.1;

    watchRoot.rotation.x = targetRotX + pointer.cy * 0.16 + drag.spinX;
    watchRoot.rotation.y = targetRotY + pointer.cx * 0.24 + drag.spinY;
    watchRoot.rotation.z = targetRotZ;

    smoothExplode += (targetExplode - smoothExplode) * 0.08;
    sapphireGroup.position.z = smoothExplode * 0.95;
    bezelGroup.position.z = smoothExplode * 0.48;
    dialGroup.position.z = smoothExplode * 0.1;
    tourbillonGroup.position.z = -smoothExplode * 0.28;
    casebackGroup.position.z = -smoothExplode * 0.85;

    // 4. Live Mechanical Horology Motion (Tourbillon 1rpm + Balance Oscillation + Sweeping Hands)
    tourbillonCage.rotation.z = -elapsed * ((Math.PI * 2) / 60) * 4;
    balanceWheel.rotation.z = Math.sin(elapsed * 8.0) * 0.55;
    minuteHandPivot.rotation.z = 0.65 - elapsed * 0.012;
    hourHandPivot.rotation.z = -0.8 - elapsed * 0.001;
    rotor.rotation.z = Math.sin(elapsed * 0.5) * 0.45 + progress * 2.2;
    particles.rotation.y = elapsed * 0.04;

    renderer.render(scene, camera);
  };

  gsap.ticker.add(tick);

  return {
    getStats: () => ({
      hasContext: Boolean(renderer.getContext()),
      dpr: renderer.getPixelRatio(),
      camPos: [
        Number(camPos.x.toFixed(3)),
        Number(camPos.y.toFixed(3)),
        Number(camPos.z.toFixed(3)),
      ],
      watchRot: [
        Number(watchRoot.rotation.x.toFixed(3)),
        Number(watchRoot.rotation.y.toFixed(3)),
      ],
      explode: Number(smoothExplode.toFixed(3)),
      bgHex: `#${currentBg.getHexString()}`,
    }),
    destroy: () => {
      active = false;
      gsap.ticker.remove(tick);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      envTex.dispose();
      pmrem.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
    },
  };
}
