export type ViewMode =
  | 'exterior'
  | 'ground-3d'
  | 'first-3d'
  | 'both-floors'
  | 'section'
  | 'walk-ground'
  | 'walk-first'
  | 'walk-whole'
  | 'guided-tour';

export type FloorLevel = 'ground' | 'first';

export interface RoomSpec {
  id: string;
  name: string;
  shortName: string;
  floor: FloorLevel;
  floorLabel: string;
  dimensionsFt: string;
  areaSqFt: number;
  description: string;
  labelPos: [number, number, number];
  walkPos: [number, number, number];
  walkLookAt: [number, number, number];
  orbitPos: [number, number, number];
  planRectFt: [number, number, number, number];
}

export interface TourWaypoint {
  step: number;
  totalSteps: number;
  roomId: string;
  title: string;
  locationLabel: string;
  camPos: [number, number, number];
  lookAt: [number, number, number];
  lookSweep?: [number, number, number][];
  duration: number;
  dwell: number;
  requiresGateOpen?: boolean;
}

/**
 * Architectural Presentation Scale (30 x 34 ft Double Storey Residence)
 * Generous 10.80 m x 12.24 m presentation footprint so every room, doorway,
 * and circulation aisle feels open, airy, and completely un-congested.
 *
 * Aligned Structural Bays:
 * - West Bay:   X in [-5.40, -2.05] (3.35 m)
 * - Center Bay: X in [-2.05, +1.35] (3.40 m)
 * - East Bay:   X in [+1.35, +5.40] (4.05 m)
 */
export const HOUSE_DIMS = {
  widthM: 10.8,
  depthM: 12.24,
  halfW: 5.4,
  halfD: 6.12,
  groundFFL: 0.16,
  groundHeight: 3.35,
  slabThickness: 0.22,
  firstFFL: 3.73,
  firstHeight: 3.25,
  roofTop: 7.18,
  parapetTop: 7.78,
  eyeHeight: 1.6,
  floorSepOffset: 3.1,
} as const;

const GF_EYE = HOUSE_DIMS.groundFFL + HOUSE_DIMS.eyeHeight; // 1.76m
const FF_EYE = HOUSE_DIMS.firstFFL + HOUSE_DIMS.eyeHeight;  // 5.33m

