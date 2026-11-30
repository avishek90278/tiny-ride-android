import * as THREE from 'three';
import type { CollectibleDef, ObstacleDef, TrackSegment } from '../game/types';
import {
  createSlingRingCoreMaterial,
  createVolumetricSunbeamMaterial,
  enhanceFoliageMaterial,
  enhanceWaterMaterial,
} from './aaaShaders';
import type { ProceduralTextureSet } from './textures';

export interface BuiltSegment {
  index: number;
  group: THREE.Group;
  obstacleMeshes: Map<string, THREE.Object3D>;
  collectibleMeshes: Map<string, THREE.Object3D>;
}

export interface WorldMaterials {
  dirt: THREE.MeshPhysicalMaterial;
  bifrost: THREE.MeshPhysicalMaterial;
  wetMud: THREE.MeshPhysicalMaterial;
  bark: THREE.MeshStandardMaterial;
  barkInterior: THREE.MeshStandardMaterial;
  brick: THREE.MeshStandardMaterial;
  onionBulb: THREE.MeshPhysicalMaterial;
  onionStalk: THREE.MeshStandardMaterial;
  strawArch: THREE.MeshStandardMaterial;
  bamboo: THREE.MeshStandardMaterial;
  fern: THREE.MeshStandardMaterial;
  grassBlade: THREE.MeshStandardMaterial;
  chevronRamp: THREE.MeshStandardMaterial;
  rampSide: THREE.MeshStandardMaterial;
  barrier: THREE.MeshStandardMaterial;
  arrowSign: THREE.MeshStandardMaterial;
  postMetal: THREE.MeshStandardMaterial;
  plank: THREE.MeshStandardMaterial;
  water: THREE.MeshPhysicalMaterial;
  railGold: THREE.MeshStandardMaterial;
  railViolet: THREE.MeshStandardMaterial;
  railCyan: THREE.MeshStandardMaterial;
  soilBank: THREE.MeshStandardMaterial;
  mossCap: THREE.MeshStandardMaterial;
  boulderRock: THREE.MeshStandardMaterial;
  potholeDark: THREE.MeshStandardMaterial;
  coinGold: THREE.MeshPhysicalMaterial;
  nitroRingOuter: THREE.MeshStandardMaterial;
  nitroRingCore: THREE.ShaderMaterial;
  sunbeamMat: THREE.ShaderMaterial;
  dispose: () => void;
}

