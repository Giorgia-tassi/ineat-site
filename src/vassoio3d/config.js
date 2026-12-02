// =============================================================================
// InEat · Animazione 3D del vassoio modulare – PARAMETRI DA RIFINIRE
// Tutte le misure sono in "unità scena" (1 unità ≈ 10 cm: il vassoio è 32 × 22 cm).
// Asse X = sinistra/destra, asse Y = alto/basso, asse Z = fronte(+)/retro(−)
// ("Nord-Sud" della richiesta = asse Z).
// =============================================================================

// --- Timeline (secondi) ------------------------------------------------------
export const TIMELINE = {
  staticEnd: 1.0, // Fase 1  0.0 → 1.0  vassoio fermo, vista tre-quarti
  waveEnd: 3.5, //   Fase 2  1.0 → 3.5  onda lungo Z che rallenta
  flatEnd: 4.2, //   Fase 3  3.5 → 4.2  ritorno piatto e rigido
  dropStart: 4.2, // Fase 4  4.2 → 6.5  calata e incastro dei contenitori
  dropEnd: 6.5,
  hold: 0.5, //      pausa finale sull'inquadratura (inclusa nel video)
};
export const DURATION = TIMELINE.dropEnd + TIMELINE.hold; // 7.0 s

// --- Onda (Fase 2–3) ---------------------------------------------------------
export const WAVE = {
  amplitude: 0.085, // spostamento verticale massimo (lo spessore del vassoio è ~0.29)
  wavelength: 2.0, //  lunghezza d'onda lungo Z (profondità del vassoio = 2.2)
  speed: 1.15, //      cicli al secondo all'inizio dell'onda
  slowDown: 0.6, //    0 = velocità costante, 1 = si ferma del tutto a fine fase 2
  rampIn: 0.45, //     secondi per arrivare all'ampiezza piena
  residual: 0.12, //   frazione d'ampiezza rimasta a 3.5 s, annullata nella fase 3
  tessellation: 0.07, // lunghezza max dei lati dei triangoli (più piccolo = curva più liscia)
};

// --- Vassoio (Base Tray) -----------------------------------------------------
export const TRAY = {
  width: 3.2, //  X
  depth: 2.2, //  Z
  radius: 0.38, // raggio degli angoli esterni
  height: 0.26, // altezza della flangia esterna (senza smusso)
  lift: 0.42, //  quota a cui è sospeso sopra il piano (ombra di contatto)
  flangeWidth: 0.14, //  larghezza del bordo esterno
  gasketWidth: 0.045, // anello bianco (guarnizione) come nei render
  innerWallWidth: 0.07, // gradino interno
  floorY: 0.05, // spessore del fondo = quota del piano interno
};
// Dimensioni del vano interno derivate (non modificare: si aggiornano da sole)
TRAY.wellWidth = TRAY.width - 2 * (TRAY.flangeWidth + TRAY.gasketWidth + TRAY.innerWallWidth);
TRAY.wellDepth = TRAY.depth - 2 * (TRAY.flangeWidth + TRAY.gasketWidth + TRAY.innerWallWidth);

// --- Binari (sistema di guida) ----------------------------------------------
// Binari paralleli all'asse Z, profilo a "T" (gambo + cappello) su cui
// agganciano le alette inferiori dei contenitori.
export const RAILS = {
  x: [-1.24, 0.33, 1.24], // posizioni dei binari sull'asse X
  length: TRAY.wellDepth - 0.1,
  stemWidth: 0.05,
  stemHeight: 0.05,
  capWidth: 0.11,
  capHeight: 0.025,
  clearance: 0.012, // gioco tra contenitore e cappello del binario
  stops: [-0.02], //   fermi bianchi intermedi (quota Z) oltre a quelli di testa
};
export const RAIL_TOP = TRAY.floorY + RAILS.stemHeight + RAILS.capHeight;

// --- Materiali Bio-PP --------------------------------------------------------
// Finitura satinata: roughness media + clearcoat leggero.
export const TRAY_FINISHES = {
  blu: { label: 'Blu InEat', color: '#1849BA', roughness: 0.26, clearcoat: 1 },
  naturale: { label: 'Bio-PP naturale', color: '#DCD2BD', roughness: 0.45, clearcoat: 0.4 },
  rosso: { label: 'Rosso', color: '#B80E2A', roughness: 0.28, clearcoat: 1 },
};
export const DEFAULT_FINISH = 'blu';

export const MATERIALS = {
  accent: { color: '#EEF1F4', roughness: 0.4 }, // guarnizione e fermi bianchi
  boxBioPP: { color: '#F4F6F8', roughness: 0.42, clearcoat: 0.35 }, // contenitore Bio-PP bianco
  bagasse: { color: '#D9C7A4', roughness: 0.88, clearcoat: 0 }, //    polpa di cellulosa (bagassa)
};

// --- Contenitori porta-pasto (Meal Boxes) -----------------------------------
// col: 0 = tra il 1° e il 2° binario, 1 = tra il 2° e il 3°
// z: [inizio, fine] sull'asse Z · height: altezza del corpo · order: ordine di calata
// body / lid: 'boxBioPP' | 'bagasse' | 'tray' (colore del vassoio)
export const BOXES = [
  { id: 'principale', col: 0, z: [-0.74, 0.1], height: 0.33, body: 'boxBioPP', lid: 'tray', order: 0 },
  { id: 'dessert', col: 1, z: [-0.74, -0.1], height: 0.29, body: 'bagasse', lid: 'bagasse', order: 1 },
  { id: 'contorno', col: 0, z: [0.16, 0.74], height: 0.29, body: 'boxBioPP', lid: 'boxBioPP', order: 2 },
  { id: 'posate', col: 1, z: [-0.04, 0.74], height: 0.2, body: 'bagasse', lid: 'tray', order: 3 },
];

// --- Calata e incastro (Fase 4) ---------------------------------------------
export const DROP = {
  stagger: 0.26, //   ritardo tra un contenitore e il successivo
  descent: 0.9, //    durata della discesa fino alla quota di aggancio
  snap: 0.14, //      scatto finale sui binari (accelerato)
  startHeight: 3.2, // quota di partenza sopra il vassoio (fuori inquadratura)
  hover: 0.2, //      quota sopra la sede in cui il contenitore si allinea
  offset: [0.35, -0.45], // disallineamento iniziale [x, z] che si annulla scendendo
  spin: 12, //        rotazione iniziale (gradi) attorno a Y
  bounce: 0.022, //   altezza del micro-rimbalzo dopo lo scatto
  trayRecoil: 0.012, // piccolo affondamento del vassoio a ogni scatto
};

// --- Telecamera ---------------------------------------------------------------
// Orbita automatica delicata: valori [inizio, fine] interpolati su tutta la durata.
export const CAMERA = {
  fov: 30,
  target: [0, 0.48, 0.05],
  distance: [7.4, 6.6],
  elevation: [37, 33], // gradi sopra l'orizzonte (~35° richiesti)
  azimuth: [-40, -20], // gradi: 0 = di fronte, negativo = da sinistra
};

// --- Esportazione video -------------------------------------------------------
export const VIDEO = {
  width: 1920,
  height: 1080,
  fps: 60,
  bitrate: 18_000_000,
  fileName: 'ineat-vassoio-modulare.mp4',
};
