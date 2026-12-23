import * as THREE from '../vendor/three.module.min.js';

// Mobile-Hardened Golden-Hour HDR/LDR Post-Processing Pipeline:
// - Safely probes HalfFloat FBO extension and falls back to UnsignedByteType on restricted mobile GPUs!
// - Fast mobile single quarter-res bloom pass + ACES Filmic + Painterly Sunset/Indigo split-toning.

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const BRIGHT_FRAG = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform float uThreshold;
  varying vec2 vUv;
  void main() {
    vec3 c = texture2D(tDiffuse, vUv).rgb;
    float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
    float soft = smoothstep(uThreshold - 0.14, uThreshold + 0.28, lum);
    gl_FragColor = vec4(min(c * soft, vec3(2.4)), 1.0);
  }
`;

const BLUR_FRAG = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform vec2 uDirection;
  uniform vec2 uResolution;
  varying vec2 vUv;
  void main() {
    vec2 stepUv = uDirection / uResolution;
    vec3 sum = texture2D(tDiffuse, vUv).rgb * 0.227027;
    sum += texture2D(tDiffuse, vUv + stepUv * 1.384615).rgb * 0.316216;
    sum += texture2D(tDiffuse, vUv - stepUv * 1.384615).rgb * 0.316216;
    sum += texture2D(tDiffuse, vUv + stepUv * 3.230769).rgb * 0.070270;
    sum += texture2D(tDiffuse, vUv - stepUv * 3.230769).rgb * 0.070270;
    gl_FragColor = vec4(sum, 1.0);
  }
`;

