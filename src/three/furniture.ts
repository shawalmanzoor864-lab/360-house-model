import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { HouseMaterials } from './materials';

function castAndReceive(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

/**
 * Generates a realistic, soft, plump pillow geometry with rounded rectangular
 * corners, puffy center crown, and gently pinched perimeter seams.
 */
function createPlumpPillowGeometry(
  width: number,
  thickness: number,
  depth: number
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 28, 20);
  const pos = geo.attributes.position;
  const hw = width * 0.5;
  const hh = thickness * 0.5;
  const hd = depth * 0.5;

  for (let i = 0; i < pos.count; i++) {
    const sx = pos.getX(i);
    const sy = pos.getY(i);
    const sz = pos.getZ(i);

    const rXZ = Math.hypot(sx, sz);
    let px = sx;
    let pz = sz;

    if (rXZ > 1e-5) {
      // Morph circular cross-section into a soft rounded-corner pillow silhouette
      const pNorm = Math.pow(Math.pow(Math.abs(sx), 3.4) + Math.pow(Math.abs(sz), 3.4), 1 / 3.4);
      const squircle = THREE.MathUtils.lerp(1, rXZ / pNorm, 0.78);
      px = sx * squircle;
      pz = sz * squircle;
    }

    // Plump crown in the center, subtly pinched near the outer stitched seam
    const edgeFactor = Math.min(1, rXZ);
    const puff = 1 + 0.16 * (1 - edgeFactor * edgeFactor) - 0.18 * Math.pow(edgeFactor, 4);
    const py = sy * puff;

    pos.setXYZ(i, px * hw, py * hh, pz * hd);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted modern sedan (3.44 m long x 1.60 m wide) built from beveled
 * ExtrudeGeometry side silhouettes, tinted glass greenhouse, 5-spoke wheels,
 * and smooth wraparound lighting details.
 */
export function createSedanCar(mats: HouseMaterials): THREE.Group {
  const car = new THREE.Group();

  // Contact shadow
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 3.95), mats.contactShadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  car.add(shadow);

  // Lower sculpted body silhouette (drawn in Z-Y, rotated to face +Z)
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-1.58, 0.28);
  bodyShape.quadraticCurveTo(-1.66, 0.48, -1.56, 0.72); // Rear bumper to trunk lip
  bodyShape.lineTo(-1.12, 0.78); // Trunk deck
  bodyShape.quadraticCurveTo(-0.75, 1.18, -0.3, 1.2); // Fastback C-pillar
  bodyShape.lineTo(0.28, 1.2); // Roofline
  bodyShape.quadraticCurveTo(0.62, 1.16, 0.88, 0.82); // Raked windshield
  bodyShape.quadraticCurveTo(1.34, 0.76, 1.58, 0.58); // Aerodynamic hood slope
  bodyShape.quadraticCurveTo(1.66, 0.4, 1.56, 0.26); // Front nose & bumper
  bodyShape.lineTo(-1.58, 0.28);

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.44,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 5,
    curveSegments: 16,
  });
  bodyGeo.translate(0, 0, -0.72);
  bodyGeo.rotateY(-Math.PI / 2);

  const bodyMesh = new THREE.Mesh(bodyGeo, mats.carBody);
  car.add(bodyMesh);

  // Tinted wrap-around glass greenhouse (slightly proud of pillars for clean window read)
  const glassShape = new THREE.Shape();
  glassShape.moveTo(-1.12, 0.81);
  glassShape.quadraticCurveTo(-0.72, 1.15, -0.28, 1.165);
  glassShape.lineTo(0.26, 1.165);
  glassShape.quadraticCurveTo(0.6, 1.13, 0.86, 0.82);
  glassShape.lineTo(-1.12, 0.81);

  const glassGeo = new THREE.ExtrudeGeometry(glassShape, {
    depth: 1.36,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.025,
    bevelSegments: 4,
    curveSegments: 14,
  });
  glassGeo.translate(0, 0, -0.68);
  glassGeo.rotateY(-Math.PI / 2);
  const glassMesh = new THREE.Mesh(glassGeo, mats.carGlass);
  car.add(glassMesh);

  // Smooth painted roof cap over the glasshouse
  const roofCap = new THREE.Mesh(
    new RoundedBoxGeometry(1.24, 0.055, 0.82, 4, 0.022),
    mats.carBody
  );
  roofCap.position.set(0, 1.245, -0.02);
  car.add(roofCap);

  // Smooth front & rear lower valence bumpers
  const frontLip = new THREE.Mesh(
    new RoundedBoxGeometry(1.52, 0.1, 0.16, 4, 0.04),
    mats.darkMetal
  );
  frontLip.position.set(0, 0.25, 1.56);
  car.add(frontLip);

  const rearDiffuser = new THREE.Mesh(
    new RoundedBoxGeometry(1.48, 0.11, 0.14, 4, 0.04),
    mats.darkMetal
  );
  rearDiffuser.position.set(0, 0.26, -1.56);
  car.add(rearDiffuser);

  // Front grille
  const grille = new THREE.Mesh(
    new RoundedBoxGeometry(0.92, 0.19, 0.08, 3, 0.03),
    mats.darkMetal
  );
  grille.position.set(0, 0.42, 1.61);
  car.add(grille);

  // Full-width sleek red LED rear lightbar
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    emissive: 0xef4444,
    emissiveIntensity: 0.75,
    roughness: 0.25,
  });
  const tailBar = new THREE.Mesh(
    new RoundedBoxGeometry(1.36, 0.06, 0.06, 3, 0.02),
    tailMat
  );
  tailBar.position.set(0, 0.64, -1.61);
  car.add(tailBar);

  // Sculpted headlights, side mirrors, door handles, dual chrome exhausts
  for (const sx of [-1, 1]) {
    const hl = new THREE.Mesh(
      new RoundedBoxGeometry(0.32, 0.085, 0.1, 3, 0.03),
      mats.coolEmissive
    );
    hl.position.set(sx * 0.56, 0.54, 1.58);
    hl.rotation.y = sx * -0.18;
    car.add(hl);

    const mirrorArm = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.1, 10), mats.darkMetal);
    mirrorArm.position.set(sx * 0.8, 0.81, 0.5);
    mirrorArm.rotation.z = sx * -0.8;
    car.add(mirrorArm);

    const mirrorCap = new THREE.Mesh(
      new RoundedBoxGeometry(0.14, 0.08, 0.11, 3, 0.03),
      mats.carBody
    );
    mirrorCap.position.set(sx * 0.86, 0.84, 0.49);
    car.add(mirrorCap);

    const handle = new THREE.Mesh(
      new RoundedBoxGeometry(0.025, 0.028, 0.14, 2, 0.008),
      mats.chrome
    );
    handle.position.set(sx * 0.805, 0.67, 0.08);
    car.add(handle);

    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.09, 14), mats.chrome);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(sx * 0.46, 0.24, -1.63);
    car.add(exhaust);
  }

  // 4 Realistic multi-part wheels (rounded shoulder tire + 5-spoke alloy rim)
  const tireCoreGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.18, 24);
  tireCoreGeo.rotateZ(Math.PI / 2);
  const tireTreadGeo = new THREE.TorusGeometry(0.235, 0.052, 12, 24);
  tireTreadGeo.rotateY(Math.PI / 2);
  const rimDiskGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.19, 20);
  rimDiskGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.215, 14);
  hubGeo.rotateZ(Math.PI / 2);

  const wheelPositions: [number, number, number][] = [
    [-0.77, 0.285, 1.06],
    [0.77, 0.285, 1.06],
    [-0.77, 0.285, -1.04],
    [0.77, 0.285, -1.04],
  ];

  for (const [wx, wy, wz] of wheelPositions) {
    const wheel = new THREE.Group();
    wheel.position.set(wx, wy, wz);

    wheel.add(new THREE.Mesh(tireCoreGeo, mats.tireRubber));
    wheel.add(new THREE.Mesh(tireTreadGeo, mats.tireRubber));
    wheel.add(new THREE.Mesh(rimDiskGeo, mats.darkMetal));
    wheel.add(new THREE.Mesh(hubGeo, mats.chrome));

    // 5 metallic alloy spokes
    const sideSign = wx < 0 ? -1 : 1;
    for (let s = 0; s < 5; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.17, 0.024), mats.chrome);
      const ang = (s * Math.PI * 2) / 5;
      spoke.position.set(sideSign * 0.095, Math.cos(ang) * 0.08, Math.sin(ang) * 0.08);
      spoke.rotation.x = ang;
      wheel.add(spoke);
    }

    // Subtle wheel-well arch flare on body
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(0.325, 0.035, 10, 20, Math.PI),
      mats.darkMetal
    );
    arch.rotation.y = Math.PI / 2;
    arch.position.set(sideSign * 0.02, 0.01, 0);
    wheel.add(arch);

    car.add(wheel);
  }

  castAndReceive(car, true, true);
  return car;
}