export function createWorldMaterials(
  textures: ProceduralTextureSet,
  timeUniform: { value: number },
): WorldMaterials {
  const list: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T): T => {
    list.push(m);
    return m;
  };

  // 1. Mirror Dimension Obsidian & Gold Slate Road (1024px)
  const dirt = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xd8e0f2,
      map: textures.dirtColor,
      normalMap: textures.dirtNormal,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: textures.dirtRoughness,
      roughness: 0.76,
      metalness: 0.32,
      clearcoat: 0.24,
      clearcoatRoughness: 0.32,
      envMapIntensity: 0.58,
    }),
  );

  // 2. Bifrost Prismatic Cosmic Bridge Road (1024px)
  const bifrost = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xe8e4ff,
      map: textures.bifrostColor,
      normalMap: textures.bifrostNormal,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughnessMap: textures.bifrostRoughness,
      roughness: 0.64,
      metalness: 0.36,
      clearcoat: 0.32,
      clearcoatRoughness: 0.28,
      iridescence: 0.55,
      iridescenceIOR: 1.38,
      envMapIntensity: 0.66,
    }),
  );

  // 3. Quantum Realm Dark Titanium Circuit Deck (1024px)
  const wetMud = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xd8ecff,
      map: textures.wetMudColor,
      normalMap: textures.wetMudNormal,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughnessMap: textures.wetMudRoughness,
      roughness: 0.72,
      metalness: 0.42,
      clearcoat: 0.28,
      clearcoatRoughness: 0.3,
      envMapIntensity: 0.6,
    }),
  );

  // Fractured Obsidian Architectural Glass Facade (Mirror Dimension buildings & monoliths)
  const bark = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.barkColor,
      normalMap: textures.barkNormal,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughnessMap: textures.barkRoughness,
      roughness: 0.62,
      metalness: 0.55,
      envMapIntensity: 1.6,
    }),
  );

  const barkInterior = reg(
    new THREE.MeshStandardMaterial({
      color: 0xcfd9ff,
      map: textures.barkColor,
      normalMap: textures.barkNormal,
      normalScale: new THREE.Vector2(1.3, 1.3),
      roughnessMap: textures.barkRoughness,
      roughness: 0.55,
      metalness: 0.55,
      side: THREE.BackSide,
      envMapIntensity: 1.45,
    }),
  );

  // Gilded Asgardian Citadel Masonry
  const brick = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.brickColor,
      normalMap: textures.brickNormal,
      normalScale: new THREE.Vector2(1.3, 1.3),
      roughnessMap: textures.brickRoughness,
      roughness: 0.72,
      metalness: 0.45,
      envMapIntensity: 1.4,
    }),
  );

  // Gilded Asgardian Crystal Spire Base
  const onionBulb = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: textures.onionSkinColor,
      normalMap: textures.onionSkinNormal,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughness: 0.24,
      metalness: 0.75,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.85,
    }),
  );

  // Luminous Bifrost Spire Crystal Core
  const onionStalk = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf5b82e,
      emissive: 0xc084fc,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      metalness: 0.82,
      envMapIntensity: 1.7,
    }),
  );
  enhanceFoliageMaterial(onionStalk, timeUniform, 0.14);

  // Golden Asgardian Overhead Bifrost Arch
  const strawArch = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf5c445,
      emissive: 0x996515,
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.9,
      envMapIntensity: 1.85,
    }),
  );

  // Quantum Titanium Energy Pylons
  const bamboo = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.bambooColor,
      normalMap: textures.bambooNormal,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughness: 0.3,
      metalness: 0.75,
      envMapIntensity: 1.65,
    }),
  );

  // Floating Quantum Holographic Crystal Prisms
  const fern = reg(
    new THREE.MeshStandardMaterial({
      color: 0x38e8ff,
      emissive: 0x1aa8d8,
      emissiveIntensity: 0.75,
      roughness: 0.18,
      metalness: 0.55,
      side: THREE.DoubleSide,
    }),
  );
  enhanceFoliageMaterial(fern, timeUniform, 0.24);

  // Levitating Multiverse Edge Crystal Shards (instanced, tinted per dimension!)
  const grassBlade = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.22,
      metalness: 0.68,
      envMapIntensity: 1.65,
    }),
  );
  enhanceFoliageMaterial(grassBlade, timeUniform, 0.18);

  // Holographic Titanium & Gold-Cyan Launch Ramp
  const chevronRamp = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.chevronRampColor,
      normalMap: textures.chevronRampNormal,
      normalScale: new THREE.Vector2(0.9, 0.9),
      roughnessMap: textures.chevronRampRoughness,
      roughness: 0.62,
      metalness: 0.48,
      emissive: 0x2a1d06,
      emissiveIntensity: 0.5,
      envMapIntensity: 1.5,
    }),
  );

  const rampSide = reg(
    new THREE.MeshStandardMaterial({
      color: 0x161a28,
      roughness: 0.42,
      metalness: 0.75,
    }),
  );

  const barrier = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.barrierStripeColor,
      roughness: 0.32,
      metalness: 0.35,
      emissive: 0x332200,
      emissiveIntensity: 0.35,
    }),
  );

  const arrowSign = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.arrowSignColor,
      roughness: 0.28,
      metalness: 0.38,
      emissive: 0x221b0c,
      emissiveIntensity: 0.35,
    }),
  );

  const postMetal = reg(
    new THREE.MeshStandardMaterial({
      color: 0x8b95a8,
      roughness: 0.24,
      metalness: 0.9,
    }),
  );

  const plank = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.plankColor,
      normalMap: textures.plankNormal,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughness: 0.36,
      metalness: 0.62,
      emissive: 0x0a2e40,
      emissiveIntensity: 0.45,
    }),
  );

  // Prismatic Cosmic Plasma Rapids with 3D Wave Shader & Glowing Caustics
  const water = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0x70c8ff,
      map: textures.waterRapidsColor,
      normalMap: textures.waterRapidsNormal,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughness: 0.24,
      metalness: 0.25,
      clearcoat: 0.38,
      clearcoatRoughness: 0.22,
      emissive: 0x184888,
      emissiveIntensity: 0.75,
      envMapIntensity: 0.62,
    }),
  );
  enhanceWaterMaterial(water, timeUniform);

  // Crisp HDR Glowing Dimension Guardrails (selectively trigger subtle bloom!)
  const railGold = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffc83d,
      emissive: 0xffa81c,
      emissiveIntensity: 1.65,
      roughness: 0.2,
      metalness: 0.7,
      toneMapped: false,
    }),
  );

  const railViolet = reg(
    new THREE.MeshStandardMaterial({
      color: 0xd896ff,
      emissive: 0xa855f7,
      emissiveIntensity: 1.75,
      roughness: 0.2,
      metalness: 0.6,
      toneMapped: false,
    }),
  );

  const railCyan = reg(
    new THREE.MeshStandardMaterial({
      color: 0x62f2ff,
      emissive: 0x18d8ff,
      emissiveIntensity: 1.75,
      roughness: 0.18,
      metalness: 0.6,
      toneMapped: false,
    }),
  );

  // Deep Obsidian Highway Understructure
  const soilBank = reg(
    new THREE.MeshStandardMaterial({
      color: 0x101422,
      roughness: 0.52,
      metalness: 0.68,
      envMapIntensity: 1.3,
    }),
  );

  // Glowing Arcane Crystal Seam Accent on Hazards
  const mossCap = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf5b82e,
      emissive: 0xe68a00,
      emissiveIntensity: 1.35,
      roughness: 0.2,
      metalness: 0.6,
      toneMapped: false,
    }),
  );

  // Faceted Cosmic Asteroid / Obsidian Crystal Rock
  const boulderRock = reg(
    new THREE.MeshStandardMaterial({
      color: 0x262b3d,
      normalMap: textures.barkNormal,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughness: 0.42,
      metalness: 0.62,
      envMapIntensity: 1.5,
    }),
  );

  // Dimensional Void Rift Fissure
  const potholeDark = reg(
    new THREE.MeshStandardMaterial({
      color: 0x05030b,
      emissive: 0x4c1d95,
      emissiveIntensity: 0.9,
      roughness: 0.12,
      metalness: 0.2,
    }),
  );

  // Faceted Golden Multiverse Relics (Coins)
  const coinGold = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xffd54a,
      emissive: 0xc27800,
      emissiveIntensity: 0.85,
      roughness: 0.12,
      metalness: 0.96,
      clearcoat: 1.0,
      envMapIntensity: 2.0,
    }),
  );

  // Doctor Strange Sling-Ring Spark Portal Outer Ring (HDR selective bloom!)
  const nitroRingOuter = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffc83b,
      emissive: 0xff941a,
      emissiveIntensity: 2.2,
      roughness: 0.16,
      metalness: 0.8,
      toneMapped: false,
    }),
  );

  const nitroRingCore = reg(createSlingRingCoreMaterial());
  const sunbeamMat = reg(createVolumetricSunbeamMaterial());

  return {
    dirt,
    bifrost,
    wetMud,
    bark,
    barkInterior,
    brick,
    onionBulb,
    onionStalk,
    strawArch,
    bamboo,
    fern,
    grassBlade,
    chevronRamp,
    rampSide,
    barrier,
    arrowSign,
    postMetal,
    plank,
    water,
    railGold,
    railViolet,
    railCyan,
    soilBank,
    mossCap,
    boulderRock,
    potholeDark,
    coinGold,
    nitroRingOuter,
    nitroRingCore,
    sunbeamMat,
    dispose: () => {
      for (const m of list) m.dispose();
    },
  };
}

