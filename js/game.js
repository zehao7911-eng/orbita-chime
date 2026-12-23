import * as THREE from '../vendor/three.module.min.js';
import { CelestialAudio, TRACKS, TRACK_LIST } from './audio.js';
import { getTextures, createGoldenHourEnvMap } from './textures.js';
import { SanctuaryPostFX } from './postfx.js';
import {
  createSanctuarySky,
  createCloudSea,
  createFloatingSkyIslands,
  createSpirePillar,
  createLightBridge,
  createOrbitalRig,
  createCometRibbon
} from './world.js';

// ---------------------------------------------------------------------------
// ORBITA CHIME — 3D Celestial Clockwork Rhythm Sanctuary
// Core Original Mechanic:
//   - The 3D marble-and-brass architectural path IS the musical score!
//   - A glowing Solar Comet Orb orbits around the current spire at exact musical
//     velocity (π rad / beat).
//   - 180° straight spire = 1.0 beat | 90° Monument-Valley corner = 0.5 beat double-tap!
//   - 135° diagonal triplet weave = 0.75 beat | 270° Brass Astrolabe = 1.5 beat HOLD & RELEASE!
// ---------------------------------------------------------------------------

const ORBIT_RADIUS = 4.2;
const BEST_SCORE_PREFIX = 'orbita_chime_best_v1_';
const BEST_GRADE_PREFIX = 'orbita_chime_grade_v1_';
const GRADE_ORDER = { 'S+': 5, S: 4, A: 3, B: 2, C: 1 };
const SPARK_COLORS = [0xffe484, 0xff9478, 0x62f2dc, 0xfff8dc, 0xcba6ff];

const IS_MOBILE =
  /Mobi|Android|iPhone|iPad|iPod|MicroMessenger|Weixin/i.test(navigator.userAgent) ||
  (navigator.maxTouchPoints > 1 && Math.min(window.innerWidth, window.innerHeight) <= 900);
const MAX_DPR = IS_MOBILE ? 1.35 : 1.5;

// DOM Refs
const stageEl = document.getElementById('stage');
const canvas = document.getElementById('game-canvas');
const scorePlaque = document.querySelector('.score-plaque');
const scoreEl = document.getElementById('score-value');
const spireEl = document.getElementById('spire-value');
const phaseBanner = document.getElementById('phase-banner');
const syncLiveEl = document.getElementById('sync-live');
const progressFill = document.getElementById('progress-fill');
const auraShell = document.getElementById('aura-shell');
const orbSegs = Array.from(document.querySelectorAll('.orb-seg'));
const trackBtn = document.getElementById('track-btn');
const trackText = document.getElementById('track-text');
const trackGradeEl = document.getElementById('track-grade');
const comboBadge = document.getElementById('combo-badge');
const comboValueEl = document.getElementById('combo-value');
const overdriveBanner = document.getElementById('overdrive-banner');
const holdBanner = document.getElementById('hold-banner');
const popupLayer = document.getElementById('popup-layer');
const beatJudge = document.getElementById('beat-judge');
const onboardingHint = document.getElementById('onboarding-hint');
const beatBar = document.getElementById('beat-bar');
const beatCenter = document.getElementById('beat-center');
const beatL1 = document.getElementById('beat-l1');
const beatR1 = document.getElementById('beat-r1');
const actToast = document.getElementById('act-toast');
const actToastTitle = document.getElementById('act-toast-title');
const actToastSub = document.getElementById('act-toast-sub');
const camBtn = document.getElementById('cam-btn');
const camText = document.getElementById('cam-text');
const muteBtn = document.getElementById('mute-btn');
const muteSvgOn = document.getElementById('mute-svg-on');
const muteSvgOff = document.getElementById('mute-svg-off');
const muteText = document.getElementById('mute-text');
const rotateOverlay = document.getElementById('rotate-overlay');
const rotateDismissBtn = document.getElementById('rotate-dismiss-btn');

const resultOverlay = document.getElementById('result-overlay');
const resultRibbon = document.getElementById('result-ribbon');
const resultGrade = document.getElementById('result-grade');
const resultBadges = document.getElementById('result-badges');
const resultRank = document.getElementById('result-rank');
const resultSubtitle = document.getElementById('result-subtitle');
const resultScore = document.getElementById('result-score');
const newBestTag = document.getElementById('new-best-tag');
const statPerfect = document.getElementById('stat-perfect');
const statGreat = document.getElementById('stat-great');
const statSync = document.getElementById('stat-sync');
const statCombo = document.getElementById('stat-combo');
const resultBest = document.getElementById('result-best');
const trackMasteryEl = document.getElementById('track-mastery');
const replayBtn = document.getElementById('replay-btn');
const nextTrackBtn = document.getElementById('next-track-btn');
const nextTrackLabel = document.getElementById('next-track-label');

function getStageRect() {
  const r = stageEl.getBoundingClientRect();
  return {
    left: r.left,
    top: r.top,
    width: Math.max(1, r.width),
    height: Math.max(1, r.height)
  };
}

// ---------------------------------------------------------------------------
// Three.js Renderer, Golden-Hour Sanctuary Lighting & Mobile-Hardened PostFX
// ---------------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: !IS_MOBILE,
  powerPreference: 'high-performance'
});
const initRect = getStageRect();
const initDpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
renderer.setPixelRatio(initDpr);
renderer.setSize(initRect.width, initRect.height, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = IS_MOBILE ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping;

const postfx = new SanctuaryPostFX(renderer, { isMobile: IS_MOBILE });
postfx.setSize(initRect.width, initRect.height, initDpr);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x2a1d3c, 0.0075);
scene.environment = createGoldenHourEnvMap(renderer);

const camera = new THREE.PerspectiveCamera(56, initRect.width / initRect.height, 0.5, 520);

const hemiLight = new THREE.HemisphereLight(0xffdcb0, 0x3b2c5e, 0.92);
scene.add(hemiLight);

const sunDirLight = new THREE.DirectionalLight(0xffd89c, 1.38);
sunDirLight.position.set(28, 52, 22);
sunDirLight.castShadow = true;
const shadowRes = IS_MOBILE ? 512 : 1024;
sunDirLight.shadow.mapSize.set(shadowRes, shadowRes);
sunDirLight.shadow.camera.near = 10;
sunDirLight.shadow.camera.far = 130;
sunDirLight.shadow.camera.left = -28;
sunDirLight.shadow.camera.right = 28;
sunDirLight.shadow.camera.top = 28;
sunDirLight.shadow.camera.bottom = -28;
sunDirLight.shadow.bias = -0.0005;
scene.add(sunDirLight);
scene.add(sunDirLight.target);

const rimLight = new THREE.DirectionalLight(0x7ae2ff, 0.44);
rimLight.position.set(-24, 18, -32);
scene.add(rimLight);

const sky = createSanctuarySky();
scene.add(sky.group);

const cloudSea = createCloudSea();
scene.add(cloudSea.mesh);

const audio = new CelestialAudio();
const tex = getTextures();

// Floating Sunlit Dust Motes / Petals
function createFloatingMotes(count) {
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 64;
    positions[i * 3 + 1] = (Math.random() - 0.3) * 34;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 64;
    speeds[i] = 0.6 + Math.random() * 1.4;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pts = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      color: 0xffebb8,
      map: tex.petal,
      size: 0.65,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  scene.add(pts);
  return { pts, geo, speeds, count };
}
const motes = createFloatingMotes(IS_MOBILE ? 140 : 240);

// Hero Twin-Orb Celestial Pendulum + Comet Ribbon
const orbitalRig = createOrbitalRig(ORBIT_RADIUS);
scene.add(orbitalRig.root);
const cometRibbon = createCometRibbon(IS_MOBILE ? 18 : 28);
scene.add(cometRibbon.mesh);