export function createSofa(mats: HouseMaterials, width = 1.68): THREE.Group {
  const g = new THREE.Group();
  const depth = 0.76;

  const base = new THREE.Mesh(
    new RoundedBoxGeometry(width, 0.14, depth, 4, 0.025),
    mats.woodWalnut
  );
  base.position.y = 0.12;
  g.add(base);

  for (const lx of [-width / 2 + 0.09, width / 2 - 0.09]) {
    for (const lz of [-depth / 2 + 0.08, depth / 2 - 0.08]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.017, 0.085, 14), mats.darkMetal);
      leg.position.set(lx, 0.042, lz);
      g.add(leg);
    }
  }

  const segW = (width - 0.24) / 3;
  for (let i = 0; i < 3; i++) {
    const seat = new THREE.Mesh(
      new RoundedBoxGeometry(segW - 0.016, 0.17, 0.64, 4, 0.045),
      mats.fabricSofa
    );
    seat.position.set(-width / 2 + 0.12 + segW / 2 + i * segW, 0.275, 0.04);
    g.add(seat);

    const back = new THREE.Mesh(
      new RoundedBoxGeometry(segW - 0.016, 0.39, 0.18, 4, 0.048),
      mats.fabricSofa
    );
    back.position.set(-width / 2 + 0.12 + segW / 2 + i * segW, 0.525, -0.25);
    back.rotation.x = -0.1;
    g.add(back);
  }

  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(
      new RoundedBoxGeometry(0.14, 0.44, depth, 4, 0.052),
      mats.fabricSofa
    );
    arm.position.set(sx * (width / 2 - 0.065), 0.37, 0);
    g.add(arm);
  }

  const pillowColors = [mats.accentTerracotta, mats.fabricBedWhite, mats.accentTeal];
  const pillowGeo = createPlumpPillowGeometry(0.32, 0.12, 0.3);
  [-width * 0.29, 0, width * 0.29].forEach((px, i) => {
    const p = new THREE.Mesh(pillowGeo, pillowColors[i]);
    p.position.set(px, 0.47, -0.12);
    p.rotation.x = Math.PI / 2 - 0.24;
    p.rotation.z = (i - 1) * 0.14;
    g.add(p);
  });

  castAndReceive(g, true, true);
  return g;
}