export class SharedWorldGeometries {
  public readonly onionBulbGeo: THREE.OctahedronGeometry;
  public readonly onionStalkGeo: THREE.CylinderGeometry;
  public readonly bambooCulmGeo: THREE.CylinderGeometry;
  public readonly fernBladeGeo: THREE.OctahedronGeometry;
  public readonly crystalShardGeo: THREE.OctahedronGeometry;
  public readonly skyscraperGeo: THREE.BoxGeometry;
  public readonly logTunnelGeo: THREE.CylinderGeometry;
  public readonly strawArchGeo: THREE.TorusGeometry;
  public readonly trunkGeo: THREE.CylinderGeometry;
  public readonly boulderGeo: THREE.IcosahedronGeometry;
  public readonly fallenLogGeo: THREE.BoxGeometry;
  public readonly potholeInnerGeo: THREE.CylinderGeometry;
  public readonly potholeRimGeo: THREE.TorusGeometry;
  public readonly signDiscGeo: THREE.CylinderGeometry;
  public readonly signPostGeo: THREE.CylinderGeometry;
  public readonly barrierBoardGeo: THREE.BoxGeometry;
  public readonly barrierLegGeo: THREE.BoxGeometry;
  public readonly coinGeo: THREE.CylinderGeometry;
  public readonly nitroRingGeo: THREE.TorusGeometry;
  public readonly nitroCoreGeo: THREE.PlaneGeometry;
  public readonly sunbeamGeo: THREE.ConeGeometry;

  constructor() {
    // Faceted Asgardian Crystal Spire Pedestal & Obelisk
    this.onionBulbGeo = new THREE.OctahedronGeometry(1.75, 0);
    this.onionStalkGeo = new THREE.CylinderGeometry(0.18, 0.72, 11.5, 6);

    // Quantum Hexagonal Titanium Pylon
    this.bambooCulmGeo = new THREE.CylinderGeometry(0.36, 0.44, 15.5, 6);
    this.fernBladeGeo = new THREE.OctahedronGeometry(0.85, 0);

    // Floating faceted Multiverse Crystal Shard (instanced along highway flanks)
    this.crystalShardGeo = new THREE.OctahedronGeometry(0.65, 0);
    this.crystalShardGeo.scale(0.62, 1.85, 0.62);

    // Tilted Mirror-Dimension Skyscraper Monolith Shard
    this.skyscraperGeo = new THREE.BoxGeometry(2.6, 13.5, 2.6);

    // Open-Sky Fractured Mirror Dimension Side Canyon Wall Arc (leaves center cosmos open for the Celestial Watcher!)
    this.logTunnelGeo = new THREE.CylinderGeometry(
      8.2,
      8.2,
      36.2,
      4,
      4,
      true,
      Math.PI * 0.14,
      Math.PI * 0.26,
    );
    this.logTunnelGeo.rotateZ(Math.PI);
    this.logTunnelGeo.rotateX(Math.PI / 2);

    // Sweeping Bifrost Energy Arch
    this.strawArchGeo = new THREE.TorusGeometry(5.6, 0.36, 8, 28, Math.PI);

    // Fractured Obsidian Monolith Pillar Hazard
    this.trunkGeo = new THREE.CylinderGeometry(0.82, 1.05, 8.8, 6);
    // Faceted Cosmic Asteroid / Crystal Cluster Hazard
    this.boulderGeo = new THREE.IcosahedronGeometry(1.05, 0);
    // Fallen Obsidian Architectural Beam Hazard
    this.fallenLogGeo = new THREE.BoxGeometry(2.7, 0.92, 0.92);

    // Dimensional Void Rift Fissure Hazard
    this.potholeInnerGeo = new THREE.CylinderGeometry(1.12, 0.9, 0.14, 16);
    this.potholeRimGeo = new THREE.TorusGeometry(1.18, 0.14, 10, 24);
    this.potholeRimGeo.rotateX(Math.PI / 2);

    this.signDiscGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.08, 20);
    this.signDiscGeo.rotateX(Math.PI / 2);
    this.signPostGeo = new THREE.CylinderGeometry(0.06, 0.07, 1.85, 8);

    this.barrierBoardGeo = new THREE.BoxGeometry(1.95, 0.56, 0.14);
    this.barrierLegGeo = new THREE.BoxGeometry(0.14, 1.05, 0.16);