// ---------------------------------------------------------------------------
// 3 Choreographed 3D Musical Architecture Courses (Geometry === Rhythm!)
// Every step specifies:
//   - beats: exact musical beat travel on THIS spire before snapping to NEXT spire
//       1.0  = 180° straight quarter-beat stride
//       0.5  = 90° crisp Monument-Valley syncopated double-tap corner!
//       1.5  = 270° Brass Astrolabe HOLD & RELEASE wind-up (elevates altitude!)
//   - dir: +1 (CCW) or -1 (CW)
//   - type: visual archetype ('chime' | 'corner' | 'triplet' | 'hold' | 'finale')
//   - lift: vertical sky-climb elevation delta
// ---------------------------------------------------------------------------
function buildCourseSteps(trackId) {
  // Always keeps heading inside [0, π] (East/North/West) -> climbs northward cleanly with zero overlap!
  // Pattern builders return arrays of { beats, dir, type, lift } that start & end heading North (π/2)!
  const straight = (n, lift = 0.25) =>
    Array.from({ length: n }, (_, k) => ({ beats: 1.0, dir: k % 2 === 0 ? 1 : -1, type: 'chime', lift }));

  // Crisp 90° Monument-Valley right-angle staircase (0.5 beat right -> 0.5 beat back North!)
  const cornerPair = (side = 1, lift = 0.35) => [
    { beats: 0.5, dir: side, type: 'corner', lift },
    { beats: 0.5, dir: -side, type: 'corner', lift }
  ];

  // Sparkling triplet-feel rapid 4-corner terrace weave (ba-da-ba-DUM!)
  const tripletWeave = (side = 1) => [
    { beats: 0.5, dir: side, type: 'triplet', lift: 0.4 },
    { beats: 0.5, dir: -side, type: 'triplet', lift: 0.4 },
    { beats: 0.5, dir: -side, type: 'triplet', lift: 0.4 },
    { beats: 0.5, dir: side, type: 'triplet', lift: 0.4 }
  ];

  // Monumental 270° Brass Astrolabe HOLD wind-up -> 90° snap straight back North!
  const holdAstrolabe = (side = 1) => [
    { beats: 1.5, dir: side, type: 'hold', lift: 0.85 },
    { beats: 0.5, dir: side, type: 'chime', lift: 0.55 }
  ];

  if (trackId === 'sunlit') {
    // 44 Spires (~45s @ 104 BPM) — Joyful, super readable golden-hour sanctuary climb!
    return [
      ...straight(5, 0.22),
      ...cornerPair(1),
      ...straight(3, 0.28),
      ...cornerPair(-1),
      ...straight(2, 0.30),
      ...holdAstrolabe(1),
      // Movement II: Clockwork Hanging Gardens
      ...straight(3, 0.32),
      ...tripletWeave(1),
      ...straight(2, 0.35),
      ...holdAstrolabe(-1),
      ...cornerPair(1),
      ...cornerPair(-1),
      ...straight(3, 0.38),
      // Movement III: Celestial Belltower Summit
      ...tripletWeave(-1),
      ...holdAstrolabe(1),
      ...straight(3, 0.45)
    ];
  }

  if (trackId === 'clockwork') {
    // 50 Spires (~44s @ 118 BPM) — Playful syncopated clockwork staircases & double astrolabes!
    return [
      ...straight(4, 0.25),
      ...cornerPair(1),
      ...cornerPair(-1),
      ...straight(2, 0.30),
      ...holdAstrolabe(1),
      ...tripletWeave(1),
      ...straight(2, 0.35),
      ...cornerPair(-1),
      ...holdAstrolabe(-1),
      ...tripletWeave(-1),
      ...straight(2, 0.38),
      ...cornerPair(1),
      ...cornerPair(-1),
      ...holdAstrolabe(1),
      ...tripletWeave(1),
      ...straight(3, 0.48)
    ];
  }

  // allegro — 56 Spires (~44s @ 132 BPM) — Exhilarating sky-symphony virtuoso climb!
  return [
    ...straight(4, 0.28),
    ...tripletWeave(1),
    ...straight(2, 0.32),
    ...holdAstrolabe(1),
    ...tripletWeave(-1),
    ...cornerPair(1),
    ...cornerPair(-1),
    ...holdAstrolabe(-1),
    ...straight(2, 0.40),
    ...tripletWeave(1),
    ...tripletWeave(-1),
    ...holdAstrolabe(1),
    ...cornerPair(1),
    ...holdAstrolabe(-1),
    ...straight(3, 0.52)
  ];
}

// ---------------------------------------------------------------------------
// Dynamic World State
// ---------------------------------------------------------------------------
let worldGroup = new THREE.Group();
scene.add(worldGroup);

let spires = [];
let stepPlan = [];
let bridges = [];
let particles = [];
let shockwaves = [];
let skyIslands = null;

const state = {
  mode: 'READY', // 'READY' | 'PLAYING' | 'FINISHED'
  trackId: 'sunlit',
  elapsed: 0,
  currentIdx: 0,      // Spire index the Pivot Hub is currently anchored on
  anchorBeat: 0,      // Exact musical beat when we landed on currentIdx
  targetBeat: 1,      // Exact musical beat when orb aligns over currentIdx + 1
  entryAngle: -Math.PI / 2,
  orbitDir: 1,
  currentAngle: -Math.PI / 2,
  score: 0,
  combo: 0,
  bestCombo: 0,
  perfectHits: 0,
  greatHits: 0,
  goodHits: 0,
  misses: 0,
  perfectStreak: 0,
  auraCharge: 0,
  overdrive: false,
  overdriveBlend: 0,
  holdsMastered: 0,
  isPointerDown: false,
  isHoldingAstrolabe: false,
  lastHoldTickStep: -1,
  act: 1,
  actBlend: 0,
  camMode: 'cinematic', // 'cinematic' | 'high'
  flashIntensity: 0,
  shakeIntensity: 0,
  beatHitFlash: 0,
  groovePunch: 0,
  hintHidden: false,
  inputLockUntil: 0
};

const camTargetPos = new THREE.Vector3();
const camLookTarget = new THREE.Vector3();
const curLook = new THREE.Vector3();
const tmpV1 = new THREE.Vector3();
const tmpProj = new THREE.Vector3();

function getBestScore(id) {
  return Number(localStorage.getItem(BEST_SCORE_PREFIX + id) || 0);
}
function setBestScore(id, val) {
  localStorage.setItem(BEST_SCORE_PREFIX + id, String(val));
}
function getBestGrade(id) {
  return localStorage.getItem(BEST_GRADE_PREFIX + id) || '';
}
function saveBestGrade(id, g) {
  if ((GRADE_ORDER[g] || 0) >= (GRADE_ORDER[getBestGrade(id)] || 0)) {
    localStorage.setItem(BEST_GRADE_PREFIX + id, g);
  }
}

// ---------------------------------------------------------------------------
// Build the 3D Musical Architecture Course
// ---------------------------------------------------------------------------
function buildCourse() {
  scene.remove(worldGroup);
  worldGroup = new THREE.Group();
  scene.add(worldGroup);

  spires = [];
  bridges = [];
  particles = [];
  shockwaves = [];

  stepPlan = buildCourseSteps(state.trackId);

  // Compute exact 3D spire coordinates from the musical rhythm stepPlan!
  const positions = [new THREE.Vector3(0, 0, 0)];
  const entryAngles = [-Math.PI / 2];
  let heading = Math.PI / 2; // Start heading due North (-Z)!

  for (let i = 0; i < stepPlan.length; i++) {
    const step = stepPlan[i];
    const entryA = heading + Math.PI;
    entryAngles[i] = entryA;
    const sweep = step.beats * Math.PI;
    const exitA = entryA + step.dir * sweep;
    heading = exitA;

    const prev = positions[i];
    const nextPos = new THREE.Vector3(
      prev.x + Math.cos(exitA) * ORBIT_RADIUS,
      prev.y + step.lift,
      prev.z - Math.sin(exitA) * ORBIT_RADIUS
    );
    positions.push(nextPos);
  }
  entryAngles.push(heading + Math.PI);

  for (let i = 0; i < positions.length; i++) {
    const isLast = i === positions.length - 1;
    const step = stepPlan[i];
    const type = isLast ? 'finale' : i === 0 ? 'chime' : stepPlan[i].type;
    const spire = createSpirePillar({
      index: i,
      pos: positions[i],
      type,
      entryAngle: entryAngles[i],
      orbitDir: step ? step.dir : 1,
      holdSweepAngle: step ? step.beats * Math.PI : Math.PI
    });
    worldGroup.add(spire.group);
    spires.push(spire);
  }

  // Light Spire #0 cleanly as the starting sunlit sanctuary terrace!
  spires[0].lit = true;
  spires[0].bloomProgress = 1.0;
  spires[0].crown.material.emissive.setHex(0xffc660);
  spires[0].crown.material.emissiveIntensity = 1.9;
  spires[0].glow.material.opacity = 0.58;

  // Scenic Ghibli Floating Sky-Islands flanking the entire ascending course!
  skyIslands = createFloatingSkyIslands(positions);
  worldGroup.add(skyIslands.group);
}

