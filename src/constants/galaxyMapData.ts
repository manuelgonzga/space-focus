/**
 * Galaxy Map data — split into 3 independent sections,
 * each with its own canvas dimensions and positions.
 */

export interface MapBody {
    imageIndex: number;
    x: number;
    y: number;
    displaySize: number;
    parentIndex?: number;
    orbitRadius?: number;
}

export interface OrbitRing {
    radius: number;
    label: string;
    dashed?: boolean;
}

export interface ZoneLabel {
    x: number;
    y: number;
    text: string;
}

export interface MapSection {
    id: 'solar' | 'deepspace' | 'fictional';
    title: string;
    subtitle: string;
    icon: string;
    color: string;
    glowColor: string;
    width: number;
    height: number;
    centerX: number;
    centerY: number;
    bodies: MapBody[];
    orbitRings: OrbitRing[];
    zoneLabels: ZoneLabel[];
    hasSun?: boolean;
}

/* ─── helpers ──────────────────────────────────── */
const polar = (cx: number, cy: number, r: number, deg: number) => ({
    x: Math.round(cx + r * Math.cos((deg * Math.PI) / 180)),
    y: Math.round(cy + r * Math.sin((deg * Math.PI) / 180)),
});

const moonOf = (px: number, py: number, dist: number, deg: number) =>
    polar(px, py, dist, deg);

/* ═══════════════════════════════════════════════════
   SECTION 1: SOLAR SYSTEM
   ═══════════════════════════════════════════════════ */
const SOL_W = 2600;
const SOL_H = 2600;
const SOL_CX = SOL_W / 2;
const SOL_CY = SOL_H / 2;

const R_MERCURY = 110;
const R_VENUS = 175;
const R_EARTH = 245;
const R_MARS = 320;
const R_BELT = 390;
const R_JUPITER = 500;
const R_SATURN = 630;
const R_URANUS = 740;
const R_NEPTUNE = 850;
const R_KUIPER = 960;

const mercury = polar(SOL_CX, SOL_CY, R_MERCURY, 35);
const venus = polar(SOL_CX, SOL_CY, R_VENUS, 155);
const earth = polar(SOL_CX, SOL_CY, R_EARTH, 250);
const mars = polar(SOL_CX, SOL_CY, R_MARS, 340);
const jupiter = polar(SOL_CX, SOL_CY, R_JUPITER, 55);
const saturn = polar(SOL_CX, SOL_CY, R_SATURN, 175);
const uranus = polar(SOL_CX, SOL_CY, R_URANUS, 295);
const neptune = polar(SOL_CX, SOL_CY, R_NEPTUNE, 85);
const pluto = polar(SOL_CX, SOL_CY, R_KUIPER, 205);
const haumea = polar(SOL_CX, SOL_CY, R_KUIPER, 320);
const makemake = polar(SOL_CX, SOL_CY, R_KUIPER, 270);
const ceres = polar(SOL_CX, SOL_CY, R_BELT, 120);