    // Crisp Hexagonal Golden Multiverse Relic Coin
    this.coinGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.14, 6);
    this.coinGeo.rotateX(Math.PI / 2);

    // Doctor Strange Sling-Ring Spark Portal
    this.nitroRingGeo = new THREE.TorusGeometry(1.95, 0.13, 12, 36);
    this.nitroCoreGeo = new THREE.PlaneGeometry(4.1, 4.1);
    this.sunbeamGeo = new THREE.ConeGeometry(3.6, 18, 16, 1, true);
  }

  public dispose(): void {
    this.onionBulbGeo.dispose();
    this.onionStalkGeo.dispose();
    this.bambooCulmGeo.dispose();
    this.fernBladeGeo.dispose();
    this.crystalShardGeo.dispose();
    this.skyscraperGeo.dispose();
    this.logTunnelGeo.dispose();
    this.strawArchGeo.dispose();
    this.trunkGeo.dispose();
    this.boulderGeo.dispose();
    this.fallenLogGeo.dispose();
    this.potholeInnerGeo.dispose();
    this.potholeRimGeo.dispose();
    this.signDiscGeo.dispose();
    this.signPostGeo.dispose();
    this.barrierBoardGeo.dispose();
    this.barrierLegGeo.dispose();
    this.coinGeo.dispose();
    this.nitroRingGeo.dispose();
    this.nitroCoreGeo.dispose();
    this.sunbeamGeo.dispose();
  }
}

function createWedgeRampMesh(
  width: number,
  length: number,
  height: number,
  mats: WorldMaterials,
): THREE.Group {
  const group = new THREE.Group();
  const slopeLen = Math.hypot(length, height);
  const deckGeo = new THREE.BoxGeometry(width, 0.14, slopeLen);
  const deck = new THREE.Mesh(deckGeo, mats.chevronRamp);
  const angle = Math.atan2(height, length);
  deck.rotation.x = angle;
  deck.position.set(0, height * 0.5, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  const shape = new THREE.Shape();
  shape.moveTo(0.08, 0);
  shape.lineTo(length - 0.04, 0);
  shape.lineTo(length - 0.04, Math.max(0.1, height - 0.06));
  shape.closePath();
  const sideGeo = new THREE.ExtrudeGeometry(shape, { depth: width * 0.92, bevelEnabled: false });
  sideGeo.rotateY(Math.PI / 2);
  sideGeo.translate(-width * 0.46, 0.01, length * 0.5);
  const support = new THREE.Mesh(sideGeo, mats.rampSide);
  support.castShadow = true;
  support.receiveShadow = true;
  group.add(support);

  return group;
}

function createHalfPipeDeck(
  halfWidth: number,
  length: number,
  curvature: number,
  material: THREE.Material,
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(halfWidth * 2 + 2.4, length, 24, 10);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    pos.setY(i, curvature * x * x);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  return mesh;
}

function createObstacleMesh(
  obs: ObstacleDef,
  mats: WorldMaterials,
  geos: SharedWorldGeometries,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(obs.x, 0, obs.z);

  if (obs.kind === 'tree-trunk') {
    // Fractured Obsidian Dimensional Monolith Pillar with glowing gold energy bands
    const pillar = new THREE.Mesh(geos.trunkGeo, mats.bark);
    pillar.position.y = 4.35;
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    g.add(pillar);

    for (const ry of [1.2, 3.2]) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.08, 8, 6), mats.railGold);
      band.rotation.x = Math.PI / 2;
      band.position.y = ry;
      g.add(band);
    }
  } else if (obs.kind === 'boulder') {
    // Faceted Cosmic Crystal / Obsidian Asteroid Cluster
    const mainRock = new THREE.Mesh(geos.boulderGeo, mats.boulderRock);
    mainRock.position.set(0, 0.85, 0);
    mainRock.scale.set(1.12, 0.94, 0.96);
    mainRock.castShadow = true;
    mainRock.receiveShadow = true;
    g.add(mainRock);

    const shard = new THREE.Mesh(geos.boulderGeo, mats.mossCap);
    shard.position.set(0.55, 1.05, 0.2);
    shard.scale.set(0.35, 0.65, 0.35);
    shard.rotation.z = -0.35;
    g.add(shard);
  } else if (obs.kind === 'fallen-log') {
    // Fallen Fractured Obsidian Architectural Beam with glowing energy core seam
    const beam = new THREE.Mesh(geos.fallenLogGeo, mats.bark);
    beam.position.set(0, 0.48, 0);
    beam.rotation.y = 0.08;
    beam.castShadow = true;
    beam.receiveShadow = true;
    g.add(beam);

    const core = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.14, 0.96), mats.mossCap);
    core.position.set(0, 0.48, 0);
    core.rotation.y = 0.08;
    g.add(core);
  } else if (obs.kind === 'pothole') {
    // Swirling Dimensional Void Rift Fissure
    const hole = new THREE.Mesh(geos.potholeInnerGeo, mats.potholeDark);
    hole.position.set(0, 0.04, 0);
    g.add(hole);
    const rim = new THREE.Mesh(geos.potholeRimGeo, mats.railViolet);
    rim.position.set(0, 0.08, 0);
    g.add(rim);
  } else if (obs.kind === 'road-barrier') {
    const board = new THREE.Mesh(geos.barrierBoardGeo, mats.barrier);
    board.position.y = 0.85;
    board.castShadow = true;
    g.add(board);
    const legL = new THREE.Mesh(geos.barrierLegGeo, mats.postMetal);
    legL.position.set(-0.72, 0.52, 0);
    g.add(legL);
    const legR = new THREE.Mesh(geos.barrierLegGeo, mats.postMetal);
    legR.position.set(0.72, 0.52, 0);
    g.add(legR);
  } else {
    const post = new THREE.Mesh(geos.signPostGeo, mats.postMetal);
    post.position.y = 0.92;
    g.add(post);
    const disc = new THREE.Mesh(geos.signDiscGeo, mats.arrowSign);
    disc.position.y = 1.65;
    disc.castShadow = true;
    g.add(disc);
  }

  return g;
}

