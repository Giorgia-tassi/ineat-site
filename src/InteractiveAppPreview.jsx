import { useEffect, useRef, useState } from 'react';
import boxIta from './assets/box-ita.png';
import logoInEat from './assets/logo-ineat.png';
import boxEmirates from './assets/box-emirates.png';

/* ------------------------------------------------------------------
   InteractiveAppPreview
   Estratto funzionante dell'app passeggero InEat, incapsulato in un
   componente isolato: niente stato globale, niente CSS globale, niente
   scroll interno (tutto il contenuto entra nello schermo del telefono).

   Flusso: 1. Pre-volo (filtro + scelta esclusiva o No Meal)
           2. In volo (simulazione NFC)
           3. My InEat Box (trasparenza BioPP + ciclo chiuso)
------------------------------------------------------------------- */

const AIRLINES = {
  ita: {
    name: 'ITA Airways',
    initials: 'ITA',
    color: '#1d5fd0',
    dark: '#0d2f66',
    flight: 'AZ 602',
    route: 'Roma - New York',
    service: 'Primo Servizio · Pranzo',
    box: boxIta,
    options: [
      { tag: 'Proposta Pasta', name: 'Lasagna al pesto trapanese', desc: 'Melanzane, mozzarella, vellutata al basilico', emoji: '🍝', gf: false },
      { tag: 'Proposta Carne', name: 'Polpette di pollo al limone di Amalfi', desc: 'Zucchine, morbido di patate e olive', emoji: '🍋', gf: true },
    ],
  },
  emirates: {
    name: 'Emirates',
    initials: 'EK',
    color: '#d4131b',
    dark: '#6e0c0a',
    flight: 'EK 312',
    route: 'Dubai - Tokyo',
    service: 'Colazione · Economy',
    box: boxEmirates,
    options: [
      { tag: 'Proposta 1', name: 'Uova strapazzate', desc: 'Crema di spinaci, tacchino e rösti', emoji: '🍳', gf: true },
      { tag: 'Proposta 2', name: 'Dory yakisoba', desc: 'Verdure in salsa di soia', emoji: '🍜', gf: false },
    ],
  },
};

const STEPS = ['Pre-volo', 'In volo', 'My InEat Box'];

const P = {
  check: <path d="M5 12.5l4.2 4.2L19 7" />,
  nfc: <path d="M6 8.5a8 8 0 0 1 0 7M10 6a12 12 0 0 1 0 12M14 3.5a16 16 0 0 1 0 17" />,
  leaf: (
    <>
      <path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14z" />
      <path d="M5 19l7-7" />
    </>
  ),
  recycle: (
    <>
      <path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3" />
      <path d="M18 3v4h-4M6 21v-4h4" />
    </>
  ),
  plane: <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />,
  reset: <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" />,
  ban: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M5.6 5.6l12.8 12.8" />
    </>
  ),
};
function Glyph({ name, className = 'h-4 w-4', sw = 2 }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {P[name]}
    </svg>
  );
}

