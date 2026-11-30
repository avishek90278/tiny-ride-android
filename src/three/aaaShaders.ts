import * as THREE from 'three';

/**
 * Marvel-Grade Multiverse Shaders & Razor-Sharp Rendering Extensions:
 * 1. Cosmic Multiverse Sky Dome: crisp multi-layer starfield, volumetric nebula ribbons,
 *    and an iconic glowing Sacred-Geometry Multiverse Rift Singularity in the sky.
 * 2. Sling-Ring Portal Shader: spinning golden arcane spark ring with razor-sharp edge energy.
 * 3. Subtle Dimensional Energy Beam Shader (delicate crisp light shafts, zero milky fog).
 * 4. PBR onBeforeCompile Quantum/Bifrost Energy Rapids (animated 3D plasma ripples + caustics).
 * 5. PBR onBeforeCompile Floating Multiverse Crystal Levitation shader.
 * 6. Contrast-Adaptive Sharpening (CAS 5-tap unsharp mask) + Clean Filmic Grade Post-Shader
 *    for ultra-crisp, zero-blur AAA image clarity.
 * 7. High-Contrast Cosmic Showroom PMREM HDR IBL for mirror-sharp clearcoat & chrome reflections.
 */

export interface MultiverseSkyDome {
  mesh: THREE.Mesh;
  uniforms: {
    uTopColor: { value: THREE.Color };
    uHorizonColor: { value: THREE.Color };
    uAccentColor: { value: THREE.Color };
    uRiftColor: { value: THREE.Color };
    uRiftDir: { value: THREE.Vector3 };
    uTime: { value: number };
  };
  dispose: () => void;
}