function createCollectibleMesh(
  item: CollectibleDef,
  mats: WorldMaterials,
  geos: SharedWorldGeometries,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(item.x, item.y, item.z);
  g.userData.kind = item.kind;

  if (item.kind === 'coin') {
    const coin = new THREE.Mesh(geos.coinGeo, mats.coinGold);
    coin.castShadow = true;
    g.add(coin);
  } else {
    // Iconic Doctor Strange Sling-Ring Spark Portal!
    const ring = new THREE.Mesh(geos.nitroRingGeo, mats.nitroRingOuter);
    g.add(ring);
    const core = new THREE.Mesh(geos.nitroCoreGeo, mats.nitroRingCore);
    g.add(core);
  }
  return g;
}

function buildTrackSlab(
  width: number,
  zFrom: number,
  zTo: number,
  baseY: number,
  mat: THREE.Material,
  underMat: THREE.Material,
  railMat: THREE.Material,
): THREE.Group {
  const len = Math.max(0.5, zFrom - zTo);
  const midZ = (zFrom + zTo) * 0.5;
  const g = new THREE.Group();

  const topDeck = new THREE.Mesh(new THREE.BoxGeometry(width, 0.36, len), mat);
  topDeck.position.set(0, baseY - 0.18, midZ);
  topDeck.receiveShadow = true;
  g.add(topDeck);

  // Sleek beveled obsidian architectural underside (looks suspended in the Multiverse!)
  const under = new THREE.Mesh(new THREE.BoxGeometry(width - 0.5, 1.35, len), underMat);
  under.position.set(0, baseY - 1.0, midZ);
  g.add(under);

  // Crisp glowing luminous energy guardrails flanking both edges of the cosmic highway!
  for (const side of [-1, 1]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, len), underMat);
    curb.position.set(side * (width * 0.5 + 0.16), baseY + 0.08, midZ);
    g.add(curb);

    const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, len), railMat);
    glowStrip.position.set(side * (width * 0.5 + 0.04), baseY + 0.22, midZ);
    g.add(glowStrip);
  }

  return g;
}

