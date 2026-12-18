import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { HOUSE_DIMS, ROOMS, RoomSpec, TOUR_WAYPOINTS, ViewMode } from '../data/houseSpec';
import { buildCompleteHouse, ColliderBox } from '../three/buildHouse';
import { createHouseMaterials } from '../three/materials';
import { createProceduralTextures } from '../three/textures';

export interface TourStatus {
  step: number;
  totalSteps: number;
  title: string;
  locationLabel: string;
  finished: boolean;
}

export interface ViewportStateProps {
  viewMode: ViewMode;
  isNight: boolean;
  roofShown: boolean;
  upperFloorShown: boolean;
  gateOpen: boolean;
  showRoomNames: boolean;
  qualityHigh: boolean;
  selectedRoomId: string | null;
  resetNonce: number;
  onLocationChange: (label: string) => void;
  onTourStatusChange: (status: TourStatus) => void;
  onEnterRoomWalk: (room: RoomSpec) => void;
  onGateAutoOpen: () => void;
}

interface ProjectedLabel {
  id: string;
  shortName: string;
  fullName: string;
  floor: 'ground' | 'first';
  x: number;
  y: number;
  visible: boolean;
}

// Module-scope reusable scratch math objects (zero GC in render loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _proj = new THREE.Vector3();
const _dayBg = new THREE.Color(0xd9e8f6);
const _nightBg = new THREE.Color(0x090f1d);
const _curBg = new THREE.Color(0x090f1d);

const PLAYER_RADIUS = 0.21;

function pushOutOfBox(pos: THREE.Vector3, radius: number, b: ColliderBox) {
  const closestX = THREE.MathUtils.clamp(pos.x, b.minX, b.maxX);
  const closestZ = THREE.MathUtils.clamp(pos.z, b.minZ, b.maxZ);
  const dx = pos.x - closestX;
  const dz = pos.z - closestZ;
  const distSq = dx * dx + dz * dz;
  if (distSq >= radius * radius) return;
  if (distSq > 1e-8) {
    const dist = Math.sqrt(distSq);
    const push = radius - dist;
    pos.x += (dx / dist) * push;
    pos.z += (dz / dist) * push;
  } else {
    const dLeft = pos.x - b.minX;
    const dRight = b.maxX - pos.x;
    const dTop = pos.z - b.minZ;
    const dBottom = b.maxZ - pos.z;
    const m = Math.min(dLeft, dRight, dTop, dBottom);
    if (m === dLeft) pos.x = b.minX - radius;
    else if (m === dRight) pos.x = b.maxX + radius;
    else if (m === dTop) pos.z = b.minZ - radius;
    else pos.z = b.maxZ + radius;
  }
}

function resolveBoxes(pos: THREE.Vector3, radius: number, boxes: ColliderBox[]) {
  for (let i = 0; i < boxes.length; i++) {
    pushOutOfBox(pos, radius, boxes[i]);
  }
}

function isWalkMode(mode: ViewMode): boolean {
  return (
    mode === 'walk-ground' ||
    mode === 'walk-first' ||
    mode === 'walk-whole' ||
    mode === 'guided-tour'
  );
}

function getOrbitPreset(mode: ViewMode): { pos: [number, number, number]; target: [number, number, number] } {
  switch (mode) {
    case 'ground-3d':
      return { pos: [0.0, 15.8, 13.8], target: [0.0, 0.8, 0.2] };
    case 'first-3d':
      return { pos: [0.0, 18.8, 14.2], target: [0.0, 4.4, 0.2] };
    case 'both-floors':
      return { pos: [13.8, 13.8, 15.4], target: [0.0, 3.8, 0.0] };
    case 'section':
      return { pos: [15.2, 6.8, 10.2], target: [-0.4, 3.4, 0.0] };
    case 'exterior':
    default:
      return { pos: [9.8, 6.8, 14.5], target: [0.0, 2.8, 0.2] };
  }
}