// ---------------------------------------------------------------------------
// Particles, Shockwaves & Jewel-Crafted Anti-Stacking Reward Badges
// ---------------------------------------------------------------------------
const spritePoolMats = new Map();
function getPooledSpriteMat(color, spriteMap) {
  const key = `${color}_${spriteMap.id}`;
  let m = spritePoolMats.get(key);
  if (!m) {
    m = new THREE.SpriteMaterial({
      map: spriteMap,
      color,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    spritePoolMats.set(key, m);
  }
  return m;
}

function spawnParticle(origin, vel, { color = 0xffe484, scale = 0.9, life = 0.72, gravity = 6.5, sprite = tex.starSpark } = {}) {
  const sp = new THREE.Sprite(getPooledSpriteMat(color, sprite));
  sp.position.copy(origin);
  sp.scale.set(scale, scale, 1);
  worldGroup.add(sp);
  particles.push({ mesh: sp, vel, life, maxLife: life, baseScale: scale, gravity });
}

function spawnBloomBurst(origin, count = 20, power = 1.0, isGold = true) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.3;
    const spd = (2.8 + Math.random() * 5.2) * power;
    const col = isGold && i % 2 === 0 ? 0xffe484 : SPARK_COLORS[i % SPARK_COLORS.length];
    spawnParticle(
      origin.clone().add(new THREE.Vector3(0, 0.4, 0)),
      new THREE.Vector3(Math.cos(a) * spd, (3.6 + Math.random() * 5.2) * power, Math.sin(a) * spd),
      {
        color: col,
        scale: (0.65 + Math.random() * 0.6) * power,
        life: 0.65 + Math.random() * 0.45,
        gravity: 7.5,
        sprite: i % 3 === 0 ? tex.petal : tex.starSpark
      }
    );
  }
}

function spawnShockwave(origin, color = 0xffe680, maxRadius = 7.5) {
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.90,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(0.65, 1.12, 32), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.copy(origin);
  mesh.position.y += 0.28;
  worldGroup.add(mesh);
  shockwaves.push({ mesh, mat, age: 0, duration: 0.56, maxRadius });
}

const recentPopupSlots = [];
function spawnWorldPopup(worldPos, text, kind = 'gold') {
  tmpProj.copy(worldPos).project(camera);
  if (tmpProj.z > 1) return;
  const rect = getStageRect();
  const sx = (tmpProj.x * 0.5 + 0.5) * rect.width;
  const sy = (-tmpProj.y * 0.5 + 0.5) * rect.height;

  const padX = Math.min(96, rect.width * 0.27);
  const cx = Math.max(padX, Math.min(rect.width - padX, sx));
  let cy = Math.max(112, Math.min(rect.height - 96, sy - 26));

  const nowMs = performance.now();
  for (let i = recentPopupSlots.length - 1; i >= 0; i--) {
    if (nowMs - recentPopupSlots[i].t > 500) recentPopupSlots.splice(i, 1);
  }
  for (let pass = 0; pass < 3; pass++) {
    let hit = false;
    for (const sl of recentPopupSlots) {
      if (Math.abs(sl.x - cx) < 110 && Math.abs(sl.y - cy) < 34) {
        cy = Math.max(106, cy - 36);
        hit = true;
      }
    }
    if (!hit) break;
  }
  recentPopupSlots.push({ x: cx, y: cy, t: nowMs });

  const existing = popupLayer.querySelectorAll('.world-popup');
  if (existing.length >= 4) existing[0].remove();

  const el = document.createElement('div');
  el.className = `world-popup ${kind}`;
  const m = /^(\+\d[\d,]*)\s+(.+)$/.exec(text);
  if (m) {
    const pSpan = document.createElement('span');
    pSpan.className = 'wp-pts';
    pSpan.textContent = m[1];
    const tSpan = document.createElement('span');
    tSpan.className = 'wp-tag';
    tSpan.textContent = m[2];
    el.append(pSpan, tSpan);
  } else {
    el.textContent = text;
  }
  el.style.left = `${cx}px`;
  el.style.top = `${cy}px`;
  popupLayer.appendChild(el);
  window.setTimeout(() => el.remove(), 900);
}

function showBeatJudge(grade, customText = null) {
  beatJudge.classList.remove('hidden', 'perfect', 'great', 'good', 'miss', 'pop');
  if (grade === 'PERFECT') {
    beatJudge.textContent = customText || (state.perfectStreak >= 2 ? `✦ PERFECT ×${state.perfectStreak}!` : '✦ PERFECT!');
    beatJudge.classList.add('perfect');
  } else if (grade === 'GREAT') {
    beatJudge.textContent = customText || '★ GREAT!';
    beatJudge.classList.add('great');
  } else if (grade === 'MISS') {
    beatJudge.textContent = customText || 'OFF BEAT';
    beatJudge.classList.add('miss');
  } else {
    beatJudge.textContent = customText || 'GOOD';
    beatJudge.classList.add('good');
  }
  void beatJudge.offsetWidth;
  beatJudge.classList.add('pop');
  window.clearTimeout(showBeatJudge._tid);
  showBeatJudge._tid = window.setTimeout(() => beatJudge.classList.add('hidden'), grade === 'PERFECT' ? 760 : 580);
}

function showActToast(title, subtitle) {
  actToastTitle.textContent = title;
  actToastSub.textContent = subtitle;
  actToast.classList.remove('hidden');
  actToast.style.animation = 'none';
  void actToast.offsetWidth;
  actToast.style.animation = '';
  window.clearTimeout(showActToast._tid);
  showActToast._tid = window.setTimeout(() => actToast.classList.add('hidden'), 1880);
}

function spawnTouchRipple(clientX, clientY) {
  const rect = getStageRect();
  const rx = clientX - rect.left;
  const ry = clientY - rect.top;
  if (rx < 0 || ry < 0 || rx > rect.width || ry > rect.height) return;
  const el = document.createElement('div');
  el.className = 'touch-ripple';
  el.style.left = `${rx}px`;
  el.style.top = `${ry}px`;
  popupLayer.appendChild(el);
  window.setTimeout(() => el.remove(), 420);
}