const SOLAR_SYSTEM: MapSection = {
    id: 'solar',
    title: 'SOLAR SYSTEM',
    subtitle: 'Our home star and its worlds',
    icon: '',
    color: '#ffcc33',
    glowColor: 'rgba(255,204,50,0.15)',
    width: SOL_W,
    height: SOL_H,
    centerX: SOL_CX,
    centerY: SOL_CY,
    hasSun: true,
    orbitRings: [
        { radius: R_MERCURY, label: '' },
        { radius: R_VENUS, label: '' },
        { radius: R_EARTH, label: '' },
        { radius: R_MARS, label: '' },
        { radius: R_BELT, label: 'ASTEROID BELT', dashed: true },
        { radius: R_JUPITER, label: '' },
        { radius: R_SATURN, label: '' },
        { radius: R_URANUS, label: '' },
        { radius: R_NEPTUNE, label: '' },
        { radius: R_KUIPER, label: 'KUIPER BELT', dashed: true },
    ],
    zoneLabels: [
        { x: SOL_CX, y: SOL_CY - R_EARTH - 44, text: 'INNER SYSTEM' },
        { x: SOL_CX, y: SOL_CY - R_SATURN - 44, text: 'OUTER SYSTEM' },
    ],
    bodies: [
        // Planets
        { imageIndex: 17, ...mercury, displaySize: 24, orbitRadius: R_MERCURY },
        { imageIndex: 37, ...venus, displaySize: 30, orbitRadius: R_VENUS },
        { imageIndex: 15, ...earth, displaySize: 32, orbitRadius: R_EARTH },
        { imageIndex: 16, ...mars, displaySize: 28, orbitRadius: R_MARS },
        { imageIndex: 13, ...jupiter, displaySize: 62, orbitRadius: R_JUPITER },
        { imageIndex: 33, ...saturn, displaySize: 58, orbitRadius: R_SATURN },
        { imageIndex: 36, ...uranus, displaySize: 44, orbitRadius: R_URANUS },
        { imageIndex: 19, ...neptune, displaySize: 42, orbitRadius: R_NEPTUNE },
        // Belt & Kuiper
        { imageIndex: 47, ...ceres, displaySize: 20 },
        { imageIndex: 75, ...pluto, displaySize: 24 },
        { imageIndex: 49, ...haumea, displaySize: 20 },
        { imageIndex: 51, ...makemake, displaySize: 20 },
        // Special
        { imageIndex: 10, x: SOL_CX - 300, y: SOL_CY - 480, displaySize: 16 }, // 'Oumuamua
        // Earth's moon
        { imageIndex: 29, ...moonOf(earth.x, earth.y, 62, 45), displaySize: 18, parentIndex: 15 },
        // Mars moons
        { imageIndex: 71, ...moonOf(mars.x, mars.y, 54, 130), displaySize: 14, parentIndex: 16 },
        { imageIndex: 69, ...moonOf(mars.x, mars.y, 66, 255), displaySize: 12, parentIndex: 16 },
        // Jupiter moons
        { imageIndex: 27, ...moonOf(jupiter.x, jupiter.y, 68, 15), displaySize: 18, parentIndex: 13 },
        { imageIndex: 25, ...moonOf(jupiter.x, jupiter.y, 78, 105), displaySize: 18, parentIndex: 13 },
        { imageIndex: 70, ...moonOf(jupiter.x, jupiter.y, 88, 200), displaySize: 20, parentIndex: 13 },
        { imageIndex: 54, ...moonOf(jupiter.x, jupiter.y, 76, 295), displaySize: 18, parentIndex: 13 },
        // Saturn moons
        { imageIndex: 31, ...moonOf(saturn.x, saturn.y, 80, 40), displaySize: 22, parentIndex: 33 },
        { imageIndex: 24, ...moonOf(saturn.x, saturn.y, 66, 130), displaySize: 16, parentIndex: 33 },
        { imageIndex: 30, ...moonOf(saturn.x, saturn.y, 60, 220), displaySize: 14, parentIndex: 33 },
        { imageIndex: 26, ...moonOf(saturn.x, saturn.y, 72, 310), displaySize: 14, parentIndex: 33 },
        { imageIndex: 28, ...moonOf(saturn.x, saturn.y, 84, 355), displaySize: 16, parentIndex: 33 },
        // Uranus moons
        { imageIndex: 22, ...moonOf(uranus.x, uranus.y, 60, 55), displaySize: 16, parentIndex: 36 },
        { imageIndex: 23, ...moonOf(uranus.x, uranus.y, 68, 190), displaySize: 14, parentIndex: 36 },
        // Neptune moons
        { imageIndex: 32, ...moonOf(neptune.x, neptune.y, 64, 140), displaySize: 18, parentIndex: 19 },
        // Pluto moon
        { imageIndex: 68, ...moonOf(pluto.x, pluto.y, 52, 315), displaySize: 16, parentIndex: 75 },
    ],
};

