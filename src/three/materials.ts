import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';

export interface HouseMaterials {
  wallExteriorLight: THREE.MeshStandardMaterial;
  wallExteriorDark: THREE.MeshStandardMaterial;
  wallInterior: THREE.MeshStandardMaterial;
  ceilingWhite: THREE.MeshStandardMaterial;
  slabEdge: THREE.MeshStandardMaterial;
  stoneWall: THREE.MeshStandardMaterial;
  woodOak: THREE.MeshStandardMaterial;
  woodWalnut: THREE.MeshStandardMaterial;
  flutedWood: THREE.MeshStandardMaterial;
  accentBeige: THREE.MeshStandardMaterial;
  accentTeal: THREE.MeshStandardMaterial;
  accentTerracotta: THREE.MeshStandardMaterial;
  accentSage: THREE.MeshStandardMaterial;
  floorMarble: THREE.MeshStandardMaterial;
  floorPorch: THREE.MeshStandardMaterial;
  bathWallLight: THREE.MeshStandardMaterial;
  bathWallDark: THREE.MeshStandardMaterial;
  asphalt: THREE.MeshStandardMaterial;
  sidewalk: THREE.MeshStandardMaterial;
  grass: THREE.MeshStandardMaterial;
  darkMetal: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  mirror: THREE.MeshPhysicalMaterial;
  curtain: THREE.MeshStandardMaterial;
  fabricSofa: THREE.MeshPhysicalMaterial;
  fabricBedWhite: THREE.MeshPhysicalMaterial;
  fabricBedNavy: THREE.MeshStandardMaterial;
  fabricHeadboard: THREE.MeshPhysicalMaterial;
  diningTableGrey: THREE.MeshPhysicalMaterial;
  diningChairGrey: THREE.MeshPhysicalMaterial;
  cabinetSage: THREE.MeshStandardMaterial;
  cabinetNavy: THREE.MeshStandardMaterial;
  counterMarble: THREE.MeshStandardMaterial;
  ceramicWhite: THREE.MeshStandardMaterial;
  carBody: THREE.MeshPhysicalMaterial;
  carGlass: THREE.MeshPhysicalMaterial;
  tireRubber: THREE.MeshStandardMaterial;
  tvScreen: THREE.MeshStandardMaterial;
  warmEmissive: THREE.MeshStandardMaterial;
  coolEmissive: THREE.MeshStandardMaterial;
  plaqueMat: THREE.MeshStandardMaterial;
  artMats: THREE.MeshStandardMaterial[];
  contactShadowMat: THREE.MeshBasicMaterial;
  allMaterials: THREE.Material[];
  setClippingPlane: (plane: THREE.Plane | null) => void;
  dispose: () => void;
}