// ---------------------------------------------------------------------------
// Core Beat-Locked Snap & Hold-Astrolabe Mechanics!
// ---------------------------------------------------------------------------
function advanceToNextSpire(grade, { isAstrolabeSurge = false } = {}) {
  const prevIdx = state.currentIdx;
  const nextIdx = prevIdx + 1;
  if (nextIdx >= spires.length) return;

  const prevSpire = spires[prevIdx];
  const nextSpire = spires[nextIdx];
  const tr = audio.getTrack();

  // Visually bloom the landed spire & unfurl luminous marble-gold bridge!
  nextSpire.lit = true;
  nextSpire.bounceTime = 1.0;
  nextSpire.crown.material.emissive.setHex(
    nextSpire.type === 'corner' ? 0xff8068 : nextSpire.type === 'triplet' ? 0x52f0d8 : 0xffca5a
  );
  nextSpire.crown.material.emissiveIntensity = 2.15;
  nextSpire.glow.material.opacity = 0.68;

  const bridge = createLightBridge(prevSpire.pos, nextSpire.pos);
  worldGroup.add(bridge.group);
  bridges.push(bridge);

  // Scoring, Flow Combo & Resonance Overdrive!
  if (grade === 'PERFECT') {
    state.perfectHits++;
    state.perfectStreak++;
  } else if (grade === 'GREAT') {
    state.greatHits++;
    state.perfectStreak = 0;
  } else {
    state.goodHits++;
    state.perfectStreak = 0;
  }

  state.combo++;
  if (state.combo > state.bestCombo) state.bestCombo = state.combo;

  if (!state.overdrive) {
    state.auraCharge = Math.min(5, state.auraCharge + (grade === 'PERFECT' || isAstrolabeSurge ? 1 : 0.5));
    if (state.auraCharge >= 5) {
      state.overdrive = true;
      audio.playOverdriveStart();
      showActToast('✦ RESONANCE OVERDRIVE!', 'Double Harmony Score — Keep the Flow!');
    }
  }
  audio.setComboTier(state.combo, state.overdrive);

  const basePts = isAstrolabeSurge ? 450 : nextSpire.type === 'finale' ? 1200 : nextSpire.type === 'corner' || nextSpire.type === 'triplet' ? 240 : 180;
  const gradeMult = grade === 'PERFECT' ? 1.8 : grade === 'GREAT' ? 1.3 : 1.0;
  const comboMult = 1 + Math.min(state.combo - 1, 12) * 0.14;
  const odMult = state.overdrive ? 2.0 : 1.0;
  const pts = Math.round(basePts * gradeMult * tr.scoreMult * comboMult * odMult);
  state.score += pts;

  // Tactile audiovisual celebration!
  if (isAstrolabeSurge) {
    state.holdsMastered++;
    audio.playHoldRelease(grade, state.combo);
    spawnBloomBurst(nextSpire.pos, 30, 1.35, true);
    spawnShockwave(nextSpire.pos, 0xffe678, 11.5);
    spawnWorldPopup(nextSpire.pos, `+${pts} ↻ ASTROLABE SURGE!`, 'surge');
    showBeatJudge('PERFECT', '↻ PERFECT RELEASE!');
    state.flashIntensity = 0.65;
    state.shakeIntensity = 0.22;
  } else if (nextSpire.type === 'finale') {
    audio.playFinaleBloom();
    spawnBloomBurst(nextSpire.pos, 48, 1.65, true);
    spawnShockwave(nextSpire.pos, 0xffe880, 18.0);
    spawnWorldPopup(nextSpire.pos, `+${pts} ★ SUMMIT BLOOM!`, 'surge');
    state.flashIntensity = 0.85;
    state.shakeIntensity = 0.28;
  } else {
    audio.playSnap(grade, state.combo, nextSpire.type);
    spawnBloomBurst(nextSpire.pos, grade === 'PERFECT' ? 22 : 14, grade === 'PERFECT' ? 1.12 : 0.85, grade === 'PERFECT');
    spawnShockwave(
      nextSpire.pos,
      nextSpire.type === 'corner' ? 0xff8a72 : nextSpire.type === 'triplet' ? 0x60f4de : 0xffe882,
      grade === 'PERFECT' ? 8.2 : 5.4
    );
    const label =
      grade === 'PERFECT'
        ? nextSpire.type === 'corner' ? 'SNAP!' : nextSpire.type === 'triplet' ? 'CHIME!' : 'PERFECT!'
        : grade === 'GREAT' ? 'GREAT!' : 'GOOD';
    spawnWorldPopup(nextSpire.pos, `+${pts} ${label}`, grade === 'PERFECT' ? 'gold' : 'nice');
    showBeatJudge(grade);
    if (grade === 'PERFECT') {
      state.flashIntensity = Math.max(state.flashIntensity, 0.36);
      state.shakeIntensity = Math.max(state.shakeIntensity, 0.11);
    }
  }

  state.beatHitFlash = grade === 'PERFECT' || isAstrolabeSurge ? 1.0 : 0.55;
  state.groovePunch = grade === 'PERFECT' || isAstrolabeSurge ? 1.0 : 0.45;
  pulseComboBadge();

  if (!state.hintHidden) {
    state.hintHidden = true;
    onboardingHint.classList.add('fade-out');
  }

  // Advance Anchor to nextIdx on exact beat grid!
  state.currentIdx = nextIdx;
  if (nextIdx >= spires.length - 1) {
    // Reached the Grand Celestial Belltower Summit!!
    finishRun();
    return;
  }

  // Compute exact entry angle on the NEW spire & set exact targetBeat for nextIdx + 1!
  const prevStep = stepPlan[prevIdx];
  const nextStep = stepPlan[nextIdx];
  const arrivedHeading = state.entryAngle + prevStep.dir * (prevStep.beats * Math.PI);
  state.entryAngle = arrivedHeading + Math.PI;
  state.orbitDir = nextStep.dir;
  state.anchorBeat = state.targetBeat;
  state.targetBeat = state.anchorBeat + nextStep.beats;

  // Did we just land on a HOLD Astrolabe Turret?
  state.isHoldingAstrolabe = nextSpire.type === 'hold' && state.isPointerDown;
  state.lastHoldTickStep = -1;
  if (nextSpire.type === 'hold') {
    spawnWorldPopup(nextSpire.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), '↻ HOLD TO WIND!', 'surge');
  }

  // Movement transitions (Act 1 -> Act 2 -> Act 3!)
  const progress = nextIdx / (spires.length - 1);
  if (state.act === 1 && progress >= 0.34) {
    state.act = 2;
    phaseBanner.textContent = 'CLOCKWORK GARDENS';
    showActToast('CLOCKWORK GARDENS', 'Syncopated 90° turns & Astrolabe Holds!');
  } else if (state.act === 2 && progress >= 0.70) {
    state.act = 3;
    phaseBanner.textContent = 'CELESTIAL SUMMIT';
    showActToast('CELESTIAL SUMMIT', 'Ascend to the Grand Solar Belltower!');
  }
}

function handleMiss(reason = 'OFF BEAT') {
  state.misses++;
  state.combo = 0;
  state.perfectStreak = 0;
  state.overdrive = false;
  state.auraCharge = Math.max(0, state.auraCharge - 1.5);
  state.isHoldingAstrolabe = false;
  audio.setComboTier(0, false);
  audio.playMiss();
  state.shakeIntensity = Math.max(state.shakeIntensity, 0.16);
  showBeatJudge('MISS', reason);
  const anchorPos = spires[state.currentIdx]?.pos || new THREE.Vector3();
  spawnWorldPopup(anchorPos, reason, 'miss');
}

function evaluateTiming(deltaSec) {
  const tr = audio.getTrack();
  const abs = Math.abs(deltaSec);
  if (abs <= tr.perfectWin) return 'PERFECT';
  if (abs <= tr.greatWin) return 'GREAT';
  if (abs <= tr.goodWin) return 'GOOD';
  return null;
}

