import * as THREE from 'three';
import type { BiomeId } from '../game/types';

export interface CosmicWatcherRig {
  root: THREE.Group;
  update: (
    carX: number,
    carY: number,
    carZ: number,
    timeSec: number,
    biome: BiomeId,
    dt: number,
  ) => void;
  dispose: () => void;
}

const TITAN_ACCENT_BY_BIOME: Record<BiomeId, number> = {
  'hollow-log': 0xc056ff, // Cosmic Galactus magenta-violet + Sanctum gold aura
  'onion-garden': 0xf5b82e, // Asgardian gilded cosmic aura
  'bamboo-rapids': 0x38e8ff, // Quantum electric cyan cosmic aura
};

const TITAN_EYE_BY_BIOME: Record<BiomeId, number> = {
  'hollow-log': 0xd8f8ff,
  'onion-garden': 0xfff3c4,
  'bamboo-rapids': 0x7cf4ff,
};

/**
 * Creates a colossal Galactus-inspired Celestial Watcher Titan looming in the middle
 * of the deep universe far ahead of the highway, flanked by swirling miniature galaxies,
 * cosmic rings, and floating ringed planets!
 *
 * Built as a 12+ part composite procedural sculpture (beveled ExtrudeGeometry horns,
 * armored celestial visor, tracking HDR glowing eyes, massive shoulders & chest core,
 * cosmic gauntlets cradling glowing nebulae, and counter-rotating sacred cosmic rings).
 */
