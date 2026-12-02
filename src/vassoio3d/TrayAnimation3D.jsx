// InEat · Animazione 3D del sistema modulare vassoio + contenitori (React Three Fiber)
// Fasi: 1 vassoio fermo → 2 onda lungo Z (flessibilità) → 3 ritorno piatto → 4 calata e incastro.
// Tutti i parametri regolabili sono in ./config.js.
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import {
  BOXES, CAMERA, DEFAULT_FINISH, DROP, DURATION, MATERIALS, TIMELINE, TRAY, TRAY_FINISHES, VIDEO, WAVE,
} from './config.js';
import { buildBoxGeometries, buildTrayGeometries } from './geometry.js';
import { exportMp4 } from './exportMp4.js';

// --- Curve di easing ------------------------------------------------------------
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = (t) => 1 - (1 - t) ** 3;
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const DEG = Math.PI / 180;

// --- Onda: ampiezza e fase al tempo t -----------------------------------------------
export function waveState(t) {
  const { staticEnd, waveEnd, flatEnd } = TIMELINE;
  if (t <= staticEnd || t >= flatEnd) return { amp: 0, phase: 0 };
  const dur = waveEnd - staticEnd;
  const tw = Math.min(t, waveEnd) - staticEnd;
  const u = tw / dur;
  // la velocità cala linearmente da speed a speed·(1 − slowDown): la fase è il suo integrale
  let phase = 2 * Math.PI * WAVE.speed * (tw - (WAVE.slowDown * tw * tw) / (2 * dur));
  let env = smoothstep(0, WAVE.rampIn, tw) * lerp(1, WAVE.residual, easeInOutSine(u));
  if (t > waveEnd) {
    // Fase 3: il residuo si spegne e il vassoio torna rigido
    phase += 2 * Math.PI * WAVE.speed * (1 - WAVE.slowDown) * (t - waveEnd);
    env = WAVE.residual * (1 - easeInOutCubic((t - waveEnd) / (flatEnd - waveEnd)));
  }
  return { amp: WAVE.amplitude * env, phase };
}

// Deforma i vertici: y += A·sin(k·z − fase). Le sezioni lungo X restano identiche,
// quindi i profili dei binari non si alterano; le normali seguono la pendenza.
function deformGeometry(geo, base, amp, k, phase) {
  const p = geo.attributes.position.array;
  const n = geo.attributes.normal.array;
  const bp = base.pos;
  const bn = base.nor;
  for (let i = 0; i < p.length; i += 3) {
    const a = k * bp[i + 2] - phase;
    p[i + 1] = bp[i + 1] + amp * Math.sin(a);
    const slope = amp * k * Math.cos(a);
    const nx = bn[i];
    const ny = bn[i + 1];
    const nz = bn[i + 2] - slope * ny;
    const l = 1 / Math.hypot(nx, ny, nz);
    n[i] = nx * l;
    n[i + 1] = ny * l;
    n[i + 2] = nz * l;
  }
  geo.attributes.position.needsUpdate = true;
  geo.attributes.normal.needsUpdate = true;
}

// --- Tempi di calata di ogni contenitore -----------------------------------------
function boxTimes(box) {
  const t0 = TIMELINE.dropStart + box.order * DROP.stagger;
  const tHover = t0 + DROP.descent;
  return { t0, tHover, tSeat: tHover + DROP.snap };
}