export function createTvConsoleUnit(mats: HouseMaterials): THREE.Group {
  const g = new THREE.Group();

  const slatWall = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.45, 0.045), mats.flutedWood);
  slatWall.position.set(0, 1.32, -0.16);
  g.add(slatWall);

  const consoleBox = new THREE.Mesh(
    new RoundedBoxGeometry(1.48, 0.3, 0.32, 3, 0.022),
    mats.woodWalnut
  );
  consoleBox.position.set(0, 0.4, 0);
  g.add(consoleBox);

  const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.72, 0.04), mats.darkMetal);
  bezel.position.set(0, 1.24, -0.11);
  g.add(bezel);

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.66), mats.tvScreen);
  screen.position.set(0, 1.24, -0.088);
  g.add(screen);

  castAndReceive(g, true, true);
  return g;
}

/**
 * Cleanly proportioned Queen Bed + 2 compact nightstands (total width 2.38 m, length 1.98 m)
 */
export function createBedEnsemble(
  mats: HouseMaterials,
  throwMat: THREE.Material = mats.fabricBedNavy
): THREE.Group {
  const g = new THREE.Group();

  const headboard = new THREE.Mesh(
    new RoundedBoxGeometry(1.66, 1.08, 0.11, 4, 0.038),
    mats.fabricHeadboard
  );
  headboard.position.set(0, 0.6, -0.94);
  g.add(headboard);

  const frame = new THREE.Mesh(
    new RoundedBoxGeometry(1.58, 0.22, 1.92, 4, 0.028),
    mats.woodWalnut
  );
  frame.position.set(0, 0.16, 0.04);
  g.add(frame);

  const mattress = new THREE.Mesh(
    new RoundedBoxGeometry(1.48, 0.21, 1.82, 4, 0.048),
    mats.fabricBedWhite
  );
  mattress.position.set(0, 0.36, 0.05);
  g.add(mattress);

  const duvet = new THREE.Mesh(
    new RoundedBoxGeometry(1.52, 0.12, 1.32, 4, 0.042),
    mats.fabricBedWhite
  );
  duvet.position.set(0, 0.45, 0.28);
  g.add(duvet);

  const runner = new THREE.Mesh(
    new RoundedBoxGeometry(1.54, 0.06, 0.42, 3, 0.022),
    throwMat
  );
  runner.position.set(0, 0.5, 0.64);
  g.add(runner);

  const sleepPillowGeo = createPlumpPillowGeometry(0.58, 0.15, 0.38);
  const accentPillowGeo = createPlumpPillowGeometry(0.42, 0.12, 0.28);
  for (const px of [-0.36, 0.36]) {
    const pillow = new THREE.Mesh(sleepPillowGeo, mats.fabricBedWhite);
    pillow.position.set(px, 0.52, -0.68);
    pillow.rotation.x = 0.2;
    g.add(pillow);

    const accentPillow = new THREE.Mesh(accentPillowGeo, throwMat);
    accentPillow.position.set(px * 0.92, 0.55, -0.5);
    accentPillow.rotation.x = 0.42;
    g.add(accentPillow);
  }

  for (const nx of [-1.02, 1.02]) {
    const stand = new THREE.Mesh(
      new RoundedBoxGeometry(0.38, 0.44, 0.38, 3, 0.02),
      mats.woodWalnut
    );
    stand.position.set(nx, 0.22, -0.78);
    g.add(stand);

    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.14, 14), mats.brass);
    lampBase.position.set(nx, 0.51, -0.78);
    g.add(lampBase);

    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.16, 18), mats.warmEmissive);
    shade.position.set(nx, 0.65, -0.78);
    g.add(shade);
  }

  castAndReceive(g, true, true);
  return g;
}

