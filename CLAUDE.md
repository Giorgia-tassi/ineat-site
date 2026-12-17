# InEat – progetto di tesi (sito B2B + prototipo app)

InEat è una startup (concept di tesi di design) che propone alle compagnie aeree meal box modulari e riutilizzabili in **BioPP**, un'**app per il passeggero** (pre-ordine del pasto, NFC sulla box) e un **ciclo chiuso dei materiali** (le box a fine vita diventano componenti della cabina).

**Lingua di lavoro: italiano** (testi del sito, commenti, risposte).

## Avvio
- `npm install` (solo se manca `node_modules`), poi `npm run dev`.
- `.claude/launch.json` → configurazione `ineat-site`: `npm run dev -- --port 5174 --strictPort` (http://localhost:5174).
- Prototipo app: http://localhost:5174/prototipo-app/ineat-prototipo.html (serve internet: CDN).
- **Nessun git**: prima di modifiche grosse copiare i file in `backup/` (es. `backup/App.prima-di-<modifica>.jsx`).

## Stack
Vite 7 + React 19 + Tailwind CSS v4 (plugin `@tailwindcss/vite`, nessun `tailwind.config`). Font da Google Fonts in `index.html` (Plus Jakarta Sans per titoli = `font-display`, Inter per testo = `font-sans`).

## Struttura
- `index.html` → `src/main.jsx` → `src/App.jsx`.
- `src/App.jsx` (~1500 righe): tutto il sito B2B in un file. Ordine:
  - costanti `VIRTUAL_W = 1440`, `NAV_H = 76`, `NAV_LINKS`, contesto `ScreenCtx` / `useScreen()` → `{ scrollRef, vh, scrollToId }`
  - `ICONS` + `<Icon name>` (stroke 24×24), `<Logo>`, che mostra il logo ufficiale `src/assets/logo-ineat.png` (lettere bianche e cerchio grigio chiaro su fondo trasparente) dentro un riquadro **navy** (`bg-ineat-navy`). Il logo va sempre su sfondo navy.
  - `MacbookFrame` (cornice MacBook Pro 16", scala il sito con `transform: scale`)
  - comuni: `Eyebrow`, `H2`, `PrimaryButton`, `OutlineButton`
  - `PHOTOS` (foto locali con id Unsplash e alt), `useInView`, `<Reveal>`, `useParallax`, `<ParallaxPhoto>`, `<PhotoCaption>`
  - motion scroll-driven: `clamp01`, `seg`, `easeOut`, `useScrollProgress(sectionRef, stickyH, onFrame)` (avanzamento 0→1 di una sezione sticky; `onFrame` scrive gli stili nel DOM via ref, senza re-render, per restare fluido). Niente Framer Motion: lo scroll è quello interno del MacBook.
  - sezioni: `Navbar` → `Hero` (#home, alta 2,3 schermi, contenuto sticky) → `BrandIdentity`
    - Hero (26/11/2026, backup `backup/App.prima-dell-aereo-foto.jsx`): testi centrati che sfumano verso l'alto e **foto zenitale** di un aereo di linea bianco.
    - La foto è `public/airplane-top.png`: PNG con sfondo trasparente (l'originale fornito lo era già), ritagliato sull'aereo, 994×1139, muso in alto. È un `<img>` `absolute bottom-0 left-1/2 max-w-none object-contain` con `drop-shadow-[0_30px_35px_rgba(15,23,42,0.18)]`.
    - Scala monumentale: apertura alare pari al 92% della larghezza del sito (`PLANE_SPAN`, 1325px virtuali), alta circa 1518px. È quindi più alta della Hero e la attraversa; il contenitore sticky ha `overflow-hidden`.
    - La Hero è alta 3 schermi.
    - Coreografia:
      - p 0: spuntano solo i primi 95px di muso (`PLANE_NOSE_VISIBLE`);
      - p 0→0.6: sale fino ad avere il centro dell'ala (`PLANE_WING_LINE` = 0.55 dell'altezza della foto) al centro dello schermo, con motori e winglet da bordo a bordo e una breve sosta;
      - p 0.6→1: passa la coda ed esce in alto.
    - I testi sfumano presto (p 0.02→0.24). Il `transform` è scritto via ref in `useScrollProgress`.
    - La versione precedente in Three.js è archiviata in `backup/HeroPlane3D.versione-3d.jsx` e non è più nel sito.
    - "Scopri il progetto" porta a #ineat. L'invito "Scorri per il decollo" sta in basso a destra, per non coprire il muso.
    - `TrayShowcase3D` (#vassoi) **non è più mostrato** dopo la Hero: era un doppione del Pilastro 1. Il componente resta nel file, non usato. (#ineat, "Perché InEat?", `VALUES`) → `B2BModel` (#modello, `PILLARS`) → `MealBoxShowcase` (#mealbox, Pilastro 1) → `AppSection` (#app, Pilastro 2) → `CircularSection` (#circular, Pilastro 3, `CycleInfographic`) → `PartnershipSection` (#partnership, Pilastro 4) → `ContactSection` (#contatti) → `Footer`
- `src/InteractiveAppPreview.jsx`: smartphone interattivo del Pilastro 2. Pillole ITA Airways / Emirates (`AIRLINES`: AZ 602 Roma - New York; EK 312 Dubai - Tokyo). 3 step: pre-ordine (filtro Senza Glutine, scelta esclusiva o No Meal) → simulazione NFC → My InEat Box ("BioPP · Ciclo di vita previsto", fine vita come obiettivo; "Ricomincia demo" passa all'altra compagnia). Il titolo volo · rotta è a 18px con `truncate`, così resta su una riga (a 19px "AZ 602 · Roma - New York" andava a capo). Nello step 3 l'immagine della box è alta 86px. Così "Ricomincia demo" resta dentro lo schermo in tutti gli step, con circa 16px di margine dal fondo. Se si allungano i testi dello step 3, ricontrollare questo margine. Icone proprie (`Glyph`), nessuno stato globale, nessun CSS globale, nessuno scroll interno. Telefono 292×584 px.
- `src/index.css`: colori in `@theme` (`ineat-navy #0E2F55`, `ineat-blue #1F5A96`, `ineat-blue2 #2E6FB3`, `ineat-sky #5B9BD5`, `ineat-mist #C7D5E5`, `ineat-ice #EAF1F8`, `ineat-paper #F7FAFD`, `ineat-ink #14263D`, `ineat-muted #5A6F87`), animazioni (`animate-float`, `animate-flow`, `animate-draw`, `animate-pulse-ring`, `animate-takeoff`), keyframes `fadeUpBadge`, classe `.reveal`/`.reveal.in`, supporto `prefers-reduced-motion`, scrollbar `.mbp-scroll`.
- `src/assets/`: rendering box (`box-neutra.png`, `box-ita.png`, `box-emirates.png`; versioni alta qualità del vassoio `tray-ita.webp`, `tray-emirates.webp` usate nello showcase 3D); `src/assets/photos/`: 11 foto Unsplash locali (wing, takeoff, clouds, cabin, cabin-night, cabin-seats, crew, produce, lab, passenger, recycled).
- `public/prototipo-app/ineat-prototipo.html`: prototipo completo dell'app (file unico, ~1800 righe, React 18 UMD + Babel standalone + Tailwind CDN 3.4.5). Versioni precedenti in `public/prototipo-app/versioni-precedenti/`.
- `backup/`: copie precedenti di `App.jsx` e `index.css` (ultima: `App.prima-della-hero-3d.jsx` / `index.prima-della-hero-3d.css`, prima della Hero con aereo e dello showcase 3D).

## Regole tecniche (sito B2B)
- Il sito è disegnato su **1440px virtuali** e scalato nello schermo del MacBook. Lo scroll **non** è sulla finestra ma sul contenitore `.mbp-scroll`: ogni logica di scroll / IntersectionObserver / parallasse usa `scrollRef` da `useScreen()` (mai `window.scrollY`). `vh` dal contesto è l'altezza virtuale dello schermo. Navbar alta `NAV_H` (76px).
- Per navigare a una sezione: `scrollToId(id)` dal contesto.
- Usare gli helper esistenti: `useInView`, `<Reveal delay x y scale>`, `useParallax`, `<ParallaxPhoto photo speed zoom rounded>`, `<PhotoCaption>`, `PHOTOS`.
- **Pilastro 1** (`MealBoxShowcase`): sezione alta 3 schermi con contenuto `sticky`; `progressToPos` mappa lo scroll su 3 versioni (neutra → ITA → Emirates) con dissolvenza, zoom, rotazione e sfocatura; `ShowcaseBadges` (badge + connettori che si disegnano), `SLIDE_TARGETS` per i pulsanti.
  - Revisione del 27/11/2026, backup `backup/*.prima-dei-nuovi-vassoi.*`:
    - Render nuovi scontornati e ritagliati sul vassoio, 1200px di larghezza: `src/assets/tray-neutra-v2.png`, `tray-ita-v2.png`, `tray-emirates-v2.png`.
    - Il riquadro ha uno sfondo chiaro (gradiente ice → bianco). I vassoi stanno in un contenitore con `aspect-ratio` `TRAY_ASPECT` (1.39), largo `trayW`; il riquadro è alto `stageH`.
    - Levitazione con `animate-hover` (y ±6px, rotazione ±0,6°, 4,5 s, alternata) e ombra a terra con `animate-hover-shadow`, sincronizzata. Entrambe sono disattivate con prefers-reduced-motion.
  - Gli hotspot (`SHOWCASE_BADGES`) sono in % del vassoio e levitano insieme a lui:
    - neutra: bordo in BioPP e scomparti;
    - ITA ed Emirates: co-branding sul logo al centro del bordo superiore, Chip NFC sull'icona contactless nell'angolo in alto a destra del bordo.
  - Barra "Scorri per vedere la box prendere vita" e disclaimer dei rendering **rimossi** su richiesta. Il disclaimer sui marchi resta nel footer.
- **Pilastro 2** (`AppSection`): sfondo `#164E87` + foto `cabinNight` in parallasse, layout 60/40 (`grid-cols-[3fr_2fr]`), `py-8`. Altezza massima **~829px virtuali** (misurata il 27/11/2026: 820px con `document.querySelector('#app').offsetHeight`): lo smartphone deve vedersi tutto senza tagli. Verificare l'altezza dopo ogni modifica.
  - Le due card (Menù… / My InEat Box via NFC) hanno `max-w-[700px]` come il blocco "Per la compagnia" sotto, così i bordi destri sono a filo. Padding delle card `px-6 py-5`, griglia `mt-7`.
  - Nessuna didascalia sotto lo smartphone.
- **Pilastro 3** (`CycleInfographic`): 5 step (01 Utilizzo → 05 Nuovi componenti), posizioni `CYCLE_X` calcolate su `CYCLE_W = 1312`, tratteggi che scorrono, punti luminosi su `loop`, step attivo che cambia ogni 1,7 s.
- Il modulo contatti non invia dati (va collegato a un servizio).
- Logo ufficiale (26/11/2026, backup `backup/*.prima-del-logo.*`), sempre su riquadro navy `#0E2F55`, in quattro punti:
  - navbar e footer del sito (`<Logo>`);
  - header della demo del Pilastro 2 (`InteractiveAppPreview`, piccolo);
  - header del prototipo (`public/prototipo-app/logo-ineat.png`).

## Regole di design e UX (sito e prototipo)
- Palette blu fredda/azzurra, design pulito e premium, tanto white space, testi in italiano.
- **Dynamic Airline Theming**: ITA Airways = blu, Emirates = rosso (widget: `#1d5fd0` / `#d4131b`; prototipo: `#0f6fb8` / `#c8102e`).
- **Scelte mutualmente esclusive** (es. Proposta Pasta vs Carne): la card scelta ha bordo colorato e spunta; l'altra prende `opacity-40 grayscale` ma resta cliccabile.
- Sempre presente l'opzione **"No Meal"** per ridurre lo spreco alimentare.
- Foto: solo senza loghi o livree di compagnie reali; salvarle in locale in `src/assets/photos/` e aggiungerle a `PHOTOS` con id Unsplash e alt in italiano.
- Marchi ITA Airways ed Emirates solo a scopo illustrativo (disclaimer nel footer: mantenerlo; quello del Pilastro 1 è stato tolto su richiesta il 27/11/2026).
- **Linguaggio allineato alla tesi** (revisione del 26/11/2026, backup `backup/*.prima-dei-testi-tesi.*`):
  - Il BioPP è prodotto "in parte" da fonti rinnovabili, con quota certificata: niente "biologico" né "senza petrolio vergine".
  - La box si riusa "per più voli", non "per centinaia".
  - Nessuna garanzia allergeni al 100%: si dice "Compatibile con le esigenze dichiarate", con l'avviso sulle allergie gravi.
  - Il pre-ordine chiude "24 ore prima della partenza".
  - Il No Meal "riduce" lo spreco, non lo azzera.
  - Il riciclo in componenti di cabina è un **obiettivo**, e non esistono accordi in essere con le compagnie.
  - Il percorso del materiale **non è tracciato**: si parla di "Scheda NFC", non di "tracciamento".
  - Le fonti rinnovabili sono sempre "in parte" ("BioPP in parte da fonti rinnovabili"). Nel prototipo la feature "Bio-based" è diventata "Quota rinnovabile", e il numero "100% bio-based" di InEat Story è diventato "1 formato per la flotta".

## Prototipo mobile – versione a schermo intero (02/12/2026)
- `public/prototipo-app/ineat-app-mobile.html`: copia del prototipo **senza cornice iPhone** (niente telefono, Dynamic Island, finta status bar, tasti laterali, home indicator, sfondo scuro). Sul telefono occupa tutto lo schermo (`100dvh`, safe area con `env(safe-area-inset-*)`); sul desktop è una colonna centrata larga al massimo 448px.
- È **generata** da `ineat-prototipo.html` con sostituzioni mirate su header, barra in basso, pannello "Rivedi", finestra InEat Story e `App`. Se si modifica il prototipo originale, rifare la copia e riapplicare solo queste differenze. L'originale con la cornice non va toccato.
- Online: `https://giorgia-tassi.github.io/ineat-site/prototipo-app/ineat-app-mobile.html`.
- **Deep link NFC** (solo in questa versione, costante `NFC_DEEP` prima di `App`): `?nfc=1&airline=ITA&surname=Rossi&flight=AZ602`, oppure la scorciatoia `?mode=nfc-box` con gli stessi valori di default.
  - Salta la ricerca e apre la scheda Volo Attuale → My InEat Box.
  - Precompila compagnia, cognome e volo, quindi Prenota (dashboard di Rossi) e Cultura (New York) sono già sbloccate.
  - La compagnia segue il prefisso del codice volo. Se il codice è sconosciuto, l'app parte normalmente.
  - Link per il tag NFC: `https://giorgia-tassi.github.io/ineat-site/prototipo-app/ineat-app-mobile.html?nfc=1&airline=ITA&surname=Rossi&flight=AZ602`.

## Prototipo mobile – specifica (riferimento per ogni modifica)
File: `public/prototipo-app/ineat-prototipo.html`. Backup prima della revisione: `backup/ineat-prototipo.prima-della-revisione.html`.

**A. Cornice e stile**
- Mockup iPhone 17 Pro Max: bordi molto curvi, cornice scura elegante, proporzioni corrette, Dynamic Island in alto al centro che si espande durante la scansione NFC. Telefono centrato su sfondo scuro, scalato per entrare nella finestra.
- Glassmorphism ("liquid glass") su card, header, menu a tendina e barra in basso: backdrop-filter blur 15–24px, bianco semitrasparente, bordo bianco sottilissimo, leggera ombra.
- Sfondo animato: macchie/gradienti azzurri che si muovono lentamente sotto il vetro (blu freddo → azzurro), liscio, senza pattern.
- Design editoriale, pulito, molto white space, sans-serif stile Apple con pesi bilanciati. Contenuto scrollabile, scrollbar nascosta, scorre sotto la barra in basso.

**B. Header e navigazione**
- Header minimalista: a sinistra il logo ufficiale InEat (`logo-ineat.png`) in un riquadro navy smussato, a destra solo il selettore lingua a pillola (bandiera SVG + IT/EN + freccia). NESSUN selettore compagnia nell'header. Bandiere sempre in SVG (le emoji bandiera non si vedono su Windows).
- Bilingue IT/EN: TUTTI i testi tradotti (interfaccia, menu, guide Cultura, errori, rotte: Roma→Rome, Atene→Athens). Cambio lingua istantaneo in ogni schermata.
- Barra in basso fluttuante a pillola (blur ≥20px, bianco ~40%, ombra), staccata dal bordo: Prenota (biglietto) · Volo Attuale (aereo) · Cultura (bussola).
- Nessuna dicitura sopra la barra: "Powered by InEat. · Prototipo dimostrativo" è stata **rimossa** il 27/11/2026, insieme alla chiave `STR.powered`.
  - Lo spazio sotto il contenuto è `pb-[124px]`: a fine scroll restano 22px dalla barra in ogni schermata.
  - Il pannello "Rivedi" del menu sta a `bottom-[114px]`, 12px sopra la barra.
  - La Cultura non ha più il `pb-28` extra.

**C. Dynamic Airline Theming**
- ITA Airways blu `#0f6fb8`, Emirates rosso `#c8102e`: bottoni principali, interruttori, bordi selezionati, card del volo, NFC, box, guida Cultura, finestra InEat Story. "Powered by InEat" resta sempre.
- Loghi segnaposto (cerchio colorato con sigla ITA / EK) con campo `logoUrl` per i loghi veri.

**D. Flusso Prenota (pre-volo)**
1. Accesso: "Il tuo viaggio comincia qui." + "Personalizza la tua esperienza a bordo". Card "Trova la tua prenotazione": PRIMO campo selettore compagnia con loghi (Emirates di default), poi Cognome, poi Codice volo; chip codici demo; bottone "Cerca il mio volo".
2. Ricerca: match ESATTO in `flightDatabase` con codice normalizzato ("ek414" = "EK 414"). Errori: codice non trovato; codice di un'altra compagnia ("Il volo X è operato da Y").
3. Dashboard: sotto "COMPAGNIA / CODICE" la parola "Tratta" su riga propria (stesso stile maiuscolo, 16px), poi le città in grande; a destra delle due pillole impilate (Passeggero, Codice · Economy) l'icona al tratto della città di arrivo (`CityIcon`), alta esattamente quanto le pillole; codici aeroporto, passeggero, "Mancano 48 ore alla partenza" con timer, bottone "Prenota Pasto" (ITA) / "Scegli il tuo menu" (Emirates), banner "Preordinando aiuti a ridurre lo spreco alimentare", card Sostenibilità / Entro 24 ore / Come piace a te. Sotto le 24h il bottone è disabilitato (grigio) con messaggio che il servizio chiude 24h prima; interruttore demo per simularlo.
4. Esigenze alimentari: "Hai esigenze alimentari specifiche?" con interruttori e codici IATA: Intolleranze (Senza Glutine, Senza Lattosio), Diete (Vegano, Vegetariano, Basso contenuto di sale, Diabetico), Religione (Kosher, Halal, Indù), Bambini (Baby Meal 0-2, Child Meal 2-12). Bottone "Procedi al Menu".
5. Servizi / No Meal: "Quali servizi desideri a bordo?" + sottotitolo sullo spreco. Card "Nessun pasto (No Meal completo)": spegne i servizi (opacity-40), bottone "Conferma No Meal", salta il menu. Interruttore per ogni servizio della rotta, badge "Risparmio stimato: -X g di spreco alimentare", totale con CO₂.
6. Menu dinamico: menu dalla chiave del volo, SOLO i servizi scelti. Card con immagine segnaposto. Scelte mutualmente esclusive (Pasta/Carne, Occidentale/Asiatica, Proposta 1/2): scelta = bordo colorato + spunta; l'altra opacity-40 + grayscale ma cliccabile. Piatti non adatti disattivati; se nessuna opzione è adatta compare un "pasto speciale certificato". Portate incluse ben impaginate. Bevande ITA selezionabili (alcolici disattivati con Halal/bambini). Emirates Dubai-Sydney: Spuntino "Pizza Emirates" con "Aggiungi" e Premium Extra "Moët & Chandon Brut 200ml" con "Aggiungi Extra · USD 20". Pannello in basso con avanzamento e "Rivedi" attivo solo a scelte complete.
7. Conferma: riepilogo per servizio (piatti, portate incluse, servizi rinunciati "No Meal (Rinuncia confermata)"), profilo alimentare, spreco evitato, totale extra (USD) o "Incluso nel biglietto". Bottone "Conferma Prenotazione". Messaggi: ITA "Pasto prenotato con successo! Il tuo ordine sarà servito al tuo posto durante il volo."; Emirates "Pasto confermato! Grazie per averci aiutato a volare in modo più sostenibile."; No Meal "Rinuncia confermata!".

**E. Volo Attuale e InEat Story**
- Grande pulsante NFC animato + "Avvicina il tuo smartphone alla Meal Box per scoprire di più" + bottone "Simula scansione NFC". Foglio iOS "Pronto per la scansione" → lettura → "Fatto", con Dynamic Island espansa.
- Scheda "My InEat Box": box nei colori della compagnia, materiale BioPP, ciclo, sigillo; controlli di sicurezza (es. "Compatibile con le esigenze dichiarate: Senza Glutine" + avviso per le allergie gravi); "Cosa stai mangiando" (pasto prenotato o esempio); invito "Aiutaci a chiudere il cerchio: lascia la box chiusa sul tavolino, il nostro equipaggio la recupererà."
- Pulsante discreto "Scopri la storia della tua Box (BioPP)" → finestra con "Chiudi / Torna al volo" e 3 schede: BioPP (non è plastica monouso, da risorse vegetali, icone e grafiche); Ciclo di vita (timeline verticale A Produzione da scarti rinnovabili → B Il tuo pasto di oggi, riutilizzo continuo → C Fine vita e riciclo in componenti aerei: pannelli, tavolini); InEat Story (In = Innovazione, Inclusione, Integrazione + Eat; modello B2B2C "Modular Design & Airline Customization"; box nelle due versioni; diagramma del ciclo chiuso; numeri illustrativi). InEat Story NON è nella barra in basso.

**F. Cultura**
- Guida della città di ARRIVO del volo cercato, schede "Cultura & Galateo" e "Cucina Tipica", paragrafi brevi con titoletto, IT/EN.
- 10 destinazioni: New York, Rio de Janeiro, Chicago, Toronto, Bangkok, Tokyo, Adelaide, Dubai, Roma, Boston. Ritorni a Roma → Roma; EK 098 → Dubai; EK 440 → Adelaide; EK 209 → New York.
- Senza volo: messaggio gentile che invita a inserire il codice + anteprime cliccabili delle destinazioni. Destinazione senza guida (es. Sydney): "Guida in arrivo".

**G. Dati**
- `flightDatabase`: ITA AZ 602/603 Roma-New York (ITA_NY), 672/673 Rio (ITA_RIO), 628/629 Chicago (ITA_NY), 650/651 Toronto (ITA_NY), 758/759 Bangkok (ITA_BKK), 792/793 Tokyo (ITA_TYO); Emirates EK 414 Dubai-Sydney (EK_SYD), 312 Dubai-Tokyo (EK_TYO), 241 Dubai-Toronto (EK_YTO), 209 Atene-Newark (EK_EWR), 247 Dubai-Rio (EK_GIG), 235 Dubai-Chicago (EK_ORD), 098 Roma-Dubai (EK_DXB_OUT), 097 Dubai-Roma (EK_DXB_IN), 440 Dubai-Adelaide (menu di Sydney, `MENUS.EK_ADL = MENUS.EK_SYD`), 237 Dubai-Boston (EK_BOS: Colazione, Pranzo, Spuntini leggeri, ognuno con scelta esclusiva Proposta 1/2; "EK237" viene normalizzato in "EK 237"; aeroporto BOS).
- Ogni chiave del database deve avere il suo menu in `MENUS`; ogni servizio con due proposte usa la scelta esclusiva (`choice`).

## Prototipo mobile – struttura del codice
- Dentro un iPhone 17 Pro Max con effetto glassmorphism (`useScale` per adattarlo alla finestra). Lingue IT/EN (`STR`, `useI18n`, `L(it, en)`), header: logo InEat + lingua (nessun selettore compagnia nell'header).
- Flusso: `SearchScreen` (compagnia con logo, cognome, codice volo; Emirates di default, `DEMO_FLIGHT`) → `DashboardScreen` ("Rotta: …", timer 48h, demo "meno di 24h") → `DietScreen` (11 profili `DIETS` con codici IATA) → `MealServiceSelection` (servizi / No Meal, risparmio stimato) → `MenuScreen` (menu dinamico, `ChoiceCard`, `AddCard`) → `ConfirmScreen` → `SuccessScreen` → `FlightNfcScreen` + `NfcSheet` → `BoxScreen` (My InEat Box) → `StoryModal` "InEat Story" (BioPP, ciclo di vita, storia del brand).
- `BottomNav`: Prenota · Volo Attuale · Cultura. `CultureScreen` mostra la guida (Cultura & Galateo / Cucina Tipica) della città di **arrivo**: 9 guide in `CULTURE` / `CULTURE_BY_CITY` (New York, Rio de Janeiro, Chicago, Toronto, Bangkok, Tokyo, Adelaide, Dubai, Roma).
- Dati: `flightDatabase` (AZ 602/603, 672/673, 628/629, 650/651, 758/759, 792/793; EK 414, 312, 241, 209, 247, 235, 098, 097, 440), `AIRPORTS`, `AIRLINES`, `MENUS`, `lookupFlight`, `buildSummary`, `serviceSaving`.

- Revisione del 21/11/2026 (backup in `backup/ineat-prototipo.prima-della-revisione.html`):
  - `--blue` segue il colore della compagnia su tutto lo schermo.
  - `normalizeCode` aggiunge lo zero iniziale ("EK 98" → "EK 098").
  - Una nuova ricerca azzera le esigenze alimentari.
  - Le portate incluse sono filtrate con `fixedOk` / `FIXED_RULES`, regole stimate sugli ingredienti del testo italiano. Baby e Kosher richiedono sempre un pasto certificato. Le portate non adatte diventano "Alternativa certificata · codici IATA".
  - Gli alcolici vengono tolti se si attiva Halal o un profilo bambini.
  - I servizi vuoti non compaiono nei riepiloghi.
  - Con No Meal i testi di conferma e di successo sono dedicati.
  - Gli Spuntini di EK 241/247/235 sono una scelta esclusiva (Proposta 1 Pizza / Proposta 2 Panino).
  - In EK_SYD la paella è "Proposta Vegetariana".

- Foto Cultura (24/11/2026, backup in `backup/ineat-prototipo.prima-delle-foto-cultura.html`):
  - `CULTURE_PHOTOS` contiene, per ognuna delle 9 destinazioni, `hero` / `culture` / `food` = `[id Unsplash, didascalia L(it, en)]`. Le foto sono servite da images.unsplash.com (`unsplashUrl(id, w)`), quindi serve internet come per i CDN. La fonte è citata nel piè di pagina Cultura.
  - `<Photo>` mostra un velo pulsante durante il caricamento e una dissolvenza all'arrivo. Il fallback è il gradiente della compagnia più l'emoji della città o l'icona del tab.
  - Le foto compaiono in tre punti: nella hero della città (min 300px, velatura scura in basso per il titolo), in una card con didascalia in cima a ogni tab e nelle anteprime della griglia destinazioni.
  - Scelte verificate a mano, una per una. Rio "Cucina" mostra il churrasco: su Unsplash non c'è una feijoada gratuita. La foto Cultura di Adelaide è un pontile al tramonto: la didascalia non dice Glenelg perché il luogo non è certo.

- Icone e foto New York (24/11/2026, backup in `backup/ineat-prototipo.prima-di-icone-e-foto-ny.html`):
  - `CityIcon` + `CITY_ICON_KEY` (SVG al tratto 64×64): Statua della Libertà (New York e Newark), Cristo Redentore, skyline con la Willis Tower, CN Tower, prang thai, Tokyo Tower, Colosseo, Burj Khalifa, Opera House (Sydney), Partenone (Atene), skyline generico (Adelaide e altre città). Nella dashboard sta in un riquadro `absolute top-0 bottom-0 aspect-square`, così ha esattamente l'altezza delle pillole.
  - Le foto della tesi per New York sono in `public/prototipo-app/foto/` (`ny-jazz`, `ny-rockefeller`, `ny-street-food`, `ny-bagel`, `ny-hotdog`, in formato .webp) e collegate dentro le card con `CARD_PHOTOS[città][culture|food][indice card]` = `[{ src | id Unsplash, cap }]`. Quando un tab ha foto nelle card, la foto di apertura del tab non compare.
  - La card 01 di New York si chiama "Anima musicale"; la parola "caleidoscopio" è stata tolta.
  - Posizione delle foto di New York. Cultura: 01 jazz, 02 "Storia e street art" con i carretti dello street food, 03 Natale con il Rockefeller Center. Cucina: 01 pizza (Unsplash), 02 bagel, 03 hot dog.
  - (Il `pb-28` extra della Cultura è stato tolto il 27/11/2026 insieme alla dicitura "Powered by".)
- Foto Tokyo e "Tratta" (24/11/2026, backup in `backup/ineat-prototipo.prima-delle-foto-tokyo.html`):
  - L'etichetta della rotta (`STR.route`) ora dice **"Tratta"** / "Route" in tutta l'app (dashboard, servizi, menu, conferma), come chiesto dall'utente.
  - Le foto della tesi per Tokyo sono in `public/prototipo-app/foto/` e collegate in `CARD_PHOTOS.tyo`.
    - Cultura: 01 genkan con le scarpe tolte (`tyo-genkan.png`), 02 inchino (`tyo-inchino.webp`), 03 stanza di ryokan (`tyo-ryokan.jpg`).
    - Cucina: 01 sashimi, 02 ramen, 03 unagi, 04 dorayaki al matcha (file .jpg).
  - Tutte le foto nelle card hanno la stessa altezza (210px, o 170px quando sono due affiancate).
  - I titoli e i testi delle card di Tokyo non sono cambiati.
- Boston (24/11/2026, backup in `backup/ineat-prototipo.prima-di-boston.html`):
  - Nuovo volo EK 237 Dubai - Boston con menu `MENUS.EK_BOS`, definito dopo l'oggetto `MENUS`.
  - Nella dashboard l'icona `CityIcon` di Boston (`bos`) è una barca a vela nel porto, con un campanile e lo skyline.
  - La guida è in `CULTURE.bos`, aggiunta dopo `CULTURE_BY_CITY`, con 2 card Cultura (Freedom Trail; atenei e Beacon Hill) e 2 card Cucina (Lobster Roll e Clam Chowder; ostriche, baked beans e Boston Cream Pie).
  - Le foto sono di Unsplash, in `CULTURE_PHOTOS.bos` e `CARD_PHOTOS.bos`. Le due card di Cucina hanno due foto affiancate ciascuna.
  - Le didascalie sono prudenti, perché su Unsplash non ci sono foto gratuite e certe del Freedom Trail o della Boston Cream Pie: "Mattoni rossi e bandiere nel centro storico", "nello stile di Beacon Hill", "Una fetta di torta alla crema".
  - La frase della schermata servizi ora dice "Servizi previsti su questa tratta".

## Animazione 3D del vassoio (25/11/2026)
- Pagina: http://localhost:5174/vassoio-3d.html (`vassoio-3d.html` → `src/vassoio3d/main.jsx`). Usa `three`, `@react-three/fiber` 9, `@react-three/drei` 10, `mp4-muxer`. Non è inserita nel sito B2B, che non usa Three.js.
- `src/vassoio3d/config.js`: TUTTI i parametri (timeline, onda, misure vassoio, binari, colori Bio-PP, contenitori, calata, camera, video). `geometry.js`: geometrie procedurali (tassellate per l'onda). `TrayAnimation3D.jsx`: scena, orologio condiviso `clock.t`, onda su CPU (`deformGeometry`), calata (`boxPose`), UI. `exportMp4.js`: export fotogramma per fotogramma (WebCodecs H.264 + mp4-muxer).
- "Esporta MP4" scarica il file; in sviluppo il plugin `ineat-salva-video` di `vite.config.js` ne salva una copia in `public/video/ineat-vassoio-modulare.mp4` (1920×1080, 60 fps, 7 s). Backup della config precedente in `backup/vite.config.prima-del-vassoio-3d.js`.

## Reveal 3D dello smartphone (10/12/2026)
- Pagina: http://localhost:5174/phone-reveal.html (`phone-reveal.html` → `src/phoneReveal/main.js`, Three.js puro, non nel sito B2B né nella build). Parametri URL: `?clean` (senza pulsanti), `?t=2.4` (fotogramma fermo), `?back=1` (mostra il retro).
- Input: `public/video/input/bold-intro.mp4` (720×1770, 2,53 s, 30 fps). `VideoTexture` con `repeat.y`/`offset.y` = 1563/1770: la fascia scura con il watermark "jitter.video" (da y=1563) è esclusa. Schermo con il foro della Dynamic Island.
- Scocca modellata su `iphone-ref.png`: telaio argento spazzolato, plateau fotografico a tutta larghezza, 3 obiettivi a triangolo, flash e LiDAR a destra, retro in vetro opaco, tasti laterali.
- Timeline di 4,3 s: sweep 3/4 → centro (0–1,2 s); UI da 0,5 s; assestamento con `cubic-bezier(0.22, 1, 0.36, 1)` fino a 3 s; hero frontale con galleggiamento.
- Export: pulsanti 1080p / 4K a 60 fps (WebCodecs + mp4-muxer). La UI è sincronizzata con un seek per ogni fotogramma. Copie in `public/video/ineat-app-reveal-{4k,1080p}-60fps.mp4`.

## Note e limiti noti
- Valori illustrativi: risparmi di spreco per servizio, CO₂ (2,5 kg CO₂e per kg di cibo evitato, `fmtKg`), "−30% spreco / 500+ cicli": stime del prototipo.
- Compatibilità alimentari dei piatti, codici aeroporto e orari sono stimati per la demo.
- Toronto (AZ 650/651) usa il menu di New York; EK 209 (Atene - Newark) mostra la guida di New York; EK 414 (Sydney) non ha ancora una guida Cultura; EK 440 (Dubai - Adelaide) usa il menu di Dubai - Sydney.
