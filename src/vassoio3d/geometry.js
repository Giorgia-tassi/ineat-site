// Geometrie procedurali del vassoio, dei binari e dei contenitori.
// Ogni geometria è già posizionata nel sistema locale del vassoio (piano del fondo a y = 0),
// così la deformazione a onda può lavorare direttamente sulle coordinate dei vertici.
import * as THREE from 'three';
import { TessellateModifier } from 'three/examples/jsm/modifiers/TessellateModifier.js';
import { TRAY, RAILS, RAIL_TOP, WAVE } from './config.js';

// Rettangolo con angoli arrotondati centrato nell'origine (piano XY)
function roundedRectPath(path, w, d, r) {
  const x = -w / 2;
  const y = -d / 2;
  r = Math.min(r, w / 2, d / 2);
  path.moveTo(x + r, y);
  path.lineTo(x + w - r, y);
  path.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  path.lineTo(x + w, y + d - r);
  path.absarc(x + w - r, y + d - r, r, 0, Math.PI / 2, false);
  path.lineTo(x + r, y + d);
  path.absarc(x + r, y + d - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(x, y + r);
  path.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return path;
}

export function roundedRectShape(w, d, r) {
  return roundedRectPath(new THREE.Shape(), w, d, r);
}

// Anello: rettangolo arrotondato con foro arrotondato
export function ringShape(w, d, r, wi, di, ri) {
  const s = roundedRectShape(w, d, r);
  s.holes.push(roundedRectPath(new THREE.Path(), wi, di, ri));
  return s;
}

// Estrude una forma vista dall'alto (piano XZ) in verticale da y0 a y1.
function extrudeUp(shape, y0, y1, bevel = 0, curveSegments = 14) {
  const h = y1 - y0 - 2 * bevel;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(h, 0.001),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 4,
    curveSegments,
  });
  // estrusione lungo +Z → la ruotiamo verso +Y
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, y0 + bevel, 0);
  return geo;
}

// Suddivide i triangoli lunghi: serve per far "piegare" la mesh con l'onda
function tessellate(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const t = new TessellateModifier(WAVE.tessellation, 14).modify(g);
  t.computeBoundingSphere();
  return t;
}

// --- Vassoio ------------------------------------------------------------------
export function buildTrayGeometries() {
  const { width: W, depth: D, radius: R, height: H, flangeWidth, gasketWidth, innerWallWidth, floorY } = TRAY;
  const W1 = W - 2 * flangeWidth;
  const D1 = D - 2 * flangeWidth;
  const R1 = R - flangeWidth * 0.85;
  const W2 = W1 - 2 * gasketWidth;
  const D2 = D1 - 2 * gasketWidth;
  const R2 = R1 - gasketWidth * 0.9;
  const W3 = W2 - 2 * innerWallWidth;
  const D3 = D2 - 2 * innerWallWidth;
  const R3 = R2 - innerWallWidth * 0.9;

  const flange = extrudeUp(ringShape(W, D, R, W1, D1, R1), 0, H + 0.03, 0.03);
  const gasket = extrudeUp(ringShape(W1 + 0.004, D1 + 0.004, R1, W2, D2, R2), 0.02, H - 0.005, 0.008);
  const innerWall = extrudeUp(ringShape(W2 + 0.004, D2 + 0.004, R2, W3, D3, R3), 0.02, H - 0.045, 0.014);
  const floor = extrudeUp(roundedRectShape(W - 0.06, D - 0.06, R - 0.03), 0, floorY, 0.012);

  return {
    body: tessellate(mergeSimple([flange, innerWall, floor])),
    accent: tessellate(mergeSimple([gasket, buildRailStops()])),
    rails: tessellate(buildRails()),
  };
}