/* ═══════════════════════════════════════════════════
   SECTION 2: DEEP SPACE
   ═══════════════════════════════════════════════════ */
const DS_W = 2200;
const DS_H = 2200;
const DS_CX = DS_W / 2;
const DS_CY = DS_H / 2;

// Exoplanets in a ring at r=500
const R_EXO = 500;
const exoAngles = Array.from({ length: 20 }, (_, i) => i * 18);
const exoPos = exoAngles.map(a => polar(DS_CX, DS_CY, R_EXO, a));

// Nebulae & galaxies in an outer ring at r=900
const R_NEB = 900;

const DEEP_SPACE: MapSection = {
    id: 'deepspace',
    title: 'DEEP SPACE',
    subtitle: 'Exoplanets, nebulae & galaxies',
    icon: '',
    color: '#00e5ff',
    glowColor: 'rgba(0,229,255,0.15)',
    width: DS_W,
    height: DS_H,
    centerX: DS_CX,
    centerY: DS_CY,
    orbitRings: [
        { radius: R_EXO, label: 'EXOPLANET ZONE', dashed: true },
        { radius: R_NEB, label: 'NEBULAE & GALAXIES', dashed: true },
    ],
    zoneLabels: [
        { x: DS_CX, y: DS_CY - 60, text: 'DEEP SPACE' },
    ],
    bodies: [
        // Exoplanets
        { imageIndex: 1, ...exoPos[0], displaySize: 28 },
        { imageIndex: 2, ...exoPos[1], displaySize: 30 },
        { imageIndex: 3, ...exoPos[2], displaySize: 32 },
        { imageIndex: 4, ...exoPos[3], displaySize: 30 },
        { imageIndex: 5, ...exoPos[4], displaySize: 32 },
        { imageIndex: 6, ...exoPos[5], displaySize: 28 },
        { imageIndex: 7, ...exoPos[6], displaySize: 26 },
        { imageIndex: 8, ...exoPos[7], displaySize: 30 },
        { imageIndex: 11, ...exoPos[8], displaySize: 30 },
        { imageIndex: 12, ...exoPos[9], displaySize: 32 },
        { imageIndex: 14, ...exoPos[10], displaySize: 32 },
        { imageIndex: 20, ...exoPos[11], displaySize: 32 },
        { imageIndex: 21, ...exoPos[12], displaySize: 30 },
        { imageIndex: 34, ...exoPos[13], displaySize: 28 },
        { imageIndex: 35, ...exoPos[14], displaySize: 30 },
        { imageIndex: 38, ...exoPos[15], displaySize: 32 },
        { imageIndex: 48, ...exoPos[16], displaySize: 32 },
        { imageIndex: 50, ...exoPos[17], displaySize: 30 },
        { imageIndex: 52, ...exoPos[18], displaySize: 30 },
        { imageIndex: 67, ...exoPos[19], displaySize: 32 },
        // Nebulae
        { imageIndex: 18, ...polar(DS_CX, DS_CY, R_NEB, 15), displaySize: 44 },
        { imageIndex: 72, ...polar(DS_CX, DS_CY, R_NEB, 95), displaySize: 40 },
        { imageIndex: 73, ...polar(DS_CX, DS_CY, R_NEB, 175), displaySize: 42 },
        { imageIndex: 74, ...polar(DS_CX, DS_CY, R_NEB, 255), displaySize: 46 },
        // Galaxies & Black Hole
        { imageIndex: 53, ...polar(DS_CX, DS_CY, R_NEB, 330), displaySize: 50 }, // Andromeda
        { imageIndex: 65, ...polar(DS_CX, DS_CY, R_NEB, 55), displaySize: 48 },  // Sombrero
        { imageIndex: 66, ...polar(DS_CX, DS_CY, R_NEB, 215), displaySize: 52 }, // Milky Way
        // Sagittarius A* — supermassive black hole at the heart of the Milky Way
        { imageIndex: 9, ...polar(DS_CX, DS_CY, R_NEB - 85, 225), displaySize: 38 },
    ],
};