// Posa del contenitore al tempo t (relativa alla sede sul vassoio)
function boxPose(box, t) {
  const { t0, tHover, tSeat } = boxTimes(box);
  if (t < t0) return null;
  if (t < tHover) {
    const p = (t - t0) / DROP.descent;
    const a = easeInOutCubic(clamp01(p / 0.85)); // allineamento con le guide
    return {
      y: DROP.hover + (DROP.startHeight - DROP.hover) * (1 - easeOutCubic(p)),
      x: DROP.offset[0] * (1 - a) * (box.col ? -1 : 1),
      z: DROP.offset[1] * (1 - a),
      ry: DROP.spin * DEG * (1 - a) * (box.order % 2 ? -1 : 1),
      rz: 3 * DEG * (1 - a),
    };
  }
  if (t < tSeat) {
    const p = (t - tHover) / DROP.snap;
    return { y: DROP.hover * (1 - p * p), x: 0, z: 0, ry: 0, rz: 0 }; // scatto accelerato
  }
  const tau = t - tSeat; // micro-rimbalzo meccanico smorzato
  return { y: DROP.bounce * Math.exp(-9 * tau) * Math.abs(Math.sin(17 * tau)), x: 0, z: 0, ry: 0, rz: 0 };
}

// Piccolo affondamento del vassoio quando un contenitore scatta in sede
function trayRecoil(t) {
  let y = 0;
  for (const box of BOXES) {
    const tau = t - boxTimes(box).tSeat;
    if (tau > 0 && tau < 1.2) y -= DROP.trayRecoil * Math.exp(-10 * tau) * Math.sin(26 * tau);
  }
  return y;
}

// --- Telecamera: orbita automatica delicata -----------------------------------------
function placeCamera(camera, t) {
  const e = easeInOutSine(clamp01(t / DURATION));
  const dist = lerp(CAMERA.distance[0], CAMERA.distance[1], e);
  const el = lerp(CAMERA.elevation[0], CAMERA.elevation[1], e) * DEG;
  const az = lerp(CAMERA.azimuth[0], CAMERA.azimuth[1], e) * DEG;
  const [tx, ty, tz] = CAMERA.target;
  camera.position.set(
    tx + dist * Math.cos(el) * Math.sin(az),
    ty + dist * Math.sin(el),
    tz + dist * Math.cos(el) * Math.cos(az),
  );
  camera.lookAt(tx, ty, tz);
}

// --- Materiali ------------------------------------------------------------------
function BioPPMaterial({ spec }) {
  return (
    <meshPhysicalMaterial
      color={spec.color}
      roughness={spec.roughness}
      clearcoat={spec.clearcoat ?? 0}
      clearcoatRoughness={0.18}
      sheen={0.15}
      sheenRoughness={0.8}
      envMapIntensity={1}
    />
  );
}
const materialSpec = (key, finish) => (key === 'tray' ? finish : MATERIALS[key]);

// --- Vassoio ----------------------------------------------------------------------
function Tray({ clock, finish, children }) {
  const geos = useMemo(buildTrayGeometries, []);
  const bases = useMemo(
    () =>
      Object.values(geos).map((g) => ({
        geo: g,
        pos: g.attributes.position.array.slice(),
        nor: g.attributes.normal.array.slice(),
      })),
    [geos],
  );
  const group = useRef();
  const lastAmp = useRef(0);
  const k = (2 * Math.PI) / WAVE.wavelength;

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useFrame(() => {
    const { amp, phase } = waveState(clock.t);
    if (amp !== 0 || lastAmp.current !== 0) {
      for (const b of bases) deformGeometry(b.geo, b, amp, k, phase);
      lastAmp.current = amp;
    }
    group.current.position.y = TRAY.lift + trayRecoil(clock.t);
  });

  return (
    <group ref={group} position={[0, TRAY.lift, 0]}>
      <mesh geometry={geos.body} castShadow receiveShadow frustumCulled={false}>
        <BioPPMaterial spec={finish} />
      </mesh>
      <mesh geometry={geos.rails} castShadow receiveShadow frustumCulled={false}>
        <BioPPMaterial spec={finish} />
      </mesh>
      <mesh geometry={geos.accent} castShadow receiveShadow frustumCulled={false}>
        <BioPPMaterial spec={MATERIALS.accent} />
      </mesh>
      {children}
    </group>
  );
}