const COMP_FRAG = /* glsl */ `
  uniform sampler2D tScene;
  uniform sampler2D tBloomHalf;
  uniform sampler2D tBloomQuarter;
  uniform float uBloomStrength;
  uniform float uExposure;
  uniform float uOverdrive;
  uniform float uFlash;
  uniform float uUseDualBloom;
  varying vec2 vUv;

  vec3 acesFilm(vec3 x) {
    const float a = 2.51;
    const float b = 0.03;
    const float c = 2.43;
    const float d = 0.59;
    const float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  void main() {
    vec3 sceneCol = texture2D(tScene, vUv).rgb;
    vec3 bQ = texture2D(tBloomQuarter, vUv).rgb;
    vec3 bloom = uUseDualBloom > 0.5
      ? (texture2D(tBloomHalf, vUv).rgb * 0.55 + bQ * 0.82)
      : (bQ * 1.22);

    vec3 col = sceneCol + bloom * (uBloomStrength + uOverdrive * 0.08);

    // Subtle sunlit gold edge aura during Resonance Overdrive (never washes out the center!)
    vec2 ctr = vUv - 0.5;
    float dist = length(ctr);
    if (uOverdrive > 0.01) {
      col += vec3(1.0, 0.78, 0.36) * smoothstep(0.46, 0.82, dist) * uOverdrive * 0.14;
    }

    col += vec3(1.0, 0.90, 0.68) * uFlash * 0.085;
    col *= 1.0 - smoothstep(0.48, 0.96, dist) * 0.20;
    col = acesFilm(col * uExposure);

    // Painterly Monument-Valley / Ghibli split-toning: soft violet-indigo shadows -> golden-cream highlights!
    float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
    vec3 shTint = vec3(0.96, 0.94, 1.06);
    vec3 hiTint = vec3(1.04, 1.00, 0.94);
    col *= mix(shTint, hiTint, smoothstep(0.16, 0.78, luma));

    float maxC = max(col.r, max(col.g, col.b));
    float minC = min(col.r, min(col.g, col.b));
    col = mix(vec3(luma), col, 1.09 - (maxC - minC) * 0.12);

    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function supportsHalfFloatFBO(renderer) {
  const gl = renderer.getContext();
  if (!gl) return false;
  if (renderer.capabilities.isWebGL2) {
    return Boolean(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  }
  return Boolean(
    gl.getExtension('EXT_color_buffer_half_float') &&
    gl.getExtension('OES_texture_half_float') &&
    gl.getExtension('OES_texture_half_float_linear')
  );
}

export class SanctuaryPostFX {
  constructor(renderer, { isMobile = false } = {}) {
    this.renderer = renderer;
    this.isMobile = isMobile;
    this.quadScene = new THREE.Scene();
    this.quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quadGeo = new THREE.PlaneGeometry(2, 2);

    const isWebGL2 = renderer.capabilities.isWebGL2;
    const canHalfFloat = supportsHalfFloatFBO(renderer);
    const texType = canHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType;
    const rtOpts = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: texType
    };

    this.sceneRT = new THREE.WebGLRenderTarget(1, 1, {
      ...rtOpts,
      samples: isWebGL2 && !isMobile ? 2 : 0
    });
    this.halfA = new THREE.WebGLRenderTarget(1, 1, rtOpts);
    this.halfB = new THREE.WebGLRenderTarget(1, 1, rtOpts);
    this.quarterA = new THREE.WebGLRenderTarget(1, 1, rtOpts);
    this.quarterB = new THREE.WebGLRenderTarget(1, 1, rtOpts);

    this.brightMat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: BRIGHT_FRAG,
      uniforms: {
        tDiffuse: { value: null },
        uThreshold: { value: canHalfFloat ? 1.24 : 0.80 }
      },
      depthTest: false,
      depthWrite: false
    });

    this.blurMat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: BLUR_FRAG,
      uniforms: {
        tDiffuse: { value: null },
        uDirection: { value: new THREE.Vector2(1, 0) },
        uResolution: { value: new THREE.Vector2(256, 256) }
      },
      depthTest: false,
      depthWrite: false
    });

    this.compMat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: COMP_FRAG,
      uniforms: {
        tScene: { value: null },
        tBloomHalf: { value: null },
        tBloomQuarter: { value: null },
        uBloomStrength: { value: 0.34 },
        uExposure: { value: 1.06 },
        uOverdrive: { value: 0 },
        uFlash: { value: 0 },
        uUseDualBloom: { value: isMobile ? 0.0 : 1.0 }
      },
      depthTest: false,
      depthWrite: false
    });

    this.quadMesh = new THREE.Mesh(this.quadGeo, this.compMat);
    this.quadScene.add(this.quadMesh);
  }

  setSize(w, h, dpr = 1) {
    const pw = Math.max(2, Math.floor(w * dpr));
    const ph = Math.max(2, Math.floor(h * dpr));
    this.sceneRT.setSize(pw, ph);
    this.halfA.setSize(Math.max(2, pw >> 1), Math.max(2, ph >> 1));
    this.halfB.setSize(Math.max(2, pw >> 1), Math.max(2, ph >> 1));
    this.quarterA.setSize(Math.max(2, pw >> 2), Math.max(2, ph >> 2));
    this.quarterB.setSize(Math.max(2, pw >> 2), Math.max(2, ph >> 2));
  }

  _pass(mat, target) {
    this.quadMesh.material = mat;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quadScene, this.quadCamera);
  }

  render(scene, camera, { overdrive = 0, flash = 0 } = {}) {
    const r = this.renderer;
    r.setRenderTarget(this.sceneRT);
    r.clear();
    r.render(scene, camera);
    const calls = r.info.render.calls;
    const triangles = r.info.render.triangles;

    if (this.isMobile) {
      this.brightMat.uniforms.tDiffuse.value = this.sceneRT.texture;
      this._pass(this.brightMat, this.quarterA);
      this.blurMat.uniforms.uResolution.value.set(this.quarterA.width, this.quarterA.height);
      this.blurMat.uniforms.tDiffuse.value = this.quarterA.texture;
      this.blurMat.uniforms.uDirection.value.set(1.8, 0);
      this._pass(this.blurMat, this.quarterB);
      this.blurMat.uniforms.tDiffuse.value = this.quarterB.texture;
      this.blurMat.uniforms.uDirection.value.set(0, 1.8);
      this._pass(this.blurMat, this.quarterA);
    } else {
      this.brightMat.uniforms.tDiffuse.value = this.sceneRT.texture;
      this._pass(this.brightMat, this.halfA);
      this.blurMat.uniforms.uResolution.value.set(this.halfA.width, this.halfA.height);
      this.blurMat.uniforms.tDiffuse.value = this.halfA.texture;
      this.blurMat.uniforms.uDirection.value.set(1.4, 0);
      this._pass(this.blurMat, this.halfB);
      this.blurMat.uniforms.tDiffuse.value = this.halfB.texture;
      this.blurMat.uniforms.uDirection.value.set(0, 1.4);
      this._pass(this.blurMat, this.halfA);

      this.blurMat.uniforms.uResolution.value.set(this.quarterA.width, this.quarterA.height);
      this.blurMat.uniforms.tDiffuse.value = this.halfA.texture;
      this.blurMat.uniforms.uDirection.value.set(2.2, 0);
      this._pass(this.blurMat, this.quarterB);
      this.blurMat.uniforms.tDiffuse.value = this.quarterB.texture;
      this.blurMat.uniforms.uDirection.value.set(0, 2.2);
      this._pass(this.blurMat, this.quarterA);
    }

    this.compMat.uniforms.tScene.value = this.sceneRT.texture;
    this.compMat.uniforms.tBloomHalf.value = this.halfA.texture;
    this.compMat.uniforms.tBloomQuarter.value = this.quarterA.texture;
    this.compMat.uniforms.uOverdrive.value = overdrive;
    this.compMat.uniforms.uFlash.value = flash;
    this._pass(this.compMat, null);

    return { calls, triangles };
  }
}