/* ═══════════════════════════════════════════════════
   SECTION 3: FICTIONAL WORLDS
   ═══════════════════════════════════════════════════ */
const FIC_W = 1800;
const FIC_H = 1800;
const FIC_CX = FIC_W / 2;
const FIC_CY = FIC_H / 2;

// Two concentric rings + centre
const R_FIC_INNER = 280;
const R_FIC_OUTER = 560;

const ficInner = (i: number, total: number) =>
    polar(FIC_CX, FIC_CY, R_FIC_INNER, (i / total) * 360 - 90);
const ficOuter = (i: number, total: number) =>
    polar(FIC_CX, FIC_CY, R_FIC_OUTER, (i / total) * 360 - 90);

const FICTIONAL: MapSection = {
    id: 'fictional',
    title: 'UNKNOWN SECTOR',
    subtitle: 'Worlds from fiction & imagination',
    icon: '',
    color: '#a855f7',
    glowColor: 'rgba(168,85,247,0.15)',
    width: FIC_W,
    height: FIC_H,
    centerX: FIC_CX,
    centerY: FIC_CY,
    orbitRings: [
        { radius: R_FIC_INNER, label: '', dashed: true },
        { radius: R_FIC_OUTER, label: '', dashed: true },
    ],
    zoneLabels: [
        { x: FIC_CX, y: FIC_CY - 40, text: '⚠ UNCHARTED TERRITORY' },
    ],
    bodies: [
        // Inner ring — 8 planets
        { imageIndex: 39, ...ficInner(0, 8), displaySize: 34 }, // Arrakis
        { imageIndex: 41, ...ficInner(1, 8), displaySize: 36 }, // Death Star
        { imageIndex: 43, ...ficInner(2, 8), displaySize: 34 }, // Krypton
        { imageIndex: 45, ...ficInner(3, 8), displaySize: 32 }, // Miller's Planet
        { imageIndex: 55, ...ficInner(4, 8), displaySize: 36 }, // Coruscant
        { imageIndex: 57, ...ficInner(5, 8), displaySize: 32 }, // Dagobah
        { imageIndex: 59, ...ficInner(6, 8), displaySize: 34 }, // Gallifrey
        { imageIndex: 61, ...ficInner(7, 8), displaySize: 34 }, // Tatooine
        // Outer ring — 10 planets
        { imageIndex: 40, ...ficOuter(0, 10), displaySize: 38 }, // Ego
        { imageIndex: 42, ...ficOuter(1, 10), displaySize: 32 }, // Hoth
        { imageIndex: 44, ...ficOuter(2, 10), displaySize: 30 }, // LV-426
        { imageIndex: 46, ...ficOuter(3, 10), displaySize: 34 }, // Pandora
        { imageIndex: 56, ...ficOuter(4, 10), displaySize: 36 }, // Cybertron
        { imageIndex: 58, ...ficOuter(5, 10), displaySize: 34 }, // Dreadnaught
        { imageIndex: 60, ...ficOuter(6, 10), displaySize: 32 }, // Knowhere
        { imageIndex: 62, ...ficOuter(7, 10), displaySize: 38 }, // The Traveler
        { imageIndex: 63, ...ficOuter(8, 10), displaySize: 32 }, // Reach
        { imageIndex: 64, ...ficOuter(9, 10), displaySize: 32 }, // Mustafar
    ],
};

/* ═══════════════════════════════════════════════════
   EXPORTS
   ═══════════════════════════════════════════════════ */
export const MAP_SECTIONS: MapSection[] = [SOLAR_SYSTEM, DEEP_SPACE, FICTIONAL];

/** All bodies across all sections — for counting totals */
export const ALL_BODIES: MapBody[] = [
    ...SOLAR_SYSTEM.bodies,
    ...DEEP_SPACE.bodies,
    ...FICTIONAL.bodies,
];