export function createMultiverseSkyDome(): MultiverseSkyDome {
  const uniforms = {
    uTopColor: { value: new THREE.Color(0x050712) },
    uHorizonColor: { value: new THREE.Color(0x131a3a) },
    uAccentColor: { value: new THREE.Color(0x7c3aed) },
    uRiftColor: { value: new THREE.Color(0xffb830) },
    uRiftDir: { value: new THREE.Vector3(0.08, 0.28, -0.95).normalize() },
    uTime: { value: 0 },
  };

  const geo = new THREE.SphereGeometry(210, 40, 24);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uAccentColor;
      uniform vec3 uRiftColor;
      uniform vec3 uRiftDir;
      uniform float uTime;
      varying vec3 vDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * vnoise(p);
          p = p * 2.08 + vec2(19.3, 11.7);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vDir);
        float h = dir.y;

        // Deep crisp cosmic obsidian gradient
        vec3 col = mix(uHorizonColor, uTopColor, pow(clamp(h, 0.0, 1.0), 0.58));
        col = mix(uTopColor * 0.65, col, smoothstep(-0.35, 0.06, h));

        // Swirling Middle-of-the-Universe Milky Way Galactic Band & Nebula Ribbons
        vec2 nebUv = vec2(atan(dir.x, -dir.z) * 1.4, dir.y * 2.6);
        float n1 = fbm(nebUv + vec2(uTime * 0.015, -uTime * 0.008));
        float n2 = fbm(nebUv * 2.2 - vec2(uTime * 0.02, 0.0) + n1 * 1.1);
        float band = exp(-pow((dir.y - 0.16 - sin(dir.x * 2.2) * 0.18) * 3.4, 2.0));
        float diagGalaxy = exp(-pow((dir.y - 0.24 - dir.x * 0.52) * 4.2, 2.0));
        float nebMask = smoothstep(0.32, 0.78, n2) * max(band, diagGalaxy * 0.85);
        col += uAccentColor * nebMask * 0.82;
        col += uRiftColor * smoothstep(0.5, 0.84, n1 * n2) * max(band, diagGalaxy) * 0.48;

        // Crisp multi-scale deep-universe starfield (primary bright stars + fine galaxy dust stars)
        vec2 starGrid = vec2(atan(dir.x, -dir.z) * 48.0, asin(clamp(dir.y, -1.0, 1.0)) * 48.0);
        vec2 sid = floor(starGrid);
        vec2 sf = fract(starGrid) - 0.5;
        float sr = hash21(sid);
        if (sr > 0.905) {
          vec2 jitter = (vec2(hash21(sid + 1.3), hash21(sid + 7.9)) - 0.5) * 0.55;
          float d = length(sf - jitter);
          float twinkle = 0.72 + 0.28 * sin(uTime * (2.5 + sr * 4.0) + sr * 60.0);
          float star = smoothstep(0.115, 0.015, d) * twinkle;
          vec3 starCol = mix(vec3(0.76, 0.92, 1.0), vec3(1.0, 0.88, 0.65), fract(sr * 37.0));
          col += starCol * star * 1.25;
        }
        // Fine dense star clusters along the galactic plane
        vec2 fineGrid = starGrid * 2.3;
        vec2 fid = floor(fineGrid);
        vec2 ff = fract(fineGrid) - 0.5;
        float fr = hash21(fid + 31.7);
        if (fr > 0.935) {
          float fd = length(ff);
          float fStar = smoothstep(0.14, 0.02, fd) * (0.45 + 0.55 * max(band, diagGalaxy));
          col += mix(uAccentColor, vec3(0.95, 0.98, 1.0), 0.72) * fStar * 0.85;
        }

        // Iconic Marvel Multiverse Fractured Rift Singularity ahead on the horizon!
        vec3 rDir = normalize(uRiftDir);
        float rDot = dot(dir, rDir);
        if (rDot > 0.78) {
          vec3 upRef = vec3(0.0, 1.0, 0.0);
          vec3 rRight = normalize(cross(upRef, rDir));
          vec3 rUp = cross(rDir, rRight);
          vec2 local = vec2(dot(dir, rRight), dot(dir, rUp));
          float rad = length(local);
          float ang = atan(local.y, local.x);

          // Crisp rotating double Mandala ring + radiant rift fissure
          float ring1 = exp(-pow((rad - 0.145) * 95.0, 2.0));
          float ring2 = exp(-pow((rad - 0.182) * 120.0, 2.0)) * (0.65 + 0.35 * sin(ang * 12.0 - uTime * 1.4));
          float innerGlow = exp(-rad * 14.0) * 0.55;
          float rays = pow(max(0.0, cos(ang * 6.0 + uTime * 0.35)), 8.0) * exp(-rad * 9.0) * 0.45;
          float coreDark = smoothstep(0.04, 0.13, rad);

          col = mix(uTopColor * 0.35, col, coreDark);
          col += uRiftColor * (ring1 * 1.35 + ring2 * 0.95 + rays);
          col += mix(uAccentColor, uRiftColor, 0.5) * innerGlow;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;

  return {
    mesh,
    uniforms,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

/**
 * Spinning Doctor Strange / Multiverse Sling-Ring Portal energy disc shader.
 * Renders crisp radial golden arcane sparks with transparent center & zero muddy haze.
 */
export function createSlingRingCoreMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(0xffb830) },
      uColorB: { value: new THREE.Color(0x38e8ff) },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        float a = atan(p.y, p.x);

        // Crisp glowing outer spark ring + inner geometric mandala rune circle
        float outerRing = exp(-pow((r - 0.88) * 14.0, 2.0));
        float runeRing = exp(-pow((r - 0.68) * 26.0, 2.0)) * (0.55 + 0.45 * sin(a * 16.0 + uTime * 4.5));
        float spiral = pow(0.5 + 0.5 * sin(a * 6.0 - r * 10.0 + uTime * 5.2), 4.0) * smoothstep(0.98, 0.5, r) * smoothstep(0.18, 0.72, r);
        float alpha = clamp((outerRing * 0.85 + runeRing * 0.55 + spiral * 0.25) * step(r, 1.0), 0.0, 0.92);

        vec3 col = mix(uColorB, uColorA, smoothstep(0.45, 0.9, r));
        gl_FragColor = vec4(col * 1.45, alpha);
      }
    `,
  });
}

/**
 * Delicate Fresnel-softened Celestial Energy Light Shaft (subtle cosmic accent, never washes out scene).
 */
export function createVolumetricSunbeamMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(0x66d9ff) },
      uIntensity: { value: 0.09 },
      uTime: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormalView = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;

      void main() {
        vec3 viewDir = normalize(vViewPos);
        float fresnel = pow(abs(dot(normalize(vNormalView), viewDir)), 2.8);
        float vFade = smoothstep(0.0, 0.3, vUv.y) * (1.0 - smoothstep(0.65, 1.0, vUv.y));
        float streaks = 0.76 + 0.24 * sin(vUv.x * 25.13 + uTime * 1.1);
        float alpha = fresnel * vFade * streaks * uIntensity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}

/**
 * Extends PBR MeshPhysicalMaterial for Quantum / Bifrost Cosmic Energy Rapids:
 * real-time 3D wave ripples + crisp glowing cyan/violet prismatic plasma caustics!
 */
export function enhanceWaterMaterial(
  mat: THREE.MeshPhysicalMaterial,
  timeUniform: { value: number },
): void {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = timeUniform;
    shader.vertexShader =
      `uniform float uTime;\nvarying vec2 vWaterWorld;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vec4 wp = modelMatrix * vec4(transformed, 1.0);
        vWaterWorld = wp.xz;
        float waveA = sin(wp.x * 1.5 + wp.z * 0.8 + uTime * 4.4) * 0.12;
        float waveB = cos(wp.x * 2.5 - wp.z * 1.7 + uTime * 5.8) * 0.06;
        transformed.z += waveA + waveB;
        `,
      );
    shader.fragmentShader =
      `uniform float uTime;\nvarying vec2 vWaterWorld;\n` +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
        #include <color_fragment>
        float w1 = sin(vWaterWorld.x * 2.3 + uTime * 4.0) * cos(vWaterWorld.y * 1.8 - uTime * 6.8);
        float caustic = smoothstep(0.54, 0.94, w1);
        vec3 plasmaTint = mix(vec3(0.22, 0.92, 1.0), vec3(0.86, 0.45, 1.0), 0.5 + 0.5 * sin(vWaterWorld.x * 0.45 + uTime));
        diffuseColor.rgb = mix(diffuseColor.rgb, plasmaTint * 1.35, caustic * 0.62);
        `,
      );
  };
  mat.customProgramCacheKey = () => 'tiny-ride-multiverse-plasma-water-v2';
}