function handleActionDown(clientX, clientY) {
  if (state.mode === 'FINISHED') return;
  const now = performance.now();
  if (now < state.inputLockUntil) return;
  state.inputLockUntil = now + 70;

  state.isPointerDown = true;
  if (clientX !== null && clientY !== null) {
    spawnTouchRipple(clientX, clientY);
  }

  // Opening Launch Tap: starts Bar 1 Beat 0 cleanly & snaps onto Spire #1 in 100% rhythm lock!
  if (state.mode === 'READY') {
    state.mode = 'PLAYING';
    const firstStep = stepPlan[0];
    state.anchorBeat = -firstStep.beats;
    state.targetBeat = 0;
    audio.startSong(0);
    advanceToNextSpire('PERFECT');
    return;
  }

  audio.unlock();
  const beatNow = audio.getSongBeat();
  const secPerBeat = 60 / audio.bpm;
  const deltaSec = (beatNow - state.targetBeat) * secPerBeat;
  const grade = evaluateTiming(deltaSec);

  if (grade) {
    advanceToNextSpire(grade, { isAstrolabeSurge: false });
  } else {
    // Check if the player tapped right as they entered a HOLD turret to begin holding
    const curSpire = spires[state.currentIdx];
    if (curSpire && curSpire.type === 'hold' && beatNow < state.targetBeat - 0.25) {
      state.isHoldingAstrolabe = true;
      audio.playHoldWindTick(0);
    } else {
      handleMiss(deltaSec < 0 ? 'TOO EARLY' : 'TOO LATE');
    }
  }
}

function handleActionUp() {
  if (!state.isPointerDown) return;
  state.isPointerDown = false;

  if (state.mode !== 'PLAYING' || !state.isHoldingAstrolabe) {
    state.isHoldingAstrolabe = false;
    return;
  }

  state.isHoldingAstrolabe = false;
  const beatNow = audio.getSongBeat();
  const secPerBeat = 60 / audio.bpm;
  const deltaSec = (beatNow - state.targetBeat) * secPerBeat;
  // Slightly extra generous release window for joyful mobile touch feel!
  const tr = audio.getTrack();
  const abs = Math.abs(deltaSec);
  if (abs <= tr.perfectWin * 1.25) {
    advanceToNextSpire('PERFECT', { isAstrolabeSurge: true });
  } else if (abs <= tr.greatWin * 1.25) {
    advanceToNextSpire('GREAT', { isAstrolabeSurge: true });
  } else if (abs <= tr.goodWin * 1.2) {
    advanceToNextSpire('GOOD', { isAstrolabeSurge: false });
  }
  // If released early, player can still tap cleanly on exit beat without harsh punishment!
}

// ---------------------------------------------------------------------------
// HUD & End-of-Run Constellation Celebration Card
// ---------------------------------------------------------------------------
function pulseComboBadge() {
  comboBadge.classList.remove('pop');
  void comboBadge.offsetWidth;
  comboBadge.classList.add('pop');
  window.clearTimeout(pulseComboBadge._tid);
  pulseComboBadge._tid = window.setTimeout(() => comboBadge.classList.remove('pop'), 150);
}

const hudCache = { score: -1, idx: -1, combo: -1, sync: -1, aura: -1, overdrive: null, ready: null, hold: null };

function updateHud() {
  if (hudCache.score !== state.score) {
    const gained = state.score > hudCache.score && hudCache.score >= 0;
    hudCache.score = state.score;
    scoreEl.textContent = state.score.toLocaleString();
    if (gained && scorePlaque) {
      scorePlaque.classList.remove('bump');
      void scorePlaque.offsetWidth;
      scorePlaque.classList.add('bump');
      window.clearTimeout(updateHud._sTid);
      updateHud._sTid = window.setTimeout(() => scorePlaque.classList.remove('bump'), 150);
    }
  }

  const totalSp = Math.max(1, spires.length - 1);
  if (hudCache.idx !== state.currentIdx) {
    hudCache.idx = state.currentIdx;
    spireEl.textContent = `${state.currentIdx}/${totalSp}`;
    progressFill.style.transform = `scaleX(${Math.min(1, state.currentIdx / totalSp).toFixed(4)})`;
  }

  const totalJudged = state.perfectHits + state.greatHits + state.goodHits + state.misses;
  const syncPct = totalJudged === 0
    ? 100
    : Math.round(((state.perfectHits * 1.0 + state.greatHits * 0.78 + state.goodHits * 0.50) / totalJudged) * 100);
  if (hudCache.sync !== syncPct) {
    hudCache.sync = syncPct;
    syncLiveEl.textContent = `${syncPct}%`;
  }

  if (hudCache.combo !== state.combo) {
    hudCache.combo = state.combo;
    if (state.combo >= 2) {
      comboBadge.classList.remove('hidden');
      comboValueEl.textContent = `x${state.combo}`;
    } else {
      comboBadge.classList.add('hidden');
    }
  }

  const isReady = state.mode === 'READY';
  if (hudCache.ready !== isReady) {
    hudCache.ready = isReady;
    trackBtn.classList.toggle('hidden', !isReady);
  }

  const litOrbs = state.overdrive ? 5 : Math.floor(state.auraCharge);
  if (hudCache.aura !== litOrbs || hudCache.overdrive !== state.overdrive) {
    hudCache.aura = litOrbs;
    hudCache.overdrive = state.overdrive;
    auraShell.classList.toggle('active', state.overdrive);
    orbSegs.forEach((seg, i) => seg.classList.toggle('lit', i < litOrbs));
  }

  const showHold = state.mode === 'PLAYING' && spires[state.currentIdx]?.type === 'hold';
  if (hudCache.hold !== showHold || hudCache.odBan !== (state.overdrive && !showHold)) {
    hudCache.hold = showHold;
    hudCache.odBan = state.overdrive && !showHold;
    holdBanner.classList.toggle('hidden', !showHold);
    overdriveBanner.classList.toggle('hidden', !(state.overdrive && !showHold));
  }
}

function updateBeatBarUI(beatInfo, distToTargetBeats) {
  const show = state.mode !== 'FINISHED';
  beatBar.classList.toggle('hidden', !show);
  if (!show) return;

  const tr = audio.getTrack();
  const absSec = Math.abs(distToTargetBeats) * beatInfo.secPerBeat;
  const inPerfect = absSec <= tr.perfectWin;
  // Converge smoothly to center right as orb hits target spire!
  const frac = THREE.MathUtils.clamp(Math.abs(distToTargetBeats) / Math.max(0.5, state.targetBeat - state.anchorBeat), 0, 1);
  const dx = frac * 84;
  beatL1.style.transform = `translate3d(${-dx.toFixed(1)}px, 0, 0) rotate(45deg)`;
  beatR1.style.transform = `translate3d(${dx.toFixed(1)}px, 0, 0) rotate(45deg)`;

  const sc = 1.0 + beatInfo.beatPulse * 0.30 + state.beatHitFlash * 0.42;
  beatCenter.style.transform = `scale(${sc.toFixed(3)})`;
  beatBar.classList.toggle('in-window', inPerfect);
  beatBar.classList.toggle('perfect-hit', state.beatHitFlash > 0.45);
}

