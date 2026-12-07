// Dessins de 2e primaire (grandeurs, géométrie, données) : latte graduée, scènes, quadrillage non codé,
// figures avec leurs sommets, papier pointé. SVG, sans rien télécharger ailleurs.
const r1 = (v) => Number(v.toFixed(1));

// Latte graduée en cm de 0 à max ; un crayon (ou ruban) de a à b au-dessus.
export function latte(a, b, { max = 15, objet = 'crayon' } = {}) {
  const U = 22, g = 16, W = g * 2 + max * U;
  let s = `<rect x="${g - 8}" y="46" width="${max * U + 16}" height="40" rx="5" class="lt-bois"/>`;
  for (let i = 0; i <= max; i++) { const x = g + i * U; s += `<line x1="${x}" y1="46" x2="${x}" y2="${i % 5 ? 58 : 64}" class="lt-trait"/><text x="${x}" y="80" class="lt-n" text-anchor="middle">${i}</text>`; for (let k = 1; k < 10 && i < max; k++) { const xm = x + (k * U) / 10; s += `<line x1="${r1(xm)}" y1="46" x2="${r1(xm)}" y2="${k === 5 ? 54 : 51}" class="lt-mm"/>`; } }
  const x1 = g + a * U, x2 = g + b * U;
  s += objet === 'crayon' ? `<path d="M${x1} 18 h${x2 - x1 - 16} l16 9 l-16 9 h-${x2 - x1 - 16} z" class="lt-crayon"/><path d="M${x2 - 5} 25 l5 2 l-5 2 z" class="lt-mine"/>` : `<rect x="${x1}" y="18" width="${x2 - x1}" height="18" rx="4" class="lt-ruban"/>`;
  s += `<line x1="${x1}" y1="10" x2="${x1}" y2="46" class="lt-repere"/><line x1="${x2}" y1="10" x2="${x2}" y2="46" class="lt-repere"/>`;
  return `<svg class="latte" viewBox="0 0 ${W} 90" width="${W}" role="img" aria-label="Une latte graduée en centimètres">${s}</svg>`;
}

// Balance à plateaux : à gauche un sac (étiquette), à droite n poids de 1 kg ; penche : 'g', 'd' ou '='.
export function balanceKg(n, penche, { etiquette = 'sac' } = {}) {
  const a = penche === 'g' ? -10 : penche === 'd' ? 10 : 0, rad = (a * Math.PI) / 180, Lb = 100, cx = 140, cy = 40;
  const gx = cx - Lb * Math.cos(rad), gy = cy - Lb * Math.sin(rad), dx = cx + Lb * Math.cos(rad), dy = cy + Lb * Math.sin(rad);
  const plateau = (x, y) => `<line x1="${r1(x)}" y1="${r1(y)}" x2="${r1(x)}" y2="${r1(y + 34)}" class="bal-f"/><path d="M${r1(x - 44)} ${r1(y + 34)} h88 l-8 10 h-72 z" class="bal-p"/>`;
  let s = `<path d="M${cx - 30} 160 h60 l-20 -16 h-20 z" class="bal-p"/><line x1="${cx}" y1="144" x2="${cx}" y2="${cy}" class="bal-f"/><line x1="${r1(gx)}" y1="${r1(gy)}" x2="${r1(dx)}" y2="${r1(dy)}" class="bal-b"/><circle cx="${cx}" cy="${cy}" r="5" class="bal-p"/>${plateau(gx, gy)}${plateau(dx, dy)}`;
  s += `<path d="M${r1(gx - 30)} ${r1(gy + 34)} q-5 -26 12 -32 h36 q17 6 12 32 z" class="kg-sac"/><text x="${r1(gx)}" y="${r1(gy + 24)}" class="kg-t" text-anchor="middle">${etiquette}</text>`;
  const par = Math.min(n, 4);
  for (let i = 0; i < n; i++) { const col = i % par, lig = Math.floor(i / par), w = 20, x = dx - (par * (w + 2)) / 2 + col * (w + 2), y = dy + 34 - (lig + 1) * 18; s += `<rect x="${r1(x)}" y="${r1(y)}" width="${w}" height="17" rx="3" class="kg-poids"/><text x="${r1(x + w / 2)}" y="${r1(y + 12)}" class="kg-p" text-anchor="middle">1 kg</text>`; }
  return `<svg class="balance" viewBox="0 0 280 165" width="280" role="img" aria-label="Une balance : ${etiquette} d'un côté, ${n} poids de 1 kg de l'autre">${s}</svg>`;
}
// n bouteilles de 1 litre.
export function bouteilles(n) {
  let s = '';
  for (let i = 0; i < n; i++) { const x = 8 + i * 34; s += `<path d="M${x + 9} 6 h10 v10 q10 6 10 18 v50 q0 6 -6 6 h-18 q-6 0 -6 -6 v-50 q0 -12 10 -18 z" class="bt"/><rect x="${x + 4}" y="44" width="20" height="16" rx="2" class="bt-et"/><text x="${x + 14}" y="56" class="kg-p" text-anchor="middle">1 l</text>`; }
  const w = 16 + n * 34;
  return `<svg class="bouteilles" viewBox="0 0 ${w} 92" width="${w}" role="img" aria-label="${n} bouteille${n > 1 ? 's' : ''} de 1 litre">${s}</svg>`;
}