export function createWardrobe(mats: HouseMaterials, width = 1.55): THREE.Group {
  const g = new THREE.Group();
  const h = 2.34;
  const d = 0.52;

  const carcass = new THREE.Mesh(new THREE.BoxGeometry(width, h, d), mats.woodWalnut);
  carcass.position.y = h / 2;
  g.add(carcass);

  const doorW = (width - 0.06) / 4;
  const doorMats = [mats.woodOak, mats.cabinetNavy, mats.fabricBedWhite, mats.woodOak];
  for (let i = 0; i < 4; i++) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.015, h - 0.08, 0.03), doorMats[i]);
    door.position.set(-width / 2 + 0.03 + doorW / 2 + i * doorW, h / 2, d / 2 + 0.015);
    g.add(door);

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.32, 0.024), mats.brass);
    handle.position.set(
      -width / 2 + 0.03 + doorW / 2 + i * doorW + (i % 2 === 0 ? doorW * 0.35 : -doorW * 0.35),
      1.15,
      d / 2 + 0.038
    );
    g.add(handle);
  }

  castAndReceive(g, true, true);
  return g;
}

export function createKitchenCounterAndHood(
  mats: HouseMaterials,
  upperMat: THREE.Material,
  length = 1.75
): THREE.Group {
  const g = new THREE.Group();

  const base = new THREE.Mesh(new THREE.BoxGeometry(length, 0.86, 0.58), mats.cabinetSage);
  base.position.set(0, 0.43, 0);
  g.add(base);

  const counter = new THREE.Mesh(new THREE.BoxGeometry(length + 0.04, 0.05, 0.62), mats.counterMarble);
  counter.position.set(0, 0.885, 0.01);
  g.add(counter);

  const cooktop = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.02, 0.44), mats.darkMetal);
  cooktop.position.set(-length * 0.22, 0.92, 0);
  g.add(cooktop);

  for (const bx of [-0.14, 0.14]) {
    for (const bz of [-0.1, 0.1]) {
      const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 12), mats.chrome);
      burner.position.set(-length * 0.22 + bx, 0.935, bz);
      g.add(burner);
    }
  }

  const hoodCone = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.42, 0.42, 4), mats.chrome);
  hoodCone.rotation.y = Math.PI / 4;
  hoodCone.position.set(-length * 0.22, 1.85, -0.02);
  g.add(hoodCone);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.88, 0.22), mats.chrome);
  chimney.position.set(-length * 0.22, 2.48, -0.13);
  g.add(chimney);

  const sink = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.4), mats.chrome);
  sink.position.set(length * 0.24, 0.915, 0);
  g.add(sink);

  const faucetStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.24, 10), mats.chrome);
  faucetStem.position.set(length * 0.24, 1.04, -0.18);
  g.add(faucetStem);

  const upperCab = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.8, 0.34), upperMat);
  upperCab.position.set(length * 0.24, 2.02, -0.12);
  g.add(upperCab);

  castAndReceive(g, true, true);
  return g;
}

