import * as THREE from '../vendor/three.module.min.js';

// Hand-Painted Procedural PBR Texture Atlas + Sobel Normal Maps
// Aesthetic: Monument Valley × Tiny Glade × Ghibli Golden-Hour Astronomer's Sanctuary!

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function heightToNormalCanvas(hCanvas, strength = 2.2) {
  const w = hCanvas.width;
  const h = hCanvas.height;
  const hCtx = hCanvas.getContext('2d');
  const src = hCtx.getImageData(0, 0, w, h).data;
  const out = makeCanvas(w, h);
  const oCtx = out.getContext('2d');
  const dstImg = oCtx.createImageData(w, h);
  const dst = dstImg.data;
  const sample = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const inv = 1 / Math.hypot(dx, dy, dz);
      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((-dx * inv * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((-dy * inv * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((dz * inv * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  oCtx.putImageData(dstImg, 0, 0);
  return out;
}

function finalizeTex(canvas, { repeatX = 1, repeatY = 1, srgb = true, clamp = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// 1. Sunlit Carved Travertine Marble (with fluted grooves + subtle golden mineral veining)
function createTravertinePack() {
  const s = 256;
  const c = makeCanvas(s, s);
  const h = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const hCtx = h.getContext('2d');
  const rand = mulberry32(101);

  const g = ctx.createLinearGradient(0, 0, 0, s);
  g.addColorStop(0, '#f5ecd9');
  g.addColorStop(0.5, '#ede0c9');
  g.addColorStop(1, '#dfd0b6');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  hCtx.fillStyle = '#929292';
  hCtx.fillRect(0, 0, s, s);

  // Carved architectural ashlar stone seams + fluted vertical channels
  for (let y = 0; y < s; y += 64) {
    ctx.fillStyle = 'rgba(138, 112, 82, 0.24)';
    ctx.fillRect(0, y, s, 3);
    hCtx.fillStyle = '#404040';
    hCtx.fillRect(0, y, s, 3);
  }
  for (let x = 0; x < s; x += 32) {
    const gr = ctx.createLinearGradient(x, 0, x + 32, 0);
    gr.addColorStop(0, 'rgba(128, 102, 76, 0.14)');
    gr.addColorStop(0.5, 'rgba(255, 250, 238, 0.12)');
    gr.addColorStop(1, 'rgba(128, 102, 76, 0.14)');
    ctx.fillStyle = gr;
    ctx.fillRect(x, 0, 32, s);

    const hgr = hCtx.createLinearGradient(x, 0, x + 32, 0);
    hgr.addColorStop(0, '#5a5a5a');
    hgr.addColorStop(0.5, '#c4c4c4');
    hgr.addColorStop(1, '#5a5a5a');
    hCtx.fillStyle = hgr;
    hCtx.fillRect(x, 0, 32, s);
  }

  // Delicate warm gold-ochre marble veins & porous stone stipple
  for (let i = 0; i < 18; i++) {
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(196, 152, 88, 0.18)' : 'rgba(255, 252, 244, 0.22)';
    ctx.lineWidth = 1 + rand() * 2;
    ctx.beginPath();
    let vx = rand() * s;
    let vy = rand() * s;
    ctx.moveTo(vx, vy);
    for (let k = 0; k < 5; k++) {
      vx += 18 + rand() * 24;
      vy += (rand() - 0.5) * 26;
      ctx.lineTo(vx, vy);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 480; i++) {
    const px = rand() * s;
    const py = rand() * s;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(148, 120, 88, 0.10)' : 'rgba(255, 250, 240, 0.14)';
    ctx.fillRect(px, py, 2 + rand() * 3, 1.5);
  }

  const nC = heightToNormalCanvas(h, 2.0);
  return {
    map: finalizeTex(c, { repeatX: 2, repeatY: 2, srgb: true }),
    normalMap: finalizeTex(nC, { repeatX: 2, repeatY: 2, srgb: false })
  };
}

// 2. Engraved Antique Celestial Brass (astrolabe tick marks & brushed metal relief!)
function createBrassFiligreePack() {
  const s = 256;
  const c = makeCanvas(s, s);
  const h = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const hCtx = h.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, s, s);
  g.addColorStop(0, '#f4d37c');
  g.addColorStop(0.5, '#d8a64a');
  g.addColorStop(1, '#9c6c22');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, s, s);

  // Fine brushed brass grain + engraved astronomical degree ticks
  for (let y = 0; y < s; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255, 244, 198, 0.08)' : 'rgba(72, 42, 10, 0.08)';
    ctx.fillRect(0, y, s, 1.5);
  }
  for (let x = 0; x < s; x += 16) {
    const major = x % 64 === 0;
    const tickH = major ? 34 : 18;
    ctx.fillStyle = '#5c3810';
    ctx.fillRect(x, 10, major ? 4 : 2, tickH);
    ctx.fillRect(x, s - 10 - tickH, major ? 4 : 2, tickH);
    hCtx.fillStyle = '#202020';
    hCtx.fillRect(x, 10, major ? 4 : 2, tickH);
    hCtx.fillRect(x, s - 10 - tickH, major ? 4 : 2, tickH);
  }
  // Center embossed celestial wave line
  ctx.strokeStyle = '#fff0b2';
  ctx.lineWidth = 4;
  hCtx.strokeStyle = '#ececec';
  hCtx.lineWidth = 5;
  [ctx, hCtx].forEach((dc) => {
    dc.beginPath();
    for (let x = 0; x <= s; x += 8) {
      const y = s * 0.5 + Math.sin((x / s) * Math.PI * 4) * 18;
      if (x === 0) dc.moveTo(x, y);
      else dc.lineTo(x, y);
    }
    dc.stroke();
  });

  const nC = heightToNormalCanvas(h, 2.6);
  return {
    map: finalizeTex(c, { repeatX: 2, repeatY: 1, srgb: true }),
    normalMap: finalizeTex(nC, { repeatX: 2, repeatY: 1, srgb: false })
  };
}

// 3. Weathered Verdigris Temple Copper Tiles
function createVerdigrisPack() {
  const s = 256;
  const c = makeCanvas(s, s);
  const h = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const hCtx = h.getContext('2d');
  const rand = mulberry32(209);

  ctx.fillStyle = '#387e78';
  ctx.fillRect(0, 0, s, s);
  hCtx.fillStyle = '#707070';
  hCtx.fillRect(0, 0, s, s);

  const rows = 8;
  const cols = 8;
  const rw = s / cols;
  const rh = s / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (rw * 0.5);
    for (let k = -1; k <= cols; k++) {
      const x = k * rw + off;
      const y = r * rh;
      const shift = Math.floor((rand() - 0.5) * 28);
      ctx.fillStyle = `rgb(${54 + shift}, ${128 + shift}, ${120 + shift})`;
      ctx.beginPath();
      ctx.roundRect(x + 1.5, y + 1.5, rw - 3, rh + 3, [2, 2, 12, 12]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(20, 52, 52, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const hv = 155 + Math.floor(rand() * 55);
      hCtx.fillStyle = `rgb(${hv}, ${hv}, ${hv})`;
      hCtx.beginPath();
      hCtx.roundRect(x + 2, y + 2, rw - 4, rh + 1, [2, 2, 12, 12]);
      hCtx.fill();
    }
  }

  const nC = heightToNormalCanvas(h, 2.2);
  return {
    map: finalizeTex(c, { repeatX: 2, repeatY: 2, srgb: true }),
    normalMap: finalizeTex(nC, { repeatX: 2, repeatY: 2, srgb: false })
  };
}

// 4. Luminous Stained-Glass Rose Window Texture (for Blooming Spire Crowns!)
function createStainedGlassTex() {
  const s = 256;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const cx = s * 0.5;
  const cy = s * 0.5;

  const bg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 126);
  bg.addColorStop(0, '#fff9d6');
  bg.addColorStop(0.35, '#ffca62');
  bg.addColorStop(0.70, '#ef7b68');
  bg.addColorStop(1, '#3c6e8c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, s, s);

  const petals = 12;
  const cols = ['#ffe484', '#ff8e72', '#6ee8cf', '#ffd274'];
  for (let i = 0; i < petals; i++) {
    const a0 = (i / petals) * Math.PI * 2;
    const a1 = ((i + 1) / petals) * Math.PI * 2;
    ctx.fillStyle = cols[i % cols.length];
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 114, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Delicate brass rose-window leading
  ctx.strokeStyle = '#3a2212';
  ctx.lineWidth = 4;
  [36, 76, 114].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 116, cy + Math.sin(a) * 116);
    ctx.stroke();
  }
  return finalizeTex(c, { clamp: true, srgb: true });
}

// 5. Radial Additive Glow & Celestial Sparkle Sprites
function createGlowSpriteTex(inner, mid, outer) {
  const s = 128;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, inner);
  g.addColorStop(0.34, mid);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  return finalizeTex(c, { clamp: true, srgb: true });
}

function createStarSparkTex() {
  const s = 128;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 54);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.28, 'rgba(255,244,200,0.85)');
  g.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(64, 64);
    ctx.rotate((i * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.quadraticCurveTo(6, -8, 12, 0);
    ctx.quadraticCurveTo(6, 8, 0, 56);
    ctx.quadraticCurveTo(-6, 8, -12, 0);
    ctx.quadraticCurveTo(-6, -8, 0, -56);
    ctx.fill();
    ctx.restore();
  }
  return finalizeTex(c, { clamp: true, srgb: true });
}

function createPetalTex() {
  const s = 64;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(30, 28, 4, 32, 32, 28);
  g.addColorStop(0, '#fff7e8');
  g.addColorStop(0.55, '#ffc4b8');
  g.addColorStop(1, 'rgba(255, 168, 148, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(32, 32, 22, 13, -0.35, 0, Math.PI * 2);
  ctx.fill();
  return finalizeTex(c, { clamp: true, srgb: true });
}

// 6. Golden-Hour Twilight Studio PMREM Environment Map (Makes brass & marble gleam!)
export function createGoldenHourEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();

  const skyGeo = new THREE.SphereGeometry(40, 20, 14);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      varying vec3 vP;
      void main(){
        float h = clamp(vP.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 bot = vec3(0.42, 0.22, 0.28);
        vec3 mid = vec3(0.95, 0.62, 0.40);
        vec3 top = vec3(0.16, 0.24, 0.52);
        vec3 col = mix(bot, mid, smoothstep(0.28, 0.52, h));
        col = mix(col, top, smoothstep(0.50, 0.88, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  envScene.add(new THREE.Mesh(skyGeo, skyMat));

  // Warm solar key disc + cool twilight sky fill card for rich brass specular reflections
  const sunCard = new THREE.Mesh(
    new THREE.SphereGeometry(6, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffdf9a })
  );
  sunCard.position.set(18, 12, -16);
  envScene.add(sunCard);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  skyGeo.dispose();
  skyMat.dispose();
  return rt.texture;
}

let CACHE = null;
export function getTextures() {
  if (CACHE) return CACHE;
  CACHE = {
    travertine: createTravertinePack(),
    brass: createBrassFiligreePack(),
    verdigris: createVerdigrisPack(),
    stainedGlass: createStainedGlassTex(),
    glowWarm: createGlowSpriteTex('rgba(255,248,214,0.95)', 'rgba(255,196,92,0.45)', 'rgba(255,150,50,0)'),
    glowCyan: createGlowSpriteTex('rgba(220,255,250,0.95)', 'rgba(92,235,212,0.45)', 'rgba(50,180,220,0)'),
    glowCoral: createGlowSpriteTex('rgba(255,235,220,0.95)', 'rgba(255,122,102,0.45)', 'rgba(230,70,90,0)'),
    starSpark: createStarSparkTex(),
    petal: createPetalTex()
  };
  return CACHE;
}