const BASE = new URL('../../assets/emoji/', import.meta.url).href;
const img = (code, x, y, t) => `<image href="${BASE}${code}.webp" x="${x}" y="${y}" width="${t}" height="${t}"/>`;
export const OBJETS2 = { pomme: ['1f34e', 'la pomme'], fleur: ['1f338', 'la fleur'], reveil: ['23f0', 'le réveil'], livres: ['1f4da', 'les livres'], puzzle: ['1f9e9', 'le puzzle'], cadeau: ['1f381', 'le cadeau'], lion: ['1f981', 'le lion'], chat: ['1f408', 'le chat'], ballon: ['26bd', 'le ballon'], boite: ['1f4e6', 'la boite'] };
// Une rangée d'objets posés sur une étagère, vus de face (gauche → droite comme on les voit).
export function rangee(noms) {
  const s = noms.map((n, i) => img(OBJETS2[n][0], 14 + i * 62, 14, 48)).join(''), w = 28 + noms.length * 62;
  return `<svg class="scene" viewBox="0 0 ${w} 80" width="${w}" role="img" aria-label="Des objets sur une étagère"><rect x="4" y="64" width="${w - 8}" height="8" rx="2" class="meuble"/>${s}</svg>`;
}
// Une étagère à plusieurs planches : les objets de haut en bas, un par planche.
export function etagere(...objs) {
  const n = objs.length, H = 80 * n;
  return `<svg class="scene" viewBox="0 0 160 ${H}" width="150" role="img" aria-label="Une étagère à ${n} planches">${objs.map((o, k) => `<rect x="10" y="${66 + 80 * k}" width="140" height="8" class="meuble"/>${img(OBJETS2[o][0], 56, 16 + 80 * k, 48)}`).join('')}<rect x="10" y="6" width="8" height="${H - 12}" class="meuble"/><rect x="142" y="6" width="8" height="${H - 12}" class="meuble"/></svg>`;
}
// Bande orientée de 0 à n, jeton sur la case c.
export function bandeOrientee(n, c) {
  const U = 30;
  let s = `<path d="M6 46 H${16 + (n + 1) * U}" class="bo-fl" marker-end="url(#bo-m)"/>`;
  for (let i = 0; i <= n; i++) s += `<rect x="${8 + i * U}" y="10" width="${U - 2}" height="28" rx="4" class="case-b${i === c ? ' marque' : ''}"/><text x="${7 + i * U + U / 2}" y="30" class="nb-b">${i}</text>`;
  const w = 30 + (n + 1) * U;
  return `<svg class="bande" viewBox="0 0 ${w} 56" width="${w}" role="img" aria-label="Une bande orientée de 0 à ${n}"><defs><marker id="bo-m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" class="bo-pt"/></marker></defs>${s}</svg>`;
}

// Quadrillage non codé W × H ; items : [[colonne, ligne, nom d'objet]] (colonne 1 = à gauche, ligne 1 = en bas).
export function grilleNC(W, H, items, { marque = [], c = 46 } = {}) {
  let s = '';
  for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) s += `<rect x="${4 + i * c}" y="${4 + j * c}" width="${c}" height="${c}" class="gq${marque.some(([a, b]) => a === i + 1 && b === H - j) ? ' gq-m' : ''}"/>`;
  for (const [col, lig, n] of items) s += img(OBJETS2[n]?.[0] ?? n, 4 + (col - 1) * c + 6, 4 + (H - lig) * c + 6, c - 12);
  return `<svg class="grille-nc" viewBox="0 0 ${8 + W * c} ${8 + H * c}" width="${8 + W * c}" role="img" aria-label="Un quadrillage de ${W} colonnes et ${H} lignes">${s}</svg>`;
}

