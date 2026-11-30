import * as THREE from 'three';
import type { VehicleId } from '../game/types';
import type { ProceduralTextureSet } from './textures';

export interface RcVehicleRig {
  vehicleId: VehicleId;
  root: THREE.Group;
  bodyGroup: THREE.Group;
  frontLeftPivot: THREE.Group;
  frontRightPivot: THREE.Group;
  /** Independent wheel hub groups [FL, FR, RL, RR] with base Y offsets */
  wheelHubs: [THREE.Group, THREE.Group, THREE.Group, THREE.Group];
  wheelBaseY: [number, number, number, number];
  /** Articulated wishbone control arms [FL, FR, RL, RR] */
  suspensionArms: [THREE.Mesh, THREE.Mesh, THREE.Mesh, THREE.Mesh];
  wheels: THREE.Object3D[];
  antennaPivot: THREE.Group;
  contactShadow: THREE.Mesh;
  boostGlowLeft: THREE.Mesh;
  boostGlowRight: THREE.Mesh;
  boostLight: THREE.PointLight;
  headlightBeamLeft: THREE.Mesh;
  headlightBeamRight: THREE.Mesh;
  respawnHalo: THREE.Mesh;
  dispose: () => void;
}

/**
 * Helper to create a sculpted beveled aerodynamic vehicle body shell from a side profile.
 */