function detectRoomLabel(x: number, y: number, z: number): string {
  const isFirst = y > HOUSE_DIMS.firstFFL - 0.35;
  const floorTag = isFirst ? 'First floor' : 'Ground floor';

  if (z > HOUSE_DIMS.halfD + 0.3 && !isFirst) {
    return 'Street front';
  }

  if (x < -2.05 && z > -3.15 && z < 1.65) {
    if (y > HOUSE_DIMS.groundFFL + 2.0 && y < HOUSE_DIMS.firstFFL + 0.8) {
      return 'Stair Hall (independent entry) · Staircase';
    }
    return `Stair Hall (independent entry) · ${floorTag}`;
  }

  if (!isFirst) {
    if (z > 1.65 && x < 1.35) return 'Car Porch · Ground floor';
    if (x >= 1.35 && z > 3.95) return 'Bath 2 (Guest, attached) · Ground floor';
    if (x >= 1.35 && z >= -0.15) return 'Guest / Multipurpose Room · Ground floor';
    if (x >= 1.35 && z < -4.05) return 'Bath 1 (Primary, attached) · Ground floor';
    if (x >= 1.35 && z < -0.15) return 'Primary Bedroom · Ground floor';
    if (x >= -2.05 && z < -4.55) return 'Laundry & Utility Court · Ground floor';
    if (x >= -2.05 && z < -2.35) return 'Kitchen · Ground floor';
    if (x < -2.05 && z <= -3.15) return 'Store · Ground floor';
    return 'Family Lounge & Entrance · Ground floor';
  } else {
    if (z > 3.1 && x < 1.35) return 'Front Balcony · First floor';
    if (x >= 1.35 && z >= -0.15) return 'Bedroom 4 · First floor';
    if (x >= 1.35 && z < -0.15) return 'Bedroom 3 · First floor';
    if (x >= -2.05 && z < -2.35) return 'Upper Kitchen · First floor';
    return 'Upper Family Lounge & Dining · First floor';
  }
}

