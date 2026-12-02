// Dessins des grandeurs (1re primaire) : rubans, balance, verres, étalons, sabliers, pièces et billets,
// figures (contour, surface), formes partagées (moitiés, quarts). SVG ou images du site, rien de téléchargé ailleurs.

const BASE = new URL('../../assets/emoji/', import.meta.url).href;
export const COULEURS = ['#e0533f', '#2f6fe0', '#2e8b57', '#c77d0a'];
export const NOMS_COULEURS = ['rouge', 'bleu', 'vert', 'orange'];

// Rubans horizontaux : [{ l (unités), x (départ, unités), c (indice de couleur) }]. 1 unité = U px.
export function rubans(liste, { U = 24, etiquettes = true } = {}) {
  const H = 22, E = 14;
  const larg = Math.max(...liste.map((r) => (r.x ?? 0) + r.l)) * U + 70;
  const s = liste.map((r, i) => {
    const y = 6 + i * (H + E);
    return `${etiquettes ? `<text x="4" y="${y + H - 5}" class="et-r">${String.fromCharCode(65 + i)}</text>` : ''}<rect x="${30 + (r.x ?? 0) * U}" y="${y}" width="${r.l * U}" height="${H}" rx="5" fill="${COULEURS[r.c ?? i]}"/>`;
  }).join('');
  const h = 6 + liste.length * (H + E);
  return `<svg class="rubans" viewBox="0 0 ${larg} ${h}" width="${larg}" role="img" aria-label="Des rubans">${s}</svg>`;
}

// Balance : objet g à gauche, d à droite ; penche : 'g' (gauche plus lourd), 'd', '=' (équilibre).
// g, d : couleurs des paquets (rouge, bleu, vert, orange).
export function balance(g, d, penche) {
  const a = penche === 'g' ? -12 : penche === 'd' ? 12 : 0;
  const rad = (a * Math.PI) / 180, L = 90, cx = 130, cy = 40;
  const gx = cx - L * Math.cos(rad), gy = cy - L * Math.sin(rad), dx = cx + L * Math.cos(rad), dy = cy + L * Math.sin(rad);
  const plateau = (x, y, o) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 30}" class="bal-f"/><path d="M${x - 34} ${y + 30} h68 l-8 10 h-52 z" class="bal-p"/><rect x="${x - 18}" y="${y - 4}" width="36" height="34" rx="4" fill="${COULEURS[NOMS_COULEURS.indexOf(o)]}" stroke="var(--txt)" stroke-width="1.5"/>`;
  return `<svg class="balance" viewBox="0 0 260 150" width="260" height="150" role="img" aria-label="Une balance"><path d="M${cx - 30} 145 h60 l-20 -16 h-20 z" class="bal-p"/><line x1="${cx}" y1="129" x2="${cx}" y2="${cy}" class="bal-f"/><line x1="${gx}" y1="${gy}" x2="${dx}" y2="${dy}" class="bal-b"/><circle cx="${cx}" cy="${cy}" r="5" class="bal-p"/>${plateau(gx, gy, g)}${plateau(dx, dy, d)}</svg>`;
}

// Verres identiques avec de l'eau (niveaux de 1 à 9 sur 10).
export function verres(niveaux) {
  const W = 50, H = 90, E = 30;
  const s = niveaux.map((n, i) => {
    const x = 10 + i * (W + E), h = (H - 6) * n / 10;
    return `<rect x="${x + 3}" y="${8 + H - 3 - h}" width="${W - 6}" height="${h}" class="eau"/><path d="M${x} 8 v${H} h${W} v-${H}" class="verre"/><text x="${x + W / 2}" y="${H + 30}" class="et-v">${String.fromCharCode(65 + i)}</text>`;
  }).join('');
  const w = 10 + niveaux.length * (W + E);
  return `<svg class="verres" viewBox="0 0 ${w} ${H + 36}" width="${w}" role="img" aria-label="Des verres d'eau">${s}</svg>`;
}