export function buildSegmentMesh(
  seg: TrackSegment,
  mats: WorldMaterials,
  geos: SharedWorldGeometries,
): BuiltSegment {
  const group = new THREE.Group();
  const obstacleMeshes = new Map<string, THREE.Object3D>();
  const collectibleMeshes = new Map<string, THREE.Object3D>();
  const midZ = (seg.zStart + seg.zEnd) * 0.5;
  const roadWidth = seg.halfWidth * 2;

  // Select crisp biome-native road & energy rail materials
  const trackMat =
    seg.biome === 'bamboo-rapids'
      ? mats.wetMud
      : seg.biome === 'onion-garden'
        ? mats.bifrost
        : mats.dirt;
  const railMat =
    seg.biome === 'bamboo-rapids'
      ? mats.railCyan
      : seg.biome === 'onion-garden'
        ? mats.railViolet
        : mats.railGold;

  // 1. Cosmic Highway Surface
  if (seg.halfPipeCurvature > 0) {
    const pipe = createHalfPipeDeck(seg.halfWidth, seg.length + 0.2, seg.halfPipeCurvature, trackMat);
    pipe.position.set(0, seg.baseY, midZ);
    group.add(pipe);
  } else if (seg.gapStart !== undefined && seg.gapEnd !== undefined) {
    group.add(
      buildTrackSlab(roadWidth, seg.zStart + 0.1, seg.gapStart, seg.baseY, trackMat, mats.soilBank, railMat),
    );
    group.add(
      buildTrackSlab(roadWidth, seg.gapEnd, seg.zEnd - 0.1, seg.baseY, trackMat, mats.soilBank, railMat),
    );

    const gapLen = seg.gapStart - seg.gapEnd;
    const gapMidZ = (seg.gapStart + seg.gapEnd) * 0.5;

    if (seg.bridgeX !== undefined && seg.bridgeHalfWidth !== undefined) {
      const bridge = new THREE.Mesh(
        new THREE.BoxGeometry(seg.bridgeHalfWidth * 2, 0.26, gapLen + 0.8),
        mats.plank,
      );
      bridge.position.set(seg.bridgeX, seg.baseY - 0.1, gapMidZ);
      bridge.castShadow = true;
      bridge.receiveShadow = true;
      group.add(bridge);

      for (const s of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, gapLen + 0.8), mats.railCyan);
        rail.position.set(seg.bridgeX + s * (seg.bridgeHalfWidth - 0.06), seg.baseY + 0.1, gapMidZ);
        group.add(rail);
      }
    }

    if (seg.feature === 'brick-canal') {
      const wallFront = new THREE.Mesh(new THREE.BoxGeometry(roadWidth + 1.2, 4.4, 0.55), mats.brick);
      wallFront.position.set(0, seg.baseY - 2.15, seg.gapStart - 0.2);
      wallFront.receiveShadow = true;
      group.add(wallFront);

      const wallBack = new THREE.Mesh(new THREE.BoxGeometry(roadWidth + 1.2, 4.4, 0.55), mats.brick);
      wallBack.position.set(0, seg.baseY - 2.15, seg.gapEnd + 0.2);
      wallBack.receiveShadow = true;
      group.add(wallBack);

      for (const cz of [seg.gapStart - 0.18, seg.gapEnd + 0.18]) {
        const rim = new THREE.Mesh(new THREE.BoxGeometry(roadWidth + 1.6, 0.24, 0.52), mats.railGold);
        rim.position.set(0, seg.baseY + 0.04, cz);
        group.add(rim);
      }
    }

    if (seg.waterY !== undefined) {
      const waterPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(roadWidth + 28, gapLen + 5, 24, 16),
        mats.water,
      );
      waterPlane.rotation.x = -Math.PI / 2;
      waterPlane.position.set(0, seg.waterY, gapMidZ);
      group.add(waterPlane);
    }
  } else {
    group.add(
      buildTrackSlab(roadWidth, seg.zStart + 0.1, seg.zEnd - 0.1, seg.baseY, trackMat, mats.soilBank, railMat),
    );
  }

  // 2. Levitating Faceted Multiverse Crystal Shards flanking the Cosmic Highway (InstancedMesh!)
  const shardCount = 18;
  const shardInst = new THREE.InstancedMesh(geos.crystalShardGeo, mats.grassBlade, shardCount);
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  for (let i = 0; i < shardCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const t = (i + 0.5) / shardCount;
    const sz = seg.zStart - t * seg.length;
    const sx = side * (seg.halfWidth + 1.85 + ((i * 7 + seg.index * 3) % 5) * 0.95);
    const sy = seg.baseY + 0.6 + ((i * 11 + seg.index) % 6) * 0.85;
    const sc = 0.55 + ((i * 5 + seg.index) % 4) * 0.26;
    dummy.position.set(sx, sy, sz);
    dummy.rotation.set((i % 3) * 0.28, i * 1.15, side * -0.22);
    dummy.scale.set(sc, sc * 1.2, sc);
    dummy.updateMatrix();
    shardInst.setMatrixAt(i, dummy.matrix);

    if (seg.biome === 'hollow-log') {
      tint.setHex(i % 3 === 0 ? 0xf5b82e : 0x3b4d7a);
    } else if (seg.biome === 'onion-garden') {
      tint.setHex(i % 2 === 0 ? 0xc084fc : 0xf5b82e);
    } else {
      tint.setHex(i % 2 === 0 ? 0x38e8ff : 0x818cf8);
    }
    shardInst.setColorAt(i, tint);
  }
  shardInst.instanceMatrix.needsUpdate = true;
  if (shardInst.instanceColor) shardInst.instanceColor.needsUpdate = true;
  shardInst.computeBoundingSphere();
  group.add(shardInst);

  // 3. Holographic Titanium & Gold-Cyan Launch Ramps
  for (const ramp of seg.ramps) {
    const rLen = ramp.zStart - ramp.zEnd;
    const rampMesh = createWedgeRampMesh(ramp.width, rLen, ramp.height, mats);
    rampMesh.position.set(ramp.x, seg.baseY + 0.04, (ramp.zStart + ramp.zEnd) * 0.5);
    group.add(rampMesh);
  }

  // 4. Hazards & Destructible Glyph Signs
  for (const obs of seg.obstacles) {
    const oMesh = createObstacleMesh(obs, mats, geos);
    const edgeY = seg.halfPipeCurvature > 0 ? seg.halfPipeCurvature * obs.x * obs.x : 0;
    oMesh.position.y = seg.baseY + edgeY;
    group.add(oMesh);
    obstacleMeshes.set(obs.id, oMesh);
  }

  // 5. Spinning Multiverse Relic Coins & Doctor Strange Sling-Ring Portals
  for (const col of seg.collectibles) {
    const cMesh = createCollectibleMesh(col, mats, geos);
    group.add(cMesh);
    collectibleMeshes.set(col.id, cMesh);
  }

  // 6. Biome-Specific Iconic Marvel Multiverse Landmarks!
  if (seg.biome === 'hollow-log') {
    // SANCTUM MIRROR DIMENSION: Open-Sky Fractured Mirror Canyon Flanks + Sanctum Portal Arches!
    if (seg.feature === 'log-tunnel' || seg.feature === 'chasm-jump') {
      const flankLeft = new THREE.Mesh(geos.logTunnelGeo, mats.barkInterior);
      flankLeft.position.set(0, seg.baseY + 2.0, midZ);
      group.add(flankLeft);

      const flankRight = new THREE.Mesh(geos.logTunnelGeo, mats.barkInterior);
      flankRight.scale.x = -1;
      flankRight.position.set(0, seg.baseY + 2.0, midZ);
      group.add(flankRight);

      // Shaded Brushed-Gold Sacred-Geometry Octagonal Portal Arches framing the open universe sky!
      for (const rz of [seg.zStart - 1.5, midZ, seg.zEnd + 1.5]) {
        const arch = new THREE.Mesh(
          new THREE.TorusGeometry(7.6, 0.2, 10, 8, Math.PI * 1.12),
          mats.strawArch,
        );
        arch.rotation.z = -Math.PI * 0.06;
        arch.position.set(0, seg.baseY + 1.8, rz);
        group.add(arch);
      }
    }

    // Dramatic tilted Mirror-Dimension Obsidian Skyscraper Shards flanking the highway!
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const tz = seg.zStart - 3.5 - i * 5.8;
      const bldg = new THREE.Mesh(geos.skyscraperGeo, mats.bark);
      const distOut = seg.halfWidth + 4.8 + (i % 3) * 1.9;
      bldg.position.set(side * distOut, seg.baseY + 3.8 + (i % 2) * 1.8, tz);
      bldg.rotation.z = side * (0.28 + (i % 3) * 0.16);
      bldg.rotation.x = ((i % 3) - 1) * 0.14;
      bldg.scale.set(0.85 + (i % 2) * 0.35, 0.8 + (i % 3) * 0.25, 0.85 + (i % 2) * 0.3);
      group.add(bldg);
    }
  } else if (seg.biome === 'onion-garden') {
    // BIFROST COSMIC CITADEL: Gilded Asgardian Crystal Spires & Sweeping Golden Energy Arches!
    const spireCount = 8;
    for (let i = 0; i < spireCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const oz = seg.zStart - 3.0 - Math.floor(i / 2) * 8.6;
      const ox = side * (seg.halfWidth + 3.2 + ((i * 7) % 3) * 0.8);
      const oy = seg.baseY + 0.5;

      const spireGroup = new THREE.Group();
      spireGroup.position.set(ox, oy, oz);
      spireGroup.scale.setScalar(0.9 + ((seg.index + i) % 3) * 0.16);

      const pedestal = new THREE.Mesh(geos.onionBulbGeo, mats.onionBulb);
      pedestal.position.y = 1.4;
      spireGroup.add(pedestal);

      const obelisk = new THREE.Mesh(geos.onionStalkGeo, mats.onionStalk);
      obelisk.position.y = 7.4;
      spireGroup.add(obelisk);

      // Orbiting Golden Halo Ring around each Asgardian Spire!
      const halo = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.08, 8, 20), mats.railGold);
      halo.rotation.x = Math.PI / 2 + 0.25;
      halo.position.y = 5.4;
      spireGroup.add(halo);

      group.add(spireGroup);
    }

    // Sweeping Golden Bifrost Energy Arches overhead!
    for (const az of [seg.zStart - 5.5, seg.zStart - 23.5]) {
      const arch = new THREE.Mesh(geos.strawArchGeo, mats.strawArch);
      arch.position.set(0, seg.baseY + 0.2, az);
      group.add(arch);
    }
  } else {
    // QUANTUM REALM: Towering Titanium Energy Pylons & Floating Holographic Quantum Polyhedrons!
    const culmCount = 20;
    const pylonInst = new THREE.InstancedMesh(geos.bambooCulmGeo, mats.bamboo, culmCount);
    for (let i = 0; i < culmCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2);
      const depthLayer = row % 2;
      const bx = side * (seg.halfWidth + 2.2 + depthLayer * 2.6 + ((i * 5) % 3) * 0.5);
      const bz = seg.zStart - 1.8 - (row / 10) * seg.length;
      const sc = 0.85 + ((i * 11 + seg.index) % 5) * 0.1;
      dummy.position.set(bx, seg.baseY + 6.8, bz);
      dummy.rotation.set(0, i * 0.5, side * -0.06);
      dummy.scale.set(sc, 0.9 + (i % 4) * 0.14, sc);
      dummy.updateMatrix();
      pylonInst.setMatrixAt(i, dummy.matrix);
    }
    pylonInst.instanceMatrix.needsUpdate = true;
    pylonInst.computeBoundingSphere();
    group.add(pylonInst);

    // Floating Luminous Quantum Octahedron Crystals flanking the Quantum Highway!
    for (let f = 0; f < 6; f++) {
      const side = f % 2 === 0 ? -1 : 1;
      const fz = seg.zStart - 4 - f * 5.6;
      const crystal = new THREE.Mesh(geos.fernBladeGeo, mats.fern);
      crystal.position.set(side * (seg.halfWidth + 1.7), seg.baseY + 2.6 + (f % 3) * 0.8, fz);
      crystal.rotation.set(0.4, f * 0.9, 0.3);
      group.add(crystal);
    }

    // Quantum Overhead Portal Ring Gate at segment entrance
    const qGate = new THREE.Mesh(
      new THREE.TorusGeometry(6.2, 0.18, 8, 28, Math.PI),
      mats.railCyan,
    );
    qGate.position.set(0, seg.baseY + 0.2, seg.zStart - 4);
    group.add(qGate);
  }

  return {
    index: seg.index,
    group,
    obstacleMeshes,
    collectibleMeshes,
  };
}