export function createRefrigeratorAndTallPantry(
  mats: HouseMaterials,
  pantryMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();

  const pantry = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.38, 0.56), pantryMat);
  pantry.position.set(-0.4, 1.19, 0);
  g.add(pantry);

  const fridge = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.88, 0.6), mats.chrome);
  fridge.position.set(0.3, 0.94, 0);
  g.add(fridge);

  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.73, 0.015, 0.02), mats.darkMetal);
  seam.position.set(0.3, 1.24, 0.305);
  g.add(seam);

  for (const hy of [0.84, 1.54]) {
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.34, 0.03), mats.darkMetal);
    h.position.set(0.02, hy, 0.315);
    g.add(h);
  }

  castAndReceive(g, true, true);
  return g;
}

export function createDiningSet(mats: HouseMaterials): THREE.Group {
  const g = new THREE.Group();

  const top = new THREE.Mesh(
    new RoundedBoxGeometry(1.28, 0.058, 0.8, 5, 0.025),
    mats.diningTableGrey
  );
  top.position.y = 0.75;
  g.add(top);

  const apron = new THREE.Mesh(
    new RoundedBoxGeometry(1.12, 0.036, 0.64, 3, 0.014),
    mats.darkMetal
  );
  apron.position.y = 0.708;
  g.add(apron);

  for (const lx of [-0.53, 0.53]) {
    for (const lz of [-0.29, 0.29]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.016, 0.72, 16), mats.darkMetal);
      leg.position.set(lx, 0.36, lz);
      g.add(leg);
    }
  }

  const chairCoords: [number, number, number][] = [
    [-0.32, 0.49, Math.PI],
    [0.32, 0.49, Math.PI],
    [-0.32, -0.49, 0],
    [0.32, -0.49, 0],
  ];

  const seatGeo = new RoundedBoxGeometry(0.41, 0.065, 0.41, 5, 0.026);
  const backGeo = new RoundedBoxGeometry(0.41, 0.36, 0.06, 5, 0.026);

  for (const [cx, cz, rotY] of chairCoords) {
    const chair = new THREE.Group();
    const seat = new THREE.Mesh(seatGeo, mats.diningChairGrey);
    seat.position.y = 0.44;
    chair.add(seat);

    const back = new THREE.Mesh(backGeo, mats.diningChairGrey);
    back.position.set(0, 0.66, -0.175);
    back.rotation.x = -0.1;
    chair.add(back);

    for (const sx of [-0.14, 0.14]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 12), mats.darkMetal);
      post.position.set(sx, 0.54, -0.17);
      post.rotation.x = -0.1;
      chair.add(post);
    }

    for (const lx of [-0.15, 0.15]) {
      for (const lz of [-0.15, 0.15]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.011, 0.43, 14), mats.darkMetal);
        leg.position.set(lx, 0.215, lz);
        chair.add(leg);
      }
    }
    chair.position.set(cx, 0, cz);
    chair.rotation.y = rotY;
    g.add(chair);
  }

  castAndReceive(g, true, true);
  return g;
}

export function createBathroomSuite(mats: HouseMaterials): THREE.Group {
  const g = new THREE.Group();

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.5, 0.42), mats.woodWalnut);
  cabinet.position.set(0, 0.46, 0);
  g.add(cabinet);

  const counter = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.44), mats.ceramicWhite);
  counter.position.set(0, 0.73, 0);
  g.add(counter);

  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.13, 20), mats.ceramicWhite);
  basin.position.set(0, 0.815, 0.02);
  g.add(basin);

  const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.17, 10), mats.chrome);
  tap.position.set(0, 0.84, -0.13);
  g.add(tap);

  const glowBack = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.9, 0.02), mats.coolEmissive);
  glowBack.position.set(0, 1.5, -0.19);
  g.add(glowBack);

  const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.82, 0.02), mats.mirror);
  mirror.position.set(0, 1.5, -0.175);
  g.add(mirror);

  castAndReceive(g, true, true);
  return g;
}

