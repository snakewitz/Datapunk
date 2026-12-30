// Gezeichnete Symbole für Entdecken, Kopfgelder und Datenmine: Farbe, dicke Tinte, heller Rand
const I = { // [Form in 60×60, Farbe]
  ocs: ['<path d="M36 5L12 35h15l-5 20 26-32H33z"/>', '#ffd92e'],
  cables: ['<path d="M17 5h7v11h-7zM36 5h7v11h-7zM12 18h36v11c0 9-6 15-14 16v10h-8V45c-8-1-14-7-14-16z"/>', '#ff9a3d'],
  sorted: ['<path d="M6 8h20v20H6zM34 8h20v20H34zM6 34h20v20H6zM44 32l12 12-12 12-12-12z"/>', '#ff9a3d'],
  repairs: ['<path d="M41 5a15 15 0 00-14 20L6 46l9 9 21-21a15 15 0 0019-18l-9 7-8-2-2-8z"/>', '#9d7bff'],
  srank: ['<path d="M30 4l8 16 18 3-13 13 3 18-16-8-16 8 3-18L4 23l18-3z"/>', '#ffd92e'],
  jobs: ['<path d="M20 16V8h20v8h14v34H6V16zm6 0h8v-3h-8zM6 30h19v6h10v-6h19v5H40v6H20v-6H6z" fill-rule="evenodd"/>', '#ff5c8d'],
  ghosts: ['<path d="M30 5c13 0 20 9 20 22v28l-7-6-6 6-7-6-7 6-6-6-7 6V27C10 14 17 5 30 5zm-8 16v9h6v-9zm11 0v9h6v-9z" fill-rule="evenodd"/>', '#8ff3ff'],
  melts: ['<path d="M31 3c3 8 14 11 12 22h8c4 10 3 21-2 30H11C6 46 5 35 9 25h8C15 14 27 14 31 3zM16 35v9h28v-9z" fill-rule="evenodd"/>', '#ff7a4d'],
  cranks: ['<path d="M26 14a22 22 0 1018 14l-9 4a12 12 0 11-9-8zM32 24L48 6l8 7-17 17z"/>', '#19d8e8'],
  cleaned: ['<path d="M34 4h6L31 30h11l6 25H12l5-25h7zM20 38l-2 11h6v-8h5v8h5v-8h5v8h3l-3-11z" fill-rule="evenodd"/>', '#8dff9e'],
  sprays: ['<path d="M24 5h12v7H24zM20 15h20l5 9v31H15V24zM5 8h11v4H5zm3 8h8v4H8z"/>', '#ff5c8d'],
  bestRun: ['<path d="M30 3c4 11 18 17 18 33a18 18 0 01-36 0c0-7 4-11 8-15 0 5 2 7 5 8 0-10 1-18 5-26z"/>', '#ff8a1f'],
  earned: ['<path d="M30 5a25 25 0 110 50 25 25 0 010-50zm4 9h-8v5c-9 3-8 13 1 15 8 2 5 6-7 3v7c2 1 4 1 6 1v5h8v-6c9-3 8-13-1-16-7-2-5-5 6-3v-7l-5-1z" fill-rule="evenodd"/>', '#ffd92e'],
  layers: ['<path d="M30 5l25 12-25 12L5 17zM5 27l25 12 25-12v7L30 46 5 34zM5 40l25 12 25-12v6L30 58 5 46z"/>', '#3fb8ff'],
  chats: ['<path d="M5 7h50v33H33L20 53V40H5zM30 34c12-8 14-20 6-21-4 0-6 3-6 5 0-2-2-5-6-5-8 1-6 13 6 21z" fill-rule="evenodd"/>', '#ff9ad5'],
  bosses: ['<path d="M18 4h24v12h9v6H9v-6h9zM10 26h40l-4 20-10 10H24L14 46zm8 7v6h9v-4zm24 0l-9 2v4h9z" fill-rule="evenodd"/>', '#b48bff'],
  ports: ['<path d="M18 5h24v50H18zm6 7v36h12V12zM3 26h17v9H3zm37 0h17v9H40zM25 14h3v12h-3zm7 0h3v12h-3zm-7 20h3v12h-3zm7 0h3v12h-3z" fill-rule="evenodd"/>', '#ff6fae'],
  moves: ['<path d="M4 14h30v27h4V22h10l9 11v13h-6a7 7 0 01-13 0H23a7 7 0 01-13 0H4z"/>', '#ff8a1f'],
  dists: ['<path d="M6 56V26h12v30zm15 0V8h16v48zm19 0V20h13v36zM25 14v5h8v-5zm0 10v5h8v-5zm0 10v5h8v-5z" fill-rule="evenodd"/>', '#12dfff'],
  gens: ['<path d="M10 8h40v44H10zm22 5L18 32h9l-3 15 16-20h-9z" fill-rule="evenodd"/>', '#ffb02e'],
};
export const drawn = (a, c) => `<svg class="ico" viewBox="-6 -6 72 72" aria-hidden="true"><g stroke-linejoin="round"><g fill="#fff" stroke="#fff" stroke-width="15">${a}</g><g fill="#0b0914" stroke="#0b0914" stroke-width="7">${a}</g><g fill="${c}">${a}</g></g></svg>`;
export const icon = (k, c) => I[k] ? drawn(I[k][0], c || I[k][1]) : drawn(k, c || '#ffd92e'); // k: Name oder eigene Zeichnung
