import * as THREE from '../vendor/three.module.min.js';
import { getTextures } from './textures.js';

// Sculpted 3D Celestial Sky-Sanctuary (Monument Valley × Tiny Glade × Ghibli Laputa)
// Zero generic falling lanes, zero flat primitives — every spire blooms physically in 3D space!

let MATS = null;
let SHARED_GEOS = null;

function getMats() {
  if (MATS) return MATS;
  const tex = getTextures();
  MATS = {
    marble: new THREE.MeshStandardMaterial({
      color: 0xfbf4e4,
      map: tex.travertine.map,
      normalMap: tex.travertine.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.72,
      metalness: 0.04
    }),
    marbleWarm: new THREE.MeshStandardMaterial({
      color: 0xf6dfc2,
      map: tex.travertine.map,
      normalMap: tex.travertine.normalMap,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughness: 0.68,
      metalness: 0.05
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xf7d67e,
      map: tex.brass.map,
      normalMap: tex.brass.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      emissive: 0x5c3808,
      emissiveIntensity: 0.22,
      roughness: 0.26,
      metalness: 0.86,
      envMapIntensity: 1.45
    }),
    brassBright: new THREE.MeshStandardMaterial({
      color: 0xffe89e,
      emissive: 0xffb840,
      emissiveIntensity: 1.45,
      roughness: 0.20,
      metalness: 0.82
    }),
    verdigris: new THREE.MeshStandardMaterial({
      color: 0x4ca69a,
      map: tex.verdigris.map,
      normalMap: tex.verdigris.normalMap,
      normalScale: new THREE.Vector2(0.78, 0.78),
      roughness: 0.56,
      metalness: 0.30
    }),
    coral: new THREE.MeshStandardMaterial({
      color: 0xf07864,
      emissive: 0xc23e36,
      emissiveIntensity: 0.45,
      roughness: 0.36,
      metalness: 0.24
    }),
    turquoise: new THREE.MeshStandardMaterial({
      color: 0x58e2cc,
      emissive: 0x1e9e92,
      emissiveIntensity: 0.55,
      roughness: 0.28,
      metalness: 0.30
    }),
    moss: new THREE.MeshStandardMaterial({
      color: 0x3b7d5c,
      roughness: 0.88,
      metalness: 0.02
    }),
    blossom: new THREE.MeshStandardMaterial({
      color: 0xffb6b0,
      emissive: 0x662228,
      emissiveIntensity: 0.14,
      roughness: 0.78
    }),
    cliff: new THREE.MeshStandardMaterial({
      color: 0x7c6472,
      roughness: 0.90,
      metalness: 0.04,
      flatShading: true
    }),
    stainedDormant: new THREE.MeshStandardMaterial({
      map: tex.stainedGlass,
      color: 0x9aa4c2,
      emissive: 0x263258,
      emissiveMap: tex.stainedGlass,
      emissiveIntensity: 0.42,
      roughness: 0.28,
      metalness: 0.22
    }),
    stainedLit: new THREE.MeshStandardMaterial({
      map: tex.stainedGlass,
      color: 0xffffff,
      emissive: 0xffc660,
      emissiveMap: tex.stainedGlass,
      emissiveIntensity: 2.15,
      roughness: 0.18,
      metalness: 0.26
    }),
    bridgeGlow: new THREE.MeshStandardMaterial({
      color: 0xfff0c2,
      emissive: 0xffbe52,
      emissiveIntensity: 1.15,
      roughness: 0.26,
      metalness: 0.55
    })
  };
  return MATS;
}

function getSharedGeos() {
  if (SHARED_GEOS) return SHARED_GEOS;
  // Sculpted classical travertine marble column silhouette (LatheGeometry!)
  const shaftProf = [
    new THREE.Vector2(0.42, -16.0),
    new THREE.Vector2(0.76, -6.0),
    new THREE.Vector2(0.92, -1.6),
    new THREE.Vector2(1.06, -0.95),
    new THREE.Vector2(0.98, -0.78),
    new THREE.Vector2(1.24, -0.35),
    new THREE.Vector2(1.42, -0.14),
    new THREE.Vector2(1.38, 0.0)
  ];
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.quadraticCurveTo(0.28, 0.35, 0, 0.88);
  petalShape.quadraticCurveTo(-0.28, 0.35, 0, 0);
  const petalGeo = new THREE.ExtrudeGeometry(petalShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 1
  });
  petalGeo.center();
  petalGeo.translate(0, 0.40, 0);

  SHARED_GEOS = {
    columnShaft: new THREE.LatheGeometry(shaftProf, 14),
    crownDisc: new THREE.CylinderGeometry(1.16, 1.24, 0.16, 16),
    brassRim: new THREE.TorusGeometry(1.32, 0.095, 7, 24),
    petal: petalGeo,
    crystal: new THREE.OctahedronGeometry(0.42, 0),
    miniLantern: new THREE.CylinderGeometry(0.11, 0.08, 0.24, 6)
  };
  return SHARED_GEOS;
}