export const HouseViewport: React.FC<ViewportStateProps> = ({
  viewMode,
  isNight,
  roofShown,
  upperFloorShown,
  gateOpen,
  showRoomNames,
  qualityHigh,
  selectedRoomId,
  resetNonce,
  onLocationChange,
  onTourStatusChange,
  onEnterRoomWalk,
  onGateAutoOpen,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [contextLost, setContextLost] = useState(false);
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);
  const [hoveredLabelId, setHoveredLabelId] = useState<string | null>(null);

  // Live mutable props synced to refs so WebGL scene never tears down on UI state changes
  const stateRef = useRef({
    viewMode,
    isNight,
    roofShown,
    upperFloorShown,
    gateOpen,
    showRoomNames,
    qualityHigh,
    selectedRoomId,
  });
  stateRef.current = {
    viewMode,
    isNight,
    roofShown,
    upperFloorShown,
    gateOpen,
    showRoomNames,
    qualityHigh,
    selectedRoomId,
  };

  const callbacksRef = useRef({
    onLocationChange,
    onTourStatusChange,
    onGateAutoOpen,
  });
  callbacksRef.current = {
    onLocationChange,
    onTourStatusChange,
    onGateAutoOpen,
  };

  // Flight & Walk controller state ref
  const navRef = useRef({
    orbitTargetGoal: new THREE.Vector3(0, 2.8, 0.2),
    camPosGoal: new THREE.Vector3(9.8, 6.8, 14.5),
    isFlyingOrbit: false,
    // Walk mode
    walkYaw: 0,
    walkPitch: -0.05,
    walkFloorY: HOUSE_DIMS.groundFFL as number,
    tourIndex: 0,
    tourProgress: 0,
    tourDwellElapsed: 0,
    tourFinished: false,
    tourStartPos: new THREE.Vector3(),
    tourStartLook: new THREE.Vector3(),
    lastLocation: '',
    draggingWalk: false,
    lastPointerX: 0,
    lastPointerY: 0,
    keys: {} as Record<string, boolean>,
  });

  // React to ViewMode, selectedRoomId, or resetNonce changes cleanly
  useEffect(() => {
    const nav = navRef.current;
    if (viewMode === 'guided-tour') {
      nav.tourIndex = 0;
      nav.tourProgress = 0;
      nav.tourDwellElapsed = 0;
      nav.tourFinished = false;
      const firstWp = TOUR_WAYPOINTS[0];
      nav.tourStartPos.set(firstWp.camPos[0], firstWp.camPos[1] + 0.3, firstWp.camPos[2] + 2.0);
      nav.tourStartLook.set(...firstWp.lookAt);
      callbacksRef.current.onTourStatusChange({
        step: firstWp.step,
        totalSteps: firstWp.totalSteps,
        title: firstWp.title,
        locationLabel: firstWp.locationLabel,
        finished: false,
      });
      return;
    }

    if (selectedRoomId) {
      const room = ROOMS.find((r) => r.id === selectedRoomId);
      if (room) {
        if (isWalkMode(viewMode)) {
          nav.camPosGoal.set(...room.walkPos);
          const dx = room.walkLookAt[0] - room.walkPos[0];
          const dy = room.walkLookAt[1] - room.walkPos[1];
          const dz = room.walkLookAt[2] - room.walkPos[2];
          nav.walkYaw = Math.atan2(-dx, -dz);
          nav.walkPitch = Math.atan2(dy, Math.hypot(dx, dz));
          nav.walkFloorY = room.floor === 'first' ? HOUSE_DIMS.firstFFL : HOUSE_DIMS.groundFFL;
          nav.isFlyingOrbit = true;
          callbacksRef.current.onLocationChange(`${room.name} · ${room.floorLabel}`);
        } else {
          nav.camPosGoal.set(...room.orbitPos);
          nav.orbitTargetGoal.set(...room.labelPos);
          nav.isFlyingOrbit = true;
          callbacksRef.current.onLocationChange(`${room.name} · ${room.floorLabel}`);
        }
        return;
      }
    }

    if (viewMode === 'walk-ground' || viewMode === 'walk-whole') {
      nav.camPosGoal.set(-1.0, HOUSE_DIMS.groundFFL + HOUSE_DIMS.eyeHeight, 5.1);
      nav.walkYaw = 0.04;
      nav.walkPitch = -0.04;
      nav.walkFloorY = HOUSE_DIMS.groundFFL;
      nav.isFlyingOrbit = true;
      callbacksRef.current.onLocationChange('Car Porch · Ground floor');
    } else if (viewMode === 'walk-first') {
      nav.camPosGoal.set(0.15, HOUSE_DIMS.firstFFL + HOUSE_DIMS.eyeHeight, 0.85);
      nav.walkYaw = Math.PI * 0.92;
      nav.walkPitch = -0.05;
      nav.walkFloorY = HOUSE_DIMS.firstFFL;
      nav.isFlyingOrbit = true;
      callbacksRef.current.onLocationChange('Upper Family Lounge & Dining · First floor');
    } else {
      const preset = getOrbitPreset(viewMode);
      nav.camPosGoal.set(...preset.pos);
      nav.orbitTargetGoal.set(...preset.target);
      nav.isFlyingOrbit = true;
      const modeName: Record<ViewMode, string> = {
        exterior: 'Exterior',
        'ground-3d': 'Ground floor 3D',
        'first-3d': 'First floor 3D',
        'both-floors': 'Both floors 3D',
        section: 'Section view',
        'walk-ground': 'Walk ground floor',
        'walk-first': 'Walk first floor',
        'walk-whole': 'Walk whole house',
        'guided-tour': 'Guided tour',
      };
      callbacksRef.current.onLocationChange(modeName[viewMode]);
    }
  }, [viewMode, selectedRoomId, resetNonce]);

  // Initialize Three.js WebGL scene once
  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.localClippingEnabled = true;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = _nightBg.clone();
    scene.fog = new THREE.FogExp2(0x090f1d, 0.014);

    // Mandatory studio environment map for PBR reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      56,
      mount.clientWidth / Math.max(1, mount.clientHeight),
      0.1,
      160
    );
    camera.position.set(9.8, 6.8, 14.5);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minDistance = 2.5;
    controls.maxDistance = 38;
    controls.target.set(0, 2.8, 0.2);

    controls.addEventListener('start', () => {
      navRef.current.isFlyingOrbit = false;
    });

    // Build textures, materials & complete 30x34 house
    const textures = createProceduralTextures(renderer);
    const mats = createHouseMaterials(textures, isSoftwareGl);
    const house = buildCompleteHouse(mats);
    scene.add(house.root);

    // Procedural night starfield dome
    const starCount = 320;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = ((i * 137.5) % 360) * (Math.PI / 180);
      const phi = 0.15 + ((i * 29) % 100) * 0.008;
      const r = 52;
      starPositions[i * 3] = r * Math.cos(theta) * Math.cos(phi);
      starPositions[i * 3 + 1] = r * Math.sin(phi) + 8;
      starPositions[i * 3 + 2] = r * Math.sin(theta) * Math.cos(phi);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xe2e8f0,
      size: 0.22,
      transparent: true,
      opacity: 0.75,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Balanced 3-Point Warm/Cool Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x9fc5ff, 0x3b3228, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.3);
    keyLight.position.set(14, 22, 16);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 55;
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x88b3f5, 0.45);
    fillLight.position.set(-14, 10, -12);
    scene.add(fillLight);

    const sectionPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0.35);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Input listeners for Walk mode (drag look + WASD/Arrows)
    const canvasEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      if (!isWalkMode(stateRef.current.viewMode)) return;
      navRef.current.draggingWalk = true;
      navRef.current.lastPointerX = e.clientX;
      navRef.current.lastPointerY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!navRef.current.draggingWalk || !isWalkMode(stateRef.current.viewMode)) return;
      const dx = e.clientX - navRef.current.lastPointerX;
      const dy = e.clientY - navRef.current.lastPointerY;
      navRef.current.lastPointerX = e.clientX;
      navRef.current.lastPointerY = e.clientY;
      navRef.current.walkYaw -= dx * 0.0042;
      navRef.current.walkPitch = THREE.MathUtils.clamp(
        navRef.current.walkPitch - dy * 0.0035,
        -0.85,
        0.78
      );
      if (stateRef.current.viewMode === 'guided-tour' && !navRef.current.tourFinished) {
        // Allow looking around subtly, or let user know
      }
    };
    const onPointerUp = () => {
      navRef.current.draggingWalk = false;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      navRef.current.keys[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      navRef.current.keys[e.code] = false;
    };

    canvasEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const handleResize = () => {
      if (!mount) return;
      const w = mount.clientWidth;
      const h = Math.max(1, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop state
    let frameId = 0;
    let disposed = false;
    let prevTime = performance.now();
    let labelTick = 0;
    let gateAutoTriggered = false;
    let lastQuality = stateRef.current.qualityHigh;
    let lastSection = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.08, (now - prevTime) / 1000);
      prevTime = now;

      const s = stateRef.current;
      const nav = navRef.current;

      // Update quality dynamically
      if (s.qualityHigh !== lastQuality) {
        lastQuality = s.qualityHigh;
        renderer.setPixelRatio(
          isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, s.qualityHigh ? 2 : 1.15)
        );
      }

      // Section view clipping plane
      const wantSection = s.viewMode === 'section';
      if (wantSection !== lastSection) {
        lastSection = wantSection;
        mats.setClippingPlane(wantSection ? sectionPlane : null);
      }

      // Visibility & structural animations
      const walkActive = isWalkMode(s.viewMode);
      const showUpper =
        s.viewMode === 'first-3d' ||
        s.viewMode === 'both-floors' ||
        s.viewMode === 'walk-first' ||
        s.viewMode === 'walk-whole' ||
        s.viewMode === 'guided-tour' ||
        s.viewMode === 'section' ||
        (s.viewMode === 'exterior' && s.upperFloorShown);

      const showGround = s.viewMode !== 'first-3d';

      house.groundGroup.visible = showGround;
      house.firstGroup.visible = showUpper;

      const showRoof =
        (s.viewMode === 'exterior' || walkActive || s.viewMode === 'section') && s.roofShown;
      house.roofGroup.visible = showRoof;

      // Hide ground ceiling mesh in ground-3d cutaway so user sees inside rooms!
      house.groundCeilingMesh.visible = s.viewMode !== 'ground-3d' && showUpper;

      // Vertical floor separation in "Both floors 3D"
      const sepTarget = s.viewMode === 'both-floors' ? HOUSE_DIMS.floorSepOffset : 0;
      const nextSepY = THREE.MathUtils.damp(house.firstGroup.position.y, sepTarget, 6.5, dt);
      house.firstGroup.position.y = nextSepY;
      house.roofGroup.position.y = nextSepY;

      // Gate sliding animation (slides smoothly left behind boundary wall)
      const gateTargetX = s.gateOpen ? -8.65 : -4.65;
      house.gateGroup.position.x = THREE.MathUtils.damp(house.gateGroup.position.x, gateTargetX, 5.5, dt);

      // Wide-angle interior lens in walk/tour modes so rooms feel spacious & natural
      const targetFov = walkActive ? 65 : 52;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 6, dt);
        camera.updateProjectionMatrix();
      }

      // Day / Night atmosphere interpolation
      const nightFactor = s.isNight ? 1 : 0;
      _curBg.copy(_dayBg).lerp(_nightBg, nightFactor);
      scene.background = _curBg;
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(_curBg);
        scene.fog.density = THREE.MathUtils.lerp(0.0055, 0.01, nightFactor);
      }
      starMat.opacity = THREE.MathUtils.damp(starMat.opacity, s.isNight ? 0.85 : 0.0, 4, dt);
      stars.visible = starMat.opacity > 0.02;

      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, s.isNight ? 0.45 : 2.15, 4, dt);
      keyLight.color.setHex(s.isNight ? 0x9ab4e8 : 0xfff5e4);
      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, s.isNight ? 0.42 : 0.88, 4, dt);
      fillLight.intensity = THREE.MathUtils.damp(fillLight.intensity, s.isNight ? 0.35 : 0.65, 4, dt);

      const intTarget = s.isNight ? 3.4 : 1.1;
      for (const l of house.interiorLights) {
        l.intensity = THREE.MathUtils.damp(l.intensity, intTarget, 4, dt);
      }
      const extTarget = s.isNight ? 3.2 : 0.0;
      for (const l of house.exteriorLights) {
        l.intensity = THREE.MathUtils.damp(l.intensity, extTarget, 4, dt);
      }
      mats.warmEmissive.emissiveIntensity = s.isNight ? 1.85 : 0.45;

      // Spin ceiling fans gently
      for (const fan of house.spinners) {
        fan.rotation.y += dt * 3.2;
      }

      // Camera navigation (Orbit vs Guided Tour vs Free Walk)
      if (!walkActive) {
        controls.enabled = true;
        if (nav.isFlyingOrbit) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, nav.camPosGoal.x, 5.5, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, nav.camPosGoal.y, 5.5, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, nav.camPosGoal.z, 5.5, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, nav.orbitTargetGoal.x, 5.5, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, nav.orbitTargetGoal.y, 5.5, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, nav.orbitTargetGoal.z, 5.5, dt);
          if (
            camera.position.distanceTo(nav.camPosGoal) < 0.04 &&
            controls.target.distanceTo(nav.orbitTargetGoal) < 0.04
          ) {
            nav.isFlyingOrbit = false;
          }
        }
        controls.update();
      } else {
        controls.enabled = false;

        if (s.viewMode === 'guided-tour' && !nav.tourFinished) {
          const wp = TOUR_WAYPOINTS[nav.tourIndex];
          if (wp.requiresGateOpen && !s.gateOpen && !gateAutoTriggered) {
            gateAutoTriggered = true;
            callbacksRef.current.onGateAutoOpen();
          }
          const targetPos = _v1.set(...wp.camPos);
          const firstLookArr = wp.lookSweep && wp.lookSweep.length > 0 ? wp.lookSweep[0] : wp.lookAt;
          const targetLook = _v2.set(...firstLookArr);

          if (nav.tourProgress < 1) {
            nav.tourProgress = Math.min(1, nav.tourProgress + dt / wp.duration);
            const t = nav.tourProgress * nav.tourProgress * (3 - 2 * nav.tourProgress);
            camera.position.lerpVectors(nav.tourStartPos, targetPos, t);
            _forward.lerpVectors(nav.tourStartLook, targetLook, t);
            camera.lookAt(_forward);
          } else {
            camera.position.copy(targetPos);
            nav.tourDwellElapsed += dt;

            // Smooth panoramic sweep across all lookSweep keyframes inside the room
            const sweep = wp.lookSweep;
            if (sweep && sweep.length > 1 && wp.dwell > 0.05) {
              const u = THREE.MathUtils.clamp(nav.tourDwellElapsed / wp.dwell, 0, 1);
              const segCount = sweep.length - 1;
              const scaled = u * segCount;
              const idxA = Math.min(segCount - 1, Math.floor(scaled));
              const localT = scaled - idxA;
              const easedT = localT * localT * (3 - 2 * localT);
              const ptA = sweep[idxA];
              const ptB = sweep[idxA + 1];
              _forward.set(
                THREE.MathUtils.lerp(ptA[0], ptB[0], easedT),
                THREE.MathUtils.lerp(ptA[1], ptB[1], easedT),
                THREE.MathUtils.lerp(ptA[2], ptB[2], easedT)
              );
              camera.lookAt(_forward);
            } else {
              _forward.copy(targetLook);
              camera.lookAt(_forward);
            }

            if (nav.tourDwellElapsed >= wp.dwell) {
              if (nav.tourIndex + 1 < TOUR_WAYPOINTS.length) {
                nav.tourStartPos.copy(camera.position);
                // Seed next segment start look from the exact current look target
                nav.tourStartLook.copy(_forward);
                nav.tourIndex += 1;
                nav.tourProgress = 0;
                nav.tourDwellElapsed = 0;
                const nextWp = TOUR_WAYPOINTS[nav.tourIndex];
                callbacksRef.current.onTourStatusChange({
                  step: nextWp.step,
                  totalSteps: nextWp.totalSteps,
                  title: nextWp.title,
                  locationLabel: nextWp.locationLabel,
                  finished: false,
                });
              } else {
                nav.tourFinished = true;
                camera.getWorldDirection(_forward);
                nav.walkYaw = Math.atan2(-_forward.x, -_forward.z);
                nav.walkPitch = Math.asin(THREE.MathUtils.clamp(_forward.y, -0.9, 0.9));
                nav.walkFloorY = HOUSE_DIMS.firstFFL;
                callbacksRef.current.onTourStatusChange({
                  step: 13,
                  totalSteps: 13,
                  title: 'Tour finished. You can now walk freely.',
                  locationLabel: wp.locationLabel,
                  finished: true,
                });
              }
            }
          }
        } else {
          // Free-walk mode (or flying into clicked room)
          if (nav.isFlyingOrbit) {
            camera.position.x = THREE.MathUtils.damp(camera.position.x, nav.camPosGoal.x, 6.5, dt);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, nav.camPosGoal.y, 6.5, dt);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, nav.camPosGoal.z, 6.5, dt);
            if (camera.position.distanceTo(nav.camPosGoal) < 0.05) {
              nav.isFlyingOrbit = false;
            }
          }

          // Compute forward & right vectors on XZ plane from yaw
          _forward.set(-Math.sin(nav.walkYaw), 0, -Math.cos(nav.walkYaw)).normalize();
          _right.crossVectors(_forward, _up).normalize();

          const moveSpeed = 3.1 * dt;
          let moved = false;
          if (nav.keys['KeyW'] || nav.keys['ArrowUp']) {
            camera.position.addScaledVector(_forward, moveSpeed);
            moved = true;
          }
          if (nav.keys['KeyS'] || nav.keys['ArrowDown']) {
            camera.position.addScaledVector(_forward, -moveSpeed);
            moved = true;
          }
          if (nav.keys['KeyD'] || nav.keys['ArrowRight']) {
            camera.position.addScaledVector(_right, moveSpeed);
            moved = true;
          }
          if (nav.keys['KeyA'] || nav.keys['ArrowLeft']) {
            camera.position.addScaledVector(_right, -moveSpeed);
            moved = true;
          }

          if (moved) {
            nav.isFlyingOrbit = false;

            // Physical stair elevation transitions (walk-whole & post-tour)
            if (s.viewMode === 'walk-whole' || s.viewMode === 'guided-tour') {
              const inStairWell =
                camera.position.x < -2.1 &&
                camera.position.x > -5.25 &&
                camera.position.z > -3.0 &&
                camera.position.z < 1.05;

              if (inStairWell) {
                if (camera.position.z < -1.95 && nav.walkFloorY >= 0.85) {
                  // Mid-landing bridging lower & upper flights
                  nav.walkFloorY = HOUSE_DIMS.groundFFL + 1.78;
                } else if (camera.position.x > -3.65 && nav.walkFloorY < 2.6) {
                  // Lower flight (rises from 0.16 to 1.94)
                  const frac = THREE.MathUtils.clamp((0.8 - camera.position.z) / 2.75, 0, 1);
                  nav.walkFloorY = HOUSE_DIMS.groundFFL + frac * 1.78;
                } else if (camera.position.x <= -3.65 && nav.walkFloorY >= 1.25) {
                  // Upper flight (rises from 1.94 to 3.73) — ground-floor visitors stay underneath at 0.16 to reach Store
                  const frac = THREE.MathUtils.clamp((camera.position.z + 1.95) / 2.85, 0, 1);
                  nav.walkFloorY = HOUSE_DIMS.groundFFL + 1.78 + frac * 1.79;
                } else {
                  nav.walkFloorY = HOUSE_DIMS.groundFFL;
                }
              } else if (nav.walkFloorY >= 2.8) {
                nav.walkFloorY = HOUSE_DIMS.firstFFL;
              } else {
                nav.walkFloorY = HOUSE_DIMS.groundFFL;
              }
            }

            // Enforce solid wall, door-frame, furniture, car, and closed-gate collisions (2 passes for smooth corner sliding)
            const gateClosed = house.gateGroup.position.x > -6.5;
            for (let pass = 0; pass < 2; pass++) {
              if (s.viewMode === 'walk-first') {
                resolveBoxes(camera.position, PLAYER_RADIUS, house.colliders.first);
              } else if (
                (s.viewMode === 'walk-whole' || s.viewMode === 'guided-tour') &&
                nav.walkFloorY >= 2.8
              ) {
                resolveBoxes(camera.position, PLAYER_RADIUS, house.colliders.first);
              } else if (
                (s.viewMode === 'walk-whole' || s.viewMode === 'guided-tour') &&
                nav.walkFloorY >= 1.1
              ) {
                resolveBoxes(camera.position, PLAYER_RADIUS, house.colliders.stair);
              } else {
                resolveBoxes(camera.position, PLAYER_RADIUS, house.colliders.ground);
                resolveBoxes(camera.position, PLAYER_RADIUS, house.colliders.site);
                if (gateClosed) {
                  pushOutOfBox(camera.position, PLAYER_RADIUS, house.colliders.gate);
                }
              }
            }

            // Perimeter bounds: keep inside plot walls on Z < 6.3, allow street front outside open gate
            if (s.viewMode === 'walk-first') {
              camera.position.x = THREE.MathUtils.clamp(camera.position.x, -5.15, 5.15);
              camera.position.z = THREE.MathUtils.clamp(camera.position.z, -5.85, 5.92);
            } else if (camera.position.z < 6.3) {
              camera.position.x = THREE.MathUtils.clamp(camera.position.x, -5.12, 5.12);
              camera.position.z = THREE.MathUtils.clamp(camera.position.z, -5.85, 6.35);
            } else {
              camera.position.x = THREE.MathUtils.clamp(camera.position.x, -6.5, 6.5);
              camera.position.z = THREE.MathUtils.clamp(camera.position.z, 6.3, 12.2);
              if (Math.abs(camera.position.x) > 5.3) {
                camera.position.z = Math.max(6.45, camera.position.z);
              }
            }
          }

          if (!nav.isFlyingOrbit) {
            const targetEyeY = nav.walkFloorY + HOUSE_DIMS.eyeHeight;
            camera.position.y = THREE.MathUtils.damp(camera.position.y, targetEyeY, 8, dt);
          }

          // Look vector from yaw + pitch
          const cosP = Math.cos(nav.walkPitch);
          _v1.set(
            camera.position.x - Math.sin(nav.walkYaw) * cosP,
            camera.position.y + Math.sin(nav.walkPitch),
            camera.position.z - Math.cos(nav.walkYaw) * cosP
          );
          camera.lookAt(_v1);

          // Update room detection readout cleanly
          const detected = detectRoomLabel(camera.position.x, camera.position.y, camera.position.z);
          if (detected !== nav.lastLocation) {
            nav.lastLocation = detected;
            callbacksRef.current.onLocationChange(detected);
          }
        }
      }

      renderer.render(scene, camera);

      // Update projected 3D Room Names at ~15fps when enabled
      labelTick++;
      if (s.showRoomNames && !walkActive && labelTick % 3 === 0) {
        const width = mount.clientWidth;
        const height = mount.clientHeight;
        const nextLabels: ProjectedLabel[] = [];
        for (const r of ROOMS) {
          const isFirst = r.floor === 'first';
          if (isFirst && !showUpper) continue;
          if (!isFirst && !showGround) continue;

          const yOff = isFirst ? house.firstGroup.position.y : 0;
          _proj.set(r.labelPos[0], r.labelPos[1] + yOff, r.labelPos[2]);
          _proj.project(camera);
          const inFront = _proj.z > -1 && _proj.z < 1;
          const sx = (_proj.x * 0.5 + 0.5) * width;
          const sy = (-_proj.y * 0.5 + 0.5) * height;
          nextLabels.push({
            id: r.id,
            shortName: r.shortName,
            fullName: r.name,
            floor: r.floor,
            x: sx,
            y: sy,
            visible: inFront && sx > 40 && sx < width - 40 && sy > 60 && sy < height - 80,
          });
        }
        setLabels(nextLabels);
      } else if ((!s.showRoomNames || walkActive) && labelTick % 6 === 0) {
        setLabels((prev) => (prev.length > 0 ? [] : prev));
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      controls.dispose();
      starGeo.dispose();
      starMat.dispose();
      house.root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
        }
      });
      mats.dispose();
      textures.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === mount) {
        mount.removeChild(canvasEl);
      }
    };
  }, []);

  const walkActive = isWalkMode(viewMode);

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950">
      {/* Dedicated WebGL Mount */}
      <div
        ref={containerRef}
        className={`w-full h-full ${walkActive ? 'cursor-grab active:cursor-grabbing' : 'cursor-grab'}`}
      />

      {/* WebGL Context Lost Fallback */}
      {contextLost && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/95 p-6 text-center">
          <div className="max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="font-display text-lg font-semibold text-white">3D Viewport Paused</h2>
            <p className="mt-2 text-sm text-slate-300">
              Graphics context was interrupted. Reload or switch view to restore the 3D architectural model.
            </p>
          </div>
        </div>
      )}

      {/* 3D Projected Room Labels ("Room names" mode) */}
      {showRoomNames && !walkActive && labels.length > 0 && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {labels.map(
            (lbl) =>
              lbl.visible && (
                <div
                  key={lbl.id}
                  style={{
                    transform: `translate3d(${lbl.x}px, ${lbl.y}px, 0) translate(-50%, -50%)`,
                  }}
                  className="pointer-events-auto absolute left-0 top-0"
                >
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredLabelId(lbl.id)}
                    onMouseLeave={() => setHoveredLabelId(null)}
                    onClick={() => {
                      const room = ROOMS.find((r) => r.id === lbl.id);
                      if (room) onEnterRoomWalk(room);
                    }}
                    className="group flex flex-col items-center focus:outline-none"
                  >
                    <span className="whitespace-nowrap rounded-md border border-slate-200/80 bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-900 shadow-md transition-transform duration-150 group-hover:scale-105">
                      {lbl.shortName}
                    </span>
                    {hoveredLabelId === lbl.id && (
                      <span className="mt-1 whitespace-nowrap rounded-md bg-slate-900/95 px-2.5 py-1 text-[11px] font-medium text-amber-300 shadow-lg border border-white/15">
                        Walk into {lbl.shortName}
                      </span>
                    )}
                  </button>
                </div>
              )
          )}
        </div>
      )}
    </div>
  );
};
