# InEat – sito B2B (React + Tailwind CSS v4 + Vite)

## Avvio
npm install
npm run dev

## Struttura
- src/App.jsx – tutta la pagina: frame MacBook Pro 16", navbar, Hero, Perché InEat?, Modello B2B,
  Pilastro 1 (showcase scroll-driven dei rendering), App, Circular Economy, Partnership, Contatti, Footer
- src/index.css – Tailwind v4 con i colori InEat in @theme (ineat-navy, ineat-blue, ineat-sky, ...)
- src/assets/ – rendering della meal box (base neutra, ITA Airways, Emirates)

## Note
- Il sito è progettato su una larghezza virtuale di 1440px e viene scalato dentro lo schermo del MacBook.
  Per pubblicarlo senza cornice, in App.jsx sostituire <MacbookFrame> con un contenitore che fornisca ScreenCtx.
- Il logo nella navbar è un segnaposto (componente Logo): sostituirlo con l'SVG ufficiale.
- Il modulo contatti non invia dati: va collegato a un servizio (es. Formspree o un endpoint proprio).