export function createShowerEnclosure(
  mats: HouseMaterials,
  width = 0.86,
  entrySign: 1 | -1 = 1
): THREE.Group {
  const g = new THREE.Group();
  const depth = 0.96;
  const wallX = -width * 0.5 + 0.025;
  const glassX = width * 0.5 - 0.012;
  const backZ = -entrySign * (depth * 0.5 - 0.02);
  const entryZ = entrySign * (depth * 0.5 - 0.02);

  // 1. Smooth-edged stone/ceramic shower tray + subtle recessed basin floor
  const outerTray = new THREE.Mesh(
    new RoundedBoxGeometry(width, 0.048, depth, 4, 0.022),
    mats.ceramicWhite
  );
  outerTray.position.set(0, 0.024, 0);
  outerTray.castShadow = true;
  outerTray.receiveShadow = true;
  g.add(outerTray);

  const innerFloor = new THREE.Mesh(
    new RoundedBoxGeometry(width - 0.1, 0.018, depth - 0.1, 4, 0.016),
    mats.bathWallLight
  );
  innerFloor.position.set(0, 0.042, 0);
  innerFloor.receiveShadow = true;
  g.add(innerFloor);

  // Rounded front curb edge so wet zone steps smoothly
  const curb = new THREE.Mesh(
    new RoundedBoxGeometry(width - 0.04, 0.036, 0.065, 4, 0.016),
    mats.ceramicWhite
  );
  curb.position.set(0, 0.05, entryZ - entrySign * 0.01);
  curb.castShadow = true;
  curb.receiveShadow = true;
  g.add(curb);

  // Brushed chrome circular drain grate + bevel collar
  const drainRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.058, 0.008, 12, 24),
    mats.chrome
  );
  drainRing.rotation.x = Math.PI / 2;
  drainRing.position.set(-0.04, 0.052, 0);
  g.add(drainRing);

  const drainCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.046, 0.046, 0.008, 22),
    mats.darkMetal
  );
  drainCap.position.set(-0.04, 0.051, 0);
  g.add(drainCap);

  // 2. Smooth-edged frameless tempered glass side panel + partial return splash wing
  const sideGlass = new THREE.Mesh(
    new RoundedBoxGeometry(0.022, 2.04, depth - 0.02, 4, 0.009),
    mats.glass
  );
  sideGlass.position.set(glassX, 1.06, 0);
  sideGlass.renderOrder = 3;
  g.add(sideGlass);

  const wingW = Math.min(0.32, width * 0.36);
  const returnWing = new THREE.Mesh(
    new RoundedBoxGeometry(wingW, 2.04, 0.022, 4, 0.009),
    mats.glass
  );
  returnWing.position.set(glassX - wingW * 0.5 + 0.01, 1.06, entryZ);
  returnWing.renderOrder = 3;
  g.add(returnWing);

  // Sleek rounded chrome corner clamps & floor/wall channels
  for (const cy of [0.24, 1.88]) {
    const cornerClamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.065, 16),
      mats.chrome
    );
    cornerClamp.position.set(glassX, cy, entryZ);
    g.add(cornerClamp);
  }

  const sideChannel = new THREE.Mesh(
    new RoundedBoxGeometry(0.028, 2.04, 0.032, 3, 0.01),
    mats.chrome
  );
  sideChannel.position.set(glassX, 1.06, backZ);
  g.add(sideChannel);

  // Overhead horizontal tension stabilizer rod + chrome flanges
  const braceSpan = width - 0.04;
  const topBrace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.011, braceSpan, 14),
    mats.chrome
  );
  topBrace.rotation.z = Math.PI / 2;
  topBrace.position.set(0, 2.02, entryZ - entrySign * 0.14);
  g.add(topBrace);

  const braceFlange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.018, 16),
    mats.chrome
  );
  braceFlange.rotation.z = Math.PI / 2;
  braceFlange.position.set(wallX - 0.01, 2.02, entryZ - entrySign * 0.14);
  g.add(braceFlange);

  // 3. Thermostatic mixer valve + curved TubeGeometry rain shower column
  const mixerBar = new THREE.Mesh(
    new RoundedBoxGeometry(0.055, 0.052, 0.28, 4, 0.02),
    mats.chrome
  );
  mixerBar.position.set(wallX + 0.02, 1.06, 0);
  mixerBar.castShadow = true;
  g.add(mixerBar);

  for (const kz of [-0.12, 0.12]) {
    const knob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.026, 0.048, 20),
      mats.chrome
    );
    knob.rotation.z = Math.PI / 2;
    knob.position.set(wallX + 0.048, 1.06, kz);
    g.add(knob);
  }

  // Smooth gooseneck riser + overhead arch built with TubeGeometry
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(wallX + 0.02, 1.08, 0),
    new THREE.Vector3(wallX + 0.02, 1.98, 0),
    new THREE.Vector3(wallX + 0.08, 2.18, 0),
    new THREE.Vector3(-0.02, 2.18, 0),
    new THREE.Vector3(-0.02, 2.08, 0),
  ]);
  const armGeo = new THREE.TubeGeometry(armCurve, 28, 0.014, 14, false);
  const armMesh = new THREE.Mesh(armGeo, mats.chrome);
  armMesh.castShadow = true;
  g.add(armMesh);

  // Wide ultra-thin circular rainfall showerhead + swivel bell collar
  const swivelBell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.058, 0.032, 24),
    mats.chrome
  );
  swivelBell.position.set(-0.02, 2.075, 0);
  g.add(swivelBell);

  const rainHead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.018, 32),
    mats.chrome
  );
  rainHead.position.set(-0.02, 2.055, 0);
  rainHead.castShadow = true;
  g.add(rainHead);

  const nozzleFace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.132, 0.132, 0.005, 28),
    mats.darkMetal
  );
  nozzleFace.position.set(-0.02, 2.044, 0);
  g.add(nozzleFace);

  // 4. Secondary handheld shower wand + curved flexible hose
  const wandDockZ = entrySign * 0.16;
  const dock = new THREE.Mesh(
    new RoundedBoxGeometry(0.055, 0.036, 0.036, 3, 0.012),
    mats.chrome
  );
  dock.position.set(wallX + 0.022, 1.42, wandDockZ);
  g.add(dock);

  const wandHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.011, 0.18, 16),
    mats.chrome
  );
  wandHandle.position.set(wallX + 0.058, 1.44, wandDockZ);
  wandHandle.rotation.z = -0.22;
  g.add(wandHandle);

  const wandHead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.02, 0.024, 20),
    mats.chrome
  );
  wandHead.position.set(wallX + 0.086, 1.54, wandDockZ);
  wandHead.rotation.z = -0.95;
  g.add(wandHead);

  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(wallX + 0.025, 1.03, 0.04 * entrySign),
    new THREE.Vector3(wallX + 0.05, 0.72, 0.08 * entrySign),
    new THREE.Vector3(wallX + 0.06, 0.88, wandDockZ),
    new THREE.Vector3(wallX + 0.042, 1.35, wandDockZ),
  ]);
  const hoseMesh = new THREE.Mesh(
    new THREE.TubeGeometry(hoseCurve, 22, 0.008, 10, false),
    mats.chrome
  );
  g.add(hoseMesh);

  // 5. Rounded corner caddy shelf with smooth toiletry bottles
  const shelfZ = -entrySign * 0.34;
  const shelf = new THREE.Mesh(
    new RoundedBoxGeometry(0.14, 0.022, 0.24, 4, 0.01),
    mats.ceramicWhite
  );
  shelf.position.set(wallX + 0.06, 1.06, shelfZ);
  shelf.castShadow = true;
  shelf.receiveShadow = true;
  g.add(shelf);

  const bottleGeo = new THREE.CylinderGeometry(0.024, 0.026, 0.12, 16);
  for (const [bz, mat] of [
    [shelfZ - 0.048, mats.cabinetSage],
    [shelfZ + 0.048, mats.accentTerracotta],
  ] as [number, THREE.Material][]) {
    const bottle = new THREE.Mesh(bottleGeo, mat);
    bottle.position.set(wallX + 0.065, 1.13, bz);
    g.add(bottle);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.012, 0.026, 12),
      mats.darkMetal
    );
    cap.position.set(wallX + 0.065, 1.2, bz);
    g.add(cap);
  }

  return g;
}