// Étalons : taille en px et dessin. n étalons posés bout à bout sous un ruban de longueur l (en px).
export const ETALONS = {
  trombone: { t: 34, s: 'trombone', p: 'trombones' },
  gomme: { t: 48, s: 'gomme', p: 'gommes', f: true },
  crayon: { t: 102, s: 'crayon', p: 'crayons' },
};
function unEtalon(type, x, y) {
  const t = ETALONS[type].t;
  if (type === 'trombone') return `<rect x="${x + 2}" y="${y + 3}" width="${t - 4}" height="12" rx="6" class="et-trombone"/><rect x="${x + 7}" y="${y + 6}" width="${t - 14}" height="6" rx="3" class="et-trombone"/>`;
  if (type === 'gomme') return `<rect x="${x + 1}" y="${y + 1}" width="${t - 2}" height="16" rx="3" class="et-gomme"/><rect x="${x + 1}" y="${y + 1}" width="${t / 3}" height="16" rx="3" class="et-gomme2"/>`;
  return `<path d="M${x + 1} ${y + 2} h${t - 20} l18 7 l-18 7 h-${t - 20} z" class="et-crayon"/><path d="M${x + t - 6} ${y + 7} l5 2 l-5 2 z" class="et-mine"/>`;
}
// ruban de longueur l px ; n étalons (avec trous éventuels de « trou » px entre eux).
export function mesure(type, l, n, { trou = 0, couleur = 0 } = {}) {
  const t = ETALONS[type].t;
  let s = `<rect x="10" y="6" width="${l}" height="20" rx="4" fill="${COULEURS[couleur]}"/><line x1="10" y1="2" x2="10" y2="56" class="et-depart"/>`;
  for (let i = 0; i < n; i++) s += unEtalon(type, 10 + i * (t + trou), 34);
  const w = Math.max(l, n * (t + trou)) + 20;
  return `<svg class="mesure" viewBox="0 0 ${w} 58" width="${w}" role="img" aria-label="Un ruban et des ${ETALONS[type].p}">${s}</svg>`;
}

// Sabliers : n images du sablier.
export const sabliers = (n) => `<span class="sabliers" role="img" aria-label="${n} sablier${n > 1 ? 's' : ''}">${Array.from({ length: n }, () => `<img src="${BASE}23f3.webp" alt="" width="30" height="30">`).join('')}</span>`;

// Pièces (1 €, 2 €) et billets (5, 10, 20 €).
export function argent(valeurs) {
  return `<span class="argent" role="img" aria-label="Des pièces et des billets">${valeurs.map((v) => (v <= 2
    ? `<svg class="piece" viewBox="0 0 60 60" width="${v === 2 ? 54 : 48}" height="${v === 2 ? 54 : 48}"><circle cx="30" cy="30" r="28" class="${v === 2 ? 'p-or' : 'p-arg'}"/><circle cx="30" cy="30" r="19" class="${v === 2 ? 'p-arg' : 'p-or'}"/><text x="30" y="37" class="p-t">${v} €</text></svg>`
    : `<svg class="billet" viewBox="0 0 110 60" width="96" height="52"><rect x="2" y="2" width="106" height="56" rx="6" class="b-${v}"/><text x="55" y="40" class="b-t">${v} €</text></svg>`)).join('')}</span>`;
}

