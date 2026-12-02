import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import boxNeutra from './assets/box-neutra.png';
import boxIta from './assets/box-ita.png';
import boxEmirates from './assets/box-emirates.png';
import trayIta from './assets/tray-ita.webp';
import trayNeutraV2 from './assets/tray-neutra-v2.png';
import trayItaV2 from './assets/tray-ita-v2.png';
import trayEmiratesV2 from './assets/tray-emirates-v2.png';
import logoInEat from './assets/logo-ineat.png';
import trayEmirates from './assets/tray-emirates.webp';
import InteractiveAppPreview from './InteractiveAppPreview.jsx';
import photoWing from './assets/photos/wing.jpg';
import photoTakeoff from './assets/photos/takeoff.jpg';
import photoClouds from './assets/photos/clouds.jpg';
import photoCabin from './assets/photos/cabin.jpg';
import photoCabinNight from './assets/photos/cabin-night.jpg';
import photoCabinSeats from './assets/photos/cabin-seats.jpg';
import photoCrew from './assets/photos/crew.jpg';
import photoProduce from './assets/photos/produce.jpg';
import photoLab from './assets/photos/lab.jpg';
import photoPassenger from './assets/photos/passenger.jpg';
import photoRecycled from './assets/photos/recycled.jpg';

/* ------------------------------------------------------------------
   Costanti di layout
   Il sito è progettato su una larghezza "virtuale" di 1440px e viene
   scalato per riempire lo schermo del MacBook Pro 16".
------------------------------------------------------------------- */
const VIRTUAL_W = 1440;
const NAV_H = 76;

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'ineat', label: 'InEat' },
  { id: 'mealbox', label: 'Meal box' },
  { id: 'app', label: 'App' },
  { id: 'circular', label: 'Circular Economy' },
  { id: 'partnership', label: 'Partnership' },
];

const ScreenCtx = createContext({ scrollRef: { current: null }, vh: 900, scrollToId: () => {} });
const useScreen = () => useContext(ScreenCtx);

/* ------------------------------------------------------------------
   Icone (stroke, 24x24)
------------------------------------------------------------------- */
const ICONS = {
  bulb: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" />,
  people: (
    <>
      <circle cx="9" cy="8" r="3" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15.5 14.5c2.9.2 5.5 2 5.5 5" />
    </>
  ),
  arrows: <path d="M4 8h15l-4-4M20 16H5l4 4" />,
  fork: <path d="M6 3v7a2 2 0 0 0 2 2v9M10 3v7M8 3v4M16 21V3c2.5 0 4 2.5 4 6s-1.5 5-4 5" />,
  leaf: (
    <>
      <path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14z" />
      <path d="M5 19l7-7" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="8" rx="2" />
      <rect x="3" y="13" width="18" height="8" rx="2" />
    </>
  ),
  palette: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A4.6 4.6 0 0 0 21 9.8C21 6 17 3 12 3z" />
      <circle cx="7.5" cy="11" r="1.1" />
      <circle cx="10.5" cy="7" r="1.1" />
      <circle cx="15.5" cy="7.5" r="1.1" />
    </>
  ),
  nfc: <path d="M6 8.5a8 8 0 0 1 0 7M10 6a12 12 0 0 1 0 12M14 3.5a16 16 0 0 1 0 17" />,
  phone: (
    <>
      <rect x="7" y="2" width="10" height="20" rx="2.5" />
      <path d="M11 18h2" />
    </>
  ),
  recycle: (
    <>
      <path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3" />
      <path d="M18 3v4h-4M6 21v-4h4" />
    </>
  ),
  handshake: (
    <>
      <path d="M3 11l4-4 3 2" />
      <path d="M21 11l-4-4-5 3.5a1.6 1.6 0 0 0 2 2.4l2-1.4" />
      <path d="M7 7l-4 4 6.5 6.5a1.5 1.5 0 0 0 2.1 0l.4-.4M17 7l4 4-5.8 5.8a1.5 1.5 0 0 1-2.1 0" />
    </>
  ),
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
  check: <path d="M5 12.5l4.2 4.2L19 7" />,
  truck: (
    <>
      <path d="M3 6h11v10H3zM14 9.5h4l3 3.5v3h-7" />
      <circle cx="7" cy="17.5" r="1.8" />
      <circle cx="17" cy="17.5" r="1.8" />
    </>
  ),
  waste: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />,
  chart: <path d="M4 20V11M10 20V5M16 20v-6M2 20h20" />,
  shield: <path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6l8-3zM8.5 12l2.5 2.5 4.5-5" />,
  plane: <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
    </>
  ),
  code: <path d="M8 9l-4 3 4 3M16 9l4 3-4 3M14 5l-4 14" />,
  pen: <path d="M4 20l4-1L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4zM14 6l3 3" />,
  crew: <path d="M3 17h18M5 17a7 7 0 0 1 14 0M12 7V5M9.5 5h5" />,
};

