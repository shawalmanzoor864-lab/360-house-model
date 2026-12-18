import * as THREE from 'three';
import { HOUSE_DIMS } from '../data/houseSpec';
import { HouseMaterials } from './materials';
import {
  createBathroomSuite,
  createBedEnsemble,
  createCeilingFan,
  createChandelier,
  createCurtains,
  createDiningSet,
  createDoorAssembly,
  createFramedArt,
  createKitchenCounterAndHood,
  createLaundrySet,
  createPendantTriplet,
  createRefrigeratorAndTallPantry,
  createSedanCar,
  createShowerEnclosure,
  createSofa,
  createToilet,
  createTvConsoleUnit,
  createWardrobe,
} from './furniture';

export interface WallOpening {
  offset: number;
  width: number;
  bottomY: number;
  topY: number;
  kind: 'door' | 'window' | 'open' | 'glass-door';
  swingAngle?: number;
}

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface HouseColliders {
  ground: ColliderBox[];
  first: ColliderBox[];
  stair: ColliderBox[];
  site: ColliderBox[];
  gate: ColliderBox;
}

export interface BuiltHouse {
  root: THREE.Group;
  siteGroup: THREE.Group;
  groundGroup: THREE.Group;
  firstGroup: THREE.Group;
  roofGroup: THREE.Group;
  gateGroup: THREE.Group;
  groundCeilingMesh: THREE.Mesh;
  interiorLights: THREE.PointLight[];
  exteriorLights: THREE.PointLight[];
  spinners: THREE.Object3D[];
  colliders: HouseColliders;
}

function pushCollider(list: ColliderBox[] | undefined, cx: number, cz: number, w: number, d: number) {
  if (!list) return;
  list.push({
    minX: cx - w * 0.5,
    maxX: cx + w * 0.5,
    minZ: cz - d * 0.5,
    maxZ: cz + d * 0.5,
  });
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  cast = true,
  receive = true
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

function buildSegmentedWall(
  parent: THREE.Object3D,
  mats: HouseMaterials,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  baseY: number,
  height: number,
  thickness: number,
  openings: WallOpening[],
  mat: THREE.Material,
  colliderList?: ColliderBox[]
) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const totalLen = Math.hypot(dx, dz);
  if (totalLen < 0.01) return;
  const isHorizontalX = Math.abs(dx) >= Math.abs(dz);
  const dirX = dx / totalLen;
  const dirZ = dz / totalLen;

  const sorted = [...openings].sort((a, b) => a.offset - b.offset);
  let cursor = 0;

  const placeSpan = (start: number, end: number, yBottom: number, yTop: number, blocksWalk: boolean) => {
    const spanLen = end - start;
    const spanH = yTop - yBottom;
    if (spanLen <= 0.01 || spanH <= 0.01) return;
    const mid = (start + end) / 2;
    const cx = x1 + dirX * mid;
    const cz = z1 + dirZ * mid;
    const w = isHorizontalX ? spanLen : thickness;
    const d = isHorizontalX ? thickness : spanLen;
    addBox(parent, w, spanH, d, cx, baseY + yBottom + spanH / 2, cz, mat);
    if (blocksWalk) {
      pushCollider(colliderList, cx, cz, w, d);
    }
  };

  for (const op of sorted) {
    const opStart = Math.max(0, op.offset - op.width / 2);
    const opEnd = Math.min(totalLen, op.offset + op.width / 2);

    placeSpan(cursor, opStart, 0, height, true);
    if (op.bottomY > 0.01) {
      // Solid sill below a window or sky opening blocks walking
      placeSpan(opStart, opEnd, 0, op.bottomY, true);
    }
    if (op.topY < height - 0.01) {
      // Lintel above doorway is overhead, so players walk cleanly underneath
      placeSpan(opStart, opEnd, op.topY, height, false);
    }

    const cx = x1 + dirX * op.offset;
    const cz = z1 + dirZ * op.offset;
    const rotY = isHorizontalX ? 0 : Math.PI / 2;

    if (op.kind === 'door') {
      const door = createDoorAssembly(mats, op.width, op.topY - op.bottomY, op.swingAngle ?? 0.95);
      door.position.set(cx, baseY + op.bottomY, cz);
      door.rotation.y = rotY;
      parent.add(door);
    } else if (op.kind === 'window' || op.kind === 'glass-door') {
      const winGroup = new THREE.Group();
      const winH = op.topY - op.bottomY;
      const frameT = 0.05;
      addBox(winGroup, op.width, frameT, thickness + 0.02, 0, winH / 2 - frameT / 2, 0, mats.darkMetal);
      addBox(winGroup, op.width, frameT, thickness + 0.02, 0, -winH / 2 + frameT / 2, 0, mats.darkMetal);
      addBox(winGroup, frameT, winH, thickness + 0.02, -op.width / 2 + frameT / 2, 0, 0, mats.darkMetal);
      addBox(winGroup, frameT, winH, thickness + 0.02, op.width / 2 - frameT / 2, 0, 0, mats.darkMetal);
      addBox(winGroup, 0.035, winH - frameT * 2, thickness * 0.7, 0, 0, 0, mats.darkMetal);

      const glassPane = new THREE.Mesh(
        new THREE.BoxGeometry(op.width - frameT * 2, winH - frameT * 2, 0.02),
        mats.glass
      );
      glassPane.renderOrder = 2;
      winGroup.add(glassPane);

      winGroup.position.set(cx, baseY + op.bottomY + winH / 2, cz);
      winGroup.rotation.y = rotY;
      parent.add(winGroup);
    }

    cursor = opEnd;
  }

  placeSpan(cursor, totalLen, 0, height, true);
}

