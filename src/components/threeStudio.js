import * as THREE from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { FLEET } from '../data/catalog.js';

const HOTSPOTS = [
  {
    id: 'flybridge',
    tag: 'Upper Deck',
    tagEs: 'Cubierta Superior',
    title: 'Flybridge Lounge',
    titleEs: 'Flybridge Lounge',
    pos: new THREE.Vector3(0, 3.65, -0.4),
    cam: { theta: 0.85, phi: 1.05, radius: 10.5, look: [0, 3.0, -0.4] },
    desc: 'Elevated 360° panoramic seating with shaded hardtop, helm station, and sun loungers overlooking Biscayne Bay.',
    descEs: 'Asientos panorámicos 360° en altura con techo rígido y vista abierta a Biscayne Bay.',
    meta: 'Panoramic Bay Views',
    metaEs: 'Vista Panorámica',
  },
  {
    id: 'bow',
    tag: 'Foredeck',
    tagEs: 'Proa',
    title: 'Bow Sunpad & Lounge',
    titleEs: 'Solárium de Proa',
    pos: new THREE.Vector3(0, 1.95, 4.3),
    cam: { theta: 0.45, phi: 1.15, radius: 10.0, look: [0, 1.6, 3.5] },
    desc: 'Plush triple-wide forward sunpad and bow seating designed for champagne toasts and skyline cruising.',
    descEs: 'Amplio solárium triple en proa diseñado para brindar frente al skyline de Miami.',
    meta: 'Sunbathing & Skyline Views',
    metaEs: 'Sol y Skyline',
  },
  {
    id: 'salon',
    tag: 'Main Deck',
    tagEs: 'Cubierta Principal',
    title: 'Climate-Controlled Main Salon',
    titleEs: 'Salón Principal Climatizado',
    pos: new THREE.Vector3(1.45, 2.1, 0.5),
    cam: { theta: 1.38, phi: 1.28, radius: 11.0, look: [0, 1.9, 0.4] },
    desc: 'Wraparound tinted glass, Italian leather lounge seating, galley bar, and premium Bluetooth sound system.',
    descEs: 'Ventanales panorámicos, sala en cuero italiano, bar y sistema de sonido Bluetooth.',
    meta: 'Air-Conditioned Luxury',
    metaEs: 'Lujo Climatizado',
  },
  {
    id: 'aft',
    tag: 'Stern Platform',
    tagEs: 'Plataforma de Popa',
    title: 'Aft Beach Club & Water Toys',
    titleEs: 'Club de Popa y Juguetes',
    pos: new THREE.Vector3(0, 1.05, -5.4),
    cam: { theta: 2.55, phi: 1.18, radius: 10.5, look: [0, 1.1, -4.6] },
    desc: 'Teak swim platform with underwater LEDs and direct launch access for Seabobs ($600), floating pools ($600), and slides.',
    descEs: 'Plataforma de teca con luces LED submarinas y acceso directo para Seabobs, piscinas y toboganes.',
    meta: 'Swim Platform & Toys',
    metaEs: 'Plataforma y Juguetes',
  },
];

const MOODS = {
  noon: {
    elevation: 58,
    azimuth: 160,
    turbidity: 1.5,
    rayleigh: 2.3,
    mieCoefficient: 0.002,
    mieDirectionalG: 0.85,
    waterColor: 0x006494,
    sunColor: 0xfffdf5,
    distortionScale: 2.5,
    exposure: 0.92,
    hemiSky: 0x7dd3fc,
    hemiGround: 0x0369a1,
    hemiIntensity: 1.25,
    sunIntensity: 2.2,
    cabinEmissive: 0x332211,
    cabinIntensity: 0.2,
    underwaterIntensity: 0.4,
    starsOpacity: 0.0,
  },
  golden: {
    elevation: 4.2,
    azimuth: 185,
    turbidity: 10.0,
    rayleigh: 2.8,
    mieCoefficient: 0.006,
    mieDirectionalG: 0.86,
    waterColor: 0x001e2b,
    sunColor: 0xffb347,
    distortionScale: 3.7,
    exposure: 0.52,
    hemiSky: 0xfdba74,
    hemiGround: 0x0f172a,
    hemiIntensity: 0.85,
    sunIntensity: 1.75,
    cabinEmissive: 0xffb84d,
    cabinIntensity: 1.15,
    underwaterIntensity: 2.0,
    starsOpacity: 0.35,
  },
  night: {
    elevation: -2.2,
    azimuth: 195,
    turbidity: 1.2,
    rayleigh: 0.25,
    mieCoefficient: 0.003,
    mieDirectionalG: 0.72,
    waterColor: 0x010a18,
    sunColor: 0x93c5fd,
    distortionScale: 2.6,
    exposure: 0.38,
    hemiSky: 0x1e3a8a,
    hemiGround: 0x020617,
    hemiIntensity: 0.65,
    sunIntensity: 0.75,
    cabinEmissive: 0xffc86b,
    cabinIntensity: 1.75,
    underwaterIntensity: 4.2,
    starsOpacity: 0.95,
  },
};

