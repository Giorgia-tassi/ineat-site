// Esportazione MP4 fotogramma per fotogramma (WebCodecs + mp4-muxer).
// Il video non dipende dalla velocità del computer: ogni frame viene renderizzato
// a tempo fisso (1/fps) alla risoluzione scelta, poi codificato in H.264.
import * as THREE from 'three';
import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import { DURATION, VIDEO } from './config.js';

// Profili H.264 in ordine di preferenza (High → Main → Baseline)
const CODECS = ['avc1.640033', 'avc1.64002A', 'avc1.4D402A', 'avc1.42E02A', 'avc1.42E01F'];

async function pickConfig(width, height, fps, bitrate) {
  if (typeof VideoEncoder === 'undefined') {
    throw new Error('Questo browser non supporta WebCodecs: usa Chrome o Edge aggiornati.');
  }
  for (const codec of CODECS) {
    const cfg = { codec, width, height, bitrate, framerate: fps, avc: { format: 'avc' } };
    try {
      const res = await VideoEncoder.isConfigSupported(cfg);
      if (res.supported) return cfg;
    } catch {
      /* prova il successivo */
    }
  }
  throw new Error('Codifica H.264 non disponibile in questo browser.');
}

/**
 * @param {object} three  stato di React Three Fiber (gl, camera, advance, setFrameloop)
 * @param {object} clock  orologio condiviso dell'animazione ({ t, exporting, ... })
 * @param {(p:number)=>void} onProgress  avanzamento 0 → 1
 * @returns {Promise<Blob>} file MP4
 */
export async function exportMp4(three, clock, onProgress = () => {}, opts = {}) {
  const { width, height, fps, bitrate } = { ...VIDEO, ...opts };
  const { gl, camera, advance, setFrameloop } = three;
  const config = await pickConfig(width, height, fps, bitrate);

  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    video: { codec: 'avc', width, height, frameRate: fps },
    fastStart: 'in-memory',
  });
  let encodeError = null;
  const encoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (e) => (encodeError = e),
  });
  encoder.configure(config);

  // Salva lo stato del renderer e passa alla risoluzione del video
  const prevDpr = gl.getPixelRatio();
  const prevSize = gl.getSize(new THREE.Vector2());
  const prevAspect = camera.aspect;
  setFrameloop('never');
  gl.setPixelRatio(1);
  gl.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  clock.exporting = true;
  clock.cameraLocked = true;

  const total = Math.round(DURATION * fps) + 1;
  try {
    // due frame "a vuoto" per compilare shader e ombre
    clock.t = 0;
    advance(performance.now());
    advance(performance.now());
    for (let i = 0; i < total; i++) {
      if (encodeError) throw encodeError;
      clock.t = Math.min(i / fps, DURATION);
      advance(performance.now());
      const frame = new VideoFrame(gl.domElement, {
        timestamp: Math.round((i * 1e6) / fps),
        duration: Math.round(1e6 / fps),
      });
      encoder.encode(frame, { keyFrame: i % (fps * 2) === 0 });
      frame.close();
      // non intasare la coda dell'encoder
      while (encoder.encodeQueueSize > 6) await new Promise((r) => setTimeout(r, 4));
      if (i % 6 === 0) {
        onProgress(i / total);
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    await encoder.flush();
    if (encodeError) throw encodeError;
    muxer.finalize();
    onProgress(1);
    return new Blob([muxer.target.buffer], { type: 'video/mp4' });
  } finally {
    try {
      encoder.close();
    } catch {
      /* già chiuso */
    }
    clock.exporting = false;
    gl.setPixelRatio(prevDpr);
    gl.setSize(prevSize.x, prevSize.y, false);
    camera.aspect = prevAspect;
    camera.updateProjectionMatrix();
    setFrameloop('always');
  }
}