// Figures : carre, rectangle, triangle, disque, maison. mode : 'contour', 'surface', 'rien', 'bord-partiel', 'interieur-partiel'.
const FORMES = {
  carre: (c) => `<rect x="20" y="20" width="80" height="80" ${c}/>`,
  rectangle: (c) => `<rect x="10" y="30" width="120" height="66" ${c}/>`,
  triangle: (c) => `<path d="M60 14 L112 104 H8 Z" ${c}/>`,
  disque: (c) => `<circle cx="60" cy="60" r="46" ${c}/>`,
  maison: (c) => `<path d="M14 58 L60 16 L106 58 V106 H14 Z" ${c}/>`,
};
export const NOMS_FORMES = { carre: 'le carré', rectangle: 'le rectangle', triangle: 'le triangle', disque: 'le disque', maison: 'la maison' };
export function figure(forme, mode) {
  const c = { contour: 'class="fig fig-contour"', surface: 'class="fig fig-surface"', rien: 'class="fig"', 'bord-partiel': 'class="fig fig-contour fig-trait" pathLength="100" stroke-dasharray="55 45"', 'interieur-partiel': 'class="fig fig-partiel"' }[mode];
  const w = forme === 'rectangle' ? 140 : 120;
  return `<svg class="figure" viewBox="0 0 ${w} 120" width="${w}" height="120" role="img" aria-label="${NOMS_FORMES[forme]}">${mode === 'bord-partiel' ? FORMES[forme]('class="fig"') : ''}${mode === 'interieur-partiel' ? `<defs><clipPath id="moitie-${forme}"><rect x="0" y="0" width="${w / 2}" height="120"/></clipPath></defs>${FORMES[forme]('class="fig"')}<g clip-path="url(#moitie-${forme})">${FORMES[forme]('class="fig fig-surface"')}</g>` : FORMES[forme](c)}</svg>`;
}

// Formes partagées : 'disque' (parts en secteurs), 'rectangle' (bandes), 'carre' (2 : bandes ; 4 : petits carrés).
// k parts, colorie : indices des parts coloriées, egales = false → une part plus grande (coupe décalée).
export function partage(forme, k, colorie = [], { egales = true } = {}) {
  const c = (i) => `class="part${colorie.includes(i) ? ' coloriee' : ''}"`;
  let s = '';
  if (forme === 'disque') {
    const R = 50, cx = 60, cy = 60;
    if (k === 1) s = `<circle cx="${cx}" cy="${cy}" r="${R}" ${c(0)}/>`;
    else {
      // angles de coupe (inégaux : décalés)
      const coupes = Array.from({ length: k }, (_, i) => (i * 360) / k + (egales || i === 0 ? 0 : 0));
      if (!egales) coupes[1] += k === 2 ? 50 : 35;
      for (let i = 0; i < k; i++) {
        const a1 = ((coupes[i] - 90) * Math.PI) / 180, a2 = (((i + 1 < k ? coupes[i + 1] : 360) - 90) * Math.PI) / 180;
        const grand = (i + 1 < k ? coupes[i + 1] : 360) - coupes[i] > 180 ? 1 : 0;
        s += `<path d="M${cx} ${cy} L${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)} A${R} ${R} 0 ${grand} 1 ${cx + R * Math.cos(a2)} ${cy + R * Math.sin(a2)} Z" ${c(i)}/>`;
      }
    }
    return `<svg class="partage" viewBox="0 0 120 120" width="110" height="110" role="img" aria-label="Un disque partagé">${s}</svg>`;
  }
  const W = forme === 'rectangle' ? 140 : 100, H = forme === 'rectangle' ? 70 : 100;
  if (forme === 'carre' && k === 4 && egales) {
    for (let i = 0; i < 4; i++) s += `<rect x="${10 + (i % 2) * W / 2}" y="${10 + Math.floor(i / 2) * H / 2}" width="${W / 2}" height="${H / 2}" ${c(i)}/>`;
  } else {
    const largeurs = Array.from({ length: k }, () => W / k);
    if (!egales) { const d = W / k * (k === 2 ? 0.45 : 0.4); largeurs[0] += d; largeurs[1] -= d; }
    let x = 10;
    largeurs.forEach((l, i) => { s += `<rect x="${x}" y="10" width="${l}" height="${H}" ${c(i)}/>`; x += l; });
  }
  return `<svg class="partage" viewBox="0 0 ${W + 20} ${H + 20}" width="${W + 20}" height="${H + 20}" role="img" aria-label="Une forme partagée">${s}</svg>`;
}