export const ROOMS: RoomSpec[] = [
  // Ground Floor Rooms
  {
    id: 'car-porch',
    name: 'Car Porch',
    shortName: 'Car Porch',
    floor: 'ground',
    floorLabel: 'Ground floor',
    dimensionsFt: '18.8 × 12.9 ft',
    areaSqFt: 242,
    description:
      'Covered driveway porch with warm timber slat soffit lighting, generous clearance around the parked sedan, and direct entry to both the main lounge and independent stair hall.',
    labelPos: [-2.1, 1.35, 3.9],
    walkPos: [-1.0, GF_EYE, 4.95],
    walkLookAt: [-0.85, GF_EYE - 0.1, 1.65],
    orbitPos: [-5.2, 4.8, 10.2],
    planRectFt: [0, 21.1, 18.8, 12.9],
  },
  {
    id: 'family-lounge',
    name: 'Family Lounge & Entrance',
    shortName: 'Lounge',
    floor: 'ground',
    floorLabel: 'Ground floor',
    dimensionsFt: '9.5 × 11.2 ft',
    areaSqFt: 129,
    description:
      'Central living hub connecting the porch entrance, kitchen, guest suite, and primary bedroom with fluted wood TV paneling and modern chandelier.',
    labelPos: [-0.35, 1.5, -0.35],
    walkPos: [-0.35, GF_EYE, 0.35],
    walkLookAt: [0.25, GF_EYE - 0.1, -1.9],
    orbitPos: [-0.35, 7.2, 5.2],
    planRectFt: [9.2, 10.2, 9.6, 10.9],
  },
  {
    id: 'guest-room',
    name: 'Guest / Multipurpose Room',
    shortName: 'Guest Room',
    floor: 'ground',
    floorLabel: 'Ground floor',
    dimensionsFt: '11.2 × 11.5 ft',
    areaSqFt: 129,
    description:
      'Front-right multipurpose suite featuring a slate-teal accent headboard wall, sheer full-height drapes, fitted wardrobe, and attached bath.',
    labelPos: [3.35, 1.5, 1.9],
    walkPos: [2.15, GF_EYE, 1.9],
    walkLookAt: [4.45, GF_EYE - 0.15, 1.95],
    orbitPos: [7.6, 6.0, 6.2],
    planRectFt: [18.8, 11.4, 11.2, 11.5],
  },
  {
    id: 'bath-2',
    name: 'Bath 2 (Guest, attached)',
    shortName: 'Bath 2',
    floor: 'ground',
    floorLabel: 'Ground floor',
    dimensionsFt: '7.5 × 6.0 ft',
    areaSqFt: 45,
    description:
      'Attached guest bathroom with frameless glass shower screen, charcoal porcelain accent wall, vessel vanity basin, and illuminated mirror.',
    labelPos: [2.65, 1.35, 5.05],
    walkPos: [2.6, GF_EYE, 4.45],
    walkLookAt: [2.7, GF_EYE - 0.15, 5.76],
    orbitPos: [6.4, 5.4, 9.0],
    planRectFt: [18.8, 22.9, 7.5, 11.1],
  },
  {
    id: 'kitchen',
    name: 'Kitchen',
    shortName: 'Kitc',
    floor: 'ground',
    floorLabel: 'Ground floor',
    dimensionsFt: '9.5 × 5.8 ft',
    areaSqFt: 55,
    description:
      'Galley kitchen finished in sage-green and warm oak cabinetry, stainless range hood, gas hob, and direct ventilation to the laundry court.',
    labelPos: [-0.35, 1.5, -3.45],
    walkPos: [-0.35, GF_EYE, -3.2],
    walkLookAt: [-1.4, GF_EYE - 0.15, -3.65],
    orbitPos: [-0.35, 7.2, -0.4],
    planRectFt: [9.2, 4.4, 9.6, 5.8],
  },
  {
    id: 'laundry',
    name: 'Laundry & Utility Court',
    shortName: 'Laundry',
    floor: 'ground',
    floorLabel: 'Ground floor',
    dimensionsFt: '9.5 × 4.4 ft',
    areaSqFt: 42,
    description:
      'Open-to-sky rear utility court housing a front-load washer, utility basin, and floating timber shelves for natural ventilation and daylight.',
    labelPos: [-0.35, 1.45, -5.3],
    walkPos: [-0.35, GF_EYE, -4.95],
    walkLookAt: [-0.35, GF_EYE - 0.1, -5.8],
    orbitPos: [-0.35, 7.4, -2.2],
    planRectFt: [9.2, 0, 9.6, 4.4],
  },
  {
    id: 'primary-bedroom',
    name: 'Primary Bedroom',
    shortName: 'Primary Bedroom',
    floor: 'ground',
    floorLabel: 'Ground floor',
    dimensionsFt: '11.2 × 10.8 ft',
    areaSqFt: 121,
    description:
      'Ground-floor master suite with warm sand fluted paneling, bedside lamps, dual sunset art frames, wardrobe, and en-suite Bath 1.',
    labelPos: [3.35, 1.5, -2.1],
    walkPos: [2.15, GF_EYE, -2.1],
    walkLookAt: [4.45, GF_EYE - 0.15, -2.1],
    orbitPos: [7.8, 6.4, -0.4],
    planRectFt: [18.8, 5.7, 11.2, 10.8],
  },
  {
    id: 'bath-1',
    name: 'Bath 1 (Primary, attached)',
    shortName: 'Bath 1',
    floor: 'ground',
    floorLabel: 'Ground floor',
    dimensionsFt: '11.2 × 5.7 ft',
    areaSqFt: 64,
    description:
      'En-suite master bathroom featuring a walk-in glass shower with rainfall head, ceramic vessel sink, vanity cabinet, and backlit mirror.',
    labelPos: [3.35, 1.4, -5.05],
    walkPos: [2.85, GF_EYE, -4.55],
    walkLookAt: [3.05, GF_EYE - 0.15, -5.76],
    orbitPos: [7.2, 6.4, -3.2],
    planRectFt: [18.8, 0, 11.2, 5.7],
  },
  {
    id: 'stair-hall',
    name: 'Stair Hall (independent entry)',
    shortName: 'Stair Hall',
    floor: 'ground',
    floorLabel: 'Ground floor',
    dimensionsFt: '9.2 × 12.5 ft',
    areaSqFt: 115,
    description:
      'Independent double-height stair hall accessible directly from the car porch, with marble treads, solid oak handrails, and tall natural stairwell window.',
    labelPos: [-3.7, 1.75, -0.8],
    walkPos: [-2.85, GF_EYE, 1.05],
    walkLookAt: [-2.85, GF_EYE + 0.35, -2.2],
    orbitPos: [-8.4, 6.4, 2.4],
    planRectFt: [0, 8.6, 9.2, 12.5],
  },
  {
    id: 'store',
    name: 'Store',
    shortName: 'Store',
    floor: 'ground',
    floorLabel: 'Ground floor',
    dimensionsFt: '9.2 × 8.6 ft',
    areaSqFt: 79,
    description:
      'Dedicated rear storage room tucked neatly behind the stair hall with shelving racks for household provisions and luggage.',
    labelPos: [-3.7, 1.45, -4.6],
    walkPos: [-3.5, GF_EYE, -3.65],
    walkLookAt: [-3.7, GF_EYE - 0.1, -5.5],
    orbitPos: [-7.8, 6.4, -3.2],
    planRectFt: [0, 0, 9.2, 8.6],
  },

  // First Floor Rooms
  {
    id: 'upper-lounge',
    name: 'Upper Family Lounge & Dining',
    shortName: 'Upper Lounge',
    floor: 'first',
    floorLabel: 'First floor',
    dimensionsFt: '9.5 × 15.7 ft',
    areaSqFt: 149,
    description:
      'Bright upper-level living and dining space with three brass pendant lights, 4-seat dining table, media wall, and sliding glass terrace doors.',
    labelPos: [-0.35, 5.2, 0.35],
    walkPos: [0.15, FF_EYE, 0.75],
    walkLookAt: [-0.35, FF_EYE - 0.1, -1.15],
    orbitPos: [-0.35, 11.2, 5.6],
    planRectFt: [9.2, 10.3, 9.6, 15.7],
  },
  {
    id: 'front-balcony',
    name: 'Front Balcony',
    shortName: 'Balcony',
    floor: 'first',
    floorLabel: 'First floor',
    dimensionsFt: '18.8 × 8.0 ft',
    areaSqFt: 150,
    description:
      'Elevated front terrace overlooking the streetscape with toughened glass balustrades, matte-black steel posts, and recessed soffit lighting.',
    labelPos: [-1.8, 5.0, 4.6],
    walkPos: [-0.65, FF_EYE, 4.45],
    walkLookAt: [-1.5, FF_EYE - 0.2, 6.2],
    orbitPos: [-4.2, 9.6, 10.8],
    planRectFt: [0, 26.0, 18.8, 8.0],
  },
  {
    id: 'bedroom-4',
    name: 'Bedroom 4',
    shortName: 'Bedroom 4',
    floor: 'first',
    floorLabel: 'First floor',
    dimensionsFt: '11.2 × 12.5 ft',
    areaSqFt: 140,
    description:
      'Upper front-right bedroom styled with warm terracotta fluted paneling, framed sunset prints, ceiling fan, and large street-facing window.',
    labelPos: [3.35, 5.2, 2.05],
    walkPos: [2.15, FF_EYE, 2.1],
    walkLookAt: [4.45, FF_EYE - 0.15, 2.1],
    orbitPos: [7.8, 10.8, 6.2],
    planRectFt: [18.8, 11.4, 11.2, 12.5],
  },
  {
    id: 'upper-kitchen',
    name: 'Upper Kitchen',
    shortName: 'Upper Kitc',
    floor: 'first',
    floorLabel: 'First floor',
    dimensionsFt: '9.5 × 7.2 ft',
    areaSqFt: 68,
    description:
      'Independent first-floor kitchenette featuring oak upper cabinets, sage-grey base units, stainless range hood, and rear court window.',
    labelPos: [-0.35, 5.2, -3.6],
    walkPos: [-0.35, FF_EYE, -3.2],
    walkLookAt: [-1.4, FF_EYE - 0.15, -3.65],
    orbitPos: [-0.35, 11.2, -0.4],
    planRectFt: [9.2, 3.1, 9.6, 7.2],
  },
  {
    id: 'bedroom-3',
    name: 'Bedroom 3',
    shortName: 'Bedroom 3',
    floor: 'first',
    floorLabel: 'First floor',
    dimensionsFt: '11.2 × 16.5 ft',
    areaSqFt: 185,
    description:
      'Spacious rear upper bedroom finished with sage-green fluted accent paneling, full wardrobe wall, ceiling fan, and tranquil rear view.',
    labelPos: [3.35, 5.2, -2.65],
    walkPos: [2.15, FF_EYE, -2.5],
    walkLookAt: [4.45, FF_EYE - 0.15, -2.65],
    orbitPos: [7.8, 11.2, -1.8],
    planRectFt: [18.8, 0, 11.2, 11.4],
  },
];