// --- Contenitore porta-pasto ----------------------------------------------------------
function MealBox({ box, clock, finish }) {
  const g = useMemo(() => buildBoxGeometries(box), [box]);
  const ref = useRef();
  useEffect(() => () => { g.body.dispose(); g.lid.dispose(); }, [g]);

  useFrame(() => {
    const pose = boxPose(box, clock.t);
    const o = ref.current;
    o.visible = !!pose;
    if (!pose) return;
    o.position.set(g.center[0] + pose.x, pose.y, g.center[2] + pose.z);
    o.rotation.set(0, pose.ry, pose.rz);
  });

  return (
    <group ref={ref} visible={false}>
      <mesh geometry={g.body} castShadow receiveShadow>
        <BioPPMaterial spec={materialSpec(box.body, finish)} />
      </mesh>
      <mesh geometry={g.lid} castShadow receiveShadow>
        <BioPPMaterial spec={materialSpec(box.lid, finish)} />
      </mesh>
    </group>
  );
}

// --- Regia: orologio, camera e fine animazione -----------------------------------------
function Director({ clock, onEnd, onTick }) {
  const camera = useThree((s) => s.camera);
  useFrame((_, delta) => {
    if (clock.playing && !clock.exporting) {
      clock.warmup = (clock.warmup ?? 0) + 1;
      if (clock.warmup > 3) clock.t = Math.min(DURATION, clock.t + Math.min(delta, 1 / 20));
      if (clock.t >= DURATION) {
        clock.playing = false;
        clock.cameraLocked = false;
        onEnd();
      }
    }
    if (clock.cameraLocked) placeCamera(camera, clock.t);
    onTick?.(clock.t);
  });
  return null;
}

// Espone l'esportazione video all'interfaccia esterna al Canvas
function Exporter({ apiRef, clock }) {
  const get = useThree((s) => s.get);
  useEffect(() => {
    apiRef.current = (onProgress) => exportMp4(get(), clock, onProgress);
  }, [apiRef, clock, get]);
  return null;
}