// Profilo a T del binario (piano XY) estruso lungo Z
function railProfile() {
  const { stemWidth: sw, stemHeight: sh, capWidth: cw, capHeight: ch } = RAILS;
  const s = new THREE.Shape();
  s.moveTo(-sw / 2, 0);
  s.lineTo(sw / 2, 0);
  s.lineTo(sw / 2, sh);
  s.lineTo(cw / 2, sh);
  s.lineTo(cw / 2, sh + ch);
  s.lineTo(-cw / 2, sh + ch);
  s.lineTo(-cw / 2, sh);
  s.lineTo(-sw / 2, sh);
  s.closePath();
  return s;
}

function buildRails() {
  const parts = RAILS.x.map((x) => {
    const g = new THREE.ExtrudeGeometry(railProfile(), {
      depth: RAILS.length - 0.012,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.004,
      bevelOffset: -0.004,
      bevelSegments: 2,
    });
    g.translate(x, TRAY.floorY - 0.004, -RAILS.length / 2 + 0.006);
    return g;
  });
  return mergeSimple(parts);
}

// Fermi bianchi a forma di "H" sui binari (richiamano i connettori dei render)
function buildRailStops() {
  const parts = [];
  const zs = [-RAILS.length / 2 + 0.03, RAILS.length / 2 - 0.03, ...RAILS.stops];
  for (const x of RAILS.x) {
    for (const z of zs) {
      const g = extrudeUp(roundedRectShape(RAILS.capWidth + 0.05, 0.05, 0.02), TRAY.floorY, RAIL_TOP + 0.022, 0.008, 6);
      g.translate(x, 0, z);
      parts.push(g);
    }
  }
  return mergeSimple(parts);
}

// Unione minimale di geometrie non indicizzate (position / normal / uv)
export function mergeSimple(geos) {
  const list = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  const total = list.reduce((n, g) => n + g.attributes.position.count, 0);
  const out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'uv']) {
    const size = name === 'uv' ? 2 : 3;
    const arr = new Float32Array(total * size);
    let off = 0;
    for (const g of list) {
      const a = g.attributes[name];
      if (a) arr.set(a.array, off);
      off += g.attributes.position.count * size;
    }
    out.setAttribute(name, new THREE.BufferAttribute(arr, size));
  }
  return out;
}

// --- Contenitori ----------------------------------------------------------------
// Restituisce corpo, aletta inferiore (si appoggia sui binari) e coperchio.
// Origine: centro del contenitore, y = 0 al piano del fondo del vassoio.
export function buildBoxGeometries(box) {
  const xL = RAILS.x[box.col] + RAILS.capWidth / 2 + RAILS.clearance;
  const xR = RAILS.x[box.col + 1] - RAILS.capWidth / 2 - RAILS.clearance;
  const w = xR - xL;
  const d = box.z[1] - box.z[0];
  const bodyBottom = TRAY.floorY + 0.006;
  const top = bodyBottom + box.height;

  const body = extrudeUp(roundedRectShape(w, d, 0.09), bodyBottom, top, 0.025);
  // aletta sagomata: sporge sopra i cappelli dei binari (incastro)
  const skirtW = w + RAILS.capWidth - 0.02;
  const skirt = extrudeUp(roundedRectShape(skirtW, d - 0.04, 0.06), RAIL_TOP + 0.001, RAIL_TOP + 0.03, 0.008);
  // coperchio con linguetta di apertura sul lato frontale
  const lidMain = extrudeUp(roundedRectShape(w + 0.03, d + 0.03, 0.1), top - 0.006, top + 0.036, 0.012);
  const tab = extrudeUp(roundedRectShape(0.2, 0.12, 0.04), top + 0.004, top + 0.026, 0.006, 8);
  tab.translate(0, 0, d / 2 + 0.035);
  const ridge = extrudeUp(roundedRectShape(w - 0.16, d - 0.16, 0.06), top + 0.03, top + 0.046, 0.007);

  return {
    body: mergeSimple([body, skirt]),
    lid: mergeSimple([lidMain, tab, ridge]),
    center: [(xL + xR) / 2, 0, (box.z[0] + box.z[1]) / 2],
  };
}