// Le cercle (trait rond) ou le disque (surface ronde).
export function rond(sorte, couleur = '#2f6fe0') {
  return `<svg class="figure-g" viewBox="0 0 120 120" width="100" height="100" role="img" aria-label="Une figure ronde"><circle cx="60" cy="60" r="40" fill="${sorte === 'disque' ? couleur : 'none'}" stroke="${sorte === 'disque' ? 'var(--txt)' : couleur}" stroke-width="${sorte === 'disque' ? 2 : 5}"/></svg>`;
}
// Un coin : deux traits qui partent d'un sommet, avec un angle de deg degrés (90 = angle droit). rot : orientation.
export function coin(deg, rot = 0) {
  const r = (a) => [50 + 58 * Math.cos(a * Math.PI / 180), 88 - 58 * Math.sin(a * Math.PI / 180)].map((v) => v.toFixed(1)).join(' ');
  return `<svg class="figure-g" viewBox="0 0 120 120" width="90" height="90" role="img" aria-label="Un coin"><path d="M${r(0)} L50 88 L${r(deg)}" fill="none" stroke="var(--txt)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${rot} 60 60)"/></svg>`;
}

// Figures avec un trait pointillé (axe proposé). forme : rectangle, carre, triangle (isocèle), disque, maison, coeur ;
// axe : 'v' (vertical au milieu), 'h' (horizontal au milieu), 'd' (diagonale), 'x' (vertical décalé).
export const FORMES_S = {
  rectangle: '<rect x="20" y="40" width="120" height="70"/>', carre: '<rect x="35" y="25" width="90" height="90"/>',
  triangle: '<path d="M80 18 L135 118 L25 118 Z"/>', disque: '<circle cx="80" cy="70" r="50"/>',
  maison: '<path d="M35 118 V62 L80 22 L125 62 V118 Z"/>', coeur: '<path d="M80 118 C30 85 20 60 35 42 C50 25 72 32 80 48 C88 32 110 25 125 42 C140 60 130 85 80 118 Z"/>',
  drapeau: '<path d="M30 25 H130 L105 70 L130 115 H30 Z"/>', fleche: '<path d="M20 55 H95 V30 L140 70 L95 110 V85 H20 Z"/>',
  // Non symétriques
  bateau: '<path d="M25 85 H135 L115 115 H55 Z M70 85 V20 L120 75 H70"/>', l: '<path d="M30 20 H70 V85 H130 V118 H30 Z"/>', quelconque: '<path d="M30 110 L50 30 L120 45 L135 115 Z"/>', eclair: '<path d="M90 15 L45 75 H80 L60 125 L120 55 H85 Z"/>',
};
export const AXES_S = {
  rectangle: { v: 'M80 30 V120', h: 'M10 75 H150', d: 'M20 40 L140 110', x: 'M55 30 V120' }, carre: { v: 'M80 15 V125', h: 'M25 70 H135', d: 'M35 25 L125 115', x: 'M55 15 V125' },
  triangle: { v: 'M80 8 V128', h: 'M15 75 H145', x: 'M60 8 V128' }, disque: { v: 'M80 10 V130', h: 'M20 70 H140', d: 'M45 35 L115 105', x: 'M55 15 V125' },
  maison: { v: 'M80 12 V128', h: 'M25 85 H135', x: 'M60 12 V128' }, coeur: { v: 'M80 20 V128', h: 'M20 70 H140', x: 'M60 20 V128' },
  drapeau: { h: 'M20 70 H140', v: 'M80 15 V125' }, fleche: { h: 'M10 70 H150', v: 'M80 20 V120' },
};
export const AXE_OK = { rectangle: ['v', 'h'], carre: ['v', 'h', 'd'], triangle: ['v'], disque: ['v', 'h', 'd'], maison: ['v'], coeur: ['v'], drapeau: ['h'], fleche: ['h'] };
export const SYMETRIQUES = ['rectangle', 'carre', 'triangle', 'disque', 'maison', 'coeur', 'drapeau', 'fleche'];
export const NON_SYM = ['bateau', 'l', 'quelconque', 'eclair'];
export function formeAxe(forme, axe, couleur = '#7fb8f0') {
  return `<svg class="figure-g" viewBox="0 0 160 140" width="130" height="114" role="img" aria-label="Une figure"><g fill="${couleur}" stroke="var(--txt)" stroke-width="2.5" stroke-linejoin="round">${FORMES_S[forme]}</g>${axe ? `<path d="${AXES_S[forme][axe]}" class="axe-s"/>` : ''}</svg>`;
}
// Papier pointé W × H ; sommets marqués [[i, j]] (points pleins) et candidats lettrés {A: [i, j]}.
export function papierPointe(W, H, marques, candidats = {}) {
  const P = 30, X = (i) => 16 + i * P, Y = (j) => 26 + j * P;
  let s = '';
  for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) s += `<circle cx="${X(i)}" cy="${Y(j)}" r="2.5" class="pp"/>`;
  for (let k = 0; k < marques.length - 1; k++) s += `<path d="M${X(marques[k][0])} ${Y(marques[k][1])} L${X(marques[k + 1][0])} ${Y(marques[k + 1][1])}" class="pp-t"/>`;
  s += marques.map(([i, j]) => `<circle cx="${X(i)}" cy="${Y(j)}" r="6" class="pp-m"/>`).join('');
  s += Object.entries(candidats).map(([l, [i, j]]) => `<circle cx="${X(i)}" cy="${Y(j)}" r="6" class="pp-c"/><text x="${X(i) + 9}" y="${Y(j) - 7}" class="pp-l">${l}</text>`).join('');
  return `<svg class="papier-p" viewBox="0 0 ${40 + (W - 1) * P} ${42 + (H - 1) * P}" width="${40 + (W - 1) * P}" role="img" aria-label="Du papier pointé">${s}</svg>`;
}