function createSculptedProfileGeometry(
  points: [number, number][],
  width: number,
  bevelSize = 0.08,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize: bevelSize,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.translate(0, 0, -width * 0.5);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds Marvel-grade Multiverse Hero RC vehicles with crisp metallic-flake clearcoat paint,
 * woven carbon fiber aero, glowing Arc-Reactor / Pym / Vibranium kinetic cores,
 * anisotropic chrome rims, brake calipers, coiled shocks, and HDR repulsor afterburners.
 */
export function createRcVehicle(
  vehicleId: VehicleId,
  textures: ProceduralTextureSet,
): RcVehicleRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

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

  // Hero Colorways:
  // roadster -> Mk-IX Arc Racer (Hot-Rod Crimson + Titanium Gold + Arc Cyan core)
  // buggy    -> Quantum Wasp (Obsidian-Violet + Gilded Gold + Quantum Cyan wings)
  // monster  -> Vibranium Rhino (Stealth Obsidian + Kinetic Purple veins + Chrome Gold bullbar)
  const primaryColor =
    vehicleId === 'buggy' ? 0x5b21b6 : vehicleId === 'monster' ? 0x151824 : 0xc81e2b;
  const accentColor =
    vehicleId === 'buggy' ? 0xf5b82e : vehicleId === 'monster' ? 0xa855f7 : 0xf5b82e;
  const energyHex =
    vehicleId === 'buggy' ? 0x38e8ff : vehicleId === 'monster' ? 0xc066ff : 0x45eaff;

  // AAA Automotive Metallic-Flake Clearcoat Armor Paint
  const primaryPaint = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: primaryColor,
      roughness: vehicleId === 'monster' ? 0.34 : 0.16,
      metalness: vehicleId === 'monster' ? 0.72 : 0.65,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      normalMap: textures.paintFlakeNormal,
      normalScale: new THREE.Vector2(0.14, 0.14),
      envMapIntensity: 1.85,
    }),
  );

  // Woven Carbon Fiber Aero Material
  const carbonMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: textures.carbonColor,
      normalMap: textures.carbonNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.3,
      metalness: 0.3,
      clearcoat: 0.92,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.45,
    }),
  );

  // Brushed Gold / Kinetic Trim
  const accentMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: accentColor,
      roughness: 0.18,
      metalness: 0.86,
      clearcoat: 0.95,
      clearcoatRoughness: 0.06,
      emissive: vehicleId === 'monster' ? 0x7e22ce : 0x000000,
      emissiveIntensity: vehicleId === 'monster' ? 0.85 : 0,
      envMapIntensity: 1.8,
    }),
  );

  // HDR Arc-Reactor / Pym / Kinetic Energy Core (selectively triggers crisp HDR Bloom!)
  const energyCoreMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: energyHex,
      emissive: energyHex,
      emissiveIntensity: 2.3,
      roughness: 0.1,
      metalness: 0.1,
      toneMapped: false,
    }),
  );

  // Anisotropic Machined Chrome Alloy
  const chromeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xeaf0f8,
      roughness: 0.12,
      metalness: 0.96,
      anisotropy: 0.75,
      envMapIntensity: 1.9,
    }),
  );

  const suspensionArmMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2c3242,
      roughness: 0.4,
      metalness: 0.78,
    }),
  );

  const coilShockMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: vehicleId === 'monster' ? 0xb84dff : 0xffc233,
      roughness: 0.22,
      metalness: 0.78,
      clearcoat: 0.7,
    }),
  );

  const brakeCaliperMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe62920,
      roughness: 0.3,
      metalness: 0.45,
    }),
  );

  const exhaustDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b4254,
      roughness: 0.28,
      metalness: 0.9,
    }),
  );

  // Knobby Off-Road Rubber Tire with Crisp Normal-Mapped Treads
  const rubberTireMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.tireTreadColor,
      normalMap: textures.tireTreadNormal,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughness: 0.84,
      metalness: 0.06,
    }),
  );

  const seatMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1d202c,
      roughness: 0.65,
      metalness: 0.15,
    }),
  );

  const helmetMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: vehicleId === 'buggy' ? 0xf5b82e : vehicleId === 'monster' ? 0x181a24 : 0xc81e2b,
      roughness: 0.14,
      metalness: 0.75,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.9,
    }),
  );

  const redAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xff3b28,
      roughness: 0.18,
      metalness: 0.2,
      emissive: 0xff2b1c,
      emissiveIntensity: 1.9,
      toneMapped: false,
    }),
  );

  const headlightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe6fbff,
      emissive: 0x7ceeff,
      emissiveIntensity: 2.3,
      roughness: 0.08,
      toneMapped: false,
    }),
  );

  const boostFlameMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: energyHex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
  );

  const headlightConeMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x8beeff,
      transparent: true,
      opacity: 0.065,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const rideLift = vehicleId === 'monster' ? 0.26 : vehicleId === 'buggy' ? 0.08 : 0;

  if (vehicleId === 'roadster') {
    // 1A. Mk-IX Arc Racer (Hot-Rod Crimson + Gold Titanium Armor + Glowing Arc Reactor Core)
    const shellGeo = trackGeo(
      createSculptedProfileGeometry(
        [
          [-1.58, 0.34],
          [-1.42, 0.64],
          [-0.65, 0.78],
          [-0.25, 0.78],
          [-0.1, 0.56],
          [0.52, 0.56],
          [0.72, 0.8],
          [1.26, 0.76],
          [1.36, 0.42],
          [1.18, 0.3],
          [-1.36, 0.3],
        ],
        1.28,
        0.085,
      ),
    );
    const hull = new THREE.Mesh(shellGeo, primaryPaint);
    hull.castShadow = true;
    hull.receiveShadow = true;
    bodyGroup.add(hull);

    // Carbon-fiber lower side skirts & rear diffuser
    const diffuser = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.26, 0.16, 0.42)), carbonMat);
    diffuser.position.set(0, 0.33, 1.24);
    bodyGroup.add(diffuser);

    // Sculpted flared wheel arches
    const fenderGeo = trackGeo(new THREE.CylinderGeometry(0.41, 0.41, 0.34, 18, 1, false, 0, Math.PI));
    const fenders: [number, number, number][] = [
      [-0.69, 0.44, -0.84],
      [0.69, 0.44, -0.84],
      [-0.73, 0.46, 0.78],
      [0.73, 0.46, 0.78],
    ];
    for (const [fx, fy, fz] of fenders) {
      const f = new THREE.Mesh(fenderGeo, primaryPaint);
      f.rotation.z = Math.PI / 2;
      f.position.set(fx, fy, fz);
      f.castShadow = true;
      bodyGroup.add(f);
    }

    // Twin brushed titanium-gold armor stripes along hood & rear deck
    for (const sx of [-0.24, 0.24]) {
      const hoodStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.03, 1.15)), accentMat);
      hoodStripe.position.set(sx, 0.82, -0.92);
      hoodStripe.rotation.x = 0.08;
      bodyGroup.add(hoodStripe);

      const deckStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.03, 0.65)), accentMat);
      deckStripe.position.set(sx, 0.85, 0.98);
      bodyGroup.add(deckStripe);

      const tailStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.36, 0.04)), accentMat);
      tailStripe.position.set(sx, 0.57, 1.42);
      bodyGroup.add(tailStripe);
    }

    // Iconic Glowing Arc-Reactor Core inlaid on the hood & rear deck!
    const arcRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.16, 0.035, 10, 24)), energyCoreMat);
    arcRing.rotation.x = Math.PI / 2 + 0.08;
    arcRing.position.set(0, 0.84, -0.96);
    bodyGroup.add(arcRing);

    const rearArc = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 18)), energyCoreMat);
    rearArc.rotation.x = Math.PI / 2;
    rearArc.position.set(0, 0.62, 1.43);
    bodyGroup.add(rearArc);

    // Carbon lip spoiler with gold end caps
    const lip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.38, 0.06, 0.24)), carbonMat);
    lip.position.set(0, 0.88, 1.24);
    lip.rotation.x = 0.16;
    bodyGroup.add(lip);
  } else if (vehicleId === 'buggy') {
    // 1B. Quantum Wasp (Obsidian-Violet + Brushed Gold + Glowing Cyan Pym Energy Blades)
    const buggyGeo = trackGeo(
      createSculptedProfileGeometry(
        [
          [-1.68, 0.38],
          [-1.18, 0.64],
          [-0.45, 0.82],
          [0.58, 0.84],
          [1.22, 0.72],
          [1.36, 0.44],
          [-1.4, 0.34],
        ],
        1.04,
        0.075,
      ),
    );
    const tub = new THREE.Mesh(buggyGeo, primaryPaint);
    tub.castShadow = true;
    tub.receiveShadow = true;
    bodyGroup.add(tub);

    const carbonHood = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.05, 1.55)), carbonMat);
    carbonHood.position.set(0, 0.86, -0.6);
    carbonHood.rotation.x = 0.12;
    bodyGroup.add(carbonHood);

    // Glowing Quantum Cyan energy spine strip
    const spine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.04, 1.38)), energyCoreMat);
    spine.position.set(0, 0.89, -0.62);
    spine.rotation.x = 0.12;
    bodyGroup.add(spine);

    // Tubular gold-carbon roll cage roof bars
    const cageGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.048, 1.42, 10));
    for (const sx of [-0.46, 0.46]) {
      const pillar = new THREE.Mesh(cageGeo, accentMat);
      pillar.rotation.x = Math.PI / 2 - 0.14;
      pillar.position.set(sx, 1.22, 0.18);
      bodyGroup.add(pillar);
    }
    const crossBar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.94, 8)), accentMat);
    crossBar.rotation.z = Math.PI / 2;
    crossBar.position.set(0, 1.32, 0.78);
    bodyGroup.add(crossBar);

    // Dual-element Carbon + Glowing Quantum-Edge Wing
    const wingBlade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.76, 0.08, 0.48)), carbonMat);
    wingBlade.position.set(0, 1.42, 1.22);
    wingBlade.rotation.x = 0.22;
    wingBlade.castShadow = true;
    bodyGroup.add(wingBlade);

    const wingEdge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.74, 0.035, 0.06)), energyCoreMat);
    wingEdge.position.set(0, 1.48, 1.44);
    bodyGroup.add(wingEdge);

    for (const sx of [-0.54, 0.54]) {
      const strut = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.65, 0.24)), accentMat);
      strut.position.set(sx, 1.08, 1.14);
      bodyGroup.add(strut);
      const endplate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.38, 0.58)), primaryPaint);
      endplate.position.set(sx * 1.55, 1.42, 1.22);
      bodyGroup.add(endplate);
    }
  } else {
    // 1C. Vibranium Rhino (Stealth Obsidian Armor + Glowing Kinetic Purple Energy Veins)
    const truckGeo = trackGeo(
      createSculptedProfileGeometry(
        [
          [-1.56, 0.64],
          [-1.52, 1.12],
          [-0.62, 1.18],
          [-0.36, 1.66],
          [0.54, 1.66],
          [0.64, 1.16],
          [1.42, 1.16],
          [1.44, 0.64],
        ],
        1.42,
        0.085,
      ),
    );
    const cab = new THREE.Mesh(truckGeo, primaryPaint);
    cab.castShadow = true;
    cab.receiveShadow = true;
    bodyGroup.add(cab);

    const glassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x0b0e1a,
        roughness: 0.06,
        metalness: 0.25,
        clearcoat: 1.0,
        envMapIntensity: 2.0,
      }),
    );
    const windshield = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.36, 0.42, 0.96)), glassMat);
    windshield.position.set(0, 1.44, 0.08);
    bodyGroup.add(windshield);

    // Glowing Kinetic Vibranium energy vein trim along both sides!
    const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.64, 0.09, 2.75)), energyCoreMat);
    trim.position.set(0, 0.88, -0.04);
    bodyGroup.add(trim);

    const scoop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.14, 0.68)), carbonMat);
    scoop.position.set(0, 1.26, -1.04);
    bodyGroup.add(scoop);

    // Roof plasma floodlight rack
    const lightBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.16, 0.08, 0.1)), chromeMat);
    lightBar.position.set(0, 1.78, -0.32);
    bodyGroup.add(lightBar);
    for (const lx of [-0.38, 0, 0.38]) {
      const lamp = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 12)), energyCoreMat);
      lamp.rotation.x = Math.PI / 2;
      lamp.position.set(lx, 1.82, -0.35);
      bodyGroup.add(lamp);
    }

    const bullBar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.46, 0.065, 10, 18, Math.PI)), chromeMat);
    bullBar.position.set(0, 0.74, -1.62);
    bullBar.scale.set(1.45, 0.9, 1);
    bodyGroup.add(bullBar);

    // Rear Wakandan Kinetic Vibranium lightbar, core emblem & armored diffuser visible from chase cam
    const rearLightBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.38, 0.09, 0.08)), energyCoreMat);
    rearLightBar.position.set(0, 1.02, 1.44);
    bodyGroup.add(rearLightBar);

    const rearCoreBadge = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.09, 6)), energyCoreMat);
    rearCoreBadge.rotation.x = Math.PI / 2;
    rearCoreBadge.position.set(0, 0.84, 1.44);
    bodyGroup.add(rearCoreBadge);

    const rearDiffuser = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.24, 0.18, 0.16)), chromeMat);
    rearDiffuser.position.set(0, 0.56, 1.42);
    bodyGroup.add(rearDiffuser);
  }

  // 2. Cockpit & Hero Helmet Driver (Roadster & Buggy)
  if (vehicleId !== 'monster') {
    const seatBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.88, 0.44, 0.22)), seatMat);
    seatBack.position.set(0, 0.84 + rideLift, 0.42);
    seatBack.rotation.x = -0.18;
    bodyGroup.add(seatBack);

    const windshieldFrame = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.4, 0.04, 10, 18, Math.PI)), chromeMat);
    windshieldFrame.position.set(0, 0.78 + rideLift, -0.35);
    windshieldFrame.scale.set(1.2, 0.72, 1);
    bodyGroup.add(windshieldFrame);

    const driverTorso = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.19, 0.25, 0.36, 12)), carbonMat);
    driverTorso.position.set(0, 0.95 + rideLift, 0.14);
    bodyGroup.add(driverTorso);

    const helmet = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.26, 18, 14)), helmetMat);
    helmet.position.set(0, 1.26 + rideLift, 0.12);
    helmet.castShadow = true;
    bodyGroup.add(helmet);

    // Glowing hero helmet visor!
    const visor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.09, 0.18)), energyCoreMat);
    visor.position.set(0, 1.27 + rideLift, -0.05);
    bodyGroup.add(visor);

    const rollBar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.34, 0.045, 10, 18, Math.PI)), chromeMat);
    rollBar.position.set(0, 0.84 + rideLift, 0.55);
    bodyGroup.add(rollBar);
  }

  // 3. Machined Chrome Bumpers, HDR Headlights, Taillights & Subtle Headlight Cones
  const bumperGeo = trackGeo(new THREE.CylinderGeometry(0.062, 0.062, 1.52, 12));
  const frontBumper = new THREE.Mesh(bumperGeo, chromeMat);
  frontBumper.rotation.z = Math.PI / 2;
  frontBumper.position.set(0, 0.38 + rideLift, -1.68);
  bodyGroup.add(frontBumper);

  const rearBumper = new THREE.Mesh(bumperGeo, chromeMat);
  rearBumper.rotation.z = Math.PI / 2;
  rearBumper.position.set(0, 0.38 + rideLift, 1.44);
  bodyGroup.add(rearBumper);

  const lampGeo = trackGeo(new THREE.SphereGeometry(0.115, 12, 10));
  const beamGeo = trackGeo(new THREE.ConeGeometry(0.9, 5.8, 12, 1, true));
  beamGeo.rotateX(Math.PI / 2);

  for (const sx of [-0.48, 0.48]) {
    const head = new THREE.Mesh(lampGeo, headlightMat);
    head.position.set(sx, 0.62 + rideLift, -1.64);
    bodyGroup.add(head);

    const tail = new THREE.Mesh(lampGeo, redAccentMat);
    tail.position.set(sx, 0.66 + rideLift, 1.38);
    tail.scale.set(1.15, 0.8, 0.5);
    bodyGroup.add(tail);
  }

  const headlightBeamLeft = new THREE.Mesh(beamGeo, headlightConeMat);
  headlightBeamLeft.position.set(-0.48, 0.52 + rideLift, -4.5);
  bodyGroup.add(headlightBeamLeft);

  const headlightBeamRight = new THREE.Mesh(beamGeo, headlightConeMat);
  headlightBeamRight.position.set(0.48, 0.52 + rideLift, -4.5);
  bodyGroup.add(headlightBeamRight);

  // 4. Dual Exposed Side Repulsor Exhausts & Dynamic Ground Boost PointLight
  const exhaustGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.088, 1.18, 12));
  const tipGeo = trackGeo(new THREE.CylinderGeometry(0.098, 0.078, 0.2, 12));
  const boostGlowGeo = trackGeo(new THREE.ConeGeometry(0.22, 1.35, 10));
  const exX = vehicleId === 'buggy' ? 0.68 : 0.86;

  for (const sx of [-exX, exX]) {
    const pipe = new THREE.Mesh(exhaustGeo, exhaustDarkMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(sx, 0.46 + rideLift, 0.12);
    bodyGroup.add(pipe);

    const tip = new THREE.Mesh(tipGeo, chromeMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(sx, 0.46 + rideLift, 0.76);
    bodyGroup.add(tip);
  }

  const boostGlowLeft = new THREE.Mesh(boostGlowGeo, boostFlameMat);
  boostGlowLeft.rotation.x = Math.PI / 2;
  boostGlowLeft.position.set(-exX, 0.46 + rideLift, 1.42);
  bodyGroup.add(boostGlowLeft);

  const boostGlowRight = new THREE.Mesh(boostGlowGeo, boostFlameMat);
  boostGlowRight.rotation.x = Math.PI / 2;
  boostGlowRight.position.set(exX, 0.46 + rideLift, 1.42);
  bodyGroup.add(boostGlowRight);

  // Dynamic underbody & repulsor PointLight illuminates obsidian & Bifrost road beneath the car!
  const boostLight = new THREE.PointLight(energyHex, 1.6, 13, 1.5);
  boostLight.position.set(0, 0.8 + rideLift, 0.4);
  bodyGroup.add(boostLight);

  // 5. Swaying Rear-Right RC Antenna + Glowing Energy Beacon
  const antennaPivot = new THREE.Group();
  antennaPivot.position.set(0.62, 0.82 + rideLift, 1.08);
  bodyGroup.add(antennaPivot);

  const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.028, 1.45, 8)), chromeMat);
  mast.position.set(0, 0.72, 0);
  antennaPivot.add(mast);

  const bobble = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.105, 14, 12)), energyCoreMat);
  bobble.position.set(0, 1.45, 0);
  antennaPivot.add(bobble);

  // 6. Independent 4-Wheel Articulated Suspension, Coiled Shocks & Knobby Treaded Wheels
  const wheelScale = vehicleId === 'monster' ? 1.38 : vehicleId === 'buggy' ? 1.08 : 1.0;
  const frontRadius = 0.36 * wheelScale;
  const rearRadius = 0.39 * wheelScale;
  const wheelWidth = 0.35 * (vehicleId === 'monster' ? 1.34 : 1.0);

  const tireGeo = trackGeo(new THREE.CylinderGeometry(frontRadius, frontRadius, wheelWidth, 24));
  tireGeo.rotateZ(Math.PI / 2);
  const rearTireGeo = trackGeo(new THREE.CylinderGeometry(rearRadius, rearRadius, wheelWidth * 1.08, 24));
  rearTireGeo.rotateZ(Math.PI / 2);
  const rimGeo = trackGeo(new THREE.CylinderGeometry(frontRadius * 0.58, frontRadius * 0.58, wheelWidth + 0.025, 16));
  rimGeo.rotateZ(Math.PI / 2);
  const rotorGeo = trackGeo(new THREE.CylinderGeometry(frontRadius * 0.44, frontRadius * 0.44, 0.06, 14));
  rotorGeo.rotateZ(Math.PI / 2);
  const caliperGeo = trackGeo(new THREE.BoxGeometry(0.1, frontRadius * 0.38, frontRadius * 0.28));
  const spokeGeo = trackGeo(new THREE.BoxGeometry(wheelWidth + 0.04, frontRadius * 0.86, 0.075));
  const armGeo = trackGeo(new THREE.BoxGeometry(0.64, 0.085, 0.17));
  const shockRodGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.46, 8));
  const coilRingGeo = trackGeo(new THREE.TorusGeometry(0.068, 0.018, 6, 12));
  coilRingGeo.rotateX(Math.PI / 2);

  const createWheelVisual = (isRear: boolean): THREE.Group => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(isRear ? rearTireGeo : tireGeo, rubberTireMat);
    tire.castShadow = true;
    wg.add(tire);
    const rim = new THREE.Mesh(rimGeo, chromeMat);
    wg.add(rim);
    for (let s = 0; s < 3; s++) {
      const sp = new THREE.Mesh(spokeGeo, accentMat);
      sp.rotation.x = (s * Math.PI) / 3;
      wg.add(sp);
    }
    return wg;
  };

  const trackW = vehicleId === 'monster' ? 1.04 : vehicleId === 'buggy' ? 0.94 : 0.84;
  const frontZ = -0.84;
  const rearZ = 0.8;

  const flHub = new THREE.Group();
  flHub.position.set(-trackW, frontRadius, frontZ);
  const frontLeftPivot = new THREE.Group();
  const flWheel = createWheelVisual(false);
  frontLeftPivot.add(flWheel);
  const flRotor = new THREE.Mesh(rotorGeo, chromeMat);
  flRotor.position.x = wheelWidth * 0.38;
  frontLeftPivot.add(flRotor);
  const flCal = new THREE.Mesh(caliperGeo, brakeCaliperMat);
  flCal.position.set(wheelWidth * 0.42, 0.06, -0.08);
  frontLeftPivot.add(flCal);
  flHub.add(frontLeftPivot);
  root.add(flHub);

  const frHub = new THREE.Group();
  frHub.position.set(trackW, frontRadius, frontZ);
  const frontRightPivot = new THREE.Group();
  const frWheel = createWheelVisual(false);
  frontRightPivot.add(frWheel);
  const frRotor = new THREE.Mesh(rotorGeo, chromeMat);
  frRotor.position.x = -wheelWidth * 0.38;
  frontRightPivot.add(frRotor);
  const frCal = new THREE.Mesh(caliperGeo, brakeCaliperMat);
  frCal.position.set(-wheelWidth * 0.42, 0.06, -0.08);
  frontRightPivot.add(frCal);
  frHub.add(frontRightPivot);
  root.add(frHub);

  const rlHub = new THREE.Group();
  rlHub.position.set(-trackW - 0.04, rearRadius, rearZ);
  const rlWheel = createWheelVisual(true);
  rlHub.add(rlWheel);
  root.add(rlHub);

  const rrHub = new THREE.Group();
  rrHub.position.set(trackW + 0.04, rearRadius, rearZ);
  const rrWheel = createWheelVisual(true);
  rrHub.add(rrWheel);
  root.add(rrHub);

  const armSpecs: [number, number, number][] = [
    [-trackW * 0.56, frontRadius + 0.04, frontZ],
    [trackW * 0.56, frontRadius + 0.04, frontZ],
    [-trackW * 0.56, rearRadius + 0.04, rearZ],
    [trackW * 0.56, rearRadius + 0.04, rearZ],
  ];
  const arms: THREE.Mesh[] = [];
  for (const [ax, ay, az] of armSpecs) {
    const arm = new THREE.Mesh(armGeo, suspensionArmMat);
    arm.position.set(ax, ay, az);
    root.add(arm);
    arms.push(arm);

    const shockGroup = new THREE.Group();
    shockGroup.position.set(ax * 1.12, ay + 0.25, az);
    shockGroup.rotation.z = ax < 0 ? -0.34 : 0.34;
    shockGroup.add(new THREE.Mesh(shockRodGeo, chromeMat));
    for (let c = -2; c <= 2; c++) {
      const coil = new THREE.Mesh(coilRingGeo, coilShockMat);
      coil.position.y = c * 0.07;
      shockGroup.add(coil);
    }
    bodyGroup.add(shockGroup);
  }

  // 7. Grounded Contact Shadow Disc
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(2.9 * wheelScale, 3.9));
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
    }),
  );
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.position.set(0, 0.03, 0);
  root.add(contactShadow);

  // 8. Respawn Invulnerability Dimensional Shield Ring
  const haloGeo = trackGeo(new THREE.TorusGeometry(1.58, 0.065, 10, 32));
  haloGeo.rotateX(Math.PI / 2);
  const haloMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x38e8ff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
  );
  const respawnHalo = new THREE.Mesh(haloGeo, haloMat);
  respawnHalo.position.set(0, 0.65, 0);
  root.add(respawnHalo);

  return {
    vehicleId,
    root,
    bodyGroup,
    frontLeftPivot,
    frontRightPivot,
    wheelHubs: [flHub, frHub, rlHub, rrHub],
    wheelBaseY: [frontRadius, frontRadius, rearRadius, rearRadius],
    suspensionArms: [arms[0], arms[1], arms[2], arms[3]],
    wheels: [flWheel, frWheel, rlWheel, rrWheel],
    antennaPivot,
    contactShadow,
    boostGlowLeft,
    boostGlowRight,
    boostLight,
    headlightBeamLeft,
    headlightBeamRight,
    respawnHalo,
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