/**
 * Doorway-routed Guided Tour with full panoramic room sweeps.
 */
export const TOUR_WAYPOINTS: TourWaypoint[] = [
  {
    step: 0,
    totalSteps: 13,
    roomId: 'car-porch',
    title: 'Starting at the street',
    locationLabel: 'Street front',
    camPos: [-1.25, GF_EYE, 9.6],
    lookAt: [-0.6, 2.4, 5.8],
    lookSweep: [
      [-1.8, 2.5, 5.8],
      [0.3, 1.9, 6.1],
      [-1.2, GF_EYE, 4.0],
    ],
    duration: 1.8,
    dwell: 2.2,
    requiresGateOpen: true,
  },
  {
    step: 0,
    totalSteps: 13,
    roomId: 'car-porch',
    title: 'Entering Car Porch',
    locationLabel: 'Car Porch · Ground floor',
    camPos: [-1.0, GF_EYE, 4.0],
    lookAt: [-3.4, 1.25, 3.8],
    lookSweep: [
      [-3.4, 1.25, 3.8],
      [-0.85, 1.65, 1.65],
    ],
    duration: 2.2,
    dwell: 2.0,
    requiresGateOpen: true,
  },
  {
    step: 1,
    totalSteps: 13,
    roomId: 'family-lounge',
    title: 'Family Lounge & Entrance',
    locationLabel: 'Family Lounge & Entrance · Ground floor',
    camPos: [-0.35, GF_EYE, 0.35],
    lookAt: [-1.8, GF_EYE - 0.1, -0.25],
    lookSweep: [
      [-1.8, GF_EYE - 0.1, -0.25],
      [0.25, GF_EYE - 0.1, -2.0],
      [1.35, GF_EYE - 0.1, 0.85],
    ],
    duration: 2.0,
    dwell: 3.4,
  },
  {
    step: 2,
    totalSteps: 13,
    roomId: 'guest-room',
    title: 'Guest / Multipurpose Room',
    locationLabel: 'Guest / Multipurpose Room · Ground floor',
    camPos: [2.15, GF_EYE, 1.85],
    lookAt: [3.1, GF_EYE - 0.1, 0.2],
    lookSweep: [
      [3.1, GF_EYE - 0.1, 0.2],
      [5.1, GF_EYE - 0.15, 1.95],
      [2.55, GF_EYE - 0.15, 3.95],
    ],
    duration: 2.2,
    dwell: 3.6,
  },
  {
    step: 3,
    totalSteps: 13,
    roomId: 'bath-2',
    title: 'Bath 2 (Guest, attached)',
    locationLabel: 'Bath 2 (Guest, attached) · Ground floor',
    camPos: [2.6, GF_EYE, 4.45],
    lookAt: [1.85, GF_EYE - 0.15, 5.4],
    lookSweep: [
      [1.85, GF_EYE - 0.15, 5.4],
      [2.7, GF_EYE - 0.1, 5.8],
      [3.5, GF_EYE - 0.2, 5.6],
      [2.55, GF_EYE - 0.1, 3.8],
    ],
    duration: 1.9,
    dwell: 3.2,
  },
  // Transit back to Lounge -> Kitchen doorway
  {
    step: 4,
    totalSteps: 13,
    roomId: 'family-lounge',
    title: 'Heading to Kitchen',
    locationLabel: 'Family Lounge & Entrance · Ground floor',
    camPos: [-0.25, GF_EYE, -0.5],
    lookAt: [-1.15, GF_EYE - 0.1, -2.5],
    duration: 2.2,
    dwell: 0.2,
  },
  {
    step: 4,
    totalSteps: 13,
    roomId: 'kitchen',
    title: 'Kitchen',
    locationLabel: 'Kitchen · Ground floor',
    camPos: [-0.35, GF_EYE, -3.4],
    lookAt: [-1.7, GF_EYE - 0.15, -3.6],
    lookSweep: [
      [-1.7, GF_EYE - 0.15, -3.6],
      [0.95, GF_EYE - 0.1, -3.5],
      [0.25, GF_EYE - 0.1, -4.65],
    ],
    duration: 1.8,
    dwell: 3.2,
  },
  {
    step: 5,
    totalSteps: 13,
    roomId: 'laundry',
    title: 'Laundry & Utility Court',
    locationLabel: 'Laundry & Utility Court · Ground floor',
    camPos: [-0.15, GF_EYE, -5.0],
    lookAt: [-0.85, GF_EYE - 0.2, -5.75],
    lookSweep: [
      [-0.85, GF_EYE - 0.2, -5.75],
      [-0.35, GF_EYE + 0.55, -5.9],
      [0.25, GF_EYE - 0.1, -4.3],
    ],
    duration: 1.7,
    dwell: 3.0,
  },
  {
    step: 6,
    totalSteps: 13,
    roomId: 'family-lounge',
    title: 'Primary Bedroom',
    locationLabel: 'Family Lounge & Entrance · Ground floor',
    camPos: [0.25, GF_EYE, -1.0],
    lookAt: [1.8, GF_EYE - 0.1, -1.2],
    duration: 2.0,
    dwell: 0.2,
  },
  {
    step: 6,
    totalSteps: 13,
    roomId: 'primary-bedroom',
    title: 'Primary Bedroom',
    locationLabel: 'Primary Bedroom · Ground floor',
    camPos: [2.15, GF_EYE, -2.0],
    lookAt: [3.15, GF_EYE - 0.15, -0.45],
    lookSweep: [
      [3.15, GF_EYE - 0.15, -0.45],
      [5.1, GF_EYE - 0.15, -2.1],
      [2.65, GF_EYE - 0.15, -4.1],
    ],
    duration: 1.9,
    dwell: 3.6,
  },
  {
    step: 7,
    totalSteps: 13,
    roomId: 'bath-1',
    title: 'Bath 1 (Primary, attached)',
    locationLabel: 'Bath 1 (Primary, attached) · Ground floor',
    camPos: [2.85, GF_EYE, -4.55],
    lookAt: [1.85, GF_EYE - 0.15, -5.4],
    lookSweep: [
      [1.85, GF_EYE - 0.15, -5.4],
      [3.05, GF_EYE - 0.1, -5.8],
      [4.25, GF_EYE - 0.2, -5.7],
      [2.55, GF_EYE - 0.1, -3.8],
    ],
    duration: 1.8,
    dwell: 3.2,
  },
  {
    step: 8,
    totalSteps: 13,
    roomId: 'family-lounge',
    title: 'Walking to Stair Hall',
    locationLabel: 'Family Lounge & Entrance · Ground floor',
    camPos: [-0.7, GF_EYE, 0.55],
    lookAt: [-0.85, GF_EYE - 0.1, 2.2],
    duration: 2.2,
    dwell: 0.1,
  },
  {
    step: 8,
    totalSteps: 13,
    roomId: 'car-porch',
    title: 'Stair Hall (independent entry)',
    locationLabel: 'Car Porch · Ground floor',
    camPos: [-1.75, GF_EYE, 2.35],
    lookAt: [-2.85, GF_EYE, 1.3],
    duration: 1.4,
    dwell: 0.2,
  },
  {
    step: 8,
    totalSteps: 13,
    roomId: 'stair-hall',
    title: 'Stair Hall (independent entry)',
    locationLabel: 'Stair Hall (independent entry) · Ground floor',
    camPos: [-2.85, GF_EYE, 1.05],
    lookAt: [-2.85, GF_EYE + 0.3, -2.2],
    lookSweep: [
      [-5.1, GF_EYE + 0.4, -0.8],
      [-2.85, GF_EYE + 0.4, -2.3],
    ],
    duration: 1.4,
    dwell: 1.8,
  },
  {
    step: 9,
    totalSteps: 13,
    roomId: 'stair-hall',
    title: 'Climbing Staircase',
    locationLabel: 'Stair Hall (independent entry) · Staircase',
    camPos: [-4.45, GF_EYE + 1.78, -2.1],
    lookAt: [-4.45, FF_EYE - 0.1, 1.0],
    duration: 2.0,
    dwell: 0.2,
  },
  {
    step: 9,
    totalSteps: 13,
    roomId: 'stair-hall',
    title: 'Arriving Upstairs',
    locationLabel: 'Stair Hall (independent entry) · First floor',
    camPos: [-3.4, FF_EYE, 1.65],
    lookAt: [-1.2, FF_EYE - 0.1, 1.4],
    duration: 1.6,
    dwell: 0.2,
  },
  {
    step: 9,
    totalSteps: 13,
    roomId: 'upper-lounge',
    title: 'Upper Family Lounge & Dining',
    locationLabel: 'Upper Family Lounge & Dining · First floor',
    camPos: [0.15, FF_EYE, 0.85],
    lookAt: [-0.35, FF_EYE - 0.15, -1.2],
    lookSweep: [
      [-0.35, FF_EYE - 0.15, -1.2],
      [1.15, FF_EYE - 0.1, 0.55],
      [-1.05, FF_EYE - 0.1, 0.6],
      [-0.35, FF_EYE - 0.1, 3.6],
    ],
    duration: 1.8,
    dwell: 3.8,
  },
  {
    step: 10,
    totalSteps: 13,
    roomId: 'front-balcony',
    title: 'Front Balcony',
    locationLabel: 'Front Balcony · First floor',
    camPos: [-0.7, FF_EYE, 4.45],
    lookAt: [-4.2, FF_EYE - 0.1, 5.1],
    lookSweep: [
      [-4.2, FF_EYE - 0.1, 5.1],
      [-1.5, FF_EYE - 0.25, 7.0],
      [1.5, FF_EYE - 0.1, 4.8],
      [-0.1, FF_EYE - 0.1, 2.7],
    ],
    duration: 2.0,
    dwell: 3.2,
  },
  {
    step: 11,
    totalSteps: 13,
    roomId: 'upper-lounge',
    title: 'Bedroom 4',
    locationLabel: 'Upper Family Lounge & Dining · First floor',
    camPos: [0.3, FF_EYE, 2.15],
    lookAt: [1.8, FF_EYE - 0.1, 2.2],
    duration: 1.6,
    dwell: 0.1,
  },
  {
    step: 11,
    totalSteps: 13,
    roomId: 'bedroom-4',
    title: 'Bedroom 4',
    locationLabel: 'Bedroom 4 · First floor',
    camPos: [2.15, FF_EYE, 2.15],
    lookAt: [3.15, FF_EYE - 0.15, 0.2],
    lookSweep: [
      [3.15, FF_EYE - 0.15, 0.2],
      [5.1, FF_EYE - 0.15, 2.1],
      [3.35, FF_EYE - 0.1, 4.1],
      [1.1, FF_EYE - 0.1, 2.2],
    ],
    duration: 1.7,
    dwell: 3.6,
  },
  {
    step: 12,
    totalSteps: 13,
    roomId: 'upper-lounge',
    title: 'Upper Kitchen',
    locationLabel: 'Upper Family Lounge & Dining · First floor',
    camPos: [-0.35, FF_EYE, -0.6],
    lookAt: [-0.35, FF_EYE - 0.1, -2.8],
    duration: 1.8,
    dwell: 0.1,
  },
  {
    step: 12,
    totalSteps: 13,
    roomId: 'upper-kitchen',
    title: 'Upper Kitchen',
    locationLabel: 'Upper Kitchen · First floor',
    camPos: [-0.35, FF_EYE, -3.55],
    lookAt: [-1.7, FF_EYE - 0.15, -3.65],
    lookSweep: [
      [-1.7, FF_EYE - 0.15, -3.65],
      [-0.35, FF_EYE - 0.1, -4.8],
      [0.95, FF_EYE - 0.1, -3.65],
    ],
    duration: 1.7,
    dwell: 3.2,
  },
  {
    step: 13,
    totalSteps: 13,
    roomId: 'upper-lounge',
    title: 'Bedroom 3',
    locationLabel: 'Upper Family Lounge & Dining · First floor',
    camPos: [0.3, FF_EYE, -1.5],
    lookAt: [1.8, FF_EYE - 0.1, -1.6],
    duration: 1.7,
    dwell: 0.1,
  },
  {
    step: 13,
    totalSteps: 13,
    roomId: 'bedroom-3',
    title: 'Bedroom 3',
    locationLabel: 'Bedroom 3 · First floor',
    camPos: [2.15, FF_EYE, -2.45],
    lookAt: [3.25, FF_EYE - 0.15, -5.6],
    lookSweep: [
      [3.25, FF_EYE - 0.15, -5.6],
      [5.1, FF_EYE - 0.15, -2.65],
      [3.2, FF_EYE - 0.15, -0.5],
    ],
    duration: 1.8,
    dwell: 3.6,
  },
];