// Arbre à 2 questions : [q1, q2] ; 4 cases numérotées (oui à gauche, non à droite).
export function arbre2(questions) {
  const W = 300, Y = [16, 76, 136], xs = (n) => Array.from({ length: 2 ** n }, (_, i) => ((i + 0.5) * W) / 2 ** n);
  let s = '';
  for (let niv = 0; niv < 2; niv++) xs(niv).forEach((x, i) => {
    for (const [j, mot] of [[0, 'oui'], [1, 'non']]) {
      const x2 = xs(niv + 1)[2 * i + j];
      s += `<line x1="${x}" y1="${Y[niv] + 8}" x2="${x2}" y2="${Y[niv + 1] - 12}" class="ar-l"/><text x="${((x + x2) / 2 + (j ? 8 : -8)).toFixed(1)}" y="${(Y[niv] + Y[niv + 1]) / 2 + 2}" class="ar-m" text-anchor="${j ? 'start' : 'end'}">${mot}</text>`;
    }
    s += `<text x="${x}" y="${Y[niv] + 4}" class="ar-q" text-anchor="middle">${questions[niv]}</text>`;
  });
  xs(2).forEach((x, i) => { s += `<rect x="${x - 15}" y="${Y[2] - 12}" width="30" height="28" rx="5" class="ar-f"/><text x="${x}" y="${Y[2] + 7}" class="ar-n" text-anchor="middle">${i + 1}</text>`; });
  return `<svg class="g4 arbre" viewBox="0 0 ${W} 170" width="${W}" role="img" aria-label="Un arbre à deux questions">${s}</svg>`;
}

// Rectangle de L × l carreaux, assez grands pour compter les côtés des carreaux sur le bord.
export function rectCarreaux(L, l, c = 34) {
  let s = '';
  for (let i = 0; i < L; i++) for (let j = 0; j < l; j++) s += `<rect x="${8 + i * c}" y="${8 + j * c}" width="${c}" height="${c}" class="rc-c"/>`;
  s += `<rect x="8" y="8" width="${L * c}" height="${l * c}" class="rc-b"/>`;
  return `<svg class="rect-q" viewBox="0 0 ${16 + L * c} ${16 + l * c}" width="${16 + L * c}" role="img" aria-label="Un rectangle de ${L} carreaux sur ${l}">${s}</svg>`;
}