function createSeamlessWaterNormals(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const data = img.data;
  const twoPi = Math.PI * 2;

  const waves = [
    { fx: 2, fy: 3, amp: 0.36, phase: 0.2 },
    { fx: -4, fy: 2, amp: 0.28, phase: 1.1 },
    { fx: 6, fy: -5, amp: 0.2, phase: 2.4 },
    { fx: -7, fy: -6, amp: 0.14, phase: 0.7 },
    { fx: 11, fy: 8, amp: 0.09, phase: 1.9 },
    { fx: -13, fy: 10, amp: 0.07, phase: 2.9 },
  ];

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      let dhdu = 0;
      let dhdv = 0;
      for (let k = 0; k < waves.length; k++) {
        const w = waves[k];
        const arg = twoPi * (w.fx * u + w.fy * v) + w.phase;
        const c = Math.cos(arg) * w.amp;
        dhdu += c * w.fx;
        dhdv += c * w.fy;
      }
      const nx = -dhdu * 0.22;
      const ny = -dhdv * 0.22;
      const nz = 1.0;
      const invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      const idx = (y * size + x) * 4;
      data[idx] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createThreeStudio(state) {
  let scene, camera, renderer, yachtGroup, water, sky, sunLight, hemiLight, pmremGenerator, envRT;
  let cabinGlowMat, underwaterLightLeft, underwaterLightRight, starPoints, wakePoints;
  let animFrameId = null;
  let isVisible = true;
  const sunVec = new THREE.Vector3();
  const clock = new THREE.Clock();

  const getOverviewLookX = () => (window.innerWidth >= 1024 ? -1.4 : 0);

  const camState = {
    theta: 0.72,
    phi: 1.15,
    radius: 15.5,
    targetTheta: 0.72,
    targetPhi: 1.15,
    targetRadius: 15.5,
    lookAt: new THREE.Vector3(getOverviewLookX(), 1.4, 0),
    targetLookAt: new THREE.Vector3(getOverviewLookX(), 1.4, 0),
    isDragging: false,
    prevX: 0,
    prevY: 0,
  };

  function buildProceduralYacht() {
    yachtGroup = new THREE.Group();

    const whiteHullMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.16, metalness: 0.18 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.15, metalness: 0.65 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x06101f, roughness: 0.05, metalness: 0.92 });
    const teakMat = new THREE.MeshStandardMaterial({ color: 0x9a6b3e, roughness: 0.65, metalness: 0.05 });
    const cushionMat = new THREE.MeshStandardMaterial({ color: 0xf3ece0, roughness: 0.75, metalness: 0.02 });
    const goldAccentMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.22, metalness: 0.9 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.12, metalness: 0.95 });
    cabinGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffe4b5,
      emissive: 0xffb84d,
      emissiveIntensity: 1.15,
      roughness: 0.2,
    });

    // Sculpted Yacht Hull
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-5.2, 0.0);
    hullShape.lineTo(4.6, 0.0);
    hullShape.lineTo(6.45, 1.58);
    hullShape.lineTo(3.2, 1.66);
    hullShape.lineTo(-4.8, 1.45);
    hullShape.lineTo(-5.2, 0.85);
    hullShape.closePath();

    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 3.1,
      bevelEnabled: true,
      bevelThickness: 0.28,
      bevelSize: 0.22,
      bevelSegments: 4,
    });
    hullGeo.translate(0, 0, -1.55);
    hullGeo.rotateY(Math.PI / 2);
    const hullMesh = new THREE.Mesh(hullGeo, whiteHullMat);
    hullMesh.position.y = -0.18;
    yachtGroup.add(hullMesh);

    const stripeMesh = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.14, 9.6), darkTrimMat);
    stripeMesh.position.set(0, 0.15, 0.0);
    yachtGroup.add(stripeMesh);

    // Glowing Hull Portholes
    [-2.2, -0.4, 1.3, 2.8].forEach((zPos) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(3.66, 0.28, 0.85), cabinGlowMat);
      win.position.set(0, 0.72, zPos);
      yachtGroup.add(win);
    });

    // Teak Swim Platform & Aft Beach Club
    const swimMesh = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.16, 1.35), teakMat);
    swimMesh.position.set(0, 0.35, -5.55);
    yachtGroup.add(swimMesh);

    const aftDeck = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.12, 2.3), teakMat);
    aftDeck.position.set(0, 1.38, -3.7);
    yachtGroup.add(aftDeck);

    const aftSofa = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.42, 0.75), cushionMat);
    aftSofa.position.set(0, 1.62, -4.35);
    yachtGroup.add(aftSofa);

    // Main Deck Salon Superstructure
    const salonMesh = new THREE.Mesh(new THREE.BoxGeometry(2.92, 1.18, 5.2), whiteHullMat);
    salonMesh.position.set(0, 2.02, -0.45);
    yachtGroup.add(salonMesh);

    const salonGlass = new THREE.Mesh(new THREE.BoxGeometry(2.98, 0.74, 4.75), glassMat);
    salonGlass.position.set(0, 2.05, -0.3);
    yachtGroup.add(salonGlass);

    const salonInner = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.6, 3.8), cabinGlowMat);
    salonInner.position.set(0, 2.0, -0.5);
    yachtGroup.add(salonInner);

    // Warm Deck Accent Strip Lights
    [-1.49, 1.49].forEach((xStrip) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 5.0), cabinGlowMat);
      strip.position.set(xStrip, 1.45, -1.3);
      yachtGroup.add(strip);
    });

    // Sloped Bridge Windshield
    const bridgeMesh = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.85, 1.6), glassMat);
    bridgeMesh.position.set(0, 2.02, 2.35);
    bridgeMesh.rotation.x = 0.52;
    yachtGroup.add(bridgeMesh);

    // Bow Sunpad & Chrome/Gold Stanchions
    const bowPad = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.22, 2.15), cushionMat);
    bowPad.position.set(0, 1.62, 4.05);
    yachtGroup.add(bowPad);

    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 4.6), goldAccentMat);
    railL.position.set(1.52, 1.94, 2.9);
    yachtGroup.add(railL);
    const railR = railL.clone();
    railR.position.x = -1.52;
    yachtGroup.add(railR);

    [1.1, 2.3, 3.5, 4.7].forEach((zSt) => {
      [-1.52, 1.52].forEach((xSt) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 6), chromeMat);
        post.position.set(xSt, 1.72, zSt);
        yachtGroup.add(post);
      });
    });

    // Flybridge Deck & Hardtop
    const flyFloor = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.18, 4.4), whiteHullMat);
    flyFloor.position.set(0, 2.72, -1.1);
    yachtGroup.add(flyFloor);

    const flyTeak = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 4.0), teakMat);
    flyTeak.position.set(0, 2.83, -1.1);
    yachtGroup.add(flyTeak);

    const flyLounge = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.38, 1.5), cushionMat);
    flyLounge.position.set(0, 3.04, -2.1);
    yachtGroup.add(flyLounge);

    const hardtop = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.16, 2.9), whiteHullMat);
    hardtop.position.set(0, 4.08, -0.65);
    yachtGroup.add(hardtop);

    [-1.12, 1.12].forEach((xP) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.32, 0.45), darkTrimMat);
      pillar.position.set(xP, 3.42, -1.4);
      pillar.rotation.x = -0.22;
      yachtGroup.add(pillar);
    });

    // Dual Sat Domes + Radar Mast
    [-0.55, 0.55].forEach((xD) => {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), whiteHullMat);
      dome.position.set(xD, 4.35, -0.55);
      yachtGroup.add(dome);
    });
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.0, 8), goldAccentMat);
    mast.position.set(0, 4.65, -0.9);
    yachtGroup.add(mast);

    // Subtle Stern Wake Foam Particles
    const wakeCount = 90;
    const wakePos = new Float32Array(wakeCount * 3);
    for (let i = 0; i < wakeCount; i++) {
      const spread = (Math.random() - 0.5) * 3.4;
      wakePos[i * 3] = spread;
      wakePos[i * 3 + 1] = 0.06 + Math.random() * 0.08;
      wakePos[i * 3 + 2] = -6.0 - Math.random() * 7.5;
    }
    const wakeGeo = new THREE.BufferGeometry();
    wakeGeo.setAttribute('position', new THREE.BufferAttribute(wakePos, 3));
    wakePoints = new THREE.Points(
      wakeGeo,
      new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.22, transparent: true, opacity: 0.42 })
    );
    yachtGroup.add(wakePoints);

    // Underwater Cyan Stern Lights
    underwaterLightLeft = new THREE.PointLight(0x22d3ee, 2.0, 12);
    underwaterLightLeft.position.set(-1.1, 0.15, -6.2);
    yachtGroup.add(underwaterLightLeft);

    underwaterLightRight = new THREE.PointLight(0x22d3ee, 2.0, 12);
    underwaterLightRight.position.set(1.1, 0.15, -6.2);
    yachtGroup.add(underwaterLightRight);

    scene.add(yachtGroup);
  }

  function renderHotspotPins() {
    const layer = document.getElementById('hotspot-layer');
    if (!layer) return;
    layer.innerHTML = '';
    HOTSPOTS.forEach((h) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = `pin-${h.id}`;
      btn.className = 'hotspot-pin pointer-events-auto group flex items-center gap-2 focus:outline-none';
      const label = state.lang === 'es' ? h.titleEs : h.title;
      btn.innerHTML = `
        <span class="hotspot-dot block"></span>
        <span class="hidden sm:inline-block px-2.5 py-1 rounded-full glass-panel text-[11px] font-medium text-white group-hover:border-gold/60 group-hover:text-goldLight whitespace-nowrap shadow-lg">${label}</span>
      `;
      btn.addEventListener('click', () => focusHotspot(h.id));
      layer.appendChild(btn);
    });
  }

  function updateHotspotScreenPositions() {
    if (!camera || !yachtGroup || !renderer) return;
    const w = renderer.domElement.clientWidth;
    const h = renderer.domElement.clientHeight;
    const tempV = new THREE.Vector3();

    HOTSPOTS.forEach((spot) => {
      const el = document.getElementById(`pin-${spot.id}`);
      if (!el) return;
      tempV.copy(spot.pos);
      tempV.multiply(yachtGroup.scale);
      tempV.applyQuaternion(yachtGroup.quaternion);
      tempV.add(yachtGroup.position);
      tempV.project(camera);

      if (tempV.z > 1) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        return;
      }
      const px = (tempV.x * 0.5 + 0.5) * w;
      const py = (tempV.y * -0.5 + 0.5) * h;
      if (px < 48 || px > w - 48 || py < 32 || py > h - 130) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        return;
      }
      el.classList.toggle('flex-row-reverse', px > w * 0.62);
      el.style.left = `${px}px`;
      el.style.top = `${py}px`;
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
    });
  }

  function updateYachtScale(vesselId) {
    const v = FLEET.find((f) => f.id === vesselId) || FLEET[7];
    state.activeVesselId = v.id;

    if (yachtGroup) {
      const s = v.scale3D || 1.0;
      yachtGroup.scale.set(0.95 + (s - 1) * 0.35, 0.96 + (s - 1) * 0.28, s);
    }

    const fromLabel = state.lang === 'es' ? 'Desde' : 'From';
    const setText = (id, txt) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };
    setText('hud-vessel-name', v.name);
    setText('hud-vessel-price', `${fromLabel} $${v.price.toLocaleString()}`);
    setText('hud-marina', v.marina);
    setText('hud-length', `${v.length} ft`);
    setText('hud-spec', state.lang === 'es' ? v.highlightEs : v.highlight);
    const selectEl = document.getElementById('hud-vessel-select');
    if (selectEl) selectEl.value = v.id;
  }

  function applyMood(moodKey) {
    const m = MOODS[moodKey] || MOODS.noon;
    state.mood = moodKey;

    if (scene && sky && water && renderer) {
      const phi = THREE.MathUtils.degToRad(90 - m.elevation);
      const theta = THREE.MathUtils.degToRad(m.azimuth);
      sunVec.setFromSphericalCoords(1, phi, theta);

      const skyUniforms = sky.material.uniforms;
      skyUniforms['turbidity'].value = m.turbidity;
      skyUniforms['rayleigh'].value = m.rayleigh;
      skyUniforms['mieCoefficient'].value = m.mieCoefficient;
      skyUniforms['mieDirectionalG'].value = m.mieDirectionalG;
      skyUniforms['sunPosition'].value.copy(sunVec);

      const waterUniforms = water.material.uniforms;
      waterUniforms['sunDirection'].value.copy(sunVec).normalize();
      waterUniforms['sunColor'].value.setHex(m.sunColor);
      waterUniforms['waterColor'].value.setHex(m.waterColor);
      waterUniforms['distortionScale'].value = m.distortionScale;

      renderer.toneMappingExposure = m.exposure;

      if (sunLight && hemiLight) {
        sunLight.position.copy(sunVec).multiplyScalar(60);
        sunLight.color.setHex(m.sunColor);
        sunLight.intensity = m.sunIntensity;
        hemiLight.color.setHex(m.hemiSky);
        hemiLight.groundColor.setHex(m.hemiGround);
        hemiLight.intensity = m.hemiIntensity;
      }

      if (pmremGenerator) {
        if (envRT) envRT.dispose();
        const sceneEnv = new THREE.Scene();
        sceneEnv.add(sky.clone());
        envRT = pmremGenerator.fromScene(sceneEnv, 0.04);
        scene.environment = envRT.texture;
      }

      if (cabinGlowMat) {
        cabinGlowMat.emissive.setHex(m.cabinEmissive);
        cabinGlowMat.emissiveIntensity = m.cabinIntensity;
      }
      if (underwaterLightLeft && underwaterLightRight) {
        underwaterLightLeft.intensity = m.underwaterIntensity;
        underwaterLightRight.intensity = m.underwaterIntensity;
      }
      if (starPoints) starPoints.material.opacity = m.starsOpacity;
    }

    document.querySelectorAll('.mood-btn').forEach((btn) => {
      const active = btn.dataset.mood === moodKey;
      btn.className = active
        ? 'mood-btn px-2.5 py-1.5 rounded-full text-[11px] bg-white text-black font-semibold transition-all'
        : 'mood-btn px-2.5 py-1.5 rounded-full text-[11px] font-medium text-white/80 hover:text-white transition-all';
    });
  }

  function focusHotspot(id) {
    const card = document.getElementById('hotspot-card');
    if (id === 'overview' || !id) {
      state.activeHotspot = null;
      camState.targetTheta = 0.72;
      camState.targetPhi = 1.15;
      camState.targetRadius = 15.5;
      camState.targetLookAt.set(getOverviewLookX(), 1.4, 0);
      card.classList.add('hidden');
      return;
    }
    const spot = HOTSPOTS.find((h) => h.id === id);
    if (!spot) return;
    state.activeHotspot = id;
    camState.targetTheta = spot.cam.theta;
    camState.targetPhi = spot.cam.phi;
    camState.targetRadius = spot.cam.radius;
    camState.targetLookAt.set(...spot.cam.look);

    document.getElementById('hotspot-tag').textContent = state.lang === 'es' ? spot.tagEs : spot.tag;
    document.getElementById('hotspot-title').textContent = state.lang === 'es' ? spot.titleEs : spot.title;
    document.getElementById('hotspot-desc').textContent = state.lang === 'es' ? spot.descEs : spot.desc;
    document.getElementById('hotspot-meta').textContent = state.lang === 'es' ? spot.metaEs : spot.meta;
    card.classList.remove('hidden');
  }

  function animate() {
    if (!isVisible) {
      animFrameId = null;
      return;
    }
    animFrameId = requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    if (water) {
      water.material.uniforms['time'].value += delta * 0.55;
    }

    if (yachtGroup) {
      yachtGroup.position.y = 0.06 + Math.sin(t * 1.15) * 0.1;
      yachtGroup.rotation.z = Math.sin(t * 0.85) * 0.022;
      yachtGroup.rotation.x = Math.cos(t * 0.72) * 0.014;
    }

    if (wakePoints) {
      const wp = wakePoints.geometry.attributes.position;
      for (let i = 0; i < wp.count; i++) {
        let z = wp.getZ(i) - delta * 2.1;
        if (z < -13.5) z = -5.8 - Math.random() * 1.2;
        wp.setZ(i, z);
      }
      wp.needsUpdate = true;
    }

    if (state.autoOrbit && !camState.isDragging && !state.activeHotspot) {
      camState.targetTheta += 0.002;
    }

    camState.theta += (camState.targetTheta - camState.theta) * 0.07;
    camState.phi += (camState.targetPhi - camState.phi) * 0.07;
    camState.radius += (camState.targetRadius - camState.radius) * 0.07;
    camState.lookAt.lerp(camState.targetLookAt, 0.07);

    camera.position.x = camState.lookAt.x + camState.radius * Math.sin(camState.phi) * Math.sin(camState.theta);
    camera.position.y = Math.max(0.9, camState.lookAt.y + camState.radius * Math.cos(camState.phi));
    camera.position.z = camState.lookAt.z + camState.radius * Math.sin(camState.phi) * Math.cos(camState.theta);
    camera.lookAt(camState.lookAt);

    renderer.render(scene, camera);
    updateHotspotScreenPositions();
  }

  function init() {
    const container = document.getElementById('yacht-canvas-wrap');
    const canvas = document.getElementById('yacht-3d-canvas');
    const fallback = document.getElementById('webgl-fallback');
    if (!container || !canvas) return;

    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    } catch {
      canvas.classList.add('hidden');
      if (fallback) fallback.classList.remove('hidden');
      updateYachtScale(state.activeVesselId);
      return;
    }

    scene = new THREE.Scene();

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || 650;
    camera = new THREE.PerspectiveCamera(44, w / h, 0.5, 20000);

    const initMood = MOODS[state.mood] || MOODS.noon;
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = initMood.exposure;

    pmremGenerator = new THREE.PMREMGenerator(renderer);

    // Three.js Sky & Shader Ocean (inspired by webgl_shaders_ocean.html)
    sky = new Sky();
    sky.scale.setScalar(10000);
    scene.add(sky);

    const waterGeo = new THREE.PlaneGeometry(800, 800);
    const waterNormals = createSeamlessWaterNormals(512);
    water = new Water(waterGeo, {
      textureWidth: 512,
      textureHeight: 512,
      waterNormals,
      sunDirection: new THREE.Vector3(0, 1, 0),
      sunColor: initMood.sunColor,
      waterColor: initMood.waterColor,
      distortionScale: initMood.distortionScale,
      fog: false,
    });
    water.rotation.x = -Math.PI / 2;
    scene.add(water);

    hemiLight = new THREE.HemisphereLight(initMood.hemiSky, initMood.hemiGround, initMood.hemiIntensity);
    scene.add(hemiLight);
    scene.add(new THREE.AmbientLight(0xffffff, 0.25));

    sunLight = new THREE.DirectionalLight(initMood.sunColor, initMood.sunIntensity);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rimLight.position.set(16, 8, 14);
    scene.add(rimLight);

    // Starfield Particles (visible in golden & night moods)
    const starGeo = new THREE.BufferGeometry();
    const starCount = 300;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * 80;
      starPos[i * 3] = Math.cos(angle) * dist;
      starPos[i * 3 + 1] = 8 + Math.random() * 42;
      starPos[i * 3 + 2] = Math.sin(angle) * dist;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starPoints = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xfef3c7, size: 0.35, transparent: true, opacity: 0.35 })
    );
    scene.add(starPoints);

    buildProceduralYacht();
    renderHotspotPins();
    updateYachtScale(state.activeVesselId);
    applyMood(state.mood);

    const onDown = (clientX, clientY) => {
      camState.isDragging = true;
      camState.prevX = clientX;
      camState.prevY = clientY;
    };
    const onMove = (clientX, clientY) => {
      if (!camState.isDragging) return;
      const dx = clientX - camState.prevX;
      const dy = clientY - camState.prevY;
      camState.prevX = clientX;
      camState.prevY = clientY;
      camState.targetTheta -= dx * 0.0065;
      camState.targetPhi = Math.max(0.55, Math.min(1.42, camState.targetPhi - dy * 0.005));
    };
    const onUp = () => {
      camState.isDragging = false;
    };

    canvas.addEventListener('mousedown', (e) => onDown(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 1) onDown(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: true }
    );
    canvas.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: true }
    );
    window.addEventListener('touchend', onUp);

    const handleResize = () => {
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || 650;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      if (!state.activeHotspot) {
        camState.targetLookAt.x = getOverviewLookX();
      }
    };
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(handleResize).observe(container);
    } else {
      window.addEventListener('resize', handleResize);
    }

    const heroSection = document.getElementById('studio-3d');
    if (heroSection && typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0].isIntersecting;
          if (isVisible && !animFrameId) {
            clock.getDelta();
            animate();
          }
        },
        { threshold: 0.02 }
      );
      io.observe(heroSection);
    }

    animate();
  }

  return {
    init,
    updateYachtScale,
    applyMood,
    focusHotspot,
    renderHotspotPins,
  };
}