export function createHouseMaterials(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): HouseMaterials {
  const wallExteriorLight = new THREE.MeshStandardMaterial({
    color: 0xeae5dd,
    roughness: 0.88,
    metalness: 0.02,
  });

  const wallExteriorDark = new THREE.MeshStandardMaterial({
    color: 0x262930,
    roughness: 0.78,
    metalness: 0.08,
  });

  const wallInterior = new THREE.MeshStandardMaterial({
    color: 0xf4f1eb,
    roughness: 0.85,
    metalness: 0.0,
  });

  const ceilingWhite = new THREE.MeshStandardMaterial({
    color: 0xf8f6f2,
    roughness: 0.9,
    metalness: 0.0,
  });

  const slabEdge = new THREE.MeshStandardMaterial({
    color: 0x3b4048,
    roughness: 0.7,
    metalness: 0.1,
  });

  const stoneWall = new THREE.MeshStandardMaterial({
    map: textures.stoneCladding,
    roughness: 0.92,
    metalness: 0.04,
  });

  const woodOak = new THREE.MeshStandardMaterial({
    map: textures.woodOak,
    roughness: 0.56,
    metalness: 0.04,
  });

  const woodWalnut = new THREE.MeshStandardMaterial({
    map: textures.woodWalnut,
    roughness: 0.5,
    metalness: 0.05,
  });

  const flutedWood = new THREE.MeshStandardMaterial({
    map: textures.flutedWood,
    roughness: 0.62,
    metalness: 0.04,
  });

  const accentBeige = new THREE.MeshStandardMaterial({
    map: textures.flutedAccentBeige,
    roughness: 0.82,
    metalness: 0.0,
  });

  const accentTeal = new THREE.MeshStandardMaterial({
    map: textures.flutedAccentTeal,
    roughness: 0.8,
    metalness: 0.0,
  });

  const accentTerracotta = new THREE.MeshStandardMaterial({
    map: textures.flutedAccentTerracotta,
    roughness: 0.82,
    metalness: 0.0,
  });

  const accentSage = new THREE.MeshStandardMaterial({
    map: textures.flutedAccentSage,
    roughness: 0.82,
    metalness: 0.0,
  });

  const floorMarble = new THREE.MeshStandardMaterial({
    map: textures.marbleTile,
    roughness: 0.42,
    metalness: 0.04,
  });

  const floorPorch = new THREE.MeshStandardMaterial({
    map: textures.porchTile,
    roughness: 0.68,
    metalness: 0.06,
  });

  const bathWallLight = new THREE.MeshStandardMaterial({
    map: textures.bathWallTile,
    roughness: 0.35,
    metalness: 0.05,
  });

  const bathWallDark = new THREE.MeshStandardMaterial({
    map: textures.bathAccentTile,
    roughness: 0.42,
    metalness: 0.06,
  });

  const asphalt = new THREE.MeshStandardMaterial({
    map: textures.asphalt,
    roughness: 0.92,
    metalness: 0.02,
  });

  const sidewalk = new THREE.MeshStandardMaterial({
    color: 0x90949a,
    roughness: 0.86,
    metalness: 0.02,
  });

  const grass = new THREE.MeshStandardMaterial({
    color: 0x1e2923,
    roughness: 0.96,
    metalness: 0.0,
  });

  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x1c1f24,
    roughness: 0.38,
    metalness: 0.82,
  });

  const chrome = new THREE.MeshStandardMaterial({
    color: 0xdce1e8,
    roughness: 0.16,
    metalness: 0.94,
  });

  const brass = new THREE.MeshStandardMaterial({
    color: 0xd2a866,
    roughness: 0.24,
    metalness: 0.88,
  });

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xd7ebf5,
    roughness: 0.08,
    metalness: 0.05,
    transmission: isSoftwareGl ? 0 : 0.72,
    transparent: true,
    opacity: isSoftwareGl ? 0.32 : 0.42,
    ior: 1.5,
    depthWrite: false,
  });

  const mirror = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.05,
    metalness: 0.95,
    clearcoat: 1.0,
  });

  const curtain = new THREE.MeshStandardMaterial({
    color: 0xf4efe8,
    roughness: 0.92,
    metalness: 0.0,
    transparent: true,
    opacity: 0.86,
    side: THREE.DoubleSide,
  });

  const fabricSofa = new THREE.MeshPhysicalMaterial({
    color: 0x9c968d,
    roughness: 0.88,
    metalness: 0.0,
    sheen: 0.55,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color(0xcfc9bf),
  });

  const fabricBedWhite = new THREE.MeshPhysicalMaterial({
    color: 0xf2efe9,
    roughness: 0.86,
    metalness: 0.0,
    sheen: 0.45,
    sheenRoughness: 0.75,
    sheenColor: new THREE.Color(0xffffff),
  });

  const fabricBedNavy = new THREE.MeshStandardMaterial({
    color: 0x2a3b4e,
    roughness: 0.86,
    metalness: 0.0,
  });

  const fabricHeadboard = new THREE.MeshPhysicalMaterial({
    color: 0x827d77,
    roughness: 0.88,
    metalness: 0.0,
    sheen: 0.5,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color(0xb4aea6),
  });

  const diningTableGrey = new THREE.MeshPhysicalMaterial({
    color: 0x737982,
    roughness: 0.34,
    metalness: 0.06,
    clearcoat: 0.35,
    clearcoatRoughness: 0.28,
  });

  const diningChairGrey = new THREE.MeshPhysicalMaterial({
    color: 0x5c626b,
    roughness: 0.84,
    metalness: 0.02,
    sheen: 0.65,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(0x9ea5b0),
  });

  const cabinetSage = new THREE.MeshStandardMaterial({
    color: 0x8c9a87,
    roughness: 0.48,
    metalness: 0.04,
  });

  const cabinetNavy = new THREE.MeshStandardMaterial({
    color: 0x1b2b42,
    roughness: 0.42,
    metalness: 0.08,
  });

  const counterMarble = new THREE.MeshStandardMaterial({
    color: 0x2f3338,
    roughness: 0.25,
    metalness: 0.08,
  });

  const ceramicWhite = new THREE.MeshStandardMaterial({
    color: 0xf7f7f5,
    roughness: 0.18,
    metalness: 0.04,
  });

  const carBody = new THREE.MeshPhysicalMaterial({
    color: 0x8f99a6,
    roughness: 0.2,
    metalness: 0.78,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const carGlass = new THREE.MeshPhysicalMaterial({
    color: 0x161d28,
    roughness: 0.06,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });

  const tireRubber = new THREE.MeshStandardMaterial({
    color: 0x181a1d,
    roughness: 0.85,
    metalness: 0.05,
  });

  const tvScreen = new THREE.MeshStandardMaterial({
    color: 0x0c0f14,
    roughness: 0.12,
    metalness: 0.35,
  });

  const warmEmissive = new THREE.MeshStandardMaterial({
    color: 0xffe4b8,
    emissive: 0xffb866,
    emissiveIntensity: 1.6,
    roughness: 0.3,
  });

  const coolEmissive = new THREE.MeshStandardMaterial({
    color: 0xf6f9ff,
    emissive: 0xfff3de,
    emissiveIntensity: 1.35,
    roughness: 0.3,
  });

  const plaqueMat = new THREE.MeshStandardMaterial({
    map: textures.residencePlaque,
    roughness: 0.38,
    metalness: 0.5,
  });

  const artMats = [textures.artSunset, textures.artHorizon, textures.artDune].map(
    (tex) =>
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.72,
        metalness: 0.02,
      })
  );

  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });

  const allMaterials: THREE.Material[] = [
    wallExteriorLight,
    wallExteriorDark,
    wallInterior,
    ceilingWhite,
    slabEdge,
    stoneWall,
    woodOak,
    woodWalnut,
    flutedWood,
    accentBeige,
    accentTeal,
    accentTerracotta,
    accentSage,
    floorMarble,
    floorPorch,
    bathWallLight,
    bathWallDark,
    asphalt,
    sidewalk,
    grass,
    darkMetal,
    chrome,
    brass,
    glass,
    mirror,
    curtain,
    fabricSofa,
    fabricBedWhite,
    fabricBedNavy,
    fabricHeadboard,
    diningTableGrey,
    diningChairGrey,
    cabinetSage,
    cabinetNavy,
    counterMarble,
    ceramicWhite,
    carBody,
    carGlass,
    tireRubber,
    tvScreen,
    warmEmissive,
    coolEmissive,
    plaqueMat,
    ...artMats,
    contactShadowMat,
  ];

  // Ensure double-sided architectural walls look clean when section-clipped
  const clipTargets = [
    wallExteriorLight,
    wallExteriorDark,
    wallInterior,
    ceilingWhite,
    slabEdge,
    stoneWall,
    woodOak,
    woodWalnut,
    flutedWood,
    accentBeige,
    accentTeal,
    accentTerracotta,
    accentSage,
    bathWallLight,
    bathWallDark,
  ];

  const setClippingPlane = (plane: THREE.Plane | null) => {
    const planes = plane ? [plane] : [];
    for (const m of allMaterials) {
      m.clippingPlanes = planes;
    }
    for (const m of clipTargets) {
      m.side = plane ? THREE.DoubleSide : THREE.FrontSide;
      m.needsUpdate = true;
    }
  };

  return {
    wallExteriorLight,
    wallExteriorDark,
    wallInterior,
    ceilingWhite,
    slabEdge,
    stoneWall,
    woodOak,
    woodWalnut,
    flutedWood,
    accentBeige,
    accentTeal,
    accentTerracotta,
    accentSage,
    floorMarble,
    floorPorch,
    bathWallLight,
    bathWallDark,
    asphalt,
    sidewalk,
    grass,
    darkMetal,
    chrome,
    brass,
    glass,
    mirror,
    curtain,
    fabricSofa,
    fabricBedWhite,
    fabricBedNavy,
    fabricHeadboard,
    diningTableGrey,
    diningChairGrey,
    cabinetSage,
    cabinetNavy,
    counterMarble,
    ceramicWhite,
    carBody,
    carGlass,
    tireRubber,
    tvScreen,
    warmEmissive,
    coolEmissive,
    plaqueMat,
    artMats,
    contactShadowMat,
    allMaterials,
    setClippingPlane,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
    },
  };
}