export function createToilet(mats: HouseMaterials): THREE.Group {
  const g = new THREE.Group();
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.38, 16), mats.ceramicWhite);
  bowl.position.set(0, 0.19, 0.08);
  g.add(bowl);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.045, 0.4), mats.ceramicWhite);
  seat.position.set(0, 0.39, 0.08);
  g.add(seat);

  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.17), mats.ceramicWhite);
  tank.position.set(0, 0.54, -0.16);
  g.add(tank);

  castAndReceive(g, true, true);
  return g;
}

export function createLaundrySet(mats: HouseMaterials): THREE.Group {
  const g = new THREE.Group();

  const washer = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.84, 0.56), mats.ceramicWhite);
  washer.position.set(-0.42, 0.42, 0);
  g.add(washer);

  const drumRing = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.026, 10, 22), mats.darkMetal);
  drumRing.position.set(-0.42, 0.43, 0.285);
  g.add(drumRing);

  const drumGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 18), mats.darkMetal);
  drumGlass.rotation.x = Math.PI / 2;
  drumGlass.position.set(-0.42, 0.43, 0.28);
  g.add(drumGlass);

  const sinkBase = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.52), mats.darkMetal);
  sinkBase.position.set(0.3, 0.4, 0);
  g.add(sinkBase);

  const sinkBowl = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.44), mats.ceramicWhite);
  sinkBowl.position.set(0.3, 0.82, 0);
  g.add(sinkBowl);

  for (const sy of [1.45, 1.88]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.04, 0.26), mats.woodOak);
    shelf.position.set(-0.05, sy, -0.15);
    g.add(shelf);

    const box = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.2), mats.accentBeige);
    box.position.set(sy > 1.6 ? -0.3 : 0.25, sy + 0.12, -0.15);
    g.add(box);
  }

  castAndReceive(g, true, true);
  return g;
}