/**
 * Extends PBR crystalline spires & levitating shards with smooth vertical Multiverse hover motion.
 */
export function enhanceFoliageMaterial(
  mat: THREE.MeshStandardMaterial,
  timeUniform: { value: number },
  swayAmp = 0.16,
): void {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = timeUniform;
    shader.uniforms.uSwayAmp = { value: swayAmp };
    shader.vertexShader =
      `uniform float uTime;\nuniform float uSwayAmp;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vec4 wPos = modelMatrix * vec4(transformed, 1.0);
        float hover = sin(uTime * 2.2 + wPos.z * 0.25 + wPos.x * 0.45);
        transformed.y += hover * uSwayAmp;
        `,
      );
  };
  mat.customProgramCacheKey = () => `tiny-ride-multiverse-hover-${swayAmp}`;
}

/**
 * Ultra-Crisp AAA Post-Processing ShaderPass (runs AFTER OutputPass in sRGB space!):
 * - Contrast-Adaptive Sharpening (CAS 5-tap edge-aware micro-sharpen) keeps the RC car
 *   and center sightline razor-sharp!
 * - Velocity-Based 7-Tap Radial + Lateral Motion Blur smoothly streaks the periphery during
 *   high-velocity racing, ramp launches, and Nitro Boost while preserving a razor-sharp focal core!
 * - Crisp Marvel cinema grade + subtle optical vignette + boost-only chromatic split.
 */