export function buildCompleteHouse(mats: HouseMaterials): BuiltHouse {
  const root = new THREE.Group();
  const siteGroup = new THREE.Group();
  const groundGroup = new THREE.Group();
  const firstGroup = new THREE.Group();
  const roofGroup = new THREE.Group();
  const gateGroup = new THREE.Group();

  const interiorLights: THREE.PointLight[] = [];
  const exteriorLights: THREE.PointLight[] = [];
  const spinners: THREE.Object3D[] = [];
  const colliders: HouseColliders = {
    ground: [],
    first: [],
    stair: [],
    site: [],
    gate: { minX: -4.65, maxX: -0.55, minZ: 5.96, maxZ: 6.28 },
  };

  const addInteriorLight = (
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    intensity = 3.2,
    distance = 8.5
  ) => {
    const light = new THREE.PointLight(0xffdfb4, intensity, distance, 1.8);
    light.position.set(x, y, z);
    parent.add(light);
    interiorLights.push(light);
    return light;
  };

  const addExteriorLight = (parent: THREE.Object3D, x: number, y: number, z: number) => {
    const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.1), mats.darkMetal);
    sconce.position.set(x, y, z);
    parent.add(sconce);

    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.11), mats.warmEmissive);
    bulb.position.set(x, y, z);
    parent.add(bulb);

    const light = new THREE.PointLight(0xffc985, 2.8, 8.5, 1.8);
    light.position.set(x, y, z + 0.35);
    parent.add(light);
    exteriorLights.push(light);
  };

  // =========================================================================
  // 1. SITE, SIDEWALK & BOUNDARY WALL
  // =========================================================================
  const terrain = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mats.grass);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.set(0, -0.04, 2);
  terrain.receiveShadow = true;
  siteGroup.add(terrain);

  addBox(siteGroup, 34, 0.06, 4.6, 0, -0.02, 10.1, mats.asphalt, false, true);
  addBox(siteGroup, 26, 0.1, 1.6, 0, 0.02, 7.0, mats.sidewalk, false, true);
  addBox(siteGroup, 4.4, 0.11, 1.8, -2.55, 0.025, 7.0, mats.floorPorch, false, true);

  // Front Boundary Left Pillar & Stone-Clad "001 RESIDENCE" Feature Pillar
  addBox(siteGroup, 0.72, 2.55, 0.38, -5.04, 1.275, 6.12, mats.wallExteriorDark);
  pushCollider(colliders.site, -5.04, 6.12, 0.72, 0.38);

  addBox(siteGroup, 1.85, 2.75, 0.44, 0.42, 1.375, 6.12, mats.stoneWall);
  pushCollider(colliders.site, 0.42, 6.12, 1.85, 0.44);

  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.38, 0.03), mats.plaqueMat);
  plaque.position.set(0.42, 1.62, 6.35);
  siteGroup.add(plaque);
  addExteriorLight(siteGroup, 0.42, 2.25, 6.34);
  addExteriorLight(siteGroup, -5.04, 2.15, 6.32);

  // Front Boundary Right Wall (Bath 2 / setback)
  addBox(siteGroup, 4.05, 2.15, 0.3, 3.37, 1.075, 6.12, mats.wallExteriorDark);
  pushCollider(colliders.site, 3.37, 6.12, 4.05, 0.3);

  // Sliding Wooden-Slat Gate (span X: -4.65 to -0.55, width 4.1 m)
  gateGroup.position.set(-4.65, 0, 6.12);
  addBox(gateGroup, 4.08, 0.07, 0.07, 2.04, 0.14, 0, mats.darkMetal);
  addBox(gateGroup, 4.08, 0.07, 0.07, 2.04, 2.02, 0, mats.darkMetal);
  addBox(gateGroup, 0.07, 1.94, 0.07, 0.04, 1.08, 0, mats.darkMetal);
  addBox(gateGroup, 0.07, 1.94, 0.07, 4.04, 1.08, 0, mats.darkMetal);
  for (let s = 0; s < 10; s++) {
    addBox(gateGroup, 3.92, 0.11, 0.035, 2.04, 0.28 + s * 0.18, 0, mats.woodOak);
  }
  siteGroup.add(gateGroup);

  // =========================================================================
  // 2. GROUND FLOOR (Y = 0.16 to 3.51)
  // West Bay: [-5.40, -2.05], Center Bay: [-2.05, +1.35], East Bay: [+1.35, +5.40]
  // Porch: Z in [+1.65, +6.12] (4.47 m deep -> zero car congestion!)
  // =========================================================================
  const gfY = HOUSE_DIMS.groundFFL;
  const gfH = HOUSE_DIMS.groundHeight;
  const wallT = 0.18;

  addBox(groundGroup, 10.8, 0.16, 12.24, 0, 0.08, 0, mats.slabEdge, false, true);
  // Porch tile floor (X: -5.40 to +1.35, Z: +1.65 to +6.12)
  addBox(groundGroup, 6.75, 0.02, 4.47, -2.025, gfY + 0.01, 3.885, mats.floorPorch, false, true);
  // Interior marble tile floor
  addBox(groundGroup, 10.64, 0.02, 7.68, 0, gfY + 0.01, -2.2, mats.floorMarble, false, true);
  addBox(groundGroup, 4.0, 0.02, 4.47, 3.37, gfY + 0.01, 3.885, mats.floorMarble, false, true);

  // --- GROUND EXTERIOR WALLS ---
  // West Outer Wall (X = -5.31, Z: -6.12 to +1.65)
  buildSegmentedWall(
    groundGroup,
    mats,
    -5.31,
    -6.12,
    -5.31,
    1.65,
    gfY,
    gfH,
    wallT,
    [{ offset: 5.3, width: 1.45, bottomY: 0.75, topY: 2.85, kind: 'window' }],
    mats.wallExteriorLight,
    colliders.ground
  );
  addBox(groundGroup, wallT, 2.55, 4.47, -5.31, gfY + 1.275, 3.885, mats.wallExteriorDark);
  pushCollider(colliders.ground, -5.31, 3.885, wallT, 4.47);
  pushCollider(colliders.stair, -5.31, -0.75, wallT, 4.9);

  // East Outer Wall (X = +5.31, Z: -6.12 to +3.95)
  buildSegmentedWall(
    groundGroup,
    mats,
    5.31,
    -6.12,
    5.31,
    3.95,
    gfY,
    gfH,
    wallT,
    [
      { offset: 1.05, width: 0.95, bottomY: 1.55, topY: 2.55, kind: 'window' }, // Bath 1
      { offset: 4.02, width: 1.8, bottomY: 0.55, topY: 2.45, kind: 'window' }, // Primary Bedroom
      { offset: 8.05, width: 1.8, bottomY: 0.55, topY: 2.45, kind: 'window' }, // Guest Room
    ],
    mats.wallExteriorLight,
    colliders.ground
  );

  // Rear North Outer Wall (Z = -6.03, X: -5.40 to +5.40)
  buildSegmentedWall(
    groundGroup,
    mats,
    -5.4,
    -6.03,
    5.4,
    -6.03,
    gfY,
    gfH,
    wallT,
    [
      { offset: 5.05, width: 3.3, bottomY: 2.55, topY: gfH, kind: 'open' }, // Laundry OTS sky clearance
      { offset: 8.75, width: 1.1, bottomY: 1.55, topY: 2.55, kind: 'window' }, // Bath 1 rear window
    ],
    mats.wallExteriorLight,
    colliders.ground
  );

  // Front Porch / Lounge-Stair Hall Wall (Z = +1.65, X: -5.40 to +1.35)
  buildSegmentedWall(
    groundGroup,
    mats,
    -5.4,
    1.65,
    1.35,
    1.65,
    gfY,
    gfH,
    wallT,
    [
      { offset: 2.55, width: 0.96, bottomY: 0, topY: 2.2, kind: 'door', swingAngle: 1.35 }, // Stair Hall door (X = -2.85)
      { offset: 4.55, width: 1.06, bottomY: 0, topY: 2.25, kind: 'door', swingAngle: 1.3 }, // Main Entrance into Lounge (X = -0.85)
    ],
    mats.wallExteriorLight,
    colliders.ground
  );
  pushCollider(colliders.stair, -3.72, 1.65, 3.35, wallT);

  // Bath 2 East & Front Wall (X = +3.95, Z: +3.95 to +6.12)
  addBox(groundGroup, wallT, gfH, 2.17, 3.95, gfY + gfH / 2, 5.035, mats.wallExteriorLight);
  pushCollider(colliders.ground, 3.95, 5.035, wallT, 2.17);
  buildSegmentedWall(
    groundGroup,
    mats,
    1.35,
    6.03,
    3.95,
    6.03,
    gfY,
    gfH,
    wallT,
    [{ offset: 1.3, width: 0.9, bottomY: 1.6, topY: 2.55, kind: 'window' }],
    mats.wallExteriorDark,
    colliders.ground
  );

  // --- GROUND INTERIOR PARTITION WALLS ---
  // West Spine (X = -2.05, Z: -6.12 to +1.65)
  buildSegmentedWall(
    groundGroup,
    mats,
    -2.05,
    -6.12,
    -2.05,
    1.65,
    gfY,
    gfH,
    0.14,
    [],
    mats.wallInterior,
    colliders.ground
  );
  pushCollider(colliders.stair, -2.05, -0.75, 0.14, 4.9);

  // Store / Stair Hall divider (Z = -3.15, X: -5.31 to -2.05)
  buildSegmentedWall(
    groundGroup,
    mats,
    -5.31,
    -3.15,
    -2.05,
    -3.15,
    gfY,
    gfH,
    0.14,
    [{ offset: 2.2, width: 0.92, bottomY: 0, topY: 2.2, kind: 'door', swingAngle: 1.1 }],
    mats.wallInterior,
    colliders.ground
  );
  pushCollider(colliders.stair, -3.68, -3.15, 3.26, 0.14);
  // Central staircase divider keeps lower & upper stair flights distinct
  pushCollider(colliders.ground, -3.65, -0.6, 0.18, 2.7);
  pushCollider(colliders.stair, -3.65, -0.6, 0.18, 2.7);

  // Aligned East Spine (X = +1.35, Z: -6.03 to +6.03)
  buildSegmentedWall(
    groundGroup,
    mats,
    1.35,
    -6.03,
    1.35,
    6.03,
    gfY,
    gfH,
    0.14,
    [
      { offset: 4.98, width: 0.94, bottomY: 0, topY: 2.2, kind: 'door', swingAngle: -1.25 }, // -> Primary Bedroom (Z = -1.05, swings into bedroom)
      { offset: 6.98, width: 0.94, bottomY: 0, topY: 2.2, kind: 'door', swingAngle: -1.25 }, // -> Guest Room (Z = +0.95, swings into bedroom)
    ],
    mats.wallInterior,
    colliders.ground
  );

  // Guest / Primary divider (Z = -0.15, X: +1.35 to +5.31)
  addBox(groundGroup, 3.96, gfH, 0.14, 3.33, gfY + gfH / 2, -0.15, mats.wallInterior);
  pushCollider(colliders.ground, 3.33, -0.15, 3.96, 0.14);

  // Guest Room / Bath 2 divider (Z = +3.95, X: +1.35 to +5.31)
  buildSegmentedWall(
    groundGroup,
    mats,
    1.35,
    3.95,
    5.31,
    3.95,
    gfY,
    gfH,
    0.14,
    [{ offset: 1.2, width: 0.88, bottomY: 0, topY: 2.15, kind: 'door', swingAngle: -1.3 }], // Door at X = +2.55 (swings into Bath 2)
    mats.wallInterior,
    colliders.ground
  );

  // Lounge / Kitchen divider (Z = -2.35, X: -2.05 to +1.35)
  buildSegmentedWall(
    groundGroup,
    mats,
    -2.05,
    -2.35,
    1.35,
    -2.35,
    gfY,
    gfH,
    0.14,
    [{ offset: 0.85, width: 1.04, bottomY: 0, topY: 2.28, kind: 'door', swingAngle: -1.35 }], // Door at X = -1.20
    mats.wallInterior,
    colliders.ground
  );

  // Kitchen / Laundry Court divider (Z = -4.55, X: -2.05 to +1.35)
  buildSegmentedWall(
    groundGroup,
    mats,
    -2.05,
    -4.55,
    1.35,
    -4.55,
    gfY,
    gfH,
    0.14,
    [
      { offset: 0.9, width: 0.96, bottomY: 0.8, topY: 2.25, kind: 'window' },
      { offset: 2.3, width: 0.92, bottomY: 0, topY: 2.25, kind: 'glass-door' }, // Door at X = +0.25
    ],
    mats.wallInterior,
    colliders.ground
  );

  // Primary Bedroom / Bath 1 divider (Z = -4.05, X: +1.35 to +5.31)
  buildSegmentedWall(
    groundGroup,
    mats,
    1.35,
    -4.05,
    5.31,
    -4.05,
    gfY,
    gfH,
    0.14,
    [{ offset: 1.3, width: 0.88, bottomY: 0, topY: 2.15, kind: 'door', swingAngle: 1.2 }], // Door at X = +2.65
    mats.wallInterior,
    colliders.ground
  );

  // --- GROUND FLOOR FURNISHING (Airy layout, zero door collisions, real colliders) ---
  const car = createSedanCar(mats);
  car.position.set(-3.7, gfY + 0.02, 3.95);
  car.rotation.y = Math.PI;
  groundGroup.add(car);
  pushCollider(colliders.ground, -3.7, 3.95, 1.62, 3.48);
  addBox(groundGroup, 6.55, 0.06, 4.3, -2.02, gfY + gfH - 0.06, 3.88, mats.flutedWood);
  addInteriorLight(groundGroup, -2.0, gfY + gfH - 0.25, 3.9, 2.8, 8.5);

  // Family Lounge & Entrance (X: -2.05..+1.35, Z: -2.35..+1.65)
  const gfSofa = createSofa(mats, 1.56);
  gfSofa.position.set(0.28, gfY + 0.02, -1.9);
  groundGroup.add(gfSofa);
  pushCollider(colliders.ground, 0.28, -1.9, 1.56, 0.78);

  const gfArt = createFramedArt(mats, 0, 1.0, 0.65);
  gfArt.position.set(0.28, gfY + 1.72, -2.26);
  groundGroup.add(gfArt);

  const gfTv = createTvConsoleUnit(mats);
  gfTv.position.set(-1.78, gfY + 0.02, -0.25);
  gfTv.rotation.y = Math.PI / 2;
  groundGroup.add(gfTv);
  pushCollider(colliders.ground, -1.78, -0.25, 0.42, 1.56);

  const chandelier = createChandelier(mats);
  chandelier.position.set(-0.35, gfY + gfH - 0.08, -0.35);
  groundGroup.add(chandelier);
  addInteriorLight(groundGroup, -0.35, gfY + gfH - 0.55, -0.35, 3.8, 9.0);

  // Guest / Multipurpose Room (X: +1.35..+5.40, Z: -0.15..+3.95)
  addBox(groundGroup, 0.04, 2.95, 3.8, 5.19, gfY + 1.48, 1.9, mats.accentTeal);
  const guestBed = createBedEnsemble(mats, mats.fabricBedNavy);
  guestBed.position.set(4.18, gfY + 0.02, 2.2);
  guestBed.rotation.y = -Math.PI / 2;
  groundGroup.add(guestBed);
  pushCollider(colliders.ground, 4.18, 2.2, 1.98, 2.38);

  for (const az of [1.67, 2.73]) {
    const a = createFramedArt(mats, az < 2.2 ? 0 : 1, 0.46, 0.6);
    a.position.set(5.15, gfY + 1.68, az);
    a.rotation.y = -Math.PI / 2;
    groundGroup.add(a);
  }
  const guestCurtain = createCurtains(mats, 1.85, 2.75);
  guestCurtain.position.set(5.08, gfY + 0.02, 2.2);
  guestCurtain.rotation.y = -Math.PI / 2;
  groundGroup.add(guestCurtain);

  const guestWardrobe = createWardrobe(mats, 1.52);
  guestWardrobe.position.set(3.3, gfY + 0.02, 0.22);
  groundGroup.add(guestWardrobe);
  pushCollider(colliders.ground, 3.3, 0.22, 1.54, 0.54);

  const guestFan = createCeilingFan(mats);
  guestFan.position.set(3.25, gfY + gfH - 0.06, 1.95);
  groundGroup.add(guestFan);
  spinners.push(guestFan.getObjectByName('fan-blades')!);
  addInteriorLight(groundGroup, 3.25, gfY + gfH - 0.45, 1.95, 3.6, 8.5);

  // Bath 2 (X: +1.35..+3.95, Z: +3.95..+6.12)
  addBox(groundGroup, 2.42, 2.75, 0.03, 2.65, gfY + 1.38, 5.92, mats.bathWallLight);
  addBox(groundGroup, 0.03, 2.75, 1.95, 1.44, gfY + 1.38, 5.02, mats.bathWallDark);
  const bath2Vanity = createBathroomSuite(mats);
  bath2Vanity.position.set(2.72, gfY + 0.02, 5.68);
  bath2Vanity.rotation.y = Math.PI;
  groundGroup.add(bath2Vanity);
  pushCollider(colliders.ground, 2.72, 5.68, 0.74, 0.46);

  const bath2Shower = createShowerEnclosure(mats, 0.84, -1);
  bath2Shower.position.set(1.88, gfY + 0.02, 5.4);
  groundGroup.add(bath2Shower);
  pushCollider(colliders.ground, 2.29, 5.4, 0.08, 0.96);
  pushCollider(colliders.ground, 2.15, 4.94, 0.3, 0.08);

  const bath2Toilet = createToilet(mats);
  bath2Toilet.position.set(3.48, gfY + 0.02, 5.68);
  bath2Toilet.rotation.y = Math.PI;
  groundGroup.add(bath2Toilet);
  pushCollider(colliders.ground, 3.48, 5.68, 0.4, 0.62);
  addInteriorLight(groundGroup, 2.65, gfY + gfH - 0.4, 5.0, 2.6, 6.0);

  // Ground Kitchen (X: -2.05..+1.35, Z: -4.55..-2.35) -> 2.04 m wide aisle!
  const gfKitchen = createKitchenCounterAndHood(mats, mats.cabinetSage, 1.65);
  gfKitchen.position.set(-1.66, gfY + 0.02, -3.62);
  gfKitchen.rotation.y = Math.PI / 2;
  groundGroup.add(gfKitchen);
  pushCollider(colliders.ground, -1.66, -3.62, 0.64, 1.68);

  const gfPantry = createRefrigeratorAndTallPantry(mats, mats.cabinetSage);
  gfPantry.position.set(0.96, gfY + 0.02, -3.45);
  gfPantry.rotation.y = -Math.PI / 2;
  groundGroup.add(gfPantry);
  pushCollider(colliders.ground, 0.96, -3.45, 0.62, 1.44);
  addInteriorLight(groundGroup, -0.35, gfY + gfH - 0.4, -3.45, 3.2, 6.5);

  // Laundry & Utility Court (Z: -6.03..-4.55)
  const laundry = createLaundrySet(mats);
  laundry.position.set(-0.35, gfY + 0.02, -5.62);
  groundGroup.add(laundry);
  pushCollider(colliders.ground, -0.35, -5.62, 1.36, 0.58);
  addInteriorLight(groundGroup, -0.35, gfY + 2.6, -5.3, 2.2, 5.5);

  // Primary Bedroom (X: +1.35..+5.40, Z: -4.05..-0.15)
  addBox(groundGroup, 0.04, 2.95, 3.6, 5.19, gfY + 1.48, -2.1, mats.accentBeige);
  const priBed = createBedEnsemble(mats, mats.accentTerracotta);
  priBed.position.set(4.18, gfY + 0.02, -2.25);
  priBed.rotation.y = -Math.PI / 2;
  groundGroup.add(priBed);
  pushCollider(colliders.ground, 4.18, -2.25, 1.98, 2.38);

  for (const az of [-2.8, -1.7]) {
    const a = createFramedArt(mats, az < -2.2 ? 1 : 2, 0.46, 0.6);
    a.position.set(5.15, gfY + 1.68, az);
    a.rotation.y = -Math.PI / 2;
    groundGroup.add(a);
  }
  const priCurtain = createCurtains(mats, 1.85, 2.75);
  priCurtain.position.set(5.08, gfY + 0.02, -2.25);
  priCurtain.rotation.y = -Math.PI / 2;
  groundGroup.add(priCurtain);

  const priWardrobe = createWardrobe(mats, 1.54);
  priWardrobe.position.set(3.3, gfY + 0.02, -0.5);
  priWardrobe.rotation.y = Math.PI;
  groundGroup.add(priWardrobe);
  pushCollider(colliders.ground, 3.3, -0.5, 1.56, 0.54);

  const priFan = createCeilingFan(mats);
  priFan.position.set(3.25, gfY + gfH - 0.06, -2.1);
  groundGroup.add(priFan);
  spinners.push(priFan.getObjectByName('fan-blades')!);
  addInteriorLight(groundGroup, 3.25, gfY + gfH - 0.45, -2.1, 3.6, 8.5);

  // Bath 1 (X: +1.35..+5.40, Z: -6.12..-4.05)
  addBox(groundGroup, 3.75, 2.75, 0.03, 3.35, gfY + 1.38, -5.92, mats.bathWallLight);
  addBox(groundGroup, 0.03, 2.75, 1.85, 1.44, gfY + 1.38, -5.02, mats.bathWallDark);
  const bath1Vanity = createBathroomSuite(mats);
  bath1Vanity.position.set(3.05, gfY + 0.02, -5.68);
  groundGroup.add(bath1Vanity);
  pushCollider(colliders.ground, 3.05, -5.68, 0.74, 0.46);

  const bath1Shower = createShowerEnclosure(mats, 0.88, 1);
  bath1Shower.position.set(1.9, gfY + 0.02, -5.4);
  groundGroup.add(bath1Shower);
  pushCollider(colliders.ground, 2.33, -5.4, 0.08, 0.96);
  pushCollider(colliders.ground, 2.18, -4.94, 0.32, 0.08);

  const bath1Toilet = createToilet(mats);
  bath1Toilet.position.set(4.25, gfY + 0.02, -5.68);
  groundGroup.add(bath1Toilet);
  pushCollider(colliders.ground, 4.25, -5.68, 0.4, 0.62);
  addInteriorLight(groundGroup, 3.0, gfY + gfH - 0.4, -5.0, 2.8, 6.0);

  // Store Shelving
  addBox(groundGroup, 2.4, 0.05, 0.42, -3.7, gfY + 0.9, -5.65, mats.woodOak);
  addBox(groundGroup, 2.4, 0.05, 0.42, -3.7, gfY + 1.65, -5.65, mats.woodOak);
  pushCollider(colliders.ground, -3.7, -5.65, 2.42, 0.44);

  // --- U-SHAPED MARBLE STAIRCASE (Stair Hall: X in [-5.2, -2.15], Z in [-3.0, +1.2]) ---
  const stairRise = HOUSE_DIMS.firstFFL - gfY;
  const stepsPerFlight = 10;
  const totalSteps = stepsPerFlight * 2;
  const stepH = stairRise / totalSteps;
  const stepD = 0.28;

  for (let i = 0; i < stepsPerFlight; i++) {
    const sy = gfY + (i + 0.5) * stepH;
    const sz = 0.65 - i * stepD;
    addBox(groundGroup, 1.15, stepH, stepD + 0.02, -2.85, sy, sz, mats.floorMarble);
  }
  const midY = gfY + stepsPerFlight * stepH;
  addBox(groundGroup, 2.8, 0.16, 1.0, -3.65, midY - 0.08, -2.45, mats.floorMarble);
  for (let i = 0; i < stepsPerFlight; i++) {
    const sy = midY + (i + 0.5) * stepH;
    const sz = -1.78 + i * stepD;
    addBox(groundGroup, 1.15, stepH, stepD + 0.02, -4.45, sy, sz, mats.floorMarble);
  }

  const rail1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 3.0), mats.woodOak);
  rail1.position.set(-3.46, gfY + 1.5, -0.65);
  rail1.rotation.x = 0.56;
  groundGroup.add(rail1);

  const rail2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 3.0), mats.woodOak);
  rail2.position.set(-3.84, midY + 1.5, -0.45);
  rail2.rotation.x = -0.56;
  groundGroup.add(rail2);
  addInteriorLight(groundGroup, -3.65, gfY + 2.9, -0.7, 3.0, 7.5);

  const groundCeilingMesh = addBox(
    groundGroup,
    10.64,
    0.04,
    12.08,
    0,
    gfY + gfH - 0.02,
    0,
    mats.ceilingWhite,
    false,
    true
  );

  // =========================================================================
  // 3. FIRST FLOOR (Y = 3.73 to 6.98)
  // =========================================================================
  const ffY = HOUSE_DIMS.firstFFL;
  const ffH = HOUSE_DIMS.firstHeight;

  // First Floor Slab
  addBox(firstGroup, 7.45, HOUSE_DIMS.slabThickness, 9.0, 1.675, ffY - 0.11, -0.35, mats.slabEdge);
  addBox(firstGroup, 4.05, HOUSE_DIMS.slabThickness, 1.27, 3.375, ffY - 0.11, -5.485, mats.slabEdge);
  addBox(firstGroup, 6.75, HOUSE_DIMS.slabThickness, 3.02, -2.025, ffY - 0.11, 4.61, mats.slabEdge);
  addBox(firstGroup, 3.35, HOUSE_DIMS.slabThickness, 2.0, -3.725, ffY - 0.11, 2.1, mats.slabEdge);
  addBox(firstGroup, 3.35, HOUSE_DIMS.slabThickness, 3.05, -3.725, ffY - 0.11, -4.595, mats.slabEdge);

  addBox(firstGroup, 7.35, 0.02, 8.9, 1.67, ffY + 0.01, -0.35, mats.floorMarble, false, true);
  addBox(firstGroup, 3.95, 0.02, 1.24, 3.37, ffY + 0.01, -5.48, mats.floorMarble, false, true);
  addBox(firstGroup, 6.66, 0.02, 2.96, -2.02, ffY + 0.01, 4.61, mats.floorPorch, false, true);
  addBox(firstGroup, 3.25, 0.02, 1.95, -3.72, ffY + 0.01, 2.08, mats.floorMarble, false, true);

  // --- FIRST FLOOR EXTERIOR WALLS ---
  buildSegmentedWall(
    firstGroup,
    mats,
    -5.31,
    -6.12,
    -5.31,
    3.1,
    ffY,
    ffH,
    wallT,
    [{ offset: 5.3, width: 1.45, bottomY: 0.55, topY: 2.65, kind: 'window' }],
    mats.wallExteriorDark,
    colliders.first
  );

  buildSegmentedWall(
    firstGroup,
    mats,
    5.31,
    -6.12,
    5.31,
    4.15,
    ffY,
    ffH,
    wallT,
    [
      { offset: 3.45, width: 1.8, bottomY: 0.55, topY: 2.45, kind: 'window' },
      { offset: 8.2, width: 1.8, bottomY: 0.55, topY: 2.45, kind: 'window' },
    ],
    mats.wallExteriorLight,
    colliders.first
  );

  buildSegmentedWall(
    firstGroup,
    mats,
    -5.4,
    -6.03,
    5.4,
    -6.03,
    ffY,
    ffH,
    wallT,
    [{ offset: 8.75, width: 1.65, bottomY: 0.55, topY: 2.45, kind: 'window' }],
    mats.wallExteriorLight,
    colliders.first
  );

  // Upper Kitchen rear wall (Z = -4.85, X: -2.05 to +1.35)
  buildSegmentedWall(
    firstGroup,
    mats,
    -2.05,
    -4.85,
    1.35,
    -4.85,
    ffY,
    ffH,
    wallT,
    [{ offset: 1.7, width: 1.5, bottomY: 0.95, topY: 2.4, kind: 'window' }],
    mats.wallExteriorLight,
    colliders.first
  );

  // Upper Lounge Front Sliding Glass Wall (Z = +3.10, X: -5.31 to +1.35)
  buildSegmentedWall(
    firstGroup,
    mats,
    -5.31,
    3.1,
    1.35,
    3.1,
    ffY,
    ffH,
    wallT,
    [{ offset: 4.96, width: 2.2, bottomY: 0, topY: 2.55, kind: 'glass-door' }],
    mats.wallExteriorDark,
    colliders.first
  );

  // Bedroom 4 Front Wall (Z = +4.15, X: +1.35 to +5.40)
  buildSegmentedWall(
    firstGroup,
    mats,
    1.35,
    4.15,
    5.4,
    4.15,
    ffY,
    ffH,
    wallT,
    [{ offset: 2.05, width: 1.9, bottomY: 0.5, topY: 2.45, kind: 'window' }],
    mats.wallExteriorLight,
    colliders.first
  );

  // Front Balcony Glass Balustrade (+ East edge safety rail collider)
  const balGlassFront = new THREE.Mesh(new THREE.BoxGeometry(6.62, 1.05, 0.03), mats.glass);
  balGlassFront.position.set(-2.02, ffY + 0.54, 6.06);
  firstGroup.add(balGlassFront);
  addBox(firstGroup, 6.68, 0.04, 0.06, -2.02, ffY + 1.08, 6.06, mats.darkMetal);
  pushCollider(colliders.first, -2.02, 6.06, 6.68, 0.14);

  const balGlassSide = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.05, 2.9), mats.glass);
  balGlassSide.position.set(-5.34, ffY + 0.54, 4.62);
  firstGroup.add(balGlassSide);
  addBox(firstGroup, 0.06, 0.04, 2.95, -5.34, ffY + 1.08, 4.62, mats.darkMetal);
  pushCollider(colliders.first, -5.34, 4.62, 0.14, 2.96);
  pushCollider(colliders.first, 1.35, 5.1, 0.14, 2.0);
  addExteriorLight(firstGroup, -5.18, ffY + 2.0, 3.7);

  // --- FIRST FLOOR INTERIOR WALLS ---
  // Stair hall archway moved to Z in [+0.95, +2.65] so landing leads cleanly into Upper Lounge
  buildSegmentedWall(
    firstGroup,
    mats,
    -2.05,
    -4.85,
    -2.05,
    3.1,
    ffY,
    ffH,
    0.14,
    [{ offset: 6.65, width: 1.7, bottomY: 0, topY: 2.45, kind: 'open' }],
    mats.wallInterior,
    colliders.first
  );
  // Stairwell dropoff guard rails on First Floor (keeps walk-first / first-floor safe around open stairwell)
  pushCollider(colliders.first, -2.9, 1.05, 1.7, 0.14);
  pushCollider(colliders.first, -3.72, -0.45, 0.14, 3.0);

  buildSegmentedWall(
    firstGroup,
    mats,
    1.35,
    -6.03,
    1.35,
    4.15,
    ffY,
    ffH,
    0.14,
    [
      { offset: 4.48, width: 0.94, bottomY: 0, topY: 2.2, kind: 'door', swingAngle: -1.25 }, // -> Bedroom 3 (Z = -1.55, swings into bedroom)
      { offset: 8.28, width: 0.94, bottomY: 0, topY: 2.2, kind: 'door', swingAngle: -1.25 }, // -> Bedroom 4 (Z = +2.25, swings into bedroom)
    ],
    mats.wallInterior,
    colliders.first
  );

  // Bedroom 3 / Bedroom 4 divider (Z = -0.15, X: +1.35 to +5.31)
  addBox(firstGroup, 3.96, ffH, 0.14, 3.33, ffY + ffH / 2, -0.15, mats.wallInterior);
  pushCollider(colliders.first, 3.33, -0.15, 3.96, 0.14);

  // Upper Lounge / Upper Kitchen divider (Z = -2.35, X: -2.05 to +1.35)
  buildSegmentedWall(
    firstGroup,
    mats,
    -2.05,
    -2.35,
    1.35,
    -2.35,
    ffY,
    ffH,
    0.14,
    [{ offset: 1.7, width: 1.1, bottomY: 0, topY: 2.3, kind: 'door', swingAngle: 1.35 }], // Center door swings cleanly into wide kitchen aisle
    mats.wallInterior,
    colliders.first
  );

  // --- FIRST FLOOR FURNISHING (Zero door/TV/dining/archway overlap + real colliders) ---
  const ffDining = createDiningSet(mats);
  ffDining.position.set(-0.35, ffY + 0.02, -1.05);
  firstGroup.add(ffDining);
  pushCollider(colliders.first, -0.35, -1.05, 1.3, 1.4);

  const pendants = createPendantTriplet(mats);
  pendants.position.set(-0.35, ffY + ffH - 0.06, -1.05);
  firstGroup.add(pendants);

  const ffArt = createFramedArt(mats, 2, 0.86, 1.04);
  ffArt.position.set(-1.96, ffY + 1.7, -1.05);
  ffArt.rotation.y = Math.PI / 2;
  firstGroup.add(ffArt);

  // Sofa positioned cleanly at Z = +0.55 so Stair Hall archway (Z = +0.95..+2.65) stays wide open
  const ffSofa = createSofa(mats, 1.48);
  ffSofa.position.set(-0.95, ffY + 0.02, 0.55);
  ffSofa.rotation.y = Math.PI / 2;
  firstGroup.add(ffSofa);
  pushCollider(colliders.first, -0.95, 0.55, 0.78, 1.5);

  // TV placed on East wall at Z = +0.55 -> completely clear of Bedroom 4 Door at Z = +2.25!
  const ffTv = createTvConsoleUnit(mats);
  ffTv.position.set(1.08, ffY + 0.02, 0.55);
  ffTv.rotation.y = -Math.PI / 2;
  firstGroup.add(ffTv);
  pushCollider(colliders.first, 1.08, 0.55, 0.42, 1.56);

  const ffChandelier = createChandelier(mats);
  ffChandelier.position.set(0.05, ffY + ffH - 0.06, 1.55);
  firstGroup.add(ffChandelier);
  addInteriorLight(firstGroup, -0.3, ffY + ffH - 0.5, 0.45, 3.8, 9.5);

  // Upper Kitchen (X: -2.05..+1.35, Z: -4.85..-2.35) -> 2.04 m wide aisle!
  const ffKitchen = createKitchenCounterAndHood(mats, mats.woodOak, 1.85);
  ffKitchen.position.set(-1.66, ffY + 0.02, -3.65);
  ffKitchen.rotation.y = Math.PI / 2;
  firstGroup.add(ffKitchen);
  pushCollider(colliders.first, -1.66, -3.65, 0.64, 1.88);

  const ffPantry = createRefrigeratorAndTallPantry(mats, mats.cabinetSage);
  ffPantry.position.set(0.96, ffY + 0.02, -3.65);
  ffPantry.rotation.y = -Math.PI / 2;
  firstGroup.add(ffPantry);
  pushCollider(colliders.first, 0.96, -3.65, 0.62, 1.44);
  addInteriorLight(firstGroup, -0.35, ffY + ffH - 0.4, -3.65, 3.2, 6.5);

  // Bedroom 4 (X: +1.35..+5.40, Z: -0.15..+4.15)
  addBox(firstGroup, 0.04, 2.95, 3.9, 5.19, ffY + 1.48, 2.0, mats.accentTerracotta);
  const bed4 = createBedEnsemble(mats, mats.accentTerracotta);
  bed4.position.set(4.18, ffY + 0.02, 2.2);
  bed4.rotation.y = -Math.PI / 2;
  firstGroup.add(bed4);
  pushCollider(colliders.first, 4.18, 2.2, 1.98, 2.38);

  for (const az of [1.65, 2.75]) {
    const a = createFramedArt(mats, az < 2.1 ? 0 : 2, 0.46, 0.6);
    a.position.set(5.15, ffY + 1.68, az);
    a.rotation.y = -Math.PI / 2;
    firstGroup.add(a);
  }
  const bed4Wardrobe = createWardrobe(mats, 1.54);
  bed4Wardrobe.position.set(3.3, ffY + 0.02, 0.22);
  firstGroup.add(bed4Wardrobe);
  pushCollider(colliders.first, 3.3, 0.22, 1.56, 0.54);

  const fan4 = createCeilingFan(mats);
  fan4.position.set(3.25, ffY + ffH - 0.06, 2.1);
  firstGroup.add(fan4);
  spinners.push(fan4.getObjectByName('fan-blades')!);
  addInteriorLight(firstGroup, 3.25, ffY + ffH - 0.45, 2.1, 3.6, 8.5);

  // Bedroom 3 (X: +1.35..+5.40, Z: -6.12..-0.15)
  addBox(firstGroup, 0.04, 2.95, 4.1, 5.19, ffY + 1.48, -2.65, mats.accentSage);
  const bed3 = createBedEnsemble(mats, mats.accentSage);
  bed3.position.set(4.18, ffY + 0.02, -2.65);
  bed3.rotation.y = -Math.PI / 2;
  firstGroup.add(bed3);
  pushCollider(colliders.first, 4.18, -2.65, 1.98, 2.38);

  for (const az of [-3.2, -2.1]) {
    const a = createFramedArt(mats, az < -2.6 ? 1 : 0, 0.46, 0.6);
    a.position.set(5.15, ffY + 1.68, az);
    a.rotation.y = -Math.PI / 2;
    firstGroup.add(a);
  }
  const ward3 = createWardrobe(mats, 1.9);
  ward3.position.set(3.25, ffY + 0.02, -5.68);
  firstGroup.add(ward3);
  pushCollider(colliders.first, 3.25, -5.68, 1.92, 0.54);

  const fan3 = createCeilingFan(mats);
  fan3.position.set(3.25, ffY + ffH - 0.06, -2.65);
  firstGroup.add(fan3);
  spinners.push(fan3.getObjectByName('fan-blades')!);
  addInteriorLight(firstGroup, 3.25, ffY + ffH - 0.45, -2.65, 3.6, 8.5);

  // =========================================================================
  // 4. MODERN CANTILEVERED ROOF & PARAPET
  // =========================================================================
  const roofY = HOUSE_DIMS.roofTop;
  addBox(roofGroup, 10.8, 0.22, 9.2, 0, roofY - 0.11, -0.32, mats.slabEdge);
  addBox(roofGroup, 4.05, 0.22, 1.28, 3.375, roofY - 0.11, -5.48, mats.slabEdge);
  addBox(roofGroup, 3.35, 0.22, 1.28, -3.725, roofY - 0.11, -5.48, mats.slabEdge);

  addBox(roofGroup, 7.0, 0.24, 3.15, -1.9, roofY - 0.08, 4.65, mats.wallExteriorDark);
  addBox(roofGroup, 6.7, 0.04, 2.95, -1.9, roofY - 0.21, 4.65, mats.flutedWood);
  addBox(roofGroup, 6.5, 0.04, 0.06, -1.9, roofY - 0.21, 6.02, mats.warmEmissive);
  addExteriorLight(roofGroup, -1.9, roofY - 0.35, 5.8);

  addBox(roofGroup, 10.8, 0.64, 0.2, 0, roofY + 0.32, -6.02, mats.wallExteriorLight);
  addBox(roofGroup, 0.2, 0.64, 12.24, -5.3, roofY + 0.32, 0, mats.wallExteriorLight);
  addBox(roofGroup, 0.2, 0.64, 10.27, 5.3, roofY + 0.32, -0.98, mats.wallExteriorLight);
  addBox(roofGroup, 7.0, 0.56, 0.2, -1.9, roofY + 0.28, 6.12, mats.wallExteriorDark);
  addBox(roofGroup, 4.05, 0.56, 0.2, 3.375, roofY + 0.28, 4.15, mats.wallExteriorLight);

  root.add(siteGroup);
  root.add(groundGroup);
  root.add(firstGroup);
  root.add(roofGroup);

  return {
    root,
    siteGroup,
    groundGroup,
    firstGroup,
    roofGroup,
    gateGroup,
    groundCeilingMesh,
    interiorLights,
    exteriorLights,
    spinners,
    colliders,
  };
}