export function createGlowSprite(kind = 'warm', scale = 2.6, opacity = 0.56) {
  const tex = getTextures();
  const map =
    kind === 'cyan'
      ? tex.glowCyan
      : kind === 'coral'
        ? tex.glowCoral
        : kind === 'star'
          ? tex.starSpark
          : tex.glowWarm;
  const mat = new THREE.SpriteMaterial({
    map,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(scale, scale, 1);
  return sp;
}

// ---------------------------------------------------------------------------
// 1. Painterly 3-Movement Golden-Hour-to-Starlight Sky Dome + Celestial Astrolabe Moon!
// ---------------------------------------------------------------------------
export function createSanctuarySky() {
  const tex = getTextures();
  const uniforms = {
    uTime: { value: 0 },
    uActBlend: { value: 0 }, // 0: Golden Hour -> 1: Amethyst Clockwork Dusk -> 2: Starlight Summit
    uBeatPulse: { value: 0 },
    uOverdrive: { value: 0 }
  };

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uActBlend;
      uniform float uBeatPulse;
      uniform float uOverdrive;
      varying vec3 vDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
        float act2 = clamp(uActBlend, 0.0, 1.0);
        float act3 = clamp(uActBlend - 1.0, 0.0, 1.0);

        // Act 1: Sunlit Apricot-Coral Sunset Band -> Deep Twilight Amethyst -> Starry Sapphire
        // Act 2: Rose-Gold Magic Hour -> Royal Violet -> Midnight Teal
        // Act 3: Glowing Amber Horizon -> Deep Indigo Cathedral Starlight
        vec3 hor1 = vec3(0.78, 0.34, 0.28);
        vec3 hor2 = vec3(0.46, 0.20, 0.38);
        vec3 hor3 = vec3(0.22, 0.14, 0.36);
        vec3 horizon = mix(mix(hor1, hor2, act2), hor3, act3);

        vec3 mid1 = vec3(0.14, 0.12, 0.32);
        vec3 mid2 = vec3(0.08, 0.10, 0.28);
        vec3 mid3 = vec3(0.03, 0.05, 0.18);
        vec3 midSky = mix(mix(mid1, mid2, act2), mid3, act3);

        vec3 zen1 = vec3(0.03, 0.05, 0.16);
        vec3 zen3 = vec3(0.01, 0.02, 0.08);
        vec3 zenith = mix(zen1, zen3, clamp(uActBlend * 0.65, 0.0, 1.0));

        vec3 col = mix(horizon * 0.62, horizon, smoothstep(0.38, 0.495, h));
        col = mix(col, midSky, smoothstep(0.495, 0.585, h));
        col = mix(col, zenith, smoothstep(0.565, 0.80, h));

        // Warm golden sunset horizon band hugging the cloud line right below the twilight sky
        float sunGlow = exp(-pow((d.y - 0.01) * 12.5, 2.0));
        col += vec3(0.68, 0.34, 0.16) * sunGlow * (0.76 - act3 * 0.35 + uBeatPulse * 0.14);

        // Ethereal celestial silk aurora ribbons shimmering crisply against twilight indigo!
        float w1 = sin(d.x * 5.0 + uTime * 0.32 + cos(d.z * 3.6 + uTime * 0.20));
        float fold = pow(0.5 + 0.5 * sin(d.x * 30.0 + w1 * 2.8 + uTime * 0.75), 2.2);
        float band = exp(-pow((d.y - 0.20 - 0.040 * w1) * 9.5, 2.0));
        vec3 silkCol = mix(vec3(0.96, 0.64, 0.36), vec3(0.24, 0.90, 0.80), 0.35 + act2 * 0.45 + uOverdrive * 0.20);
        col += silkCol * band * (0.38 + 0.68 * fold) * (0.34 + act2 * 0.22 + act3 * 0.24 + uOverdrive * 0.28 + uBeatPulse * 0.16);

        // Crisp twinkling celestial starfield glowing cleanly above the sunset horizon!
        if (d.y > 0.04) {
          vec2 suv = d.xz / max(d.y + 0.38, 0.22) * 46.0;
          vec2 cell = floor(suv);
          vec2 frac = fract(suv) - 0.5;
          float sv = hash(cell);
          if (sv > 0.882) {
            float gDot = smoothstep(0.19, 0.015, length(frac));
            float tw = 0.52 + 0.44 * sin(uTime * 3.2 + sv * 90.0) + uBeatPulse * 0.28;
            vec3 sCol = sv > 0.95 ? vec3(1.42, 1.20, 0.88) : vec3(1.18, 1.28, 1.45);
            float vis = (0.62 + act2 * 0.24 + act3 * 0.24) * smoothstep(0.04, 0.16, d.y);
            col += sCol * gDot * tw * vis;
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  const group = new THREE.Group();
  group.add(new THREE.Mesh(new THREE.SphereGeometry(420, 36, 24), skyMat));

  // Giant Sculpted Celestial Astrolabe Moon in the upper-right sky pocket!
  const moonGroup = new THREE.Group();
  const moonDisc = new THREE.Mesh(
    new THREE.SphereGeometry(14.5, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff4d6, fog: false })
  );
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffd682,
    transparent: true,
    opacity: 0.62,
    fog: false
  });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(20.5, 0.38, 8, 48), ringMat);
  ring1.rotation.set(0.65, 0.35, 0.2);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(24.5, 0.25, 6, 48), ringMat);
  ring2.rotation.set(-0.55, 0.8, 0.15);

  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glowWarm,
      color: 0xffd288,
      transparent: true,
      opacity: 0.44,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    })
  );
  moonHalo.scale.set(92, 92, 1);

  moonGroup.add(moonDisc, ring1, ring2, moonHalo);
  moonGroup.position.set(36, 42, -240);
  group.add(moonGroup);

  return { group, uniforms, moonGroup, ring1, ring2 };
}