export const MODELING_GUIDE_STEPS = [
  {
    step: '01',
    title: 'Establish Plot & Structural Grid (30 × 34 ft)',
    summary:
      'Start with aligned structural bays (West Stair/Store, Central Lounge/Kitchen, East Suites) so ground and first-floor walls stack cleanly without awkward offsets.',
  },
  {
    step: '02',
    title: 'Extrude Walls with Parametric Openings',
    summary:
      'Model walls as clean structural segments rather than solid boxes—leaving true doorway spans (0.95 m × 2.15 m) and window apertures with lintels and sills.',
  },
  {
    step: '03',
    title: 'Separate Floors & Roof into Independent Groups',
    summary:
      'Nest every object into semantic scene-graph layers: Site/Gate, Ground Floor, First Floor, and Roof for instant cutaways, floor separation, and section clipping.',
  },
  {
    step: '04',
    title: 'Build Composite 3–12 Part Furniture Prefabs',
    summary:
      'Assemble each bed, sofa, wardrobe, kitchen island, vanity, and vehicle as a bottom-pivoted THREE.Group scaled cleanly so doors swing freely and aisles stay ≥ 1.0 m wide.',
  },
  {
    step: '05',
    title: 'Calibrate Day/Night PBR Lighting & PMREM Reflections',
    summary:
      'Pair a procedural studio RoomEnvironment map with a warm/cool key-fill directional rig and interior warm point lights for balanced Night and Day illumination.',
  },
  {
    step: '06',
    title: 'Choreograph Doorway Transit & Panorama Sweeps',
    summary:
      'Route guided tours through doorway waypoints at eye height (1.60 m) with a 64° architectural lens and pan smoothly across each room before moving to the next.',
  },
];