export default function InteractiveAppPreview() {
  const [airlineId, setAirlineId] = useState('ita');
  const [step, setStep] = useState(0); // 0 pre-volo · 1 in volo · 2 box
  const [glutenFree, setGlutenFree] = useState(false);
  const [selected, setSelected] = useState(null);
  const [noMeal, setNoMeal] = useState(false);
  const [scanning, setScanning] = useState(false);
  const timer = useRef(null);
  const a = AIRLINES[airlineId];

  useEffect(() => () => clearTimeout(timer.current), []);

  const reset = (nextAirline = airlineId) => {
    clearTimeout(timer.current);
    setAirlineId(nextAirline);
    setStep(0);
    setGlutenFree(false);
    setSelected(null);
    setNoMeal(false);
    setScanning(false);
  };

  const toggleGluten = () => {
    const next = !glutenFree;
    setGlutenFree(next);
    if (next && selected !== null && !a.options[selected].gf) setSelected(null);
  };

  const scan = () => {
    setScanning(true);
    timer.current = setTimeout(() => {
      setScanning(false);
      setStep(2);
    }, 1400);
  };

  const meal = selected !== null ? a.options[selected] : null;

  return (
    <div className="flex flex-col items-center" style={{ '--air': a.color, '--air-dark': a.dark }}>
      {/* Selettore compagnia: dimostra la Airline Customization */}
      <div className="mb-4 flex gap-1.5 rounded-full border border-white/15 bg-white/10 p-1.5 backdrop-blur" role="tablist" aria-label="Compagnia aerea della demo">
        {Object.entries(AIRLINES).map(([id, x]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={airlineId === id}
            onClick={() => airlineId !== id && reset(id)}
            className={`flex items-center gap-2 rounded-full px-4 py-2 font-display text-[13.5px] font-semibold transition ${
              airlineId === id ? 'bg-white text-ineat-navy shadow' : 'text-white/80 hover:text-white'
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: x.color }} />
            {x.name}
          </button>
        ))}
      </div>

      {/* Smartphone */}
      <div className="relative h-[584px] w-[292px] rounded-[50px] bg-[#0b0d12] p-[10px] shadow-[0_50px_90px_-30px_rgba(0,0,0,0.75),inset_0_0_0_2px_#3a3f48]">
        <span className="absolute -left-[3px] top-[120px] h-[48px] w-[3px] rounded-l bg-[#2a2e35]" />
        <span className="absolute -right-[3px] top-[150px] h-[70px] w-[3px] rounded-r bg-[#2a2e35]" />
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[40px] bg-[#F4F8FC] text-ineat-ink">
          {/* Dynamic Island + status bar */}
          <div className="absolute left-1/2 top-[9px] z-20 h-[26px] w-[92px] -translate-x-1/2 rounded-full bg-black" />
          <div className="flex h-[42px] shrink-0 items-start justify-between px-7 pt-[12px] text-[12px] font-semibold text-white" style={{ background: a.color }}>
            <span>9:41</span>
            <span className="flex items-center gap-1">
              <span className="h-[7px] w-[14px] rounded-[2px] border border-white/80" />
            </span>
          </div>

          {/* Header compagnia */}
          <div className="shrink-0 px-5 pb-4 pt-1 text-white transition-colors duration-500" style={{ background: `linear-gradient(160deg, ${a.color}, ${a.dark})` }}>
            <div className="flex items-center justify-between">
              {/* Logo ufficiale InEat su sfondo navy */}
              <span className="inline-flex items-center rounded-[7px] bg-ineat-navy px-2 py-1">
                <img src={logoInEat} alt="InEat" draggable={false} className="block h-[16px] w-auto" />
              </span>
              <span className="grid h-7 min-w-[28px] place-items-center rounded-full bg-white/15 px-1.5 font-display text-[10px] font-extrabold ring-1 ring-white/30">{a.initials}</span>
            </div>
            {/* una sola riga: se andasse a capo spingerebbe "Ricomincia demo" fuori dallo schermo */}
            <div className="mt-2.5 truncate font-display text-[18px] font-bold leading-tight">
              {a.flight} · {a.route}
            </div>
            <div className="mt-0.5 text-[11.5px] text-white/75">{step === 0 ? a.service : step === 1 ? 'In volo · posto 34C' : 'Scansione NFC riuscita'}</div>
          </div>

          {/* Indicatore step */}
          <div className="flex shrink-0 gap-1.5 px-5 pt-3">
            {STEPS.map((s, i) => (
              <div key={s} className="flex-1">
                <div className="h-[3px] rounded-full transition-colors" style={{ background: i <= step ? a.color : '#D5E0EB' }} />
                <div className={`mt-1 text-[9.5px] font-semibold ${i === step ? 'text-ineat-navy' : 'text-ineat-muted/70'}`}>{s}</div>
              </div>
            ))}
          </div>

          <div className="relative flex-1 px-4 pb-4 pt-3">
            {/* STEP 1 — Pre-ordine rapido & filtri */}
            {step === 0 && (
              <div className="flex h-full flex-col">
                <button
                  type="button"
                  onClick={toggleGluten}
                  disabled={noMeal}
                  className="flex items-center justify-between rounded-2xl bg-white px-3.5 py-2.5 shadow-[0_2px_10px_rgba(14,47,85,0.07)] disabled:opacity-40"
                >
                  <span className="text-left">
                    <span className="block text-[13px] font-semibold text-ineat-navy">Senza Glutine</span>
                    <span className="block text-[10.5px] text-ineat-muted">Filtro allergeni · GFML</span>
                  </span>
                  <span className="relative h-[24px] w-[40px] rounded-full transition-colors" style={{ background: glutenFree ? a.color : '#D5E0EB' }}>
                    <span className={`absolute top-[2px] h-[20px] w-[20px] rounded-full bg-white shadow transition-all ${glutenFree ? 'left-[18px]' : 'left-[2px]'}`} />
                  </span>
                </button>

                <div className="mb-1.5 mt-3 flex items-center justify-between px-1">
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em]" style={{ color: a.color }}>
                    Piatto principale · scegli 1
                  </span>
                  {selected !== null && !noMeal && <span className="text-[10px] font-semibold text-[#1E8A52]">✓ Scelto</span>}
                </div>
                <div className={`space-y-2 transition ${noMeal ? 'pointer-events-none opacity-40 grayscale' : ''}`}>
                  {a.options.map((o, i) => {
                    const blocked = glutenFree && !o.gf;
                    const isSel = selected === i;
                    const dim = selected !== null && !isSel;
                    return (
                      <button
                        key={o.name}
                        type="button"
                        disabled={blocked}
                        onClick={() => setSelected(i)}
                        className={`flex w-full items-center gap-3 rounded-2xl border-2 bg-white p-2.5 text-left transition-all duration-300 ${
                          dim || blocked ? 'opacity-40 grayscale' : 'opacity-100'
                        } ${dim ? 'hover:opacity-70' : ''}`}
                        style={{ borderColor: isSel ? a.color : 'transparent', boxShadow: isSel ? `0 10px 22px -14px ${a.color}` : '0 2px 10px rgba(14,47,85,0.07)' }}
                      >
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#EAF3FC] to-[#C9E2F7] text-[22px]">{o.emoji}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[9.5px] font-bold uppercase tracking-[0.1em]" style={{ color: a.color }}>
                            {o.tag}
                          </span>
                          <span className="block font-display text-[13px] font-bold leading-tight text-ineat-navy">{o.name}</span>
                          <span className="block truncate text-[10.5px] text-ineat-muted">{blocked ? 'Contiene glutine · non adatto' : o.desc}</span>
                        </span>
                        <span
                          className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 text-white transition"
                          style={{ borderColor: isSel ? a.color : '#C7D5E5', background: isSel ? a.color : 'transparent' }}
                        >
                          {isSel && <Glyph name="check" className="h-3.5 w-3.5" sw={3} />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setNoMeal(!noMeal);
                    setSelected(null);
                  }}
                  className={`mt-2.5 flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11.5px] font-semibold transition ${
                    noMeal ? 'bg-[#E3F3EA] text-[#1E7A4A]' : 'text-ineat-muted hover:bg-white'
                  }`}
                >
                  <Glyph name={noMeal ? 'leaf' : 'ban'} className="h-3.5 w-3.5" />
                  {noMeal ? 'No Meal attivo · -350 g di spreco stimato' : 'Non desidero il pasto (No Meal)'}
                </button>

                <button
                  type="button"
                  disabled={!noMeal && selected === null}
                  onClick={() => setStep(1)}
                  className="mt-auto w-full rounded-full py-3 font-display text-[14px] font-bold text-white transition active:scale-[0.98] disabled:bg-[#DCE5EE] disabled:text-[#93A4B6]"
                  style={!noMeal && selected === null ? undefined : { background: `linear-gradient(135deg, ${a.color}, ${a.dark})`, boxShadow: `0 12px 24px -12px ${a.color}` }}
                >
                  {noMeal ? 'Conferma No Meal' : 'Conferma Pasto'}
                </button>
              </div>
            )}

            {/* STEP 2 — Simulazione NFC in volo */}
            {step === 1 && (
              <div className="flex h-full flex-col items-center text-center">
                <div className="mt-1 w-full rounded-2xl bg-white px-3.5 py-2.5 text-left shadow-[0_2px_10px_rgba(14,47,85,0.07)]">
                  <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-ineat-muted">Nel tuo vassoio</div>
                  <div className="font-display text-[13px] font-bold text-ineat-navy">{noMeal ? 'No Meal · rinuncia confermata' : `${meal.emoji} ${meal.name}`}</div>
                </div>
                <div className="relative my-auto grid h-[170px] w-[170px] place-items-center">
                  <span className="absolute inset-3 animate-ping rounded-full border-2 opacity-40" style={{ borderColor: a.color, animationDuration: scanning ? '0.9s' : '2.2s' }} />
                  <span className="absolute inset-0 rounded-full bg-white/70 ring-1 ring-ineat-mist" />
                  <button
                    type="button"
                    onClick={scan}
                    disabled={scanning}
                    aria-label="Simula la lettura NFC della Meal Box"
                    className="relative grid h-[112px] w-[112px] place-items-center rounded-full text-white transition active:scale-95"
                    style={{ background: `linear-gradient(145deg, ${a.color}, ${a.dark})`, boxShadow: `0 0 0 5px #fff, 0 0 0 6.5px ${a.color}, 0 20px 34px -14px ${a.color}` }}
                  >
                    {scanning ? <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-white/40 border-t-white" /> : <Glyph name="nfc" className="h-11 w-11" sw={2.2} />}
                  </button>
                </div>
                <p className="px-2 text-[12px] leading-snug text-ineat-muted">{scanning ? 'Lettura del chip InEat in corso…' : 'Avvicina lo smartphone alla Meal Box sul tuo tavolino.'}</p>
                <button
                  type="button"
                  onClick={scan}
                  disabled={scanning}
                  className="mt-3 w-full rounded-full py-3 font-display text-[14px] font-bold text-white disabled:opacity-60"
                  style={{ background: `linear-gradient(135deg, ${a.color}, ${a.dark})`, boxShadow: `0 12px 24px -12px ${a.color}` }}
                >
                  Tocca la Meal Box (Simula NFC)
                </button>
              </div>
            )}

            {/* STEP 3 — My InEat Box: trasparenza del packaging */}
            {step === 2 && (
              <div className="flex h-full flex-col">
                <div className="relative overflow-hidden rounded-2xl bg-white shadow-[0_2px_10px_rgba(14,47,85,0.07)]">
                  <img src={a.box} alt={`Meal box InEat in co-branding ${a.name}`} className="h-[86px] w-full object-cover" draggable={false} />
                  <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.1em]" style={{ color: a.color }}>
                    My InEat Box
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-[#E3F3EA] px-3 py-2 text-[11.5px] font-semibold text-[#1E7A4A]">
                  <Glyph name="recycle" className="h-4 w-4 shrink-0" />
                  BioPP · Ciclo di vita previsto
                </div>
                <ol className="mt-2.5 space-y-1.5">
                  {[
                    ['leaf', 'Produzione', 'BioPP da scarti vegetali rinnovabili'],
                    ['plane', 'Oggi in volo', noMeal ? `No Meal · ${a.flight}` : `${meal.name} · ${a.flight}`],
                    ['recycle', 'Fine vita', 'Obiettivo: riciclo in cabina'],
                  ].map(([icon, t, d], i) => (
                    <li key={t} className="flex items-center gap-2.5 rounded-xl bg-white px-2.5 py-2 shadow-[0_2px_8px_rgba(14,47,85,0.05)]">
                      <span
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-full"
                        style={i === 1 ? { background: a.color, color: '#fff' } : { background: '#EAF1F8', color: a.color }}
                      >
                        <Glyph name={icon} className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11.5px] font-bold text-ineat-navy">{t}</span>
                        <span className="block truncate text-[10.5px] text-ineat-muted">{d}</span>
                      </span>
                    </li>
                  ))}
                </ol>
                <button
                  type="button"
                  onClick={() => reset(airlineId === 'ita' ? 'emirates' : 'ita')}
                  className="mt-auto flex w-full items-center justify-center gap-2 rounded-full border-2 bg-white py-2.5 font-display text-[13.5px] font-bold transition hover:bg-[#F4F8FC]"
                  style={{ borderColor: a.color, color: a.color }}
                >
                  <Glyph name="reset" className="h-4 w-4" />
                  Ricomincia demo · prova {airlineId === 'ita' ? 'Emirates' : 'ITA Airways'}
                </button>
              </div>
            )}
          </div>
          <div className="pointer-events-none absolute bottom-[7px] left-1/2 h-[4px] w-[100px] -translate-x-1/2 rounded-full bg-ineat-navy/30" />
        </div>
      </div>
    </div>
  );
}