export const AaaCinematicShader = {
  uniforms: {
    tDiffuse: { value: null },
    uResolution: { value: new THREE.Vector2(1440, 900) },
    uSharpen: { value: 0.44 },
    uMotionBlur: { value: 0.0 },
    uMotionLateral: { value: 0.0 },
    uMotionCenter: { value: new THREE.Vector2(0.5, 0.44) },
    uChromatic: { value: 0.0 },
    uVignette: { value: 0.24 },
    uSaturation: { value: 1.12 },
    uContrast: { value: 1.05 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uSharpen;
    uniform float uMotionBlur;
    uniform float uMotionLateral;
    uniform vec2 uMotionCenter;
    uniform float uChromatic;
    uniform float uVignette;
    uniform float uSaturation;
    uniform float uContrast;
    varying vec2 vUv;

    void main() {
      vec2 texel = 1.0 / max(uResolution, vec2(1.0));
      vec2 centered = vUv - 0.5;
      float dist = length(centered);

      // Base sample (with subtle chromatic split ONLY at peak speed / Nitro Boost)
      vec3 cCenter;
      if (uChromatic > 0.0004) {
        vec2 shift = centered * uChromatic * dist * 1.15;
        cCenter.r = texture2D(tDiffuse, vUv + shift).r;
        cCenter.g = texture2D(tDiffuse, vUv).g;
        cCenter.b = texture2D(tDiffuse, vUv - shift).b;
      } else {
        cCenter = texture2D(tDiffuse, vUv).rgb;
      }

      // 5-tap Contrast-Adaptive Micro-Sharpening (CAS) for razor-sharp center clarity
      vec3 cN = texture2D(tDiffuse, vUv + vec2(0.0, texel.y)).rgb;
      vec3 cS = texture2D(tDiffuse, vUv - vec2(0.0, texel.y)).rgb;
      vec3 cE = texture2D(tDiffuse, vUv + vec2(texel.x, 0.0)).rgb;
      vec3 cW = texture2D(tDiffuse, vUv - vec2(texel.x, 0.0)).rgb;

      vec3 minRGB = min(cCenter, min(min(cN, cS), min(cE, cW)));
      vec3 maxRGB = max(cCenter, max(max(cN, cS), max(cE, cW)));
      vec3 blurAvg = (cN + cS + cE + cW) * 0.25;
      vec3 sharpened = cCenter + (cCenter - blurAvg) * uSharpen;
      vec3 col = clamp(sharpened, minRGB * 0.96, maxRGB * 1.04);

      // Velocity-Based Radial + Lateral Motion Blur (preserves razor-sharp center around RC car!)
      if (uMotionBlur > 0.005) {
        vec2 fromFocal = vUv - uMotionCenter;
        float focalDist = length(fromFocal);
        // Zero blur inside focal core around the RC car; ramps smoothly outward to screen edges
        float edgeMask = smoothstep(0.18, 0.66, focalDist);
        if (edgeMask > 0.001) {
          vec2 velVec = fromFocal * (uMotionBlur * 0.072 * edgeMask)
            + vec2(uMotionLateral * 0.012 * edgeMask, 0.0);
          vec3 accum = col * 0.34;
          accum += texture2D(tDiffuse, clamp(vUv - velVec * 0.28, 0.001, 0.999)).rgb * 0.22;
          accum += texture2D(tDiffuse, clamp(vUv - velVec * 0.56, 0.001, 0.999)).rgb * 0.18;
          accum += texture2D(tDiffuse, clamp(vUv - velVec * 0.84, 0.001, 0.999)).rgb * 0.14;
          accum += texture2D(tDiffuse, clamp(vUv - velVec * 1.15, 0.001, 0.999)).rgb * 0.12;
          col = mix(col, accum, clamp(edgeMask * 0.92, 0.0, 0.92));
        }
      }

      // Crisp Marvel cinematic color richness
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(luma), col, uSaturation);
      col = (col - 0.5) * uContrast + 0.5;

      // Subtle optical vignette
      float vig = 1.0 - smoothstep(0.52, 0.98, dist) * uVignette;
      col *= vig;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `,
};

/**
 * Generates a high-contrast Cosmic Multiverse HDR Studio PMREM Environment.
 * Crisp white/gold overhead light strips + electric cyan & royal violet edge panels
 * against deep obsidian space produce razor-sharp clearcoat highlights on car paint,
 * chrome rims, Vibranium armor, and mirror-obsidian roads!
 */
export function createMultiverseEnvironment(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b0f1e);

  // Balanced cosmic studio top softbox (sharp automotive clearcoat sheen without blowing out horizontal roads)
  const topStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 22),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.55, 1.75, 2.25), side: THREE.DoubleSide }),
  );
  topStrip.position.set(0, 18, -4);
  topStrip.rotation.x = Math.PI / 2;
  envScene.add(topStrip);

  // Electric Arc-Cyan left bounce strip
  const cyanStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 6),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 2.5, 3.4), side: THREE.DoubleSide }),
  );
  cyanStrip.position.set(-18, 7, -4);
  cyanStrip.lookAt(0, 0, 0);
  envScene.add(cyanStrip);

  // Royal Multiverse Violet right bounce strip
  const violetStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 6),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 0.9, 3.3), side: THREE.DoubleSide }),
  );
  violetStrip.position.set(18, 7, -4);
  violetStrip.lookAt(0, 0, 0);
  envScene.add(violetStrip);

  // Warm Sanctum Gold forward rift accent
  const riftStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.25, 0.72), side: THREE.DoubleSide }),
  );
  riftStrip.position.set(0, 6, -20);
  riftStrip.lookAt(0, 0, 0);
  envScene.add(riftStrip);

  // Deep metallic obsidian floor bounce
  const groundPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.12, 0.14, 0.22), side: THREE.DoubleSide }),
  );
  groundPanel.position.set(0, -10, 0);
  groundPanel.rotation.x = -Math.PI / 2;
  envScene.add(groundPanel);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromScene(envScene, 0.02);
  pmrem.dispose();

  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    }
  });

  return envRT;
}