export function createCeilingFan(mats: HouseMaterials): THREE.Group {
  const fan = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.3, 10), mats.darkMetal);
  rod.position.y = -0.15;
  fan.add(rod);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.09, 16), mats.darkMetal);
  hub.position.y = -0.32;
  fan.add(hub);

  const blades = new THREE.Group();
  blades.position.y = -0.32;
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.014, 0.1), mats.darkMetal);
    blade.position.x = 0.3;
    const arm = new THREE.Group();
    arm.rotation.y = (i * Math.PI * 2) / 3;
    arm.add(blade);
    blades.add(arm);
  }
  blades.name = 'fan-blades';
  fan.add(blades);
  return fan;
}

export function createChandelier(mats: HouseMaterials): THREE.Group {
  const g = new THREE.Group();
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 14), mats.darkMetal);
  g.add(canopy);

  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.38, 8), mats.darkMetal);
  rod.position.y = -0.19;
  g.add(rod);

  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.015, 10, 32), mats.warmEmissive);
  ring1.rotation.x = Math.PI / 2;
  ring1.position.y = -0.38;
  g.add(ring1);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.013, 10, 28), mats.brass);
  ring2.rotation.x = Math.PI / 2 + 0.25;
  ring2.position.y = -0.46;
  g.add(ring2);

  return g;
}

export function createPendantTriplet(mats: HouseMaterials): THREE.Group {
  const g = new THREE.Group();
  [-0.34, 0, 0.34].forEach((px, idx) => {
    const drop = 0.52 + (idx === 1 ? 0.1 : 0);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, drop, 6), mats.darkMetal);
    cord.position.set(px, -drop / 2, 0);
    g.add(cord);

    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.15, 16, 1, true), mats.brass);
    cone.position.set(px, -drop - 0.06, 0);
    g.add(cone);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), mats.warmEmissive);
    bulb.position.set(px, -drop - 0.11, 0);
    g.add(bulb);
  });
  return g;
}

export function createFramedArt(
  mats: HouseMaterials,
  artIndex = 0,
  w = 0.52,
  h = 0.68
): THREE.Group {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.045, h + 0.045, 0.028), mats.darkMetal);
  g.add(frame);

  const canvas = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    mats.artMats[artIndex % mats.artMats.length]
  );
  canvas.position.z = 0.016;
  g.add(canvas);
  return g;
}

export function createCurtains(mats: HouseMaterials, width = 1.65, height = 2.65): THREE.Group {
  const g = new THREE.Group();
  const panelW = 0.34;

  for (const sx of [-1, 1]) {
    const drape = new THREE.Mesh(new THREE.BoxGeometry(panelW, height, 0.05), mats.curtain);
    drape.position.set(sx * (width / 2 - panelW / 2 + 0.08), height / 2, 0);
    g.add(drape);
  }
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, width + 0.32, 10), mats.darkMetal);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, height + 0.03, 0);
  g.add(rod);
  return g;
}

export function createDoorAssembly(
  mats: HouseMaterials,
  width = 0.94,
  height = 2.15,
  swingAngle = 0.95
): THREE.Group {
  const g = new THREE.Group();
  const frameThick = 0.05;

  for (const sx of [-1, 1]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(frameThick, height, 0.16), mats.woodWalnut);
    jamb.position.set(sx * (width / 2 - frameThick / 2), height / 2, 0);
    g.add(jamb);
  }
  const head = new THREE.Mesh(new THREE.BoxGeometry(width, frameThick, 0.16), mats.woodWalnut);
  head.position.set(0, height - frameThick / 2, 0);
  g.add(head);

  const leafPivot = new THREE.Group();
  leafPivot.position.set(-width / 2 + frameThick, 0, 0);
  leafPivot.rotation.y = swingAngle;

  const leafW = width - frameThick * 2;
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, height - frameThick, 0.042), mats.woodOak);
  leaf.position.set(leafW / 2, (height - frameThick) / 2, 0);
  leafPivot.add(leaf);

  const inlay = new THREE.Mesh(new THREE.BoxGeometry(leafW * 0.72, 0.018, 0.048), mats.brass);
  inlay.position.set(leafW / 2, 1.25, 0);
  leafPivot.add(inlay);

  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.085), mats.darkMetal);
  handle.position.set(leafW - 0.1, 1.0, 0);
  leafPivot.add(handle);

  g.add(leafPivot);
  castAndReceive(g, true, true);
  return g;
}