/**
 * Zero-GC bouncing 3D debris, energy sparks, relic bursts & plasma splash particle pool.
 */
interface ParticleSlot {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  vrx: number;
  vry: number;
  scale: number;
  life: number;
  maxLife: number;
  bounce: boolean;
}

export class ParticlePool {
  public readonly mesh: THREE.InstancedMesh;
  private readonly slots: ParticleSlot[];
  private cursor = 0;
  private readonly dummy = new THREE.Object3D();
  private readonly color = new THREE.Color();

  constructor(maxCount = 200) {
    const geo = new THREE.OctahedronGeometry(0.16, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.35,
      emissive: 0x222222,
    });
    this.mesh = new THREE.InstancedMesh(geo, mat, maxCount);
    this.mesh.frustumCulled = false;
    this.slots = [];
    for (let i = 0; i < maxCount; i++) {
      this.slots.push({
        active: false,
        x: 0,
        y: -100,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: 0,
        vrx: 0,
        vry: 0,
        scale: 0,
        life: 0,
        maxLife: 1,
        bounce: false,
      });
      this.dummy.position.set(0, -100, 0);
      this.dummy.scale.setScalar(0.001);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
      this.mesh.setColorAt(i, this.color.setHex(0xf5b82e));
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  public spawnBurst(
    x: number,
    y: number,
    z: number,
    count: number,
    hexColors: number[],
    speedScale = 1,
    sizeScale = 1,
    bounce = false,
  ): void {
    for (let i = 0; i < count; i++) {
      const idx = this.cursor;
      const slot = this.slots[idx];
      this.cursor = (this.cursor + 1) % this.slots.length;
      slot.active = true;
      slot.x = x + (Math.random() - 0.5) * 0.75;
      slot.y = y + Math.random() * 0.55;
      slot.z = z + (Math.random() - 0.5) * 0.75;
      slot.vx = (Math.random() - 0.5) * 10 * speedScale;
      slot.vy = (3.8 + Math.random() * 8.2) * speedScale;
      slot.vz = (Math.random() - 0.5) * 7 * speedScale - 2.0;
      slot.rx = Math.random() * Math.PI;
      slot.ry = Math.random() * Math.PI;
      slot.vrx = (Math.random() - 0.5) * 18;
      slot.vry = (Math.random() - 0.5) * 18;
      slot.scale = (0.5 + Math.random() * 0.9) * sizeScale;
      slot.life = 0;
      slot.maxLife = (bounce ? 0.85 : 0.45) + Math.random() * 0.4;
      slot.bounce = bounce;
      this.mesh.setColorAt(idx, this.color.setHex(hexColors[i % hexColors.length]));
    }
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  public update(dt: number): void {
    for (let i = 0; i < this.slots.length; i++) {
      const s = this.slots[i];
      if (!s.active) continue;
      s.life += dt;
      if (s.life >= s.maxLife) {
        s.active = false;
        this.dummy.position.set(0, -100, 0);
        this.dummy.scale.setScalar(0.001);
        this.dummy.updateMatrix();
        this.mesh.setMatrixAt(i, this.dummy.matrix);
        continue;
      }
      s.vy -= 24 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      if (s.bounce && s.y < 0.12 && s.vy < 0) {
        s.y = 0.12;
        s.vy = -s.vy * 0.48;
        s.vx *= 0.78;
        s.vz *= 0.78;
      }
      s.rx += s.vrx * dt;
      s.ry += s.vry * dt;
      const shrink = Math.max(0.05, 1 - s.life / s.maxLife);
      this.dummy.position.set(s.x, s.y, s.z);
      this.dummy.rotation.set(s.rx, s.ry, 0);
      this.dummy.scale.setScalar(s.scale * shrink);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  public dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}

/**
 * Luminous Neon Energy Tire-Trail Ribbon Pool using a single InstancedMesh.
 */
export class TireTrackPool {
  public readonly mesh: THREE.InstancedMesh;
  private cursor = 0;
  private readonly maxMarks: number;
  private readonly dummy = new THREE.Object3D();

  constructor(maxMarks = 96) {
    this.maxMarks = maxMarks;
    const geo = new THREE.PlaneGeometry(0.24, 0.92);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38e8ff,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    this.mesh = new THREE.InstancedMesh(geo, mat, maxMarks);
    this.mesh.frustumCulled = false;
    this.clear();
  }

  public stamp(x: number, y: number, z: number, yaw: number, bankRoll: number): void {
    this.dummy.position.set(x, y + 0.04, z);
    this.dummy.rotation.set(0, yaw, bankRoll);
    this.dummy.scale.set(1, 1, 1);
    this.dummy.updateMatrix();
    this.mesh.setMatrixAt(this.cursor, this.dummy.matrix);
    this.cursor = (this.cursor + 1) % this.maxMarks;
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  public clear(): void {
    this.dummy.position.set(0, -100, 0);
    this.dummy.scale.setScalar(0.001);
    this.dummy.updateMatrix();
    for (let i = 0; i < this.maxMarks; i++) {
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  public dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}

/**
 * Crisp Floating Multiverse Cosmic Star-Sparks drifting around the highway.
 */
export class AmbientDustField {
  public readonly points: THREE.Points;
  private readonly positions: Float32Array;
  private readonly count: number;

  constructor(dustSprite: THREE.Texture, count = 68) {
    this.count = count;
    this.positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Keep sparks cleanly off the dead-center camera lens so none ever look blurry up close
      const side = i % 2 === 0 ? -1 : 1;
      this.positions[i * 3] = side * (3.2 + Math.random() * 11);
      this.positions[i * 3 + 1] = 1.0 + Math.random() * 7.5;
      this.positions[i * 3 + 2] = -6 - Math.random() * 38;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffe49e,
      map: dustSprite,
      size: 0.24,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
  }

  public update(carX: number, carY: number, carZ: number, timeSec: number): void {
    const pos = this.positions;
    for (let i = 0; i < this.count; i++) {
      const ix = i * 3;
      pos[ix + 1] += Math.sin(timeSec * 1.6 + i) * 0.004;
      if (pos[ix + 2] > carZ + 6) {
        const side = i % 2 === 0 ? -1 : 1;
        pos[ix] = carX + side * (3.2 + Math.random() * 11);
        pos[ix + 1] = Math.max(0.8, carY + 0.8 + Math.random() * 7.5);
        pos[ix + 2] = carZ - 16 - Math.random() * 28;
      }
    }
    this.points.geometry.attributes.position.needsUpdate = true;
  }

  public dispose(): void {
    this.points.geometry.dispose();
    (this.points.material as THREE.Material).dispose();
  }
}