export function createCosmicWatcherTitan(): CosmicWatcherRig {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Materials — deep regal Galactus violet-obsidian armor + brushed cosmic silver + HDR Power Cosmic glow
  const armorVioletMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x3b1a6e,
      emissive: 0x1a0838,
      emissiveIntensity: 0.65,
      roughness: 0.28,
      metalness: 0.84,
      clearcoat: 0.6,
      clearcoatRoughness: 0.18,
      fog: false,
    }),
  );

  const armorSilverMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x8d99c0,
      emissive: 0x1d2542,
      emissiveIntensity: 0.4,
      roughness: 0.24,
      metalness: 0.9,
      fog: false,
    }),
  );

  const faceplateMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x261d3e,
      emissive: 0x160e2a,
      emissiveIntensity: 0.5,
      roughness: 0.36,
      metalness: 0.72,
      fog: false,
    }),
  );

  const cosmicEnergyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe298ff,
      emissive: 0xc056ff,
      emissiveIntensity: 1.85,
      roughness: 0.14,
      metalness: 0.25,
      toneMapped: false,
      fog: false,
    }),
  );

  const eyeGlowMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xd8f8ff,
      toneMapped: false,
      fog: false,
    }),
  );

  const goldRingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffcf56,
      emissive: 0xe6951e,
      emissiveIntensity: 1.25,
      roughness: 0.22,
      metalness: 0.88,
      toneMapped: false,
      fog: false,
    }),
  );

  // Cosmic Spiral Galaxy Disc Shader (cradled in deep space around the Titan!)
  const galaxyUniforms = {
    uTime: { value: 0 },
    uColorA: { value: new THREE.Color(0x9b4dff) },
    uColorB: { value: new THREE.Color(0x38e8ff) },
  };
  const galaxyDiscMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: galaxyUniforms,
      transparent: true,
      depthWrite: false,
      fog: false,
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
          float spiral = pow(0.5 + 0.5 * sin(a * 3.0 - r * 11.0 + uTime * 0.65), 2.6);
          float core = exp(-r * 5.2);
          float outerFade = smoothstep(1.0, 0.12, r);
          vec3 col = mix(uColorA, uColorB, clamp(r * 1.15, 0.0, 1.0));
          col += vec3(1.0, 0.94, 0.82) * core * 1.1;
          float alpha = clamp((spiral * 0.62 + core * 0.95) * outerFade, 0.0, 0.92);
          gl_FragColor = vec4(col * 1.25, alpha);
        }
      `,
    }),
  );

  // Master Celestial Titan Group (sits far ahead on the cosmic horizon, towering above the track)
  const titanGroup = new THREE.Group();
  root.add(titanGroup);

  // 1. Sculpted Head Pivot (subtly turns & tracks the player's RC car!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 19, 0);
  titanGroup.add(headPivot);

  // Inner armored cosmic cranium & sculpted angular jaw
  const cranium = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(6.8, 5.2, 13.5, 8)),
    faceplateMat,
  );
  headPivot.add(cranium);

  const chinPlate = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(4.6, 2.8, 4.2, 6)),
    armorSilverMat,
  );
  chinPlate.position.set(0, -6.8, 1.8);
  headPivot.add(chinPlate);

  // Outer Iconic Winged Helmet Shell (wraps temples, cheeks, and brow)
  const helmetBrow = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(15.2, 3.6, 11.2)),
    armorVioletMat,
  );
  helmetBrow.position.set(0, 4.8, 1.1);
  headPivot.add(helmetBrow);

  const helmetCrownCrest = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(7.6, 11.5, 6)),
    armorVioletMat,
  );
  helmetCrownCrest.position.set(0, 11.8, 0.2);
  headPivot.add(helmetCrownCrest);

  // Central forehead energy jewel & vertical helm trim
  const crestRib = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.6, 15.5, 2.6)),
    armorSilverMat,
  );
  crestRib.position.set(0, 8.8, 5.6);
  headPivot.add(crestRib);

  const foreheadGem = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(1.65, 0)),
    cosmicEnergyMat,
  );
  foreheadGem.position.set(0, 5.1, 6.9);
  foreheadGem.scale.set(0.85, 1.4, 0.55);
  headPivot.add(foreheadGem);

  // Cheek armor guards
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.6, 10.5, 7.2)),
      armorVioletMat,
    );
    cheek.position.set(side * 6.4, -1.6, 2.5);
    cheek.rotation.z = side * -0.14;
    headPivot.add(cheek);
  }

  // 2. Iconic Towering Twin Sweeping Galactus-Style Helmet Horns (beveled ExtrudeGeometry!)
  const hornShape = new THREE.Shape();
  hornShape.moveTo(0, -3.5);
  hornShape.lineTo(10.5, -1.2);
  hornShape.lineTo(17.5, 14.5);
  hornShape.lineTo(13.8, 25.5);
  hornShape.lineTo(9.4, 24.0);
  hornShape.lineTo(11.6, 12.8);
  hornShape.lineTo(6.2, 3.2);
  hornShape.lineTo(0, 3.5);
  hornShape.closePath();

  const hornGeo = trackGeo(
    new THREE.ExtrudeGeometry(hornShape, {
      depth: 2.4,
      bevelEnabled: true,
      bevelThickness: 0.55,
      bevelSize: 0.45,
      bevelSegments: 2,
    }),
  );
  hornGeo.translate(0, 0, -1.2);

  // Glowing edge inlay blade tracing each towering horn
  const hornTrimGeo = trackGeo(new THREE.BoxGeometry(0.9, 17.5, 0.9));

  for (const side of [-1, 1]) {
    const hornHolder = new THREE.Group();
    hornHolder.position.set(side * 6.4, 1.5, 0.8);
    if (side === -1) {
      hornHolder.scale.x = -1;
    }
    const hornMesh = new THREE.Mesh(hornGeo, armorVioletMat);
    hornHolder.add(hornMesh);

    const trim = new THREE.Mesh(hornTrimGeo, cosmicEnergyMat);
    trim.position.set(12.2, 11.2, 1.35);
    trim.rotation.z = -0.32;
    hornHolder.add(trim);

    const earDisk = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(3.4, 3.4, 2.8, 12)),
      armorSilverMat,
    );
    earDisk.rotation.z = Math.PI / 2;
    earDisk.position.set(1.2, 0.2, 0.6);
    hornHolder.add(earDisk);

    headPivot.add(hornHolder);
  }

  // 3. Blazing Cosmic Eyes (angled fierce celestial slits that glow HDR!)
  const eyeGeo = trackGeo(new THREE.BoxGeometry(3.4, 1.05, 0.9));
  for (const side of [-1, 1]) {
    const eyeSocket = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.2, 1.75, 0.8)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0x05020d, fog: false })),
    );
    eyeSocket.position.set(side * 2.85, 1.4, 6.25);
    eyeSocket.rotation.z = side * 0.14;
    headPivot.add(eyeSocket);

    const eye = new THREE.Mesh(eyeGeo, eyeGlowMat);
    eye.position.set(side * 2.85, 1.4, 6.65);
    eye.rotation.z = side * 0.14;
    headPivot.add(eye);
  }

  // 4. Colossal Cosmic Shoulders, Collar & Chest Singularity Core
  const neckCollar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(10.5, 13.5, 7.5, 8)),
    armorSilverMat,
  );
  neckCollar.position.set(0, 7.2, -2.5);
  titanGroup.add(neckCollar);

  const chestTorso = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(24, 17, 26, 8)),
    armorVioletMat,
  );
  chestTorso.position.set(0, -8.5, -5.0);
  titanGroup.add(chestTorso);

  const chestCoreRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(6.8, 0.85, 12, 32)),
    goldRingMat,
  );
  chestCoreRing.position.set(0, -3.5, 14.5);
  titanGroup.add(chestCoreRing);

  const chestCoreEnergy = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(6.2, 24)),
    galaxyDiscMat,
  );
  chestCoreEnergy.position.set(0, -3.5, 14.2);
  titanGroup.add(chestCoreEnergy);

  // Colossal Armored Pauldrons & Energy Harness Straps
  for (const side of [-1, 1]) {
    const pauldron = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(11.5, 1)),
      armorVioletMat,
    );
    pauldron.scale.set(1.35, 0.88, 1.05);
    pauldron.position.set(side * 27.5, 3.2, -3.5);
    pauldron.rotation.z = side * -0.24;
    titanGroup.add(pauldron);

    const pauldronTrim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(9.6, 0.72, 10, 24, Math.PI)),
      cosmicEnergyMat,
    );
    pauldronTrim.position.set(side * 27.5, 4.4, 2.2);
    pauldronTrim.rotation.z = side * -0.24;
    titanGroup.add(pauldronTrim);

    // Massive floating celestial gauntlet silhouette flanking deep space
    const gauntlet = new THREE.Group();
    gauntlet.position.set(side * 44, -9.5, 22);
    const palm = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(8.5, 9.5, 6.2)),
      armorVioletMat,
    );
    palm.rotation.z = side * 0.35;
    palm.rotation.y = side * -0.38;
    gauntlet.add(palm);

    const cuff = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(5.8, 0.75, 10, 20)),
      goldRingMat,
    );
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(side * 2.2, -5.2, -1.5);
    gauntlet.add(cuff);
    titanGroup.add(gauntlet);
  }

  // 5. Three Counter-Rotating Sacred-Geometry Cosmic Halo Rings behind the Watcher!
  const haloRingOuter = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(39, 0.55, 10, 64)),
    goldRingMat,
  );
  haloRingOuter.position.set(0, 18, -14);
  titanGroup.add(haloRingOuter);

  const haloRingMid = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(31, 0.45, 10, 48)),
    cosmicEnergyMat,
  );
  haloRingMid.position.set(0, 18, -11);
  titanGroup.add(haloRingMid);

  const haloRingTilted = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(46, 0.38, 8, 64)),
    goldRingMat,
  );
  haloRingTilted.position.set(0, 16, -16);
  haloRingTilted.rotation.x = 0.62;
  haloRingTilted.rotation.y = 0.35;
  titanGroup.add(haloRingTilted);

  // 6. Swirling Deep-Universe Spiral Galaxies & Ringed Cosmic Planets flanking the track!
  const cosmosOrbitGroup = new THREE.Group();
  root.add(cosmosOrbitGroup);

  const spiralGalaxyLeft = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(52, 52)),
    galaxyDiscMat,
  );
  spiralGalaxyLeft.position.set(-64, 34, 18);
  spiralGalaxyLeft.rotation.set(0.55, 0.42, 0.25);
  cosmosOrbitGroup.add(spiralGalaxyLeft);

  const spiralGalaxyRight = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(46, 46)),
    galaxyDiscMat,
  );
  spiralGalaxyRight.position.set(66, 30, 10);
  spiralGalaxyRight.rotation.set(0.48, -0.45, -0.2);
  cosmosOrbitGroup.add(spiralGalaxyRight);

  // Ringed Planetoid #1 (Left high cosmos)
  const planet1Group = new THREE.Group();
  planet1Group.position.set(-48, 22, 34);
  const planet1Body = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(5.6, 20, 16)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3858a8,
        emissive: 0x10224a,
        emissiveIntensity: 0.6,
        roughness: 0.45,
        metalness: 0.25,
        fog: false,
      }),
    ),
  );
  const planet1Ring = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(9.2, 0.55, 8, 40)),
    goldRingMat,
  );
  planet1Ring.rotation.set(1.22, 0.25, 0.18);
  planet1Group.add(planet1Body, planet1Ring);
  cosmosOrbitGroup.add(planet1Group);

  // Ringed Planetoid #2 (Right high cosmos — fractured cosmic moon)
  const planet2Group = new THREE.Group();
  planet2Group.position.set(50, 26, 28);
  const planet2Body = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(4.4, 20, 16)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x8a389e,
        emissive: 0x35104a,
        emissiveIntensity: 0.65,
        roughness: 0.38,
        metalness: 0.35,
        fog: false,
      }),
    ),
  );
  const planet2Ring = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(7.4, 0.42, 8, 36)),
    cosmicEnergyMat,
  );
  planet2Ring.rotation.set(1.15, -0.35, -0.22);
  planet2Group.add(planet2Body, planet2Ring);
  cosmosOrbitGroup.add(planet2Group);

  const _targetAccent = new THREE.Color();
  const _targetEye = new THREE.Color();

  function update(
    carX: number,
    carY: number,
    carZ: number,
    timeSec: number,
    biome: BiomeId,
    dt: number,
  ): void {
    // Follow the player along Z at a colossal cosmic horizon distance so you race straight toward the Watcher!
    root.position.set(carX * 0.18, carY * 0.22 + 18, carZ - 152);
    titanGroup.scale.setScalar(1.12);

    // Subtle godly breathing levitation
    titanGroup.position.y = Math.sin(timeSec * 0.55) * 1.85;

    // Titan's horned head & blazing eyes subtly track the player's car position!
    const targetHeadYaw = Math.max(-0.26, Math.min(0.26, carX * 0.025));
    const targetHeadPitch = Math.max(-0.18, Math.min(0.16, -0.1 + carY * 0.015));
    const trackLerp = 1 - Math.exp(-3.2 * dt);
    headPivot.rotation.y += (targetHeadYaw - headPivot.rotation.y) * trackLerp;
    headPivot.rotation.x += (targetHeadPitch - headPivot.rotation.x) * trackLerp;

    // Rotate cosmic halos, chest core, and deep-space galaxies
    haloRingOuter.rotation.z = timeSec * 0.12;
    haloRingMid.rotation.z = -timeSec * 0.18;
    haloRingMid.rotation.x = 0.28 + Math.sin(timeSec * 0.4) * 0.12;
    haloRingTilted.rotation.z = timeSec * 0.09;
    chestCoreRing.rotation.z = -timeSec * 0.24;

    planet1Group.rotation.y = timeSec * 0.14;
    planet2Group.rotation.y = -timeSec * 0.18;
    spiralGalaxyLeft.rotation.z = timeSec * 0.06;
    spiralGalaxyRight.rotation.z = -timeSec * 0.05;
    galaxyUniforms.uTime.value = timeSec;

    // Smoothly harmonize cosmic glow accents with active Multiverse dimension
    const colorLerp = 1 - Math.exp(-2.4 * dt);
    _targetAccent.setHex(TITAN_ACCENT_BY_BIOME[biome]);
    _targetEye.setHex(TITAN_EYE_BY_BIOME[biome]);
    cosmicEnergyMat.emissive.lerp(_targetAccent, colorLerp);
    cosmicEnergyMat.color.lerp(_targetAccent, colorLerp);
    eyeGlowMat.color.lerp(_targetEye, colorLerp);
    galaxyUniforms.uColorB.value.lerp(_targetAccent, colorLerp);
  }

  return {
    root,
    update,
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