// ---------------------------------------------------------------------------
// 2. Painterly Domain-Warped Sunset Cloud Sea + Sculpted 3D Puffy Cumulus Banks!
// ---------------------------------------------------------------------------
export function createCloudSea() {
  const uniforms = {
    uTime: { value: 0 },
    uActBlend: { value: 0 }
  };
  const geo = new THREE.PlaneGeometry(540, 540, 40, 40);
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: false,
    uniforms,
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vWorldXZ;
      varying float vHeight;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float w = sin(wp.x * 0.036 + uTime * 0.22) * cos(wp.z * 0.032 - uTime * 0.16) * 3.6
                + sin(wp.x * 0.085 - wp.z * 0.072 + uTime * 0.36) * 1.6;
        wp.y += w;
        vWorldXZ = wp.xz;
        vHeight = w;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uActBlend;
      varying vec2 vWorldXZ;
      varying float vHeight;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        float act2 = clamp(uActBlend, 0.0, 1.0);
        float act3 = clamp(uActBlend - 1.0, 0.0, 1.0);

        vec2 p = vWorldXZ * 0.026 + vec2(uTime * 0.028, -uTime * 0.02);
        float n1 = vnoise(p);
        float n2 = vnoise(p * 2.3 + vec2(n1 * 1.4, -n1 * 1.1));
        float n3 = vnoise(p * 5.2 - uTime * 0.03);
        float fbm = n1 * 0.52 + n2 * 0.34 + n3 * 0.14;
        float crest = smoothstep(0.28, 0.80, fbm + vHeight * 0.045);

        // Rich Ghibli sunset cumulus ridges: sunlit apricot-coral peaks -> deep twilight plum troughs!
        vec3 tr1 = vec3(0.14, 0.10, 0.28);
        vec3 cr1 = vec3(0.96, 0.56, 0.44);
        vec3 tr2 = vec3(0.09, 0.08, 0.24);
        vec3 cr2 = vec3(0.68, 0.38, 0.58);
        vec3 tr3 = vec3(0.04, 0.06, 0.18);
        vec3 cr3 = vec3(0.32, 0.28, 0.56);

        vec3 trough = mix(mix(tr1, tr2, act2), tr3, act3);
        vec3 peak = mix(mix(cr1, cr2, act2), cr3, act3);
        vec3 col = mix(trough, peak, crest);

        // Sunlit warm golden rim along the brightest cloud billows
        col += vec3(0.45, 0.28, 0.16) * smoothstep(0.66, 0.94, crest) * (1.0 - act3 * 0.55);

        float distFade = 1.0 - smoothstep(105.0, 255.0, length(vWorldXZ - cameraPosition.xz));
        gl_FragColor = vec4(col, 0.94 * distFade);
      }
    `
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = -17;
  return { mesh, uniforms };
}

// ---------------------------------------------------------------------------
// 3. Sculpted Floating Ghibli Botanical Islands (Layered Cliffs + Waterfalls!) + 3D Puffy Clouds!
// ---------------------------------------------------------------------------
export function createFloatingSkyIslands(anchorPoints) {
  const m = getMats();
  const group = new THREE.Group();
  const windmills = [];
  const islands = [];

  const waterMat = new THREE.MeshBasicMaterial({
    color: 0x9ef4ff,
    transparent: true,
    opacity: 0.72
  });
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffdfc8,
    emissive: 0x4e263c,
    emissiveIntensity: 0.38,
    roughness: 0.92,
    metalness: 0.0
  });

  // Sculpted 3D Puffy Cumulus Cloud Banks drifting around the marble column shafts for rich 3D parallax!
  const puffGeo = new THREE.IcosahedronGeometry(1.0, 1);
  for (let i = 0; i < anchorPoints.length; i += 3) {
    const p = anchorPoints[i];
    const side = i % 6 === 0 ? -1 : 1;
    const cGroup = new THREE.Group();
    cGroup.position.set(
      p.x + side * (11.5 + (i % 4) * 3.8),
      p.y - 6.8 - (i % 3) * 2.2,
      p.z - 6 + ((i % 3) - 1) * 4
    );
    const blobs = [
      [0, 0, 0, 3.6, 1.5, 2.8],
      [-2.4, -0.3, 0.4, 2.5, 1.2, 2.1],
      [2.5, -0.2, -0.3, 2.6, 1.3, 2.2],
      [0.4, 0.8, 0.2, 2.2, 1.1, 1.9]
    ];
    blobs.forEach(([bx, by, bz, sx, sy, sz]) => {
      const b = new THREE.Mesh(puffGeo, cloudMat);
      b.position.set(bx, by, bz);
      b.scale.set(sx, sy, sz);
      cGroup.add(b);
    });
    group.add(cGroup);
    islands.push({ group: cGroup, baseY: cGroup.position.y, phase: i * 0.55 });
  }

  // Place sculpted cantilevered Ghibli floating islands with arches, windmills & shimmering waterfalls!
  for (let i = 2; i < anchorPoints.length; i += 6) {
    const p = anchorPoints[i];
    const side = i % 12 < 6 ? -1 : 1;
    const dist = 12.2 + (i % 3) * 2.8;
    const ix = p.x + side * dist;
    const iy = p.y + 0.2 + ((i % 3) - 1) * 1.8;
    const iz = p.z - 8 + ((i % 3) - 1) * 3;

    const isl = new THREE.Group();
    isl.position.set(ix, iy, iz);
    const sc = 0.85 + (i % 3) * 0.24;
    isl.scale.setScalar(sc);

    // Multi-tier sculpted rocky crag underside (NOT a flat purple cone!)
    const tierTop = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 3.6, 1.5, 8), m.cliff);
    tierTop.position.y = -0.75;
    const tierMid = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 2.1, 2.2, 7), m.cliff);
    tierMid.position.set(0.3, -2.5, -0.2);
    const tierBot = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 0), m.cliff);
    tierBot.scale.set(1.0, 1.65, 1.0);
    tierBot.position.set(-0.2, -4.4, 0.15);
    const sideCrag = new THREE.Mesh(new THREE.DodecahedronGeometry(1.9, 0), m.cliff);
    sideCrag.scale.set(1.1, 0.85, 0.9);
    sideCrag.position.set(-2.4, -1.6, 0.6);

    const lawn = new THREE.Mesh(new THREE.CylinderGeometry(4.55, 4.1, 0.85, 10), m.moss);
    lawn.position.y = 0.35;
    const lawnLip = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.34, 6, 14), m.moss);
    lawnLip.rotation.x = Math.PI / 2;
    lawnLip.position.y = 0.25;
    isl.add(tierTop, tierMid, tierBot, sideCrag, lawn, lawnLip);

    // Shimmering sky-waterfall pouring off the island lip down into the sunset clouds!
    const fall = new THREE.Mesh(new THREE.BoxGeometry(0.65, 9.5, 0.16), waterMat);
    fall.position.set(-side * 3.8, -4.4, 1.1);
    const mist = createGlowSprite('cyan', 2.8, 0.34);
    mist.position.set(-side * 3.8, 0.2, 1.2);
    isl.add(fall, mist);

    // Monument-Valley Marble Windmill Tower OR Twin-Pillar Aqueduct Arch + Blossom Bonsai!
    if (i % 12 < 6) {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.38, 3.8, 8), m.marble);
      tower.position.set(0, 2.5, 0);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.18, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), m.verdigris);
      dome.position.set(0, 4.38, 0);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), m.brass);
      finial.position.set(0, 5.72, 0);
      isl.add(tower, dome, finial);

      const vanePivot = new THREE.Group();
      vanePivot.position.set(0, 3.65, 1.18);
      for (let b = 0; b < 4; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.35, 0.06), m.brass);
        blade.position.y = 1.18;
        const wrap = new THREE.Group();
        wrap.rotation.z = (b * Math.PI) / 2;
        wrap.add(blade);
        vanePivot.add(wrap);
      }
      isl.add(vanePivot);
      windmills.push(vanePivot);
    } else {
      [-1.15, 1.15].forEach((ax) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.1, 7), m.marble);
        col.position.set(ax, 2.25, 0);
        isl.add(col);
      });
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.24, 7, 14, Math.PI), m.marble);
      arch.position.set(0, 3.75, 0);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.06, 6, 16), m.brass);
      ring.position.set(0, 3.35, 0);
      isl.add(arch, ring);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 2.1, 6), m.cliff);
      trunk.position.set(2.0, 1.65, 0.8);
      trunk.rotation.z = -0.18;
      const canopy1 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.22, 1), m.blossom);
      canopy1.scale.set(1.25, 0.72, 1.1);
      canopy1.position.set(2.35, 2.88, 0.8);
      const canopy2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.82, 1), m.blossom);
      canopy2.position.set(1.5, 2.45, 1.2);
      isl.add(trunk, canopy1, canopy2);
    }

    group.add(isl);
    islands.push({ group: isl, baseY: iy, phase: i * 0.7 });
  }

  return { group, windmills, islands };
}

// ---------------------------------------------------------------------------
// 4. Five Sculpted 3D Architectural Spire Archetypes (The 3D Musical Score!)
//    Types: 'chime' | 'corner' | 'triplet' | 'hold' | 'finale'
// ---------------------------------------------------------------------------
export function createSpirePillar({ index, pos, type = 'chime', entryAngle = -Math.PI / 2, orbitDir = 1, holdSweepAngle = Math.PI * 1.5 }) {
  const m = getMats();
  const g = getSharedGeos();
  const group = new THREE.Group();
  group.position.copy(pos);

  const isFinale = type === 'finale';
  const isHold = type === 'hold';
  const isCorner = type === 'corner';
  const isTriplet = type === 'triplet';

  const body = new THREE.Group();
  group.add(body);

  // 1. Sculpted Fluted Travertine Column Shaft + Gilded Capital!
  const shaft = new THREE.Mesh(g.columnShaft, isCorner ? m.marbleWarm : m.marble);
  if (isFinale) shaft.scale.set(1.75, 1.0, 1.75);
  else if (isHold) shaft.scale.set(1.26, 1.0, 1.26);
  shaft.receiveShadow = true;
  shaft.castShadow = true;
  body.add(shaft);

  const crown = new THREE.Mesh(g.crownDisc, m.stainedDormant.clone());
  crown.position.y = 0.08;
  if (isFinale) crown.scale.set(1.78, 1.3, 1.78);
  else if (isHold) crown.scale.set(1.24, 1.15, 1.24);
  body.add(crown);

  const rim = new THREE.Mesh(g.brassRim, m.brass);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.14;
  if (isFinale) rim.scale.setScalar(1.76);
  else if (isHold) rim.scale.setScalar(1.24);
  body.add(rim);

  // 2. Unfolding 8-Petal Golden Lotus Crown (physically blooms wide open when snapped!)
  const petals = [];
  const petalCount = isFinale ? 12 : 8;
  const petalR = isFinale ? 1.95 : isHold ? 1.36 : 1.12;
  const petalMat = isCorner ? m.coral : isTriplet ? m.turquoise : m.brass;
  for (let i = 0; i < petalCount; i++) {
    const a = (i / petalCount) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(a) * petalR, 0.16, Math.sin(a) * petalR);
    pivot.rotation.y = -a + Math.PI / 2;
    pivot.rotation.x = -0.32; // Starts gently folded upright -> blooms to +1.05 outward!
    const pm = new THREE.Mesh(g.petal, petalMat);
    pm.scale.setScalar(isFinale ? 1.35 : 0.92);
    pivot.add(pm);
    body.add(pivot);
    petals.push(pivot);
  }

  // 3. Archetype-Specific Sculptural Silhouette (Instant Visual Rhythm Sight-Reading!)
  let astrolabeA = null;
  let astrolabeB = null;
  let holdArcMesh = null;
  let crystalMesh = null;

  if (isCorner) {
    // 90° Syncopated Corner Spire: Coral-Amber Crystal + Verdigris Collar!
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.05, 0.45, 8), m.verdigris);
    collar.position.y = -0.62;
    crystalMesh = new THREE.Mesh(g.crystal, m.coral);
    crystalMesh.position.y = 0.72;
    crystalMesh.scale.set(0.85, 1.35, 0.85);
    body.add(collar, crystalMesh);
  } else if (isTriplet) {
    // 120° Triplet Bell Spire: Verdigris Bell-Arch + Shimmering Turquoise Prism!
    const bellArch = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 6, 16, Math.PI), m.verdigris);
    bellArch.position.y = 0.28;
    crystalMesh = new THREE.Mesh(g.crystal, m.turquoise);
    crystalMesh.position.y = 0.78;
    crystalMesh.scale.set(0.76, 1.25, 0.76);
    body.add(bellArch, crystalMesh);
  } else if (isHold) {
    // Hold-and-Release Astrolabe Turret: Interlocking Spinning Brass Gimbal Rings!
    astrolabeA = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.085, 7, 32), m.brass);
    astrolabeA.position.y = 0.42;
    astrolabeA.rotation.x = 0.45;
    astrolabeB = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.065, 6, 28), m.brassBright);
    astrolabeB.position.y = 0.42;
    astrolabeB.rotation.set(1.1, 0.4, 0);
    body.add(astrolabeA, astrolabeB);

    // 3D Glowing Golden Hold-Spiral Ribbon showing the exact wind-up arc around this pillar!
    const holdArcMat = new THREE.MeshBasicMaterial({
      color: 0xffe47c,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sweepGeo = new THREE.RingGeometry(3.88, 4.52, 42, 1, 0, Math.min(holdSweepAngle, Math.PI * 1.98));
    sweepGeo.rotateX(-Math.PI / 2);
    holdArcMesh = new THREE.Mesh(sweepGeo, holdArcMat);
    holdArcMesh.position.y = 0.34;
    // Exact alignment with Three.js Y-rotation convention: (cos a, 0, -sin a)
    holdArcMesh.rotation.y = orbitDir > 0 ? entryAngle : (entryAngle - holdSweepAngle);
    group.add(holdArcMesh);
  } else if (isFinale) {
    // Grand Celestial Belltower Summit: Solar Armillary Sphere + 6 Lantern Columns!
    astrolabeA = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.12, 8, 40), m.brass);
    astrolabeA.position.y = 2.6;
    astrolabeB = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.09, 8, 36), m.brassBright);
    astrolabeB.position.y = 2.6;
    astrolabeB.rotation.set(Math.PI / 3, 0.5, 0);
    crystalMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 1), m.brassBright);
    crystalMesh.position.y = 2.6;
    body.add(astrolabeA, astrolabeB, crystalMesh);

    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.2, 7), m.marble);
      pil.position.set(Math.cos(a) * 2.15, 1.1, Math.sin(a) * 2.15);
      const bulb = new THREE.Mesh(g.miniLantern, m.brassBright);
      bulb.position.set(Math.cos(a) * 2.15, 2.34, Math.sin(a) * 2.15);
      body.add(pil, bulb);
    }
  }

  // 4. Crisp 3D Alignment Target Halo Ring (illuminates brightly when this spire is the NEXT beat target!)
  const targetRingColor = isCorner ? 0xff8a72 : isTriplet ? 0x62f2de : isHold ? 0xffe478 : 0xfff0b2;
  const targetRingMat = new THREE.MeshBasicMaterial({
    color: targetRingColor,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const targetRing = new THREE.Mesh(
    new THREE.RingGeometry(isFinale ? 2.2 : 1.38, isFinale ? 2.65 : 1.72, 32),
    targetRingMat
  );
  targetRing.rotation.x = -Math.PI / 2;
  targetRing.position.y = 0.24;
  group.add(targetRing);

  const glow = createGlowSprite(isCorner ? 'coral' : isTriplet ? 'cyan' : 'warm', isFinale ? 9.5 : 4.4, 0.14);
  glow.position.y = isFinale ? 2.4 : 0.72;
  group.add(glow);

  return {
    index,
    type,
    pos: pos.clone(),
    group,
    body,
    crown,
    petals,
    astrolabeA,
    astrolabeB,
    holdArcMesh,
    crystalMesh,
    targetRing,
    targetRingMat,
    glow,
    lit: false,
    bloomProgress: 0,
    bounceTime: 0
  };
}

// ---------------------------------------------------------------------------
// 5. Luminous Rising Marble-and-Gold Bridge Connecting Snapped Spires!
// ---------------------------------------------------------------------------
export function createLightBridge(fromPos, toPos) {
  const m = getMats();
  const dir = new THREE.Vector3().subVectors(toPos, fromPos);
  const len = dir.length();
  const mid = new THREE.Vector3().addVectors(fromPos, toPos).multiplyScalar(0.5);

  const bridgeG = new THREE.Group();
  bridgeG.position.copy(mid);
  bridgeG.rotation.y = Math.atan2(dir.x, dir.z);

  const slab = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.18, Math.max(0.5, len - 1.9)), m.marble);
  slab.position.y = -0.06;
  const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, Math.max(0.5, len - 1.8)), m.bridgeGlow);
  inlay.position.y = -0.04;
  bridgeG.add(slab, inlay);

  // Subtle curved golden underside arch for architectural poetry
  const arch = new THREE.Mesh(new THREE.TorusGeometry(len * 0.42, 0.08, 6, 16, Math.PI), m.brass);
  arch.rotation.y = Math.PI / 2;
  arch.position.y = -len * 0.42 - 0.12;
  bridgeG.add(arch);

  bridgeG.scale.set(1, 0.02, 0.02);
  return { group: bridgeG, age: 0 };
}

// ---------------------------------------------------------------------------
// 6. Hero Twin-Orb Celestial Brass Pendulum Rig + Continuous Comet Ribbon Trail!
// ---------------------------------------------------------------------------
export function createOrbitalRig(orbitRadius = 4.2) {
  const m = getMats();
  const root = new THREE.Group();

  // Anchored Pivot Compass Hub (sits on current spire)
  const pivotHub = new THREE.Group();
  const pivotCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 14, 14),
    new THREE.MeshStandardMaterial({
      color: 0xfff8de,
      emissive: 0xffc656,
      emissiveIntensity: 1.8,
      roughness: 0.16,
      metalness: 0.35
    })
  );
  const pivotRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.065, 8, 28), m.brass);
  pivotRing.rotation.x = Math.PI / 2;
  const pivotHalo = createGlowSprite('warm', 3.4, 0.56);
  pivotHub.add(pivotCore, pivotRing, pivotHalo);
  root.add(pivotHub);

  // Delicate Glowing Full-Orbit Compass Track Ring + 12 Engraved Golden Beat Notches!
  const guideMat = new THREE.MeshBasicMaterial({
    color: 0xffe6a2,
    transparent: true,
    opacity: 0.30,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const orbitGuide = new THREE.Mesh(new THREE.RingGeometry(orbitRadius - 0.08, orbitRadius + 0.08, 64), guideMat);
  orbitGuide.rotation.x = -Math.PI / 2;
  orbitGuide.position.y = 0.24;
  root.add(orbitGuide);

  const notchGeo = new THREE.BoxGeometry(0.24, 0.04, 0.07);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const notch = new THREE.Mesh(notchGeo, m.brassBright);
    notch.position.set(Math.cos(a) * orbitRadius, 0.25, -Math.sin(a) * orbitRadius);
    notch.rotation.y = a;
    root.add(notch);
  }

  // Sculpted Gilded Brass Orbital Arm linking Pivot -> Swinging Solar Orb!
  const armPivot = new THREE.Group();
  const armRod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, orbitRadius, 8), m.brassBright);
  armRod.rotation.z = Math.PI / 2;
  armRod.position.x = orbitRadius * 0.5;
  const armGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), m.turquoise);
  armGem.position.x = orbitRadius * 0.5;
  armPivot.add(armRod, armGem);

  // Swinging Hero Solar Comet Orb + Counter-Rotating Brass Gyro Rings!
  const orbGroup = new THREE.Group();
  orbGroup.position.x = orbitRadius;

  const orbCoreMat = new THREE.MeshStandardMaterial({
    color: 0xfffdf0,
    emissive: 0xffd268,
    emissiveIntensity: 2.35,
    roughness: 0.12,
    metalness: 0.25
  });
  const orbCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 2), orbCoreMat);
  const gyroA = new THREE.Mesh(new THREE.TorusGeometry(0.70, 0.055, 7, 24), m.brass);
  const gyroB = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.038, 6, 24), m.brassBright);
  gyroB.rotation.x = Math.PI / 2;
  const orbGlow = createGlowSprite('warm', 4.6, 0.72);
  const orbLight = new THREE.PointLight(0xffcf6a, 5.2, 22, 1.4);
  orbLight.position.y = 1.2;

  orbGroup.add(orbCore, gyroA, gyroB, orbGlow, orbLight);
  armPivot.add(orbGroup);
  root.add(armPivot);

  return {
    root,
    pivotHub,
    pivotRing,
    orbitGuide,
    guideMat,
    armPivot,
    orbGroup,
    orbCoreMat,
    gyroA,
    gyroB,
    orbGlow,
    orbLight
  };
}

// Continuous 3D Luminous Solar Comet Ribbon Trail (Zero-GC Dynamic Strip!)
export function createCometRibbon(segments = 28) {
  const vCount = segments * 2;
  const positions = new Float32Array(vCount * 3);
  const colors = new Float32Array(vCount * 3);
  const idx = [];
  for (let i = 0; i < segments - 1; i++) {
    const a = i * 2;
    idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(idx);

  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.68,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;

  const hist = Array.from({ length: segments }, () => new THREE.Vector3());
  let init = false;
  const cGold = new THREE.Color(0xffe078);
  const cTurq = new THREE.Color(0x62f4dc);
  const tmpC = new THREE.Color();

  return {
    mesh,
    reset(pos) {
      for (let i = 0; i < segments; i++) hist[i].copy(pos);
      init = true;
    },
    update(pos, overdrive = 0, beatPulse = 0) {
      if (!init) this.reset(pos);
      for (let i = segments - 1; i > 0; i--) hist[i].copy(hist[i - 1]);
      hist[0].copy(pos);

      const halfW = 0.24 + overdrive * 0.14 + beatPulse * 0.08;
      tmpC.lerpColors(cGold, cTurq, overdrive * 0.55);

      for (let i = 0; i < segments; i++) {
        const u = 1.0 - i / (segments - 1);
        const w = halfW * u;
        const p = hist[i];
        const k = i * 6;
        positions[k] = p.x;
        positions[k + 1] = p.y - w;
        positions[k + 2] = p.z;
        positions[k + 3] = p.x;
        positions[k + 4] = p.y + w;
        positions[k + 5] = p.z;

        const fade = u * u * (0.72 + overdrive * 0.28);
        colors[k] = tmpC.r * fade;
        colors[k + 1] = tmpC.g * fade;
        colors[k + 2] = tmpC.b * fade;
        colors[k + 3] = tmpC.r * fade;
        colors[k + 4] = tmpC.g * fade;
        colors[k + 5] = tmpC.b * fade;
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;
    }
  };
}