function Icon({ name, className = 'h-6 w-6', strokeWidth = 1.8 }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

/* ------------------------------------------------------------------
   Logo ufficiale InEat (src/assets/logo-ineat.png: lettere bianche e
   cerchio grigio chiaro su fondo trasparente), sempre su sfondo navy
------------------------------------------------------------------- */
function Logo({ light = false }) {
  return (
    <span className={`inline-flex items-center rounded-[12px] bg-ineat-navy px-3.5 py-2 ${light ? 'ring-1 ring-white/15' : 'shadow-[0_8px_18px_-10px_rgba(14,47,85,0.7)]'}`}>
      <img src={logoInEat} alt="InEat" draggable={false} className="block h-8 w-auto" />
    </span>
  );
}

/* ------------------------------------------------------------------
   MacBook Pro 16" frame
------------------------------------------------------------------- */
function MacbookFrame({ children }) {
  const screenRef = useRef(null);
  const scrollRef = useRef(null);
  const [dim, setDim] = useState({ scale: 0.8, vh: 900 });

  useEffect(() => {
    const el = screenRef.current;
    if (!el) return undefined;
    const update = () => {
      const { width, height } = el.getBoundingClientRect();
      if (!width) return;
      const scale = width / VIRTUAL_W;
      setDim({ scale, vh: height / scale });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scrollToId = useCallback((id, offset = 0) => {
    const sc = scrollRef.current;
    const el = sc?.querySelector(`#${id}`);
    if (!sc || !el) return;
    const top = id === 'home' ? 0 : el.offsetTop - NAV_H + 1 + offset;
    sc.scrollTo({ top, behavior: 'smooth' });
  }, []);

  return (
    <div className="flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#04070d] bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,#1b3156_0%,#070c16_55%,#04070d_100%)] py-6">
      <div style={{ width: 'min(1500px, 96vw, calc((100vh - 96px) * 1.5))' }}>
        {/* Coperchio e display */}
        <div className="relative rounded-[22px] bg-[#0c0c0e] px-[11px] pb-[24px] pt-[11px] shadow-[0_0_0_1px_#55585f,inset_0_0_0_1px_#1d1e22,0_60px_120px_-40px_rgba(0,0,0,0.95)]">
          <div className="relative flex aspect-[16/10.3] w-full flex-col overflow-hidden rounded-[9px] bg-black">
            {/* Barra superiore a schermo intero con notch e fotocamera */}
            <div className="relative flex h-[20px] shrink-0 items-center justify-center bg-black">
              <span className="h-[6px] w-[6px] rounded-full bg-[#0f1726] ring-1 ring-[#25324a]" />
            </div>
            <div ref={screenRef} className="relative flex-1 overflow-hidden bg-white">
              <ScreenCtx.Provider value={{ scrollRef, vh: dim.vh, scrollToId }}>
                <div
                  ref={scrollRef}
                  className="mbp-scroll absolute left-0 top-0 overflow-y-auto overflow-x-hidden"
                  style={{ width: VIRTUAL_W, height: dim.vh, transform: `scale(${dim.scale})`, transformOrigin: '0 0' }}
                >
                  {children}
                </div>
              </ScreenCtx.Provider>
            </div>
          </div>
          <span className="pointer-events-none absolute bottom-[6px] left-1/2 -translate-x-1/2 text-[9px] font-medium tracking-[0.18em] text-[#6b6e76]">
            MacBook Pro
          </span>
        </div>
        {/* Base in alluminio */}
        <div className="relative -mx-[3.2%] h-[16px] rounded-b-[20px] rounded-t-[4px] bg-gradient-to-b from-[#e1e3e7] via-[#b6b9c0] to-[#74787f] shadow-[0_22px_34px_-14px_rgba(0,0,0,0.9)]">
          <div className="absolute left-1/2 top-0 h-[6px] w-[13%] -translate-x-1/2 rounded-b-[8px] bg-gradient-to-b from-[#8f939b] to-[#c3c6cc]" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------
   Elementi comuni
------------------------------------------------------------------- */
function Eyebrow({ children, light = false }) {
  return (
    <div className={`mb-4 font-display text-[13px] font-bold uppercase tracking-[0.2em] ${light ? 'text-[#8DBBE8]' : 'text-ineat-sky'}`}>
      {children}
    </div>
  );
}

function H2({ children, light = false, className = '' }) {
  return (
    <h2 className={`max-w-[860px] font-display text-[52px] font-bold leading-[1.08] tracking-[-0.025em] ${light ? 'text-white' : 'text-ineat-blue'} ${className}`}>
      {children}
    </h2>
  );
}

function PrimaryButton({ children, onClick, type = 'button' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-full bg-ineat-blue px-7 py-4 font-display text-[15px] font-semibold text-white shadow-[0_14px_30px_-12px_rgba(31,90,150,0.7)] transition hover:-translate-y-0.5 hover:bg-ineat-blue2"
    >
      {children}
    </button>
  );
}

function OutlineButton({ children, onClick, light = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border-[1.5px] px-7 py-4 font-display text-[15px] font-semibold transition hover:-translate-y-0.5 ${
        light ? 'border-white/40 text-white hover:border-white' : 'border-ineat-mist bg-white text-ineat-blue hover:border-ineat-sky'
      }`}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------
   Fotografie reali (Unsplash, licenza Unsplash: uso libero anche commerciale)
   Salvate in src/assets/photos: il sito funziona anche offline.
   `id` = codice della foto originale su unsplash.com/photos/...
------------------------------------------------------------------- */
const PHOTOS = {
  // Scelte senza livree o loghi di compagnie reali riconoscibili
  wing: { src: photoWing, id: '1593182440709-4b7b56482c55', alt: 'Ala di un aereo sopra le nuvole al tramonto' },
  takeoff: { src: photoTakeoff, id: '1773750923288-092e174e875c', alt: 'Aereo in decollo sul mare al tramonto' },
  clouds: { src: photoClouds, id: '1559070041-bd63cfe57127', alt: 'Cielo limpido sopra un mare di nuvole' },
  cabin: { src: photoCabin, id: '1529990131237-cfa5ce9517b6', alt: 'Cabina Economy con sedili blu' },
  cabinNight: { src: photoCabinNight, id: '1636699811128-1a83547b76d5', alt: 'Cabina di un aereo illuminata di blu' },
  cabinSeats: { src: photoCabinSeats, id: '1641447093043-241f064568fb', alt: 'File di sedili nella cabina di un aereo' },
  crew: { src: photoCrew, id: '1510634047060-93a4747e85c4', alt: 'Assistente di volo nel corridoio della cabina' },
  produce: { src: photoProduce, id: '1590779033100-9f60a05a013d', alt: 'Verdure fresche e ingredienti di stagione' },
  lab: { src: photoLab, id: '1581093577421-f561a654a353', alt: 'Ricercatrice al lavoro in un laboratorio' },
  passenger: { src: photoPassenger, id: '1498982771025-0af0bf16a927', alt: 'Passeggero che usa lo smartphone in volo' },
  recycled: { src: photoRecycled, id: '1642631171488-23d631eba638', alt: 'Plastica raccolta e pronta per il riciclo' },
};

/* ------------------------------------------------------------------
   Motion: comparsa allo scroll, parallasse
   (lavorano sullo scroll interno dello schermo del MacBook)
------------------------------------------------------------------- */
function useInView(ref, { once = true, threshold = 0.15 } = {}) {
  const { scrollRef } = useScreen();
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    const root = scrollRef.current;
    if (!el || !root) return undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) setInView(false);
      },
      { root, threshold, rootMargin: '0px 0px -6% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, scrollRef, once, threshold]);
  return inView;
}

function Reveal({ children, delay = 0, y = 32, x = 0, scale = 1, className = '', as: Tag = 'div', style, ...rest }) {
  const ref = useRef(null);
  const on = useInView(ref);
  return (
    <Tag ref={ref} className={`reveal ${on ? 'in' : ''} ${className}`} style={{ '--rd': `${delay}ms`, '--ry': `${y}px`, '--rx': `${x}px`, '--rs': scale, ...style }} {...rest}>
      {children}
    </Tag>
  );
}

function useParallax(ref, speed, zoom) {
  const { scrollRef } = useScreen();
  useEffect(() => {
    const sc = scrollRef.current;
    const el = ref.current;
    if (!sc || !el) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      el.style.transform = `scale(${zoom})`;
      return undefined;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const s = sc.getBoundingClientRect();
      const scale = s.width / VIRTUAL_W || 1;
      const r = el.parentElement.getBoundingClientRect();
      const delta = (r.top + r.height / 2 - (s.top + s.height / 2)) / scale;
      el.style.transform = `translate3d(0, ${(-delta * speed).toFixed(1)}px, 0) scale(${zoom})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    sc.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      sc.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref, scrollRef, speed, zoom]);
}

/* Foto reale con parallasse, angoli curati e sfondo di riserva mentre carica */
function ParallaxPhoto({ photo, className = '', rounded = 'rounded-3xl', speed = 0.08, zoom = 1.3, children }) {
  const ref = useRef(null);
  const [loaded, setLoaded] = useState(false);
  useParallax(ref, speed, zoom);
  const pos = /\b(absolute|fixed|sticky)\b/.test(className) ? '' : 'relative';
  return (
    <div className={`${pos} overflow-hidden bg-gradient-to-br from-ineat-blue to-ineat-navy ${rounded} ${className}`}>
      <img
        ref={ref}
        src={photo.src}
        alt={photo.alt}
        decoding="async"
        draggable={false}
        onLoad={() => setLoaded(true)}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 will-change-transform ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
      {children}
    </div>
  );
}

/* Didascalia su foto, sempre leggibile grazie al gradiente */
function PhotoCaption({ eyebrow, title }) {
  return (
    <>
      <div className="absolute inset-0 bg-gradient-to-t from-ineat-navy/90 via-ineat-navy/25 to-transparent" />
      <div className="absolute bottom-6 left-7 right-7 text-white">
        <div className="font-display text-[12px] font-bold uppercase tracking-[0.2em] text-[#A9D0F3]">{eyebrow}</div>
        <div className="mt-1.5 font-display text-[21px] font-bold leading-[1.25]">{title}</div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------
   Navbar
------------------------------------------------------------------- */
function Navbar() {
  const { scrollRef, scrollToId } = useScreen();
  const [active, setActive] = useState('home');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const sc = scrollRef.current;
    if (!sc) return undefined;
    const onScroll = () => {
      setScrolled(sc.scrollTop > 8);
      let current = 'home';
      NAV_LINKS.forEach(({ id }) => {
        const el = sc.querySelector(`#${id}`);
        if (el && el.offsetTop - NAV_H - 120 <= sc.scrollTop) current = id;
      });
      setActive(current);
    };
    onScroll();
    sc.addEventListener('scroll', onScroll, { passive: true });
    return () => sc.removeEventListener('scroll', onScroll);
  }, [scrollRef]);

  return (
    <nav
      className={`sticky top-0 z-50 flex items-center justify-between px-16 backdrop-blur-xl transition-colors ${
        scrolled ? 'border-b border-ineat-blue/10 bg-white/85' : 'bg-white/60'
      }`}
      style={{ height: NAV_H }}
    >
      <button type="button" onClick={() => scrollToId('home')} aria-label="InEat, torna all'inizio">
        <Logo />
      </button>
      <div className="flex items-center gap-9">
        <ul className="flex items-center gap-8">
          {NAV_LINKS.map(({ id, label }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => scrollToId(id)}
                className={`relative py-2 text-[15px] font-medium transition-colors ${active === id ? 'text-ineat-blue' : 'text-ineat-muted hover:text-ineat-blue'}`}
              >
                {label}
                <span className={`absolute -bottom-0.5 left-0 h-[2px] rounded-full bg-ineat-sky transition-all ${active === id ? 'w-full' : 'w-0'}`} />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => scrollToId('contatti')}
          className="rounded-full bg-ineat-navy px-5 py-2.5 font-display text-[14px] font-semibold text-white transition hover:bg-ineat-blue"
        >
          Diventa partner
        </button>
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------
   Motion scroll-driven (60fps)
   Legge lo scroll interno del MacBook (scrollRef) e scrive gli stili
   direttamente nel DOM a ogni frame, senza re-render di React.
------------------------------------------------------------------- */
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => clamp01((p - a) / (b - a));
const easeOut = (t) => 1 - (1 - t) ** 3;

/* Avanzamento 0 → 1 di una sezione con contenuto sticky alto stickyH */
function useScrollProgress(sectionRef, stickyH, onFrame) {
  const { scrollRef } = useScreen();
  const cb = useRef(onFrame);
  cb.current = onFrame;
  useEffect(() => {
    const sc = scrollRef.current;
    const sec = sectionRef.current;
    if (!sc || !sec) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      const start = sec.offsetTop - NAV_H;
      const total = sec.offsetHeight - stickyH;
      cb.current(total > 0 ? clamp01((sc.scrollTop - start) / total) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    sc.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      sc.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [scrollRef, sectionRef, stickyH]);
}

/* ------------------------------------------------------------------
   1. Hero – salita verticale dell'aereo di linea bianco (foto zenitale)
   public/airplane-top.png: PNG con sfondo trasparente, ritagliato
   sull'aereo (994×1139, muso in alto). Scala monumentale: apertura
   alare = 92% della larghezza del sito, quindi l'aereo è più alto della
   Hero e la attraversa. Lo scroll del MacBook (useScrollProgress) lo
   muove lungo l'asse centrale:
     0          spunta solo il muso dal bordo inferiore
     0 → 0.6    i testi sfumano, l'aereo sale: muso, motori, poi le ali
                che abbracciano lo schermo da lato a lato (breve sosta)
     0.6 → 1    la coda passa e l'aereo esce in alto → "Perché InEat?"
------------------------------------------------------------------- */
const PLANE_RATIO = 1139 / 994; // altezza / larghezza della foto ritagliata
const PLANE_SPAN = 0.92; // apertura alare rispetto alla larghezza del sito
const PLANE_NOSE_VISIBLE = 95; // px di muso visibili all'apertura del sito
const PLANE_WING_LINE = 0.55; // centro dell'ala nella foto (frazione dall'alto): con questo valore si vedono motori e winglet
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function Hero() {
  const { vh, scrollToId } = useScreen();
  const stickyH = Math.max(640, vh - NAV_H);
  const planeW = Math.round(VIRTUAL_W * PLANE_SPAN);
  const planeH = Math.round(planeW * PLANE_RATIO);
  const secRef = useRef(null);
  const textRef = useRef(null);
  const hintRef = useRef(null);
  const planeRef = useRef(null);

  useScrollProgress(secRef, stickyH, (p) => {
    // aereo ancorato al bordo inferiore (bottom-0): translateY negativo = sale
    const startY = planeH - PLANE_NOSE_VISIBLE; // solo il muso sopra il bordo
    // ali al centro dello schermo: top immagine = stickyH + y - planeH, e top + WING_LINE·planeH = stickyH / 2
    const wingsY = planeH * (1 - PLANE_WING_LINE) - stickyH / 2;
    const exitY = -stickyH - 40; // anche la coda oltre il bordo superiore
    const rise = easeInOutCubic(seg(p, 0, 0.6));
    const out = seg(p, 0.6, 1) ** 2;
    const y = startY + (wingsY - startY) * rise + (exitY - wingsY) * out;
    if (planeRef.current) planeRef.current.style.transform = `translate3d(-50%, ${y.toFixed(1)}px, 0)`;
    // testi: restano ancorati, poi sfumano presto verso l'alto (l'aereo è grande e li raggiunge subito)
    const k = easeOut(seg(p, 0.02, 0.24));
    if (textRef.current) {
      textRef.current.style.transform = `translate3d(0, ${(-90 * k).toFixed(1)}px, 0)`;
      textRef.current.style.opacity = (1 - k).toFixed(3);
      textRef.current.style.pointerEvents = k > 0.6 ? 'none' : '';
    }
    if (hintRef.current) hintRef.current.style.opacity = (1 - seg(p, 0, 0.08)).toFixed(3);
  });

  return (
    <section id="home" ref={secRef} className="relative" style={{ height: Math.round(stickyH * 3) }}>
      <div className="sticky overflow-hidden bg-gradient-to-b from-white via-ineat-paper to-[#EAF2FA]" style={{ top: NAV_H, height: stickyH }}>
        <div className="pointer-events-none absolute -right-40 -top-48 h-[640px] w-[640px] rounded-full bg-ineat-sky/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-56 -left-40 h-[560px] w-[560px] rounded-full bg-ineat-blue/10 blur-3xl" />

        {/* Aereo (foto zenitale scontornata), dietro ai testi: all'apertura si vede solo il muso in basso al centro */}
        <img
          ref={planeRef}
          src={`${import.meta.env.BASE_URL}airplane-top.png`}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="pointer-events-none absolute bottom-0 left-1/2 z-0 max-w-none select-none object-contain will-change-transform drop-shadow-[0_30px_35px_rgba(15,23,42,0.18)]"
          style={{ width: planeW, height: planeH, transform: `translate3d(-50%, ${planeH - PLANE_NOSE_VISIBLE}px, 0)` }}
        />

        {/* Contenuto centrale */}
        <div ref={textRef} className="absolute inset-0 z-10 flex flex-col items-center justify-center px-16 pb-6 text-center will-change-transform">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-ineat-mist bg-white/80 px-4 py-2 text-[13px] font-medium text-ineat-muted backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-ineat-sky" />
            Partner per le compagnie aeree · Voli intercontinentali, Economy Class
          </div>
          <h1 className="font-display font-extrabold leading-[0.92] tracking-[-0.05em] text-ineat-blue">
            <span className="block text-[132px]">
              In<span className="text-ineat-sky">Eat</span>
            </span>
            <span className="mt-4 block font-display text-[22px] font-semibold tracking-[0.18em] text-ineat-sky">INNOVATION MEETS EATING</span>
          </h1>
          <p className="mt-7 max-w-[760px] text-[20px] leading-[1.6] text-ineat-muted">
            Trasformiamo il pasto in Economy Class in uno <strong className="font-semibold text-ineat-ink">standard sostenibile, personalizzabile e circolare</strong>:
            meal box modulari in BioPP, un'app dedicata al passeggero e un ciclo chiuso dei materiali, con l'identità della vostra compagnia su ogni box.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <PrimaryButton onClick={() => scrollToId('ineat')}>
              Scopri il progetto <Icon name="arrowRight" className="h-4 w-4" strokeWidth={2.4} />
            </PrimaryButton>
            <OutlineButton onClick={() => scrollToId('app')}>Prova l'app</OutlineButton>
          </div>
          <div className="mt-10 flex gap-8 border-t border-ineat-mist pt-6">
            {[
              ['leaf', 'BioPP in parte da fonti rinnovabili'],
              ['nfc', 'Scheda NFC'],
              ['palette', 'Co-branding per ogni compagnia'],
            ].map(([icon, label]) => (
              <div key={label} className="flex items-center gap-3 text-[14px] font-medium text-ineat-ink">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-ineat-ice text-ineat-blue">
                  <Icon name={icon} className="h-[18px] w-[18px]" />
                </span>
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* invito a scorrere: in basso a destra, per non coprire il muso dell'aereo */}
        <div ref={hintRef} className="pointer-events-none absolute bottom-7 right-16 z-10 flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-ineat-muted">
          <span className="relative h-9 w-[22px] rounded-full border-2 border-ineat-mist">
            <span className="absolute left-1/2 top-1.5 h-2 w-[3px] -translate-x-1/2 animate-bounce rounded-full bg-ineat-sky" />
          </span>
          Scorri per il decollo
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   1b. Showcase 3D dei vassoi (Modular Design & Airline Customization)
   NON più mostrato dopo la Hero (era un doppione del Pilastro 1): il
   componente resta qui, non usato, nel caso lo si voglia nel Pilastro 1.
   La stessa base in BioPP ruota nello spazio e diventa la box di ogni
   compagnia. crop = [x, y, larghezza, altezza] del vassoio nel render
   (frazioni), così la card 3D coincide con il vassoio stesso.
------------------------------------------------------------------- */
const TRAYS = [
  {
    key: 'neutra',
    label: 'Base neutra BioPP',
    sub: 'Struttura comune, scomparti modulari',
    img: boxNeutra,
    crop: [0.104, 0.127, 0.806, 0.726],
    edge: '#6f768e',
    spots: [
      { x: 0.332, y: 0.36, label: 'Scomparti modulari', sub: 'riconfigurabili per ogni dieta', dir: 'down', align: 'center' },
      { x: 0.786, y: 0.3, label: 'BioPP riutilizzabile', sub: 'lavabile, in parte da fonti rinnovabili', dir: 'up', align: 'right' },
    ],
  },
  {
    key: 'ita',
    label: 'InEat | ITA Airways',
    sub: 'Co-branding blu, chip NFC',
    img: trayIta,
    crop: [0.066, 0.146, 0.758, 0.746],
    edge: '#0a2a63',
    spots: [
      { x: 0.487, y: 0.045, label: 'Logo co-branded', sub: 'InEat | ITA Airways', dir: 'up', align: 'left' },
      { x: 0.837, y: 0.054, label: 'Chip NFC integrato', sub: 'apre My InEat Box', dir: 'up', align: 'right' },
      { x: 0.328, y: 0.41, label: 'Scomparti modulari', sub: 'un formato per tutta la flotta', dir: 'down', align: 'center' },
    ],
  },
  {
    key: 'emirates',
    label: 'InEat | Emirates',
    sub: 'Stessa base, nuova identità',
    img: trayEmirates,
    crop: [0.082, 0.151, 0.743, 0.735],
    edge: '#4d0707',
    spots: [
      { x: 0.494, y: 0.046, label: 'Logo co-branded', sub: 'InEat | Emirates', dir: 'up', align: 'left' },
      { x: 0.841, y: 0.054, label: 'Chip NFC integrato', sub: 'apre la scheda della box', dir: 'up', align: 'right' },
      { x: 0.328, y: 0.414, label: 'Identità di marca', sub: 'colori della compagnia, stessa logistica', dir: 'down', align: 'center' },
    ],
  },
];

const TRAY_W = 620;
const TRAY_H = Math.round(TRAY_W / 1.41);
const TRAY_R = 46;

function TraySpot({ s, i }) {
  const chipPos =
    s.align === 'left' ? { right: -18 } : s.align === 'right' ? { left: -18 } : { left: '50%', transform: 'translateX(-50%)' };
  const up = s.dir === 'up';
  return (
    <span className="absolute" style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, transform: 'translateZ(46px)' }}>
      <span className="absolute -left-[7px] -top-[7px] block h-[14px] w-[14px]">
        <span className="animate-pulse-ring absolute -inset-2 rounded-full border-2 border-white" style={{ animationDelay: `${i * 0.5}s` }} />
        <span className="block h-full w-full rounded-full bg-white shadow-[0_0_0_4px_rgba(255,255,255,0.35)]" />
      </span>
      <span
        className="absolute left-[-0.75px] w-[1.5px] bg-white/85"
        style={{ height: 30, top: up ? -36 : 6, animation: `fadeUpBadge .5s ${0.2 + i * 0.12}s both` }}
      />
      <span
        className="absolute flex items-center gap-2.5 whitespace-nowrap rounded-2xl border border-white/50 bg-white/90 px-3.5 py-2.5 shadow-[0_16px_34px_-16px_rgba(14,47,85,0.6)] backdrop-blur-md"
        style={{ ...chipPos, ...(up ? { bottom: 36 } : { top: 36 }), animation: `fadeUpBadge .7s ${0.3 + i * 0.14}s both cubic-bezier(.2,.7,.2,1)` }}
      >
        <span className="block h-2 w-2 shrink-0 rounded-full bg-ineat-sky" />
        <span>
          <span className="block font-display text-[13.5px] font-bold leading-tight text-ineat-navy">{s.label}</span>
          <span className="block text-[11.5px] text-ineat-muted">{s.sub}</span>
        </span>
      </span>
    </span>
  );
}

function TrayShowcase3D() {
  const { vh, scrollRef } = useScreen();
  const stickyH = Math.max(640, vh - NAV_H);
  const secRef = useRef(null);
  const tiltRef = useRef(null);
  const shadowRef = useRef(null);
  const sheenRef = useRef(null);
  const barRef = useRef(null);
  const layerRefs = useRef([]);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  useScrollProgress(secRef, stickyH, (p) => {
    const pos = progressToPos(p);
    const entry = easeOut(seg(p, 0, 0.16));
    const swing = Math.sin((pos % 1) * Math.PI); // 0 quando la versione è ferma
    const rx = 40 - 26 * entry + swing * 4;
    const ry = -14 + pos * 14 + swing * 9;
    const rz = 3 - pos * 3;
    const sc = 0.86 + 0.14 * entry - swing * 0.04;
    if (tiltRef.current) tiltRef.current.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
    if (shadowRef.current) {
      shadowRef.current.style.transform = `translateX(${(ry * 3).toFixed(1)}px) scale(${(0.92 - Math.abs(ry) / 90 + entry * 0.08).toFixed(3)}, 1)`;
      shadowRef.current.style.opacity = (0.25 + 0.3 * entry).toFixed(3);
    }
    if (sheenRef.current) sheenRef.current.style.backgroundPosition = `${(115 - ((ry + 14) / 28) * 120).toFixed(1)}% 0`;
    layerRefs.current.forEach((el, i) => {
      if (!el) return;
      const d = Math.min(1, Math.abs(pos - i));
      el.style.opacity = (1 - d).toFixed(3);
      el.style.transform = `scale(${(1 + d * 0.06).toFixed(3)})`;
      el.style.filter = d > 0.02 ? `blur(${(d * 5).toFixed(1)}px) saturate(${(1 - d * 0.4).toFixed(2)})` : 'none';
    });
    if (barRef.current) barRef.current.style.width = `${(p * 100).toFixed(1)}%`;
    const a = Math.round(pos);
    if (a !== activeRef.current) {
      activeRef.current = a;
      setActive(a);
    }
  });

  const goTo = (i) => {
    const sc = scrollRef.current;
    const sec = secRef.current;
    if (!sc || !sec) return;
    const total = sec.offsetHeight - stickyH;
    sc.scrollTo({ top: sec.offsetTop - NAV_H + SLIDE_TARGETS[i] * total, behavior: 'smooth' });
  };

  const tray = TRAYS[active];

  return (
    <section id="vassoi" ref={secRef} className="relative bg-gradient-to-b from-[#EAF2FA] via-white to-white" style={{ height: Math.round(stickyH * 3.2) }}>
      <div className="sticky flex items-center overflow-hidden px-16" style={{ top: NAV_H, height: stickyH }}>
        <div className="pointer-events-none absolute -right-48 top-10 h-[560px] w-[560px] rounded-full bg-ineat-sky/15 blur-3xl" />
        <div className="relative grid w-full grid-cols-[0.78fr_1.22fr] items-center gap-14">
          {/* Testi B2B */}
          <div>
            <Eyebrow>Modular Design &amp; Airline Customization</Eyebrow>
            <h2 className="font-display text-[44px] font-bold leading-[1.08] tracking-[-0.025em] text-ineat-blue">Un vassoio. L’identità di ogni compagnia.</h2>
            <p className="mt-4 max-w-[500px] text-[16.5px] leading-[1.6] text-ineat-muted">
              La stessa piattaforma modulare in BioPP diventa la box della vostra compagnia: logo co-branded, chip NFC integrato, scomparti riconfigurabili. Un solo
              formato da gestire in catering e logistica, su tutta la flotta.
            </p>
            <ol className="mt-7 space-y-2">
              {TRAYS.map((tr, i) => {
                const on = i === active;
                return (
                  <li key={tr.key}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      className={`flex w-full items-center gap-4 rounded-[18px] border px-4 py-3 text-left transition duration-500 ${
                        on ? 'border-ineat-sky/50 bg-ineat-ice shadow-[0_16px_30px_-22px_rgba(31,90,150,0.6)]' : 'border-transparent opacity-55 hover:opacity-90'
                      }`}
                    >
                      <span className={`font-display text-[15px] font-extrabold ${on ? 'text-ineat-sky' : 'text-ineat-mist'}`}>{String(i + 1).padStart(2, '0')}</span>
                      <span className="h-8 w-[3px] rounded-full" style={{ background: on ? tr.edge : '#C7D5E5' }} />
                      <span>
                        <span className="block font-display text-[17px] font-bold text-ineat-navy">{tr.label}</span>
                        <span className="block text-[13.5px] text-ineat-muted">{tr.sub}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="mt-6 flex items-center gap-4">
              <div className="h-[5px] flex-1 overflow-hidden rounded-full bg-ineat-ice">
                <div ref={barRef} className="h-full w-0 rounded-full bg-ineat-blue" />
              </div>
              <span className="text-[13px] text-ineat-muted">Scorri per personalizzare</span>
            </div>
            <div className="mt-5 flex gap-2">
              {[
                ['grid', 'Un formato per la flotta'],
                ['recycle', 'Riutilizzabile'],
                ['nfc', 'NFC integrato'],
              ].map(([icon, label]) => (
                <span key={label} className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-ineat-mist bg-white px-3.5 py-2 text-[13px] font-semibold text-ineat-blue">
                  <Icon name={icon} className="h-4 w-4" />
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Palco 3D */}
          <div className="relative flex flex-col items-center">
            <span className="mb-3 rounded-full bg-white/90 px-3.5 py-1.5 font-display text-[12px] font-bold uppercase tracking-[0.16em] text-ineat-blue shadow-sm ring-1 ring-ineat-mist">
              {String(active + 1).padStart(2, '0')} / 03 · {tray.label}
            </span>
            <div className="relative flex w-full items-center justify-center" style={{ height: TRAY_H + 190, perspective: '1800px' }}>
              <div
                ref={shadowRef}
                className="pointer-events-none absolute left-1/2 top-1/2 rounded-[50%] bg-ineat-navy blur-2xl"
                style={{ width: TRAY_W * 0.9, height: 60, marginLeft: -TRAY_W * 0.45, marginTop: TRAY_H / 2 + 6, opacity: 0.3 }}
              />
              <div ref={tiltRef} className="relative will-change-transform" style={{ width: TRAY_W, height: TRAY_H, transformStyle: 'preserve-3d' }}>
                {/* spessore del vassoio */}
                {[20, 13, 6].map((z) => (
                  <div
                    key={z}
                    className="absolute inset-0 transition-colors duration-700"
                    style={{ borderRadius: TRAY_R, transform: `translateZ(${-z}px)`, background: tray.edge, opacity: 0.55 + z / 60 }}
                  />
                ))}
                {/* le tre versioni, ritagliate sul vassoio */}
                <div className="absolute inset-0 overflow-hidden shadow-[0_50px_90px_-40px_rgba(14,47,85,0.8)]" style={{ borderRadius: TRAY_R, background: tray.edge }}>
                  {TRAYS.map((tr, i) => {
                    const [cx, cy, cw, ch] = tr.crop;
                    return (
                      <div
                        key={tr.key}
                        ref={(el) => {
                          layerRefs.current[i] = el;
                        }}
                        className="absolute inset-0 will-change-transform"
                        style={{ opacity: i === 0 ? 1 : 0 }}
                      >
                        <img
                          src={tr.img}
                          alt={`Rendering del vassoio InEat: ${tr.label}`}
                          draggable={false}
                          className="absolute"
                          style={{ width: `${100 / cw}%`, height: `${100 / ch}%`, left: `${(-cx / cw) * 100}%`, top: `${(-cy / ch) * 100}%`, maxWidth: 'none' }}
                        />
                      </div>
                    );
                  })}
                  {/* riflesso dinamico */}
                  <div
                    ref={sheenRef}
                    className="pointer-events-none absolute inset-0 mix-blend-soft-light"
                    style={{ backgroundImage: 'linear-gradient(115deg, transparent 32%, rgba(255,255,255,0.85) 48%, transparent 64%)', backgroundSize: '260% 100%' }}
                  />
                  <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/25" style={{ borderRadius: TRAY_R }} />
                </div>
                {/* micro-etichette tecniche, in profondità */}
                <div key={active} className="pointer-events-none absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
                  {tray.spots.map((s, i) => (
                    <TraySpot key={s.label + i} s={s} i={i} />
                  ))}
                </div>
              </div>
            </div>
            <p className="mt-2 max-w-[560px] text-center text-[12px] leading-[1.5] text-ineat-muted/80">
              Rendering concept. I marchi ITA Airways ed Emirates sono usati a titolo illustrativo e non indicano una partnership in essere.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   2. Brand identity
------------------------------------------------------------------- */
const VALUES = [
  { icon: 'bulb', tag: 'IN', name: 'Innovation', text: 'Materiali alternativi come il BioPP, packaging modulari e tecnologie digitali come l’NFC integrato nella box.' },
  { icon: 'people', tag: 'IN', name: 'Inclusion', text: 'Risposte concrete alle diverse esigenze alimentari: diete speciali, intolleranze e allergeni sempre in chiaro.' },
  { icon: 'arrows', tag: 'IN', name: 'Integration', text: 'Un unico sistema che connette meal box, app, compagnia aerea e recupero dei materiali.' },
  { icon: 'fork', tag: 'EAT', name: 'Experience', text: 'Il pasto passa da servizio standardizzato a esperienza costruita intorno al singolo passeggero.' },
];

function BrandIdentity() {
  return (
    <section id="ineat" className="bg-white px-16 py-32">
      <div className="grid grid-cols-[1fr_1.1fr] gap-20">
        <Reveal>
          <Eyebrow>Brand identity</Eyebrow>
          <H2>Perché InEat?</H2>
          <div className="my-10 flex items-center font-display text-[150px] font-extrabold leading-none tracking-[-0.05em]">
            <span className="text-ineat-blue">In</span>
            <span className="mx-4 text-[56px] font-medium text-ineat-mist">+</span>
            <span className="text-ineat-sky">Eat</span>
          </div>
          <div className="space-y-5 text-[17px] leading-[1.7] text-ineat-muted">
            <p>
              <strong className="font-semibold text-ineat-ink">In</strong> richiama innovazione, inclusione e integrazione.{' '}
              <strong className="font-semibold text-ineat-ink">Eat</strong> riporta tutto alla funzione principale: il momento del pasto durante il viaggio.
            </p>
            <p>
              Un nome breve, moderno e internazionale, coerente con un settore globale e multiculturale come il trasporto aereo. Comunica subito il legame tra innovazione e alimentazione.
            </p>
            <p>
              InEat porta l’innovazione dentro l’esperienza del pasto: cambia non solo ciò che il passeggero mangia, ma come il pasto viene{' '}
              <strong className="font-semibold text-ineat-blue">progettato, servito, vissuto e reintegrato</strong> in un sistema di economia circolare.
            </p>
          </div>
        </Reveal>
        <div className="flex flex-col justify-center gap-5">
          {VALUES.map((v, i) => (
            <Reveal key={v.name} x={48} y={0} delay={i * 110}>
            <div className="group flex items-start gap-6 rounded-[28px] bg-ineat-ice p-7 transition duration-300 hover:translate-x-2 hover:bg-[#E0EBF6]">
              <span className="grid h-[68px] w-[68px] shrink-0 place-items-center rounded-[18px] bg-ineat-blue text-white transition group-hover:scale-105">
                <Icon name={v.icon} className="h-8 w-8" />
              </span>
              <div>
                <h3 className="font-display text-[24px] font-semibold text-ineat-blue">
                  {v.tag} – <span className="text-ineat-sky">{v.name}</span>
                </h3>
                <p className="mt-1.5 text-[16px] leading-[1.6] text-ineat-muted">{v.text}</p>
              </div>
            </div>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Striscia fotografica: ricerca, cibo, cabina */}
      <div className="mt-20 grid grid-cols-3 gap-6">
        {[
          [PHOTOS.lab, 'Innovation · Ricerca', 'Materiali bio-based studiati in laboratorio'],
          [PHOTOS.produce, 'Eat · Ingredienti', 'Cibo fresco, diete e allergeni sempre in chiaro'],
          [PHOTOS.cabin, 'Integration · Cabina', 'Un sistema pensato per la Economy Class'],
        ].map(([photo, eyebrow, title], i) => (
          <Reveal key={eyebrow} delay={i * 130} y={44}>
            <ParallaxPhoto photo={photo} speed={0.06} zoom={1.25} className="h-[320px] shadow-[0_30px_60px_-34px_rgba(14,47,85,0.65)]">
              <PhotoCaption eyebrow={eyebrow} title={title} />
            </ParallaxPhoto>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   3. Il modello B2B
------------------------------------------------------------------- */
const PILLARS = [
  {
    n: 1,
    title: 'Product innovation',
    text: 'Meal box in BioPP, riutilizzabili, modulari e personalizzabili per ogni compagnia.',
    benefit: 'Meno monouso e un unico formato per più tipi di pasto.',
    icon: 'grid',
    target: 'mealbox',
    dark: false,
  },
  {
    n: 2,
    title: 'Digital innovation',
    text: 'Applicazione per la selezione dei pasti e tecnologia NFC integrata nel packaging.',
    benefit: 'Preordini che aiutano a pianificare le quantità a bordo.',
    icon: 'phone',
    target: 'app',
    dark: true,
  },
  {
    n: 3,
    title: 'Circular Economy',
    text: 'Recupero del materiale a fine vita e sua possibile trasformazione in nuovi componenti.',
    benefit: 'Un impegno ESG concreto e raccontabile.',
    icon: 'recycle',
    target: 'circular',
    dark: true,
  },
  {
    n: 4,
    title: 'Strategic Partnership',
    text: 'Collaborazione con le compagnie aeree per un sistema condiviso di produzione, utilizzo, recupero e valorizzazione dei materiali.',
    benefit: 'La vostra identità di marca su ogni box della flotta.',
    icon: 'handshake',
    target: 'partnership',
    dark: false,
  },
];

function B2BModel() {
  const { scrollToId } = useScreen();
  return (
    <section id="modello" className="bg-ineat-paper px-16 py-32">
      <Reveal>
        <Eyebrow>Il modello B2B</Eyebrow>
        <H2>Proponiamo alle compagnie aeree un servizio integrato a 360°.</H2>
      </Reveal>

      <Reveal y={48} delay={100} className="relative mt-14 h-[380px] overflow-hidden rounded-[36px] shadow-[0_40px_80px_-44px_rgba(14,47,85,0.75)]">
        <ParallaxPhoto photo={PHOTOS.takeoff} rounded="" speed={0.12} zoom={1.35} className="absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-r from-ineat-navy/95 via-ineat-navy/60 to-ineat-navy/5" />
        <div className="relative flex h-full max-w-[600px] flex-col justify-center px-14">
          <div className="mb-3 font-display text-[13px] font-bold uppercase tracking-[0.2em] text-[#8DBBE8]">Per fleet, catering e sustainability manager</div>
          <p className="font-display text-[34px] font-bold leading-[1.15] text-white">
            Dal catering monouso a un sistema condiviso tra compagnia, passeggero e filiera del riciclo.
          </p>
          <div className="mt-8">
            <button
              type="button"
              onClick={() => scrollToId('mealbox')}
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-display text-[15px] font-semibold text-ineat-blue transition hover:-translate-y-0.5"
            >
              Scopri di più <Icon name="arrowRight" className="h-4 w-4" strokeWidth={2.4} />
            </button>
          </div>
        </div>
      </Reveal>

      <div className="mt-6 grid grid-cols-2 gap-6">
        {PILLARS.map((p, i) => (
          <Reveal key={p.n} delay={(i % 2) * 120} y={40} className="h-full">
          <button
            type="button"
            onClick={() => scrollToId(p.target)}
            className={`group relative flex h-full w-full min-h-[290px] flex-col justify-between overflow-hidden rounded-[32px] p-10 text-left transition duration-300 hover:-translate-y-1 ${
              p.dark ? 'bg-ineat-blue text-white' : 'bg-ineat-mist text-ineat-navy'
            }`}
          >
            <span className={`absolute -bottom-8 -right-8 opacity-[0.14] transition group-hover:scale-110 ${p.dark ? 'text-white' : 'text-ineat-blue'}`}>
              <Icon name={p.icon} className="h-56 w-56" strokeWidth={1.1} />
            </span>
            <div className="relative">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-white font-display text-[16px] font-bold text-ineat-blue">{p.n}</span>
              <h3 className="mt-6 font-display text-[30px] font-bold">{p.title}</h3>
              <p className={`mt-3 max-w-[480px] text-[17px] leading-[1.6] ${p.dark ? 'text-white/85' : 'text-[#33506F]'}`}>{p.text}</p>
            </div>
            <div className={`relative mt-8 flex items-center gap-2 text-[15px] font-semibold ${p.dark ? 'text-[#BFDCF6]' : 'text-ineat-blue'}`}>
              <Icon name="check" className="h-[18px] w-[18px]" strokeWidth={2.4} />
              {p.benefit}
            </div>
          </button>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   4. Pilastro 1 – Showcase interattivo dei rendering
------------------------------------------------------------------- */
const RENDERS = [
  {
    key: 'neutra',
    label: 'Base neutra',
    dot: 'bg-[#e7e9ee] ring-1 ring-ineat-mist',
    img: trayNeutraV2,
    title: 'La struttura modulare InEat',
    text: 'Il prototipo bianco neutro è la base comune: scomparti componibili, stesso formato per tutta la filiera.',
    tags: ['BioPP', 'Scomparti modulari', 'Base comune'],
  },
  {
    key: 'ita',
    label: 'ITA Airways',
    dot: 'bg-[#1d5fd0]',
    img: trayItaV2,
    title: 'Co-branding InEat | ITA Airways',
    text: 'La stessa box prende i colori della compagnia, con il logo in co-branding e l’icona NFC sul bordo.',
    tags: ['Colori della compagnia', 'Co-branding', 'NFC'],
  },
  {
    key: 'emirates',
    label: 'Emirates',
    dot: 'bg-[#d4131b]',
    img: trayEmiratesV2,
    title: 'Co-branding InEat | Emirates',
    text: 'Un’altra identità sulla stessa piattaforma: cambia il marchio, restano compatibilità e logistica.',
    tags: ['Brand ownership', 'Co-branding', 'NFC'],
  },
];

const SLIDE_TARGETS = [0.08, 0.5, 0.93];
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
function progressToPos(p) {
  if (p <= 0.2) return 0;
  if (p < 0.42) return easeInOut((p - 0.2) / 0.22);
  if (p <= 0.6) return 1;
  if (p < 0.82) return 1 + easeInOut((p - 0.6) / 0.22);
  return 2;
}

const BOX_FEATURES = [
  {
    icon: 'leaf',
    title: 'BioPP',
    text: 'Prodotto in parte da fonti rinnovabili, come scarti e residui vegetali, con quota certificata. Resistente, leggero, riutilizzabile.',
    slides: [0],
  },
  {
    icon: 'grid',
    title: 'Modularità',
    text: 'Scomparti componibili e riorganizzabili per adattarsi a ogni tipo di pasto e alle diete speciali, con un unico formato da gestire in logistica.',
    slides: [0],
  },
  {
    icon: 'palette',
    title: 'Brand ownership',
    text: 'Ogni compagnia mantiene la propria identità: colori, logo e dettagli della meal box si personalizzano su una base progettuale comune.',
    slides: [1, 2],
  },
];

/* Badge tecnici vettoriali con connettori che si disegnano a ogni cambio di versione.
   Coordinate in % del vassoio (le immagini v2 sono ritagliate esattamente sul vassoio):
   x, y = angolo in alto a sinistra della card · tx, ty = punto indicato sulla foto.
   NFC: icona contactless incisa nell'angolo in alto a destra del bordo superiore. */
const SHOWCASE_BADGES = [
  [
    { icon: 'leaf', label: 'BioPP', sub: 'in parte da fonti rinnovabili', x: 47, y: 17, tx: 76, ty: 5.5 },
    { icon: 'grid', label: 'Scomparti modulari', sub: 'riconfigurabili per ogni dieta', x: 6, y: 64, tx: 32, ty: 40 },
  ],
  [
    { icon: 'palette', label: 'Co-branding ITA Airways', sub: 'colori e logo della compagnia', x: 8, y: 19, tx: 49, ty: 5 },
    { icon: 'nfc', label: 'Chip NFC', sub: 'apre My InEat Box', x: 57, y: 30, tx: 83, ty: 5.2 },
  ],
  [
    { icon: 'palette', label: 'Co-branding Emirates', sub: 'stessa base, nuova identità', x: 8, y: 19, tx: 50, ty: 5.3 },
    { icon: 'nfc', label: 'Chip NFC', sub: 'apre My InEat Box', x: 57, y: 30, tx: 84, ty: 5.6 },
  ],
];
const TRAY_ASPECT = 1.39; // larghezza / altezza dei render v2 ritagliati (1,365–1,403)

function ShowcaseBadges({ active }) {
  const badges = SHOWCASE_BADGES[active];
  return (
    <div key={active} className="pointer-events-none absolute inset-0 z-20">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {badges.map((b) => (
          <line
            key={b.label}
            x1={b.x + 13}
            y1={b.y + 9}
            x2={b.tx}
            y2={b.ty}
            pathLength="1"
            stroke="#ffffff"
            strokeOpacity="0.85"
            strokeWidth="1.5"
            strokeDasharray="1"
            vectorEffect="non-scaling-stroke"
            className="animate-draw"
            style={{ strokeDashoffset: 1 }}
          />
        ))}
      </svg>
      {badges.map((b, i) => (
        <span key={`${b.label}-dot`} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${b.tx}%`, top: `${b.ty}%` }}>
          <span className="animate-pulse-ring absolute -inset-2 rounded-full border-2 border-white" style={{ animationDelay: `${i * 0.6}s` }} />
          <span className="block h-3 w-3 rounded-full bg-white shadow-[0_0_0_4px_rgba(255,255,255,0.3)]" />
        </span>
      ))}
      {badges.map((b, i) => (
        <span
          key={b.label}
          className="absolute flex items-center gap-2.5 rounded-2xl border border-white/40 bg-white/85 px-3.5 py-2.5 shadow-[0_14px_30px_-16px_rgba(0,0,0,0.5)] backdrop-blur-md"
          style={{ left: `${b.x}%`, top: `${b.y}%`, animation: `fadeUpBadge .7s ${0.35 + i * 0.15}s both cubic-bezier(.2,.7,.2,1)` }}
        >
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-ineat-blue text-white">
            <Icon name={b.icon} className="h-4 w-4" />
          </span>
          <span>
            <span className="block font-display text-[13.5px] font-bold leading-tight text-ineat-navy">{b.label}</span>
            <span className="block text-[11.5px] text-ineat-muted">{b.sub}</span>
          </span>
        </span>
      ))}
    </div>
  );
}

function MealBoxShowcase() {
  const { scrollRef, vh } = useScreen();
  const sectionRef = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const sc = scrollRef.current;
    const sec = sectionRef.current;
    if (!sc || !sec) return undefined;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const start = sec.offsetTop - NAV_H;
      const total = sec.offsetHeight - vh + NAV_H;
      const p = total > 0 ? (sc.scrollTop - start) / total : 0;
      setProgress(Math.min(1, Math.max(0, p)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    sc.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      sc.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [scrollRef, vh]);

  const pos = progressToPos(progress);
  const active = Math.round(pos);
  const current = RENDERS[active];

  const goTo = (i) => {
    const sc = scrollRef.current;
    const sec = sectionRef.current;
    if (!sc || !sec) return;
    const start = sec.offsetTop - NAV_H;
    const total = sec.offsetHeight - vh + NAV_H;
    sc.scrollTo({ top: start + SLIDE_TARGETS[i] * total, behavior: 'smooth' });
  };

  const stickyH = vh - NAV_H;
  const stageH = Math.max(340, Math.min(560, Math.max(stickyH, 640) - 260));
  const trayW = `min(84%, ${Math.round((stageH - 110) * TRAY_ASPECT)}px)`; // spazio per levitazione, ombra ed etichetta

  return (
    <section id="mealbox" ref={sectionRef} className="relative bg-white" style={{ height: Math.max(stickyH, 640) * 3 + NAV_H }}>
      <div className="sticky flex items-center px-16" style={{ top: NAV_H, height: Math.max(stickyH, 640) }}>
        <div className="grid w-full grid-cols-[0.82fr_1.18fr] items-center gap-16">
          {/* Testi e caratteristiche */}
          <div>
            <Eyebrow>Pilastro 1 · Il packaging</Eyebrow>
            <h2 className="font-display text-[44px] font-bold leading-[1.08] tracking-[-0.025em] text-ineat-blue">Una meal box di nuova generazione.</h2>
            <p className="mt-4 max-w-[520px] text-[16.5px] leading-[1.6] text-ineat-muted">
              Una piattaforma unica, riutilizzabile e con chip NFC, che ogni compagnia trasforma nella propria box.
            </p>
            <ul className="mt-6 space-y-2.5">
              {BOX_FEATURES.map((f) => {
                const on = f.slides.includes(active);
                return (
                  <li
                    key={f.title}
                    className={`flex gap-4 rounded-[20px] border px-5 py-4 transition duration-500 ${
                      on ? 'border-ineat-sky/50 bg-ineat-ice shadow-[0_16px_30px_-22px_rgba(31,90,150,0.6)]' : 'border-transparent bg-transparent opacity-60'
                    }`}
                  >
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-[14px] transition ${on ? 'bg-ineat-blue text-white' : 'bg-ineat-ice text-ineat-blue'}`}>
                      <Icon name={f.icon} className="h-[22px] w-[22px]" />
                    </span>
                    <div>
                      <h4 className="font-display text-[18px] font-bold text-ineat-navy">{f.title}</h4>
                      <p className="mt-0.5 text-[14.5px] leading-[1.5] text-ineat-muted">{f.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="mt-5 flex gap-2">
              {[
                ['waste', 'Meno sprechi'],
                ['truck', 'Logistica più efficiente'],
                ['nfc', 'Scheda NFC'],
              ].map(([icon, label]) => (
                <span key={label} className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-ineat-mist bg-white px-3.5 py-2 text-[13px] font-semibold text-ineat-blue">
                  <Icon name={icon} className="h-4 w-4" />
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Showcase */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex gap-2 rounded-full bg-ineat-ice p-1.5" role="tablist" aria-label="Versioni della meal box">
                {RENDERS.map((r, i) => (
                  <button
                    key={r.key}
                    type="button"
                    role="tab"
                    aria-selected={active === i}
                    onClick={() => goTo(i)}
                    className={`flex items-center gap-2 rounded-full px-4 py-2.5 font-display text-[14px] font-semibold transition ${
                      active === i ? 'bg-white text-ineat-navy shadow-sm' : 'text-ineat-muted hover:text-ineat-blue'
                    }`}
                  >
                    <span className={`h-3 w-3 rounded-full ${r.dot}`} />
                    {r.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label="Versione precedente"
                  disabled={active === 0}
                  onClick={() => goTo(Math.max(0, active - 1))}
                  className="grid h-11 w-11 place-items-center rounded-full border border-ineat-mist text-ineat-blue transition hover:border-ineat-sky disabled:opacity-30"
                >
                  <Icon name="arrowLeft" className="h-4 w-4" strokeWidth={2.4} />
                </button>
                <button
                  type="button"
                  aria-label="Versione successiva"
                  disabled={active === RENDERS.length - 1}
                  onClick={() => goTo(Math.min(RENDERS.length - 1, active + 1))}
                  className="grid h-11 w-11 place-items-center rounded-full bg-ineat-blue text-white transition hover:bg-ineat-blue2 disabled:opacity-30"
                >
                  <Icon name="arrowRight" className="h-4 w-4" strokeWidth={2.4} />
                </button>
              </div>
            </div>

            <div
              className="relative flex w-full items-center justify-center overflow-hidden rounded-[32px] bg-gradient-to-b from-ineat-ice via-[#F3F8FC] to-white ring-1 ring-ineat-mist/60 shadow-[0_40px_80px_-50px_rgba(14,47,85,0.55)]"
              style={{ height: stageH }}
            >
              {/* Vassoio scontornato che levita; l'ombra resta "a terra" e respira in sincrono */}
              <div className="relative" style={{ width: trayW }}>
                <div className="animate-hover-shadow pointer-events-none absolute -bottom-[9%] left-[10%] right-[10%] h-[10%] rounded-[50%] bg-ineat-navy/30 blur-xl" />
                <div className="animate-hover relative" style={{ aspectRatio: TRAY_ASPECT }}>
                  {/* Morph: la box neutra si trasforma sul posto nelle versioni brandizzate */}
                  {RENDERS.map((r, i) => {
                    const delta = pos - i;
                    const d = Math.min(1, Math.abs(delta));
                    return (
                      <img
                        key={r.key}
                        src={r.img}
                        alt={`Rendering della meal box: ${r.title}`}
                        className="absolute inset-0 h-full w-full object-contain will-change-transform"
                        style={{
                          opacity: 1 - d,
                          zIndex: 10 - Math.round(d * 5),
                          transform: `scale(${1 + d * 0.12}) rotate(${-delta * 5}deg)`,
                          filter: d > 0.02 ? `blur(${(d * 6).toFixed(1)}px)` : 'none',
                        }}
                        draggable={false}
                      />
                    );
                  })}
                  <ShowcaseBadges active={active} />
                </div>
              </div>
              <span className="absolute left-5 top-5 z-30 rounded-full bg-white/90 px-3.5 py-1.5 font-display text-[12px] font-bold uppercase tracking-[0.16em] text-ineat-blue shadow-sm backdrop-blur">
                {String(active + 1).padStart(2, '0')} / 03 · {current.label}
              </span>
            </div>

            {/* Didascalia della versione attiva */}
            <div className="mt-4 flex items-start justify-between gap-6 px-1">
              <div>
                <div className="font-display text-[19px] font-bold text-ineat-navy">{current.title}</div>
                <p className="mt-0.5 text-[14.5px] leading-[1.5] text-ineat-muted">{current.text}</p>
              </div>
              <div className="flex shrink-0 flex-wrap justify-end gap-1.5 pt-1">
                {current.tags.map((t) => (
                  <span key={t} className="rounded-full bg-ineat-ice px-3 py-1 text-[12px] font-semibold text-ineat-blue">
                    {t}
                  </span>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   5. Pilastro 2 – L'applicazione
   Split screen 60/40: testi e card a sinistra, demo live a destra.
   La demo è un componente isolato (src/InteractiveAppPreview.jsx).
------------------------------------------------------------------- */
const APP_CARDS = [
  {
    icon: 'fork',
    title: 'Menù, ingredienti e allergeni',
    text: 'Prima del volo il passeggero vede il menu della sua tratta e sceglie il pasto in base a dieta e preferenze.',
    items: ['Filtri per intolleranze, diete e religione', 'Scelta esclusiva tra le proposte del servizio', 'Opzione "No Meal" per ridurre lo spreco'],
  },
  {
    icon: 'nfc',
    title: 'My InEat Box via NFC',
    text: 'A bordo basta avvicinare lo smartphone alla meal box: si apre la sua scheda di trasparenza.',
    items: ['Conferma di sicurezza del pasto', 'Materiale BioPP e ciclo di vita previsto', 'Invito a lasciare la box per il riuso'],
  },
];

function AppSection() {
  return (
    <section id="app" className="relative overflow-hidden bg-[#164E87] px-16 py-8 text-white">
      <ParallaxPhoto photo={PHOTOS.cabinNight} rounded="" speed={0.1} zoom={1.3} className="pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute inset-0 bg-[#164E87]/[0.88]" />
      <div className="pointer-events-none absolute -right-32 -top-24 h-[620px] w-[620px] rounded-full bg-ineat-sky/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 left-1/3 h-[420px] w-[520px] rounded-full bg-ineat-navy/50 blur-3xl" />
      <div className="relative grid grid-cols-[3fr_2fr] items-center gap-14">
        {/* Colonna sinistra (60%) */}
        <div>
          <Eyebrow light>Pilastro 2 · L’applicazione</Eyebrow>
          <H2 light>L’esperienza inizia prima del volo</H2>
          <p className="mt-6 max-w-[660px] text-[18px] leading-[1.65] text-[#C9DDF1]">
            Con codice volo e cognome il passeggero vede il menu, legge ingredienti e allergeni e sceglie il pasto fino a 24 ore prima della partenza, oppure vi rinuncia. A bordo,
            un tocco sulla box grazie all’NFC ne racconta materiale, sicurezza e ciclo di vita.
          </p>
          {/* stessa larghezza massima del blocco "Per la compagnia" sotto: bordi destri a filo */}
          <div className="mt-7 grid max-w-[700px] grid-cols-2 gap-5">
            {APP_CARDS.map((c, i) => (
              <Reveal
                key={c.title}
                delay={i * 130}
                className={`rounded-[26px] border px-6 py-5 backdrop-blur-md ${i === 0 ? 'border-white/15 bg-white/[0.08]' : 'border-ineat-sky/40 bg-ineat-sky/[0.14]'}`}
              >
                <div className="mb-3 flex items-center gap-3 font-display text-[18px] font-bold leading-tight">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${i === 0 ? 'bg-ineat-sky text-white' : 'bg-white text-[#164E87]'}`}>
                    <Icon name={c.icon} className="h-5 w-5" />
                  </span>
                  {c.title}
                </div>
                <p className="text-[14.5px] leading-[1.55] text-[#C9DDF1]">{c.text}</p>
                <ul className="mt-4 space-y-2.5 text-[14px] leading-[1.45] text-[#DCE8F4]">
                  {c.items.map((t) => (
                    <li key={t} className="flex gap-2.5">
                      <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-ineat-sky" strokeWidth={2.6} />
                      {t}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
          <Reveal delay={260} className="mt-6 flex max-w-[700px] items-center gap-5 rounded-[26px] border border-white/15 bg-white/[0.08] p-3 pr-6 backdrop-blur-md">
            <ParallaxPhoto photo={PHOTOS.passenger} speed={0.05} zoom={1.3} rounded="rounded-[18px]" className="h-[84px] w-[140px] shrink-0" />
            <p className="text-[14.5px] italic leading-[1.55] text-[#D6E3F1]">
              Per la compagnia: preordini che permettono di pianificare le quantità a bordo, diete speciali gestite prima dell’imbarco e un canale diretto per raccontare
              l’impegno ESG ai passeggeri.
            </p>
          </Reveal>
        </div>

        {/* Colonna destra (40%): demo live */}
        <Reveal y={48} scale={0.96} delay={150} className="flex flex-col items-center">
          <InteractiveAppPreview />
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   6. Pilastro 3 – Circular Economy
------------------------------------------------------------------- */
const CYCLE = [
  { n: '01', icon: 'plane', title: 'Utilizzo', text: 'La box accompagna il pasto, volo dopo volo.' },
  { n: '02', icon: 'truck', title: 'Raccolta', text: 'A fine vita viene recuperata dalla compagnia.' },
  { n: '03', icon: 'shield', title: 'Pulizia', text: 'Il materiale viene ripulito e selezionato.' },
  { n: '04', icon: 'recycle', title: 'Riciclo', text: 'Il BioPP torna a essere materia prima.' },
  { n: '05', icon: 'grid', title: 'Nuovi componenti', text: 'Obiettivo: pannelli, tavolini, sedili, parti di arredo dell’aereo.' },
];

/* Infografica circolare animata: il BioPP "scorre" da 01 a 05 e torna in cabina */
const CYCLE_W = 1312; // larghezza utile della sezione (1440 - padding)
const CYCLE_X = CYCLE.map((_, i) => 123.2 + i * 266.4);

function CycleInfographic() {
  const ref = useRef(null);
  const on = useInView(ref, { threshold: 0.3 });
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!on) return undefined;
    const t = setInterval(() => setStep((s) => (s + 1) % CYCLE.length), 1700);
    return () => clearInterval(t);
  }, [on]);

  const [x0, x4] = [CYCLE_X[0], CYCLE_X[4]];
  const forward = `M ${x0} 66 L ${x4} 66`;
  const back = `M ${x4} 0 C ${x4} -58, ${x4 - 40} -58, ${x4 - 110} -58 L ${x0 + 110} -58 C ${x0 + 40} -58, ${x0} -58, ${x0} 0`;
  const loop = `M ${x0} 66 L ${x4} 66 L ${x4} 0 C ${x4} -58, ${x4 - 40} -58, ${x4 - 110} -58 L ${x0 + 110} -58 C ${x0 + 40} -58, ${x0} -58, ${x0} 0 Z`;

  return (
    <div ref={ref} className="relative mt-28">
      <svg className="pointer-events-none absolute left-0 top-[-70px] h-[270px]" width={CYCLE_W} viewBox={`0 -70 ${CYCLE_W} 270`} aria-hidden="true">
        <defs>
          <marker id="loop-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill="#5B9BD5" />
          </marker>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* binario di base */}
        <path d={forward} stroke="#C7D5E5" strokeWidth="3" fill="none" />
        {/* flusso del materiale */}
        <path d={forward} stroke="#5B9BD5" strokeWidth="3" fill="none" strokeDasharray="6 8" className={on ? 'animate-flow' : ''} />
        <path d={back} stroke="#5B9BD5" strokeWidth="2" fill="none" strokeDasharray="6 8" markerEnd="url(#loop-arrow)" className={on ? 'animate-flow' : ''} />
        {on &&
          [0, 1, 2, 3].map((i) => (
            <circle key={i} r={i === 0 ? 7 : 5} fill={i === 0 ? '#1F5A96' : '#5B9BD5'} filter="url(#glow)">
              <animateMotion dur="10s" begin={`${-i * 2.5}s`} repeatCount="indefinite" path={loop} />
            </circle>
          ))}
      </svg>
      <span className="absolute left-1/2 top-[-86px] -translate-x-1/2 rounded-full border border-ineat-mist bg-white px-4 py-1.5 font-display text-[12.5px] font-bold uppercase tracking-[0.14em] text-ineat-sky shadow-sm">
        L’obiettivo: il BioPP recuperato torna in cabina
      </span>

      <div className="relative grid grid-cols-5 gap-5">
        {CYCLE.map((c, i) => {
          const active = on && i === step;
          return (
            <Reveal key={c.n} delay={i * 120} y={36} className="flex flex-col items-center text-center">
              <span
                className={`relative z-10 grid h-[132px] w-[132px] place-items-center rounded-full border-[6px] border-white shadow-[0_18px_40px_-22px_rgba(14,47,85,0.6)] transition-all duration-500 ${
                  active ? 'scale-110 bg-ineat-blue text-white' : 'bg-ineat-ice text-ineat-blue'
                }`}
              >
                {active && <span className="animate-pulse-ring absolute -inset-1 rounded-full border-2 border-ineat-sky" />}
                <Icon name={c.icon} className="h-11 w-11" strokeWidth={1.6} />
              </span>
              <span className={`mt-6 font-display text-[40px] font-extrabold leading-none transition-colors duration-500 ${active ? 'text-ineat-sky' : 'text-ineat-mist'}`}>{c.n}</span>
              <h4 className="mt-2 font-display text-[20px] font-bold text-ineat-blue">{c.title}</h4>
              <p className="mt-1.5 max-w-[220px] text-[15px] leading-[1.55] text-ineat-muted">{c.text}</p>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}

function CircularSection() {
  return (
    <section id="circular" className="bg-white px-16 py-32">
      <Reveal className="grid grid-cols-[1.1fr_0.9fr] items-end gap-16">
        <div>
          <Eyebrow>Pilastro 3 · Circular Economy</Eyebrow>
          <H2>Un ciclo chiuso: dal vassoio all’aereo.</H2>
        </div>
        <p className="text-[18px] leading-[1.65] text-ineat-muted">
          Quando una meal box non può più essere usata, l’obiettivo è evitare la discarica. Il sistema prevede di trasformare il BioPP recuperato in nuovi componenti per la cabina, da sviluppare insieme alle compagnie partner.
        </p>
      </Reveal>

      <CycleInfographic />

      {/* Il materiale, prima e dopo */}
      <div className="mt-24 grid grid-cols-[1.15fr_1fr] gap-6">
        <Reveal y={44}>
          <ParallaxPhoto photo={PHOTOS.recycled} speed={0.07} zoom={1.3} className="h-[300px] shadow-[0_30px_60px_-34px_rgba(14,47,85,0.65)]">
            <PhotoCaption eyebrow="Fine vita · 02 → 04" title="Il materiale recuperato viene pulito, selezionato e riciclato." />
          </ParallaxPhoto>
        </Reveal>
        <Reveal y={44} delay={140}>
          <ParallaxPhoto photo={PHOTOS.cabinSeats} speed={0.07} zoom={1.3} className="h-[300px] shadow-[0_30px_60px_-34px_rgba(14,47,85,0.65)]">
            <PhotoCaption eyebrow="Nuova vita · 05" title="Pannelli, tavolini e sedili: l’obiettivo è riportare il BioPP in cabina." />
          </ParallaxPhoto>
        </Reveal>
      </div>

      <div className="mt-6 grid grid-cols-[1.3fr_1fr] gap-6">
        <div className="flex items-center gap-8 rounded-[30px] border-[1.5px] border-dashed border-ineat-mist bg-ineat-paper p-9">
          <span className="grid h-20 w-20 shrink-0 place-items-center rounded-[22px] bg-ineat-blue text-white">
            <Icon name="nfc" className="h-10 w-10" strokeWidth={2} />
          </span>
          <p className="text-[17px] leading-[1.65] text-ineat-muted">
            Grazie all’NFC ogni box ha una scheda consultabile: il passeggero scopre <strong className="text-ineat-blue">il materiale, l’uso corretto e il ciclo di vita previsto</strong> per la sua box.
          </p>
        </div>
        <div className="rounded-[30px] bg-ineat-navy p-9 text-white">
          <div className="font-display text-[13px] font-bold uppercase tracking-[0.18em] text-[#8DBBE8]">Valore ESG per la compagnia</div>
          <ul className="mt-5 space-y-3 text-[16px] leading-[1.5] text-[#D6E3F1]">
            {['Meno packaging monouso a bordo', 'Un ciclo dei materiali raccontato al passeggero', 'Una storia di sostenibilità visibile ai passeggeri'].map((t) => (
              <li key={t} className="flex gap-3">
                <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-ineat-sky" strokeWidth={2.4} />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   7. Pilastro 4 – Strategic Partnership
------------------------------------------------------------------- */
const PARTNER_STEPS = [
  { n: '01', title: 'Analisi del servizio', text: 'Rotte, volumi e servizio pasti attuale della compagnia.' },
  { n: '02', title: 'Co-design della box', text: 'Colori, logo e configurazioni degli scomparti con il vostro team brand.' },
  { n: '03', title: 'Volo pilota', text: 'Test su una rotta intercontinentale con app e recupero delle box.' },
  { n: '04', title: 'Estensione alla flotta', text: 'Adozione su più rotte con lo stesso formato e la stessa logistica.' },
];

const ECOSYSTEM = [
  ['user', 'Passeggeri', 'al centro dell’esperienza'],
  ['plane', 'Compagnie aeree', 'partner strategici'],
  ['crew', 'Personale di bordo', 'servizio più semplice'],
  ['code', 'Tecnologi', 'app e NFC'],
  ['pen', 'Progettisti', 'design e materiali'],
];

function PartnershipSection() {
  return (
    <section id="partnership" className="bg-ineat-ice px-16 py-32">
      <Reveal>
        <Eyebrow>Pilastro 4 · Strategic Partnership</Eyebrow>
        <H2>La vostra identità, il nostro sistema.</H2>
        <p className="mt-6 max-w-[760px] text-[19px] leading-[1.65] text-ineat-muted">
          Lavoriamo insieme alle compagnie aeree. Una base progettuale comune, che ogni compagnia rende propria.
        </p>
      </Reveal>

      <Reveal y={44} delay={80} className="mt-14">
        <ParallaxPhoto photo={PHOTOS.crew} speed={0.1} zoom={1.35} rounded="rounded-[32px]" className="h-[340px] shadow-[0_40px_80px_-44px_rgba(14,47,85,0.75)]">
          <div className="absolute inset-0 bg-gradient-to-r from-ineat-navy/95 via-ineat-navy/55 to-transparent" />
          <div className="absolute inset-y-0 left-0 flex max-w-[560px] flex-col justify-center px-14 text-white">
            <div className="font-display text-[13px] font-bold uppercase tracking-[0.2em] text-[#A9D0F3]">Co-design con la compagnia</div>
            <p className="mt-3 font-display text-[32px] font-bold leading-[1.18]">Progettato insieme a chi serve a bordo: equipaggio, catering e brand.</p>
            <div className="mt-6 flex gap-2">
              {['Servizio più semplice', 'Logistica unica', 'Identità di marca'].map((t) => (
                <span key={t} className="rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 text-[13px] font-semibold backdrop-blur">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </ParallaxPhoto>
      </Reveal>

      <Reveal y={36} className="mt-6 grid grid-cols-3 gap-6">
        <div className="rounded-[30px] bg-white p-9">
          <span className="inline-block rounded-full bg-ineat-sky px-3 py-1.5 font-display text-[12px] font-bold uppercase tracking-[0.1em] text-white">Il modello</span>
          <h3 className="mt-5 font-display text-[24px] font-bold leading-[1.2] text-ineat-blue">Modular Design &amp; Airline Customization</h3>
          <p className="mt-3 text-[16px] leading-[1.6] text-ineat-muted">
            Struttura comune, personalizzazione libera. Il prodotto resta compatibile e gestibile su scala, ogni volo mantiene la propria identità.
          </p>
        </div>
        <div className="rounded-[30px] bg-ineat-blue p-9 text-white">
          <span className="inline-block rounded-full bg-white px-3 py-1.5 font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ineat-blue">Brand ownership</span>
          <h3 className="mt-5 font-display text-[24px] font-bold leading-[1.2]">Il vostro marchio su ogni box</h3>
          <p className="mt-3 text-[16px] leading-[1.6] text-white/85">
            Colori, logo e dettagli restano della compagnia, con il co-branding InEat e l’icona NFC. Il passeggero riconosce la vostra compagnia anche nel pasto.
          </p>
        </div>
        <div className="rounded-[30px] bg-ineat-navy p-9 text-white">
          <span className="inline-block rounded-full bg-ineat-sky/25 px-3 py-1.5 font-display text-[12px] font-bold uppercase tracking-[0.1em] text-[#BFDCF6]">ESG e futuro</span>
          <h3 className="mt-5 font-display text-[24px] font-bold leading-[1.2]">Un partner giovane per l’aviazione di domani</h3>
          <p className="mt-3 text-[16px] leading-[1.6] text-[#C9D9EA]">
            Scegliere una startup innovativa mostra ai passeggeri un impegno concreto verso un’aviazione più sostenibile, non solo una dichiarazione.
          </p>
        </div>
      </Reveal>

      <Reveal y={36} className="mt-6 rounded-[30px] bg-white p-10">
        <div className="font-display text-[13px] font-bold uppercase tracking-[0.18em] text-ineat-sky">Percorso di collaborazione proposto</div>
        <div className="mt-8 grid grid-cols-4 gap-6">
          {PARTNER_STEPS.map((s, i) => (
            <div key={s.n} className="relative">
              {i < PARTNER_STEPS.length - 1 && <div className="absolute left-[56px] right-[-12px] top-[22px] h-[2px] bg-ineat-mist" />}
              <span className="relative grid h-11 w-11 place-items-center rounded-full bg-ineat-blue font-display text-[14px] font-bold text-white">{s.n}</span>
              <h4 className="mt-5 font-display text-[18px] font-bold text-ineat-navy">{s.title}</h4>
              <p className="mt-1.5 text-[15px] leading-[1.55] text-ineat-muted">{s.text}</p>
            </div>
          ))}
        </div>
      </Reveal>

      <div className="mt-6 grid grid-cols-5 gap-4">
        {ECOSYSTEM.map(([icon, title, sub], i) => (
          <Reveal key={title} delay={i * 90} y={28} className="rounded-[24px] bg-white px-4 py-7 text-center">
            <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-ineat-ice text-ineat-blue">
              <Icon name={icon} className="h-6 w-6" />
            </span>
            <div className="font-display text-[16px] font-bold text-ineat-navy">{title}</div>
            <div className="text-[13.5px] text-ineat-muted">{sub}</div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   8. Contatto B2B
------------------------------------------------------------------- */
function ContactSection() {
  const [sent, setSent] = useState(false);
  return (
    <section id="contatti" className="relative overflow-hidden bg-gradient-to-br from-ineat-blue to-ineat-navy px-16 py-32 text-white">
      <ParallaxPhoto photo={PHOTOS.clouds} rounded="" speed={0.14} zoom={1.35} className="pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ineat-navy/95 via-ineat-blue/75 to-ineat-navy/60" />
      <div className="pointer-events-none absolute -left-20 bottom-[-200px] h-[480px] w-[480px] rounded-full bg-ineat-sky/30 blur-3xl" />
      <div className="relative grid grid-cols-[1fr_520px] items-center gap-20">
        <Reveal>
          <Eyebrow light>Diventa compagnia partner</Eyebrow>
          <H2 light>Portiamo il futuro del pasto a bordo sulla vostra flotta.</H2>
          <p className="mt-6 max-w-[600px] text-[19px] leading-[1.65] text-[#C9D9EA]">
            Raccontateci rotte e obiettivi: costruiamo insieme una meal box con la vostra identità e un progetto pilota su misura.
          </p>
          <div className="mt-10 flex items-center gap-5">
            <img src={boxIta} alt="Meal box InEat in co-branding ITA Airways" className="animate-float h-[92px] w-[132px] rounded-2xl object-cover shadow-[0_24px_40px_-20px_rgba(0,0,0,0.7)] ring-1 ring-white/30" />
            <img src={boxEmirates} alt="Meal box InEat in co-branding Emirates" className="animate-float h-[92px] w-[132px] rounded-2xl object-cover shadow-[0_24px_40px_-20px_rgba(0,0,0,0.7)] ring-1 ring-white/30" style={{ animationDelay: '-3.5s' }} />
            <span className="text-[14px] leading-snug text-[#C9D9EA]">
              La prossima box
              <br />
              <b className="text-white">può avere il vostro logo.</b>
            </span>
          </div>
        </Reveal>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
          className="rounded-[30px] bg-white p-8 text-ineat-ink shadow-2xl"
        >
          {sent ? (
            <div className="py-10 text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-ineat-ice text-ineat-blue">
                <Icon name="check" className="h-8 w-8" strokeWidth={2.4} />
              </span>
              <div className="mt-5 font-display text-[22px] font-bold text-ineat-navy">Grazie per l’interesse</div>
              <p className="mt-2 text-[14.5px] text-ineat-muted">Prototipo dimostrativo: il modulo non invia ancora i dati. Va collegato a un servizio di invio.</p>
              <button type="button" onClick={() => setSent(false)} className="mt-6 text-[14px] font-semibold text-ineat-blue underline">
                Torna al modulo
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {[
                ['nome', 'Nome e cognome', 'text', 'col-span-1'],
                ['compagnia', 'Compagnia aerea', 'text', 'col-span-1'],
                ['email', 'Email aziendale', 'email', 'col-span-2'],
              ].map(([id, label, type, span]) => (
                <label key={id} className={`${span} block`} htmlFor={`f-${id}`}>
                  <span className="mb-1.5 block text-[12px] font-semibold uppercase tracking-[0.06em] text-ineat-muted">{label}</span>
                  <input id={`f-${id}`} type={type} required className="w-full rounded-xl border-[1.5px] border-ineat-mist px-4 py-3 text-[15px] outline-none focus:border-ineat-sky" />
                </label>
              ))}
              <label className="col-span-2 block" htmlFor="f-ruolo">
                <span className="mb-1.5 block text-[12px] font-semibold uppercase tracking-[0.06em] text-ineat-muted">Ruolo</span>
                <select id="f-ruolo" className="w-full rounded-xl border-[1.5px] border-ineat-mist bg-white px-4 py-3 text-[15px] outline-none focus:border-ineat-sky">
                  <option>Catering / Inflight experience manager</option>
                  <option>Fleet manager</option>
                  <option>Sustainability officer</option>
                  <option>Marketing e brand</option>
                  <option>Altro</option>
                </select>
              </label>
              <label className="col-span-2 block" htmlFor="f-msg">
                <span className="mb-1.5 block text-[12px] font-semibold uppercase tracking-[0.06em] text-ineat-muted">Messaggio</span>
                <textarea id="f-msg" rows={3} className="w-full resize-none rounded-xl border-[1.5px] border-ineat-mist px-4 py-3 text-[15px] outline-none focus:border-ineat-sky" />
              </label>
              <div className="col-span-2 mt-1">
                <PrimaryButton type="submit">
                  Richiedi un incontro <Icon name="arrowRight" className="h-4 w-4" strokeWidth={2.4} />
                </PrimaryButton>
              </div>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}

function Footer() {
  const { scrollToId } = useScreen();
  return (
    <footer className="bg-[#0A2240] px-16 pb-10 pt-16 text-[#B8CCE2]">
      <blockquote className="max-w-[980px] font-display text-[28px] font-semibold leading-[1.35] text-white">
        <span className="text-ineat-sky">«</span>InEat trasforma il pasto a bordo in un’esperienza personalizzata e sostenibile, dando al packaging una nuova vita e rendendo ogni viaggio parte di un processo di economia circolare.<span className="text-ineat-sky">»</span>
      </blockquote>
      <div className="mt-14 flex items-center justify-between border-t border-white/10 pt-8">
        <Logo light />
        <div className="flex gap-7 text-[14px]">
          {NAV_LINKS.map(({ id, label }) => (
            <button key={id} type="button" onClick={() => scrollToId(id)} className="hover:text-white">
              {label}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-8 max-w-[900px] text-[12px] leading-[1.6] text-[#7f9bbb]">
        InEat · Progetto di tesi. Rendering e personalizzazioni sono concept dimostrativi; i marchi delle compagnie aeree citate appartengono ai rispettivi titolari e non indicano accordi in essere.
        Fotografie: Unsplash (licenza Unsplash), usate a scopo illustrativo.
      </p>
    </footer>
  );
}

/* ------------------------------------------------------------------
   App
------------------------------------------------------------------- */
function Site() {
  return (
    <div className="relative bg-ineat-paper font-sans text-ineat-ink antialiased">
      <Navbar />
      <Hero />
      <BrandIdentity />
      <B2BModel />
      <MealBoxShowcase />
      <AppSection />
      <CircularSection />
      <PartnershipSection />
      <ContactSection />
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <MacbookFrame>
      <Site />
    </MacbookFrame>
  );
}