// Sfondo da studio: sfumatura chiara + alone morbido dietro al prodotto
function useStudioBackground() {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    const lin = ctx.createLinearGradient(0, 0, 0, 512);
    lin.addColorStop(0, '#F6F8FB');
    lin.addColorStop(0.55, '#E9EEF4');
    lin.addColorStop(1, '#D5DEE8');
    ctx.fillStyle = lin;
    ctx.fillRect(0, 0, 512, 512);
    const rad = ctx.createRadialGradient(256, 250, 10, 256, 250, 300);
    rad.addColorStop(0, 'rgba(255,255,255,0.75)');
    rad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, 512, 512);
    // leggerissimo rumore contro il banding nel video
    const img = ctx.getImageData(0, 0, 512, 512);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = (Math.random() - 0.5) * 3;
      img.data[i] += n;
      img.data[i + 1] += n;
      img.data[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

function Scene({ clock, finish, onEnd, onTick, apiRef, controlsEnabled }) {
  const background = useStudioBackground();
  return (
    <>
      <primitive attach="background" object={background} />
      <Director clock={clock} onEnd={onEnd} onTick={onTick} />
      <Exporter apiRef={apiRef} clock={clock} />

      {/* Luci da studio: luce chiave con ombre morbide + softbox nell'ambiente per i riflessi */}
      <ambientLight intensity={0.1} />
      <directionalLight
        position={[-3.5, 8, 4.5]}
        intensity={1.7}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.025}
        shadow-radius={6}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-camera-near={2}
        shadow-camera-far={20}
      />
      <Environment resolution={512} frames={1}>
        <color attach="background" args={['#1c2533']} />
        {/* softbox principale dall'alto, a strisce per riflessi da studio */}
        <Lightformer form="rect" intensity={3} position={[-1.2, 7, 0]} rotation-x={Math.PI / 2} scale={[3, 8, 1]} />
        <Lightformer form="rect" intensity={2} position={[2.4, 7, 0]} rotation-x={Math.PI / 2} scale={[1.2, 8, 1]} />
        <Lightformer form="rect" intensity={4} position={[-7, 2.5, 1]} rotation-y={Math.PI / 2} scale={[2, 9, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[7, 2, -1]} rotation-y={-Math.PI / 2} scale={[3, 9, 1]} />
        <Lightformer form="rect" intensity={1.4} position={[0, 1.2, 9]} rotation-y={Math.PI} scale={[14, 1.4, 1]} />
        <Lightformer form="rect" intensity={0.9} position={[0, 3, -9]} scale={[12, 4, 1]} />
      </Environment>

      {/* pavimento invisibile che riceve solo l'ombra della luce chiave */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <shadowMaterial transparent opacity={0.1} color="#0e2f55" />
      </mesh>

      <Tray clock={clock} finish={finish}>
        {BOXES.map((b) => (
          <MealBox key={b.id} box={b} clock={clock} finish={finish} />
        ))}
      </Tray>

      <ContactShadows position={[0, 0, 0]} scale={9} resolution={1024} blur={2.6} far={1.6} opacity={0.75} color="#1b2d48" frames={Infinity} />

      <OrbitControls
        makeDefault
        enabled={controlsEnabled}
        target={CAMERA.target}
        enableDamping
        dampingFactor={0.08}
        minDistance={3.5}
        maxDistance={13}
        maxPolarAngle={Math.PI * 0.49}
      />
    </>
  );
}

// --- Etichette delle fasi (solo interfaccia, non entrano nel video) ---------------------
const PHASES = [
  { until: TIMELINE.staticEnd, label: 'Vassoio in Bio-PP' },
  { until: TIMELINE.flatEnd, label: 'Flessibilità del materiale' },
  { until: Infinity, label: 'Incastro sui binari' },
];

// =================================================================================
export default function TrayAnimation3D({ autoPlay = true, className = '' }) {
  const clock = useMemo(() => ({ t: 0, playing: autoPlay, exporting: false, cameraLocked: true }), [autoPlay]);
  const [status, setStatus] = useState(autoPlay ? 'playing' : 'done'); // playing | done | exporting
  const [finishKey, setFinishKey] = useState(DEFAULT_FINISH);
  const [exportInfo, setExportInfo] = useState(null);
  const apiRef = useRef(null);
  const barRef = useRef(null);
  const labelRef = useRef(null);
  const finish = TRAY_FINISHES[finishKey];

  const initialCam = useMemo(() => {
    const cam = new THREE.PerspectiveCamera();
    placeCamera(cam, 0);
    return cam.position.toArray();
  }, []);

  // aggiorna barra e fase senza re-render React
  const onTick = (t) => {
    if (barRef.current) barRef.current.style.transform = `scaleX(${t / DURATION})`;
    const label = PHASES.find((p) => t < p.until).label;
    if (labelRef.current && labelRef.current.textContent !== label) labelRef.current.textContent = label;
  };

  const replay = () => {
    clock.t = 0;
    clock.warmup = 0;
    clock.playing = true;
    clock.cameraLocked = true;
    setStatus('playing');
  };

  const runExport = async ({ download = true } = {}) => {
    if (!apiRef.current || status === 'exporting') return null;
    setStatus('exporting');
    setExportInfo({ progress: 0 });
    try {
      const blob = await apiRef.current((p) => setExportInfo({ progress: p }));
      let saved = null;
      if (import.meta.env.DEV) {
        // in sviluppo salva anche una copia in public/video/
        const res = await fetch(`/__salva-video?nome=${encodeURIComponent(VIDEO.fileName)}`, { method: 'POST', body: blob });
        if (res.ok) saved = (await res.json()).path;
      }
      if (download) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = VIDEO.fileName;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      }
      const info = { done: true, size: blob.size, saved };
      setExportInfo(info);
      return info;
    } catch (e) {
      setExportInfo({ error: e.message || String(e) });
      return { error: e.message || String(e) };
    } finally {
      clock.t = DURATION;
      clock.playing = false;
      clock.cameraLocked = false;
      setStatus('done');
    }
  };

  // scorciatoia per test/automazione in sviluppo
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    window.__ineatVassoio = { esporta: runExport, rivedi: replay, clock };
  });

  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ fov: CAMERA.fov, near: 0.1, far: 100, position: initialCam }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.NeutralToneMapping;
          gl.toneMappingExposure = 1.0;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
        }}
      >
        <Scene
          clock={clock}
          finish={finish}
          onEnd={() => setStatus('done')}
          onTick={onTick}
          apiRef={apiRef}
          controlsEnabled={status === 'done'}
        />
      </Canvas>

      {/* ---- Interfaccia minimale ---- */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-6">
        <div>
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5A6F87]">InEat · Sistema modulare</p>
          <h1 className="mt-1 font-display text-xl font-bold text-[#0E2F55]">Vassoio Bio-PP con binari di guida</h1>
        </div>
        <div className="pointer-events-auto flex gap-1.5 rounded-full border border-white/70 bg-white/60 p-1 shadow-sm backdrop-blur-md">
          {Object.entries(TRAY_FINISHES).map(([key, f]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFinishKey(key)}
              disabled={status === 'exporting'}
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 font-sans text-xs font-medium transition ${
                key === finishKey ? 'bg-white text-[#0E2F55] shadow' : 'text-[#5A6F87] hover:text-[#0E2F55]'
              }`}
            >
              <span className="h-3 w-3 rounded-full border border-black/10" style={{ background: f.color }} />
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-6">
        <div className="flex w-full max-w-md items-center gap-3">
          <span ref={labelRef} className="w-48 font-sans text-xs font-medium text-[#14263D]">{PHASES[0].label}</span>
          <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#0E2F55]/10">
            <div ref={barRef} className="h-full origin-left rounded-full bg-[#1F5A96]" style={{ transform: 'scaleX(0)' }} />
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={replay}
            disabled={status === 'exporting'}
            className="rounded-full bg-[#0E2F55] px-5 py-2.5 font-sans text-sm font-semibold text-white shadow-lg shadow-[#0E2F55]/20 transition hover:bg-[#1F5A96] disabled:opacity-40"
          >
            ↻ Rivedi animazione
          </button>
          <button
            type="button"
            onClick={() => runExport()}
            disabled={status === 'exporting'}
            className="rounded-full border border-[#0E2F55]/15 bg-white/70 px-5 py-2.5 font-sans text-sm font-semibold text-[#0E2F55] backdrop-blur-md transition hover:bg-white disabled:opacity-40"
          >
            Esporta MP4
          </button>
        </div>
        {status === 'done' && !exportInfo && (
          <p className="font-sans text-[11px] text-[#5A6F87]">Trascina per ruotare · rotellina per lo zoom</p>
        )}
        {exportInfo?.done && (
          <p className="font-sans text-[11px] text-[#5A6F87]">
            Video pronto ({(exportInfo.size / 1e6).toFixed(1)} MB){exportInfo.saved ? ` · copia in public${exportInfo.saved}` : ''}
          </p>
        )}
        {exportInfo?.error && <p className="font-sans text-[11px] text-red-600">Esportazione non riuscita: {exportInfo.error}</p>}
      </div>

      {status === 'exporting' && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#F7FAFD]/70 backdrop-blur-sm">
          <div className="w-72 rounded-2xl border border-white bg-white/90 p-5 text-center shadow-xl">
            <p className="font-display text-sm font-bold text-[#0E2F55]">Esportazione video in corso…</p>
            <p className="mt-1 font-sans text-xs text-[#5A6F87]">
              {VIDEO.width}×{VIDEO.height} · {VIDEO.fps} fps · H.264
            </p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#0E2F55]/10">
              <div className="h-full rounded-full bg-[#1F5A96] transition-[width]" style={{ width: `${Math.round((exportInfo?.progress ?? 0) * 100)}%` }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