function finishRun() {
  state.mode = 'FINISHED';
  audio.stopSong();
  overdriveBanner.classList.add('hidden');
  holdBanner.classList.add('hidden');
  beatBar.classList.add('hidden');
  beatJudge.classList.add('hidden');
  state.isPointerDown = false;
  state.isHoldingAstrolabe = false;

  const totalJudged = Math.max(1, state.perfectHits + state.greatHits + state.goodHits + state.misses);
  const syncPct = Math.round(
    ((state.perfectHits * 1.0 + state.greatHits * 0.78 + state.goodHits * 0.50) / totalJudged) * 100
  );
  const isFullFlow = state.misses === 0;
  const isPureVirtuoso = syncPct >= 90;

  let grade = 'B';
  let rank = 'SKY WANDERER';
  let sub = 'Feel the architectural rhythm and aim for crisp golden snaps!';
  if (syncPct >= 92 && state.misses <= 1) {
    grade = 'S+';
    rank = 'CELESTIAL VIRTUOSO';
    sub = 'Flawless orbital resonance! The entire sanctuary sang as one!';
  } else if (syncPct >= 80) {
    grade = 'S';
    rank = 'ASTROLABE MAESTRO';
    sub = 'Radiant timing through the hanging clockwork gardens!';
  } else if (syncPct >= 66) {
    grade = 'A';
    rank = 'HARMONIC KEEPER';
    sub = 'Beautiful flow — try Hold releases or a faster celestial track!';
  } else if (syncPct < 48) {
    grade = 'C';
    rank = 'FIRST CHIME';
    sub = 'Watch the glowing orb align with the golden spire halo!';
  }

  const prevBest = getBestScore(state.trackId);
  const isNewBest = state.score > prevBest && state.score > 0;
  if (isNewBest) setBestScore(state.trackId, state.score);
  const bestScore = Math.max(prevBest, state.score);
  saveBestGrade(state.trackId, grade);

  const tr = TRACKS[state.trackId];
  const nextTr = TRACKS[tr.next];

  resultRibbon.textContent = `♪ ${tr.label} (${tr.bpm} BPM) • SUMMIT REACHED`;
  resultGrade.textContent = grade;
  resultGrade.dataset.grade = grade;
  resultGrade.classList.remove('stamp');
  void resultGrade.offsetWidth;
  resultGrade.classList.add('stamp');
  resultRank.textContent = rank;
  resultSubtitle.textContent = sub;
  newBestTag.classList.toggle('hidden', !isNewBest);

  // Smooth celebratory score count-up!
  const finalScoreVal = state.score;
  const t0 = performance.now();
  const roll = (nowTs) => {
    if (state.mode !== 'FINISHED') return;
    const p = Math.min(1, (nowTs - t0) / 620);
    resultScore.textContent = Math.round(finalScoreVal * (1 - Math.pow(1 - p, 3))).toLocaleString();
    if (p < 1) requestAnimationFrame(roll);
  };
  resultScore.textContent = '0';
  if (finalScoreVal > 0) requestAnimationFrame(roll);

  const badges = [];
  if (isFullFlow) badges.push('<span class="mastery-tag fc">★ FULL FLOW</span>');
  if (isPureVirtuoso) badges.push('<span class="mastery-tag rm">✦ 90%+ SYNC</span>');
  if (state.holdsMastered >= 2) badges.push(`<span class="mastery-tag rm">↻ ${state.holdsMastered} ASTROLABES</span>`);
  resultBadges.innerHTML = badges.join('');
  resultBadges.classList.toggle('hidden', badges.length === 0);

  if (trackMasteryEl) {
    trackMasteryEl.innerHTML = TRACK_LIST.map((key) => {
      const cfg = TRACKS[key];
      const g = getBestGrade(key) || '—';
      const cur = key === state.trackId ? ' current' : '';
      return `<span class="track-chip${cur}"><span>${cfg.shortLabel}</span><strong>${g}</strong></span>`;
    }).join('');
  }

  statPerfect.textContent = String(state.perfectHits);
  statGreat.textContent = String(state.greatHits);
  statSync.textContent = `${syncPct}%`;
  statCombo.textContent = `x${state.bestCombo}`;
  resultBest.textContent = `${bestScore.toLocaleString()} (${tr.shortLabel})`;
  nextTrackLabel.textContent = `Next Song: ${nextTr.label} (${nextTr.bpm} BPM) →`;

  updateHud();
  resultOverlay.classList.remove('hidden');
}

function applyTrackSelection(trackId, playPreview = false) {
  const tr = TRACKS[trackId] || TRACKS.sunlit;
  state.trackId = tr.id;
  audio.setTrack(tr.id);
  trackText.textContent = `${tr.label} · ${tr.bpm} BPM`;
  const g = getBestGrade(tr.id);
  trackGradeEl.textContent = g;
  trackGradeEl.classList.toggle('hidden', !g);
  if (playPreview) audio.playTrackPreview(tr.id);
}

function resetGame(autoStart = false) {
  audio.stopSong();
  resultOverlay.classList.add('hidden');
  actToast.classList.add('hidden');
  beatJudge.classList.add('hidden');
  overdriveBanner.classList.add('hidden');
  holdBanner.classList.add('hidden');
  popupLayer.innerHTML = '';

  state.mode = 'READY';
  state.currentIdx = 0;
  state.score = 0;
  state.combo = 0;
  state.bestCombo = 0;
  state.perfectHits = 0;
  state.greatHits = 0;
  state.goodHits = 0;
  state.misses = 0;
  state.perfectStreak = 0;
  state.auraCharge = 0;
  state.overdrive = false;
  state.overdriveBlend = 0;
  state.holdsMastered = 0;
  state.isPointerDown = false;
  state.isHoldingAstrolabe = false;
  state.lastHoldTickStep = -1;
  state.act = 1;
  state.actBlend = 0;
  state.flashIntensity = 0;
  state.shakeIntensity = 0;
  state.beatHitFlash = 0;
  state.groovePunch = 0;
  phaseBanner.textContent = 'SUNLIT TERRACE';

  applyTrackSelection(state.trackId, false);
  buildCourse();

  const curBeat = audio.getSongBeat();
  const firstStep = stepPlan[0];
  state.entryAngle = -Math.PI / 2;
  state.orbitDir = firstStep.dir;
  state.anchorBeat = curBeat;
  state.targetBeat = curBeat + firstStep.beats;

  orbitalRig.root.position.copy(spires[0].pos);
  orbitalRig.root.position.y += 0.42;
  orbitalRig.armPivot.rotation.y = state.entryAngle;
  orbitalRig.root.updateMatrixWorld(true);
  cometRibbon.reset(orbitalRig.orbGroup.getWorldPosition(tmpV1));

  // Snap camera cleanly onto sweeping Golden-Hour Sky Vista (reveals Sky, Moon, Clouds & Floating Islands!)
  camera.position.set(0, 8.2, 15.2);
  curLook.set(0, 2.2, -10.5);
  camera.lookAt(curLook);

  hudCache.score = -1;
  hudCache.idx = -1;
  hudCache.combo = -1;
  hudCache.ready = null;
  updateHud();

  if (autoStart) {
    handleActionDown(null, null);
    state.isPointerDown = false;
  }
}

// ---------------------------------------------------------------------------
// Input Handlers (Mobile Touch + Desktop Click + Keyboard Space/C/M)
// ---------------------------------------------------------------------------
canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
  audio.unlock();
  handleActionDown(e.clientX, e.clientY);
});
window.addEventListener('pointerup', handleActionUp);
window.addEventListener('pointercancel', handleActionUp);

canvas.addEventListener('touchstart', (e) => {
  audio.unlock();
  if (e.cancelable) e.preventDefault();
}, { passive: false });
canvas.addEventListener('touchmove', (e) => {
  if (e.cancelable) e.preventDefault();
}, { passive: false });
document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

let isPageHidden = false;
document.addEventListener('visibilitychange', () => {
  isPageHidden = document.hidden;
  if (isPageHidden) audio.suspendForBackground();
  else {
    lastTime = performance.now();
    audio.resumeFromBackground();
  }
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyM') { toggleMuteUI(); return; }
  if (e.code === 'KeyC') { toggleCameraMode(); return; }
  if (state.mode === 'FINISHED' && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyR')) {
    e.preventDefault();
    resetGame(true);
    return;
  }
  if ((e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyJ' || e.code === 'KeyF') && !e.repeat) {
    e.preventDefault();
    handleActionDown(null, null);
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyJ' || e.code === 'KeyF') {
    handleActionUp();
  }
});

function toggleCameraMode() {
  state.camMode = state.camMode === 'cinematic' ? 'high' : 'cinematic';
  camText.textContent = state.camMode === 'high' ? 'HIGH' : 'CAM';
}

function toggleMuteUI() {
  audio.unlock();
  const muted = audio.toggleMute();
  muteBtn.classList.toggle('muted', muted);
  muteSvgOn.classList.toggle('hidden', muted);
  muteSvgOff.classList.toggle('hidden', !muted);
  muteText.textContent = muted ? 'OFF' : 'SFX';
}

camBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.playUiClick();
  toggleCameraMode();
});
muteBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleMuteUI();
  if (!audio.muted) audio.playUiClick();
});
trackBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const nextId = TRACKS[state.trackId].next;
  applyTrackSelection(nextId, true);
  resetGame(false);
});
replayBtn.addEventListener('click', () => {
  audio.playUiClick();
  resetGame(true);
});
nextTrackBtn.addEventListener('click', () => {
  audio.playUiClick();
  const nextId = TRACKS[state.trackId].next;
  applyTrackSelection(nextId, false);
  resetGame(true);
});
if (rotateDismissBtn && rotateOverlay) {
  rotateDismissBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    rotateOverlay.classList.add('dismissed');
  });
}

let adaptiveReduced = false;
function handleResize() {
  const rect = getStageRect();
  const curDpr = Math.min(window.devicePixelRatio || 1, adaptiveReduced ? 1 : MAX_DPR);
  camera.aspect = rect.width / rect.height;
  const isShort = rect.height < 680 || rect.width > rect.height;
  camera.fov = state.camMode === 'high' ? 60 : isShort ? 58 : 55;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(curDpr);
  renderer.setSize(rect.width, rect.height, false);
  postfx.setSize(rect.width, rect.height, curDpr);
}
window.addEventListener('resize', handleResize);
window.addEventListener('orientationchange', () => window.setTimeout(handleResize, 150));
if (window.visualViewport) window.visualViewport.addEventListener('resize', handleResize);
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(handleResize).observe(stageEl);
handleResize();

// ---------------------------------------------------------------------------
// Main Animation Loop (Sample-Accurate 3D Orbital Physics + Living Sanctuary!)
// ---------------------------------------------------------------------------
let lastTime = performance.now();
let perfFrames = 0;
let perfAccum = 0;
let lastStats = { calls: 0, triangles: 0 };
let mobileShadowFrame = 0;

function animate(now) {
  requestAnimationFrame(animate);
  if (isPageHidden) {
    lastTime = now;
    return;
  }
  const rawDt = (now - lastTime) / 1000;
  const dt = Math.min(rawDt, 0.05);
  lastTime = now;

  if (IS_MOBILE) {
    mobileShadowFrame++;
    renderer.shadowMap.autoUpdate = mobileShadowFrame % 2 === 0;
  }

  perfFrames++;
  perfAccum += rawDt;
  if (perfAccum >= 0.6) {
    const fps = Math.round(perfFrames / perfAccum);
    canvas.dataset.perf = `${fps}fps|${lastStats.calls}calls|${lastStats.triangles}tris`;
    if (!adaptiveReduced && fps < (IS_MOBILE ? 42 : 36) && state.elapsed > 2.2) {
      adaptiveReduced = true;
      const r = getStageRect();
      renderer.setPixelRatio(1);
      postfx.setSize(r.width, r.height, 1);
    }
    perfFrames = 0;
    perfAccum = 0;
  }

  state.elapsed += dt;
  const beatInfo = audio.getBeatInfo();
  const beatNow = beatInfo.beatFloat;
  const tr = audio.getTrack();

  // 1. Sample-Accurate 3D Orbital Angle Calculation!
  const anchorSpire = spires[state.currentIdx];
  const nextSpire = spires[state.currentIdx + 1];

  if (state.mode === 'READY') {
    // Graceful rhythmic showcase orbit around Spire #0!
    state.currentAngle = state.entryAngle + state.orbitDir * ((beatNow - state.anchorBeat) * Math.PI);
  } else if (state.mode === 'PLAYING' && nextSpire) {
    // If player let the orb swing completely past the window, gracefully roll to next revolution (+2 beats)
    const lateSec = (beatNow - state.targetBeat) * beatInfo.secPerBeat;
    if (lateSec > tr.goodWin) {
      handleMiss('MISSED BEAT');
      state.targetBeat += 2.0; // Exact 360° = 2 beats -> stays 100% phase-locked to music!
    }
    state.currentAngle = state.entryAngle + state.orbitDir * ((beatNow - state.anchorBeat) * Math.PI);

    // Rising clockwork ticks, bonus +80 sparks & aura charge while HOLDING an Astrolabe Turret!
    if (state.isHoldingAstrolabe && anchorSpire.type === 'hold') {
      const windStep = Math.floor((beatNow - state.anchorBeat) * 4);
      if (windStep > state.lastHoldTickStep && windStep >= 0) {
        state.lastHoldTickStep = windStep;
        audio.playHoldWindTick(windStep);
        state.score += 80;
        if (!state.overdrive) state.auraCharge = Math.min(5, state.auraCharge + 0.35);
        spawnParticle(
          orbitalRig.orbGroup.getWorldPosition(tmpV1).clone(),
          new THREE.Vector3((Math.random() - 0.5) * 3.2, 3.2, (Math.random() - 0.5) * 3.2),
          { color: 0xffe680, scale: 0.95, life: 0.52, gravity: 2.8 }
        );
      }
    }
  } else if (state.mode === 'FINISHED') {
    // Victorious golden celebration orbit crowning the Grand Celestial Belltower!
    state.currentAngle += dt * 1.4;
  }

  // Update Hero Orbital Pendulum Rig
  const anchorPos = anchorSpire.pos;
  orbitalRig.root.position.lerp(tmpV1.set(anchorPos.x, anchorPos.y + 0.42, anchorPos.z), Math.min(1, dt * 22));
  orbitalRig.armPivot.rotation.y = state.currentAngle;
  orbitalRig.pivotRing.rotation.z += dt * 1.6;
  orbitalRig.gyroA.rotation.x += dt * 2.8;
  orbitalRig.gyroA.rotation.y += dt * 2.1;
  orbitalRig.gyroB.rotation.z -= dt * 3.2;
  orbitalRig.guideMat.opacity = state.mode === 'FINISHED' ? 0.14 : 0.24 + beatInfo.beatPulse * 0.14;

  state.overdriveBlend = THREE.MathUtils.lerp(state.overdriveBlend, state.overdrive ? 1.0 : 0.0, dt * 3.5);
  orbitalRig.orbCoreMat.emissive.setHex(state.isHoldingAstrolabe ? 0x72f6e0 : state.overdrive ? 0xffb85c : 0xffd268);
  orbitalRig.orbCoreMat.emissiveIntensity = 2.1 + beatInfo.beatPulse * 0.9 + (state.isHoldingAstrolabe ? 0.9 : 0);

  orbitalRig.root.updateMatrixWorld(true);
  cometRibbon.update(orbitalRig.orbGroup.getWorldPosition(tmpV1), state.overdriveBlend, beatInfo.beatPulse);

  // 2. Update Sculpted Spires (Lotus Blooming, Target Alignment Halos & Spinning Astrolabes!)
  const distToTargetBeats = state.targetBeat - beatNow;
  const inPerfectWin = Math.abs(distToTargetBeats) * beatInfo.secPerBeat <= tr.perfectWin;

  for (let i = 0; i < spires.length; i++) {
    const sp = spires[i];
    const visDist = Math.abs(i - state.currentIdx);
    sp.group.visible = visDist <= 14;
    if (!sp.group.visible) continue;

    // Lotus petals unfold gracefully when lit!
    const targetBloom = sp.lit ? 1.0 : 0.0;
    sp.bloomProgress = THREE.MathUtils.lerp(sp.bloomProgress, targetBloom, dt * 8);
    const petalTilt = THREE.MathUtils.lerp(-0.32, 1.08, sp.bloomProgress) + (sp.lit ? beatInfo.beatPulse * 0.08 : 0);
    for (let k = 0; k < sp.petals.length; k++) {
      sp.petals[k].rotation.x = petalTilt;
    }

    if (sp.bounceTime > 0) {
      sp.bounceTime = Math.max(0, sp.bounceTime - dt * 3.2);
      const b = Math.sin(sp.bounceTime * Math.PI * 2.5) * sp.bounceTime * 0.14;
      sp.body.scale.set(1 + b * 0.5, 1 - b, 1 + b * 0.5);
    } else {
      sp.body.scale.set(1, 1, 1);
    }

    if (sp.crystalMesh) {
      sp.crystalMesh.rotation.y += dt * 1.8;
      sp.crystalMesh.position.y = (sp.type === 'finale' ? 2.6 : 0.74) + Math.sin(state.elapsed * 2.6 + i) * 0.10;
    }
    if (sp.astrolabeA) {
      const spinMult = i === state.currentIdx && state.isHoldingAstrolabe ? 5.2 : 1.0;
      sp.astrolabeA.rotation.y += dt * 1.2 * spinMult;
      sp.astrolabeB.rotation.z -= dt * 1.6 * spinMult;
    }
    if (sp.holdArcMesh) {
      sp.holdArcMesh.visible = i === state.currentIdx || i === state.currentIdx + 1;
      sp.holdArcMesh.material.opacity = i === state.currentIdx ? (state.isHoldingAstrolabe ? 0.94 : 0.64) : 0.34;
    }

    // Highlight the exact NEXT target spire with a blazing beat-synced halo!
    const isNextTarget = i === state.currentIdx + 1 && state.mode !== 'FINISHED';
    if (isNextTarget) {
      sp.targetRingMat.opacity = inPerfectWin ? 0.98 : 0.48 + beatInfo.beatPulse * 0.34;
      sp.targetRing.scale.setScalar(inPerfectWin ? 1.18 : 1.0 + beatInfo.beatPulse * 0.12);
    } else {
      sp.targetRingMat.opacity = THREE.MathUtils.lerp(sp.targetRingMat.opacity, 0, dt * 10);
    }
  }

  // Rising Marble-Gold Bridges
  for (const br of bridges) {
    if (br.age < 1) {
      br.age = Math.min(1, br.age + dt * 4.5);
      const e = 1 - Math.pow(1 - br.age, 3);
      br.group.scale.set(1, e, e);
    }
  }

  // Floating Sky-Islands & Windmills
  if (skyIslands) {
    skyIslands.windmills.forEach((w) => { w.rotation.z -= dt * 0.75; });
    skyIslands.islands.forEach((isl) => {
      isl.group.position.y = isl.baseY + Math.sin(state.elapsed * 0.65 + isl.phase) * 0.45;
    });
  }

  // 3. Sweeping 3/4 Portrait Sanctuary Camera (Frames Sky, Astrolabe Moon, Floating Islands, Clouds & 6 Spires Ahead!)
  const lookAheadSpire = spires[Math.min(spires.length - 1, state.currentIdx + 2)] || anchorSpire;
  const focusX = THREE.MathUtils.lerp(anchorPos.x, lookAheadSpire.pos.x, 0.36);
  const focusY = THREE.MathUtils.lerp(anchorPos.y, lookAheadSpire.pos.y, 0.34);
  const focusZ = THREE.MathUtils.lerp(anchorPos.z, lookAheadSpire.pos.z, 0.40);

  if (state.mode === 'FINISHED') {
    const orbAng = state.elapsed * 0.36;
    camTargetPos.set(anchorPos.x + Math.cos(orbAng) * 16.5, anchorPos.y + 8.5, anchorPos.z + Math.sin(orbAng) * 16.5);
    camLookTarget.set(anchorPos.x, anchorPos.y + 2.6, anchorPos.z);
  } else {
    const isHigh = state.camMode === 'high';
    const camH = isHigh ? 14.8 : 8.2;
    const camBack = isHigh ? 12.6 : 15.2;
    camTargetPos.set(focusX * 0.82 + anchorPos.x * 0.18, focusY + camH, focusZ + camBack);
    camLookTarget.set(focusX, focusY + (isHigh ? 0.4 : 2.3), focusZ - (isHigh ? 3.2 : 10.5));
  }

  camera.position.lerp(camTargetPos, dt * 4.4);
  curLook.lerp(camLookTarget, dt * 5.2);
  if (state.shakeIntensity > 0.004) {
    camera.position.x += (Math.random() - 0.5) * state.shakeIntensity;
    camera.position.y += (Math.random() - 0.5) * state.shakeIntensity;
  }
  camera.lookAt(curLook);

  // Dynamic FOV micro-pulse on Perfect snaps & Overdrive
  const baseFov = state.camMode === 'high' ? 60 : 58;
  const targetFov = baseFov + state.overdriveBlend * 3.8 + state.groovePunch * 1.4;
  if (Math.abs(camera.fov - targetFov) > 0.04) {
    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, dt * 7);
    camera.updateProjectionMatrix();
  }

  // Follow lights, sky, cloud sea & motes smoothly around the ascending sanctuary!
  sunDirLight.position.set(anchorPos.x + 28, anchorPos.y + 52, anchorPos.z + 22);
  sunDirLight.target.position.copy(anchorPos);

  const targetActBlend = state.act === 3 ? 2.0 : state.act === 2 ? 1.0 : 0.0;
  state.actBlend = THREE.MathUtils.lerp(state.actBlend, targetActBlend, dt * 0.85);
  sky.uniforms.uTime.value = state.elapsed;
  sky.uniforms.uActBlend.value = state.actBlend;
  sky.uniforms.uBeatPulse.value = beatInfo.beatPulse * 0.75;
  sky.uniforms.uOverdrive.value = state.overdriveBlend;
  sky.group.position.copy(camera.position);
  sky.ring1.rotation.z += dt * 0.14;
  sky.ring2.rotation.y -= dt * 0.11;

  cloudSea.uniforms.uTime.value = state.elapsed;
  cloudSea.uniforms.uActBlend.value = state.actBlend;
  cloudSea.mesh.position.set(anchorPos.x, anchorPos.y - 19.5, anchorPos.z - 20);

  // Drifting golden petals / starlight motes
  const mPos = motes.geo.attributes.position;
  for (let i = 0; i < motes.count; i++) {
    let mx = mPos.getX(i) + Math.sin(state.elapsed * 0.7 + i) * dt * 0.6;
    let my = mPos.getY(i) + motes.speeds[i] * dt * 0.55;
    let mz = mPos.getZ(i);
    if (my > anchorPos.y + 18) my = anchorPos.y - 12;
    if (mx - anchorPos.x > 32) mx -= 64;
    else if (mx - anchorPos.x < -32) mx += 64;
    if (mz - anchorPos.z > 32) mz -= 64;
    else if (mz - anchorPos.z < -32) mz += 64;
    mPos.setXYZ(i, mx, my, mz);
  }
  mPos.needsUpdate = true;

  // Particles & Shockwaves
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      worldGroup.remove(p.mesh);
      particles.splice(i, 1);
      continue;
    }
    p.vel.y -= p.gravity * dt;
    p.mesh.position.addScaledVector(p.vel, dt);
    const sc = p.baseScale * (p.life / p.maxLife);
    p.mesh.scale.set(sc, sc, 1);
  }

  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.age += dt;
    const u = sw.age / sw.duration;
    if (u >= 1) {
      worldGroup.remove(sw.mesh);
      shockwaves.splice(i, 1);
      continue;
    }
    sw.mesh.scale.setScalar(1 + u * sw.maxRadius);
    sw.mat.opacity = (1 - u) * 0.88;
  }

  state.flashIntensity = Math.max(0, state.flashIntensity - dt * 2.8);
  state.shakeIntensity = Math.max(0, state.shakeIntensity - dt * 1.6);
  state.beatHitFlash = Math.max(0, state.beatHitFlash - dt * 4.8);
  state.groovePunch = Math.max(0, state.groovePunch - dt * 5.8);

  updateBeatBarUI(beatInfo, state.mode === 'READY' ? Math.sin((beatNow - state.anchorBeat) * Math.PI * 0.5) : distToTargetBeats);
  updateHud();

  lastStats = postfx.render(scene, camera, {
    overdrive: state.overdriveBlend,
    flash: state.flashIntensity
  });
}

resetGame(false);
requestAnimationFrame(animate);
