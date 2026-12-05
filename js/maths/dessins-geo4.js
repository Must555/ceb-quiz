// Dessins de géométrie et de données de 4e primaire : plan quadrillé codé, enfant vu de face / de dos / de profil,
// polygones avec codage (côtés égaux, angles droits) et traits (diagonales, médianes, hauteurs, axes), angles,
// droites, développements du cube, motifs dans un quadrillage (glisser, retourner, pivoter, agrandir, frises),
// bâtonnets, diagrammes à bandes, ensembles qui se croisent, arbre à trois critères.
// Chaque dessin renvoie du HTML (chaine) : utilisable dans un énoncé, une explication ou une manipulation.
import { jeton } from './dessins-geo.js';

const BASE = new URL('../../assets/emoji/', import.meta.url).href;
const img = (code, x, y, t) => `<image href="${BASE}${code}.webp" x="${x}" y="${y}" width="${t}" height="${t}"/>`;
const f1 = (v) => Number(v.toFixed(1));

// ------------------------------------------------------------ plan quadrillé codé
export const LETTRES = 'ABCDEFGH';
// Nom d'une case : colonne c (0 = A), ligne l (1 = en bas).
export const nomCase = (c, l) => `${LETTRES[c]}${l}`;
export const lireCase = (s) => { const m = String(s ?? '').trim().toUpperCase().replace(/\s/g, '').match(/^([A-H])([1-9])$/); return m ? [LETTRES.indexOf(m[1]), Number(m[2])] : null; };
// Lieux du quartier : nom (avec article) et image du site.
export const LIEUX = {
  maison: ['la maison', '1f3e0'], ecole: ["l'école", '1f393'], parc: ['le parc', '1f333'], mairie: ['la mairie', '1f3db'],
  gare: ['la gare', '1f686'], piscine: ['la piscine', '1f30a'], pizzeria: ['la pizzeria', '1f355'], bibliotheque: ['la bibliothèque', '1f4da'],
  marche: ['le marché', '1f34e'], stade: ['le stade', '1f3c6'], usine: ["l'usine", '1f3ed'], port: ['le port', '26f5'],
};
// lieux : { 'C4': 'piscine', … } ; robot : 'B1' (facultatif) ; chemin : liste de cases à relier ; W × H cases.
export function plan(lieux, { robot = null, chemin = null, W = 6, H = 6, axe = null, colorie = [], legende = true, pion = '1f916' } = {}) {
  const C = 44, ox = 26, oy = 6, X = (c) => ox + c * C, Y = (l) => oy + (H - l) * C;
  let s = '';
  for (const k of colorie) { const [c, l] = lireCase(k); s += `<rect x="${X(c)}" y="${Y(l)}" width="${C}" height="${C}" class="pl-col"/>`; }
  for (let i = 0; i <= W; i++) s += `<line x1="${X(i)}" y1="${oy}" x2="${X(i)}" y2="${oy + H * C}" class="pl-l"/>`;
  for (let j = 0; j <= H; j++) s += `<line x1="${ox}" y1="${oy + j * C}" x2="${ox + W * C}" y2="${oy + j * C}" class="pl-l"/>`;
  for (let i = 0; i < W; i++) s += `<text x="${X(i) + C / 2}" y="${oy + H * C + 18}" class="pl-t" text-anchor="middle">${LETTRES[i]}</text>`;
  for (let l = 1; l <= H; l++) s += `<text x="${ox - 9}" y="${Y(l) + C / 2 + 5}" class="pl-t" text-anchor="middle">${l}</text>`;
  if (axe !== null) s += `<line x1="${X(axe)}" y1="${oy - 4}" x2="${X(axe)}" y2="${oy + H * C + 4}" class="pl-axe"/>`;
  for (const [k, lieu] of Object.entries(lieux)) { const [c, l] = lireCase(k); s += img(LIEUX[lieu][1], X(c) + 5, Y(l) + 5, C - 10); }
  if (chemin) s += `<polyline points="${chemin.map((k) => { const [c, l] = lireCase(k); return `${X(c) + C / 2},${Y(l) + C / 2}`; }).join(' ')}" class="pl-chemin"/>`;
  if (robot) { const [c, l] = lireCase(robot); s += img(pion, X(c) + 6, Y(l) + 6, C - 12); }
  const w = ox + W * C + 6, h = oy + H * C + 26;
  const svg = `<svg class="plan" viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="Un plan quadrillé, colonnes ${LETTRES.slice(0, W).split('').join(', ')}, lignes 1 à ${H}">${s}</svg>`;
  const noms = [...new Set(Object.values(lieux))];
  // Légende : chaque image avec son nom (l'enfant ne doit pas deviner ce que représente une image).
  return legende && noms.length ? `<span class="plan-l">${svg}<span class="legende">${noms.map((n) => `<span><img src="${BASE}${LIEUX[n][1]}.webp" alt="" width="22" height="22"> ${LIEUX[n][0]}</span>`).join('')}</span></span>` : svg;
}

// ------------------------------------------------------------ enfant vu de face, de dos, de profil
export function enfant(vue, { cheveux = '#6b4423', pull = '#2f6fe0', sens = 1 } = {}) {
  let s = `<rect x="38" y="78" width="44" height="50" rx="12" fill="${pull}"/><rect x="44" y="126" width="12" height="34" fill="#334"/><rect x="64" y="126" width="12" height="34" fill="#334"/>`;
  if (vue === 'profil') {
    s = `<rect x="44" y="78" width="32" height="50" rx="12" fill="${pull}"/><rect x="52" y="126" width="14" height="34" fill="#334"/><rect x="${sens > 0 ? 56 : 46}" y="154" width="18" height="7" rx="3" fill="#334"/>`;
    s += `<circle cx="60" cy="48" r="26" fill="#f2c9a0"/><path d="M${60 - 26 * sens} 48 A26 26 0 0 ${sens > 0 ? 1 : 0} ${60 + 22 * sens} 32 Q${60} 22 ${60 - 26 * sens} 48 Z" fill="${cheveux}"/>`;
    s += `<path d="M${60 + 25 * sens} 46 l${7 * sens} 8 l${-8 * sens} 2" fill="#f2c9a0" stroke="#b98b64" stroke-width="1.5"/><circle cx="${60 + 14 * sens}" cy="44" r="3" fill="#222"/><path d="M${60 + 12 * sens} 62 q${6 * sens} 3 ${10 * sens} -1" stroke="#a33" stroke-width="2" fill="none"/><circle cx="${60 - 4 * sens}" cy="50" r="5" fill="#e8b48a"/>`;
  } else if (vue === 'dos') {
    s += `<circle cx="60" cy="48" r="26" fill="${cheveux}"/><circle cx="34" cy="50" r="5" fill="#f2c9a0"/><circle cx="86" cy="50" r="5" fill="#f2c9a0"/><rect x="30" y="80" width="10" height="40" rx="5" fill="${pull}"/><rect x="80" y="80" width="10" height="40" rx="5" fill="${pull}"/>`;
  } else {
    s += `<circle cx="60" cy="48" r="26" fill="#f2c9a0"/><path d="M34 46 A26 26 0 0 1 86 46 Q60 30 34 46 Z" fill="${cheveux}"/><circle cx="51" cy="50" r="3" fill="#222"/><circle cx="69" cy="50" r="3" fill="#222"/><path d="M52 61 q8 6 16 0" stroke="#a33" stroke-width="2" fill="none"/><rect x="30" y="80" width="10" height="40" rx="5" fill="${pull}"/><rect x="80" y="80" width="10" height="40" rx="5" fill="${pull}"/>`;
  }
  return `<svg class="enfant" viewBox="0 0 120 166" width="96" role="img" aria-label="Un enfant">${s}</svg>`;
}

// ------------------------------------------------------------ polygones avec codage et traits
// points : sommets (coordonnées mathématiques : y vers le haut). Options :
//  ticks : nombre de petits traits sur chaque côté (côtés égaux) ; droits : indices des sommets à angle droit ;
//  traits : [[A, B, classe]] segments (diagonale, médiane, hauteur, axe…) ; marques : [[point, a, b]] angles droits ;
//  lettres : noms des sommets ; rot : rotation (degrés) ; L : largeur maximale.
export function polygone4(points, { ticks = [], droits = [], traits = [], marques = [], lettres = null, rot = 0, L = 230, Hm = 160, remplir = true, textes = [] } = {}) {
  const r = (rot * Math.PI) / 180, R = ([x, y]) => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
  const tous = [...points, ...traits.flatMap((t) => [t[0], t[1]])].map(R);
  const xs = tous.map((p) => p[0]), ys = tous.map((p) => p[1]);
  const e = Math.min((L - 50) / (Math.max(...xs) - Math.min(...xs) || 1), (Hm - 40) / (Math.max(...ys) - Math.min(...ys) || 1));
  const T = (p) => { const [x, y] = R(p); return [f1(25 + (x - Math.min(...xs)) * e), f1(20 + (Math.max(...ys) - y) * e)]; };
  const P = points.map(T), n = P.length;
  const w = Math.ceil((Math.max(...xs) - Math.min(...xs)) * e + 50), h = Math.ceil((Math.max(...ys) - Math.min(...ys)) * e + 40 + (textes.length ? 16 : 0));
  let s = `<path d="M${P.map((p) => p.join(' ')).join(' L')} Z" class="${remplir ? 'g4-fig' : 'g4-fig vide'}"/>`;
  const angleDroit = (V, A, B) => { const u = [A[0] - V[0], A[1] - V[1]], v = [B[0] - V[0], B[1] - V[1]], nu = Math.hypot(...u), nv = Math.hypot(...v), k = 11; const a = [V[0] + (u[0] / nu) * k, V[1] + (u[1] / nu) * k], b = [V[0] + (v[0] / nv) * k, V[1] + (v[1] / nv) * k]; return `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(a[0] + b[0] - V[0])} ${f1(a[1] + b[1] - V[1])} L${f1(b[0])} ${f1(b[1])}" class="g4-droit"/>`; };
  for (const i of droits) s += angleDroit(P[i], P[(i + n - 1) % n], P[(i + 1) % n]);
  P.forEach((p, i) => {
    const q = P[(i + 1) % n], k = ticks[i] ?? 0; if (!k) return;
    const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    for (let j = 0; j < k; j++) { const o = (j - (k - 1) / 2) * 5, cx = mx + ux * o, cy = my + uy * o; s += `<line x1="${f1(cx - uy * 6)}" y1="${f1(cy + ux * 6)}" x2="${f1(cx + uy * 6)}" y2="${f1(cy - ux * 6)}" class="g4-tick"/>`; }
  });
  for (const [a, b, cls] of traits) { const A = T(a), B = T(b); s += `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" class="${cls}"/>`; }
  for (const [v, a, b] of marques) s += angleDroit(T(v), T(a), T(b));
  for (const [p, t, cls = 'g4-lettre'] of textes) { const [x, y] = T(p); s += `<text x="${x}" y="${f1(y + 18)}" class="${cls}" text-anchor="middle">${t}</text>`; }
  if (lettres) {
    const cx = P.reduce((t, p) => t + p[0], 0) / n, cy = P.reduce((t, p) => t + p[1], 0) / n;
    P.forEach((p, i) => { const dx = p[0] - cx, dy = p[1] - cy, d = Math.hypot(dx, dy) || 1; s += `<text x="${f1(p[0] + (dx / d) * 14)}" y="${f1(p[1] + (dy / d) * 14 + 5)}" class="g4-lettre" text-anchor="middle">${lettres[i]}</text>`; });
  }
  return `<svg class="g4" viewBox="${lettres ? '-6 -6' : '0 0'} ${w + (lettres ? 12 : 0)} ${h + (lettres ? 12 : 0)}" width="${w + (lettres ? 12 : 0)}" role="img" aria-label="Une figure à ${n} côtés">${s}</svg>`;
}
// Quadrilatères et triangles « types » (coordonnées mathématiques), avec leur codage habituel.
export function forme(type, p = {}) {
  const { a = 5, b = 3, ang = 60 } = p, t = (ang * Math.PI) / 180;
  switch (type) {
    case 'carre': return { pts: [[0, 0], [a, 0], [a, a], [0, a]], ticks: [1, 1, 1, 1], droits: [0, 1, 2, 3] };
    case 'rectangle': return { pts: [[0, 0], [a, 0], [a, b], [0, b]], ticks: [1, 2, 1, 2], droits: [0, 1, 2, 3] };
    case 'losange': return { pts: [[0, -b / 2], [a / 2, 0], [0, b / 2], [-a / 2, 0]], ticks: [1, 1, 1, 1], droits: [] };
    case 'parallelogramme': return { pts: [[0, 0], [a, 0], [a + b * Math.cos(t), b * Math.sin(t)], [b * Math.cos(t), b * Math.sin(t)]], ticks: [1, 2, 1, 2], droits: [] };
    case 'trapeze': return { pts: [[0, 0], [a, 0], [a - 1.2, b], [1.8, b]], ticks: [], droits: [] };
    case 'quelconque': return { pts: [[0, 0], [a, 0.6], [a - 0.8, b + 0.5], [0.7, b - 0.4]], ticks: [], droits: [] };
    case 'equilateral': return { pts: [[0, 0], [a, 0], [a / 2, (a * Math.sqrt(3)) / 2]], ticks: [1, 1, 1], droits: [] };
    case 'isocele': return { pts: [[0, 0], [a, 0], [a / 2, b]], ticks: [0, 1, 1], droits: [] };
    case 'triangle-rectangle': return { pts: [[0, 0], [a, 0], [0, b]], ticks: [], droits: [0] };
    case 'triangle': return { pts: [[0, 0], [a, 0], [a * 0.3, b]], ticks: [], droits: [] };
    default: throw new Error(type);
  }
}
export const dessinForme = (type, p = {}, o = {}) => { const f = forme(type, p); return polygone4(f.pts, { ticks: f.ticks, droits: f.droits, ...o }); };

// ------------------------------------------------------------ angles et droites
export function angle(deg, { rot = 0, l1 = 1, l2 = 1, equerre = false } = {}) {
  const r = (rot * Math.PI) / 180, r2 = ((rot + deg) * Math.PI) / 180, R = 90;
  const pts = [[0, 0], [Math.cos(r) * l1, Math.sin(r) * l1], [Math.cos(r2) * l2, Math.sin(r2) * l2]];
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), y1 = Math.max(...ys);
  const T = ([x, y]) => [f1(20 + (x - x0) * R), f1(20 + (y1 - y) * R)];
  const [V, A, B] = pts.map(T), w = Math.ceil((Math.max(...xs) - x0) * R + 40), h = Math.ceil((y1 - Math.min(...ys)) * R + 40);
  const a1 = -rot, a2 = -(rot + deg), rr = 22, P1 = [V[0] + rr * Math.cos((a1 * Math.PI) / 180), V[1] + rr * Math.sin((a1 * Math.PI) / 180)], P2 = [V[0] + rr * Math.cos((a2 * Math.PI) / 180), V[1] + rr * Math.sin((a2 * Math.PI) / 180)];
  const arc = `<path d="M${f1(P1[0])} ${f1(P1[1])} A${rr} ${rr} 0 0 0 ${f1(P2[0])} ${f1(P2[1])}" class="g4-arc"/>`;
  // Coin d'équerre (gris) posé sur le sommet, le long du premier côté : pour comparer avec l'angle droit.
  const q = 46, u = [Math.cos((a1 * Math.PI) / 180), Math.sin((a1 * Math.PI) / 180)], v = [Math.cos(((a1 - 90) * Math.PI) / 180), Math.sin(((a1 - 90) * Math.PI) / 180)];
  const eq = equerre ? `<path d="M${V[0]} ${V[1]} L${f1(V[0] + u[0] * q)} ${f1(V[1] + u[1] * q)} L${f1(V[0] + u[0] * q + v[0] * 12)} ${f1(V[1] + u[1] * q + v[1] * 12)} L${f1(V[0] + u[0] * 12 + v[0] * 12)} ${f1(V[1] + u[1] * 12 + v[1] * 12)} L${f1(V[0] + u[0] * 12 + v[0] * q)} ${f1(V[1] + u[1] * 12 + v[1] * q)} L${f1(V[0] + v[0] * q)} ${f1(V[1] + v[1] * q)} Z" class="g4-equerre"/>` : '';
  return `<svg class="g4" viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="Un angle">${eq}${arc}<line x1="${V[0]}" y1="${V[1]}" x2="${A[0]}" y2="${A[1]}" class="g4-ray"/><line x1="${V[0]}" y1="${V[1]}" x2="${B[0]}" y2="${B[1]}" class="g4-ray"/><circle cx="${V[0]}" cy="${V[1]}" r="3.5" class="g4-pt"/></svg>`;
}
// Deux segments de droites : chacun [x1, y1, x2, y2] dans un cadre 240 × 150 (y vers le bas), avec leur nom.
export function droites(d1, d2, noms = ['d1', 'd2']) {
  const seg = (d, cls, nom) => `<line x1="${d[0]}" y1="${d[1]}" x2="${d[2]}" y2="${d[3]}" class="${cls}"/><text x="${d[2] + (d[2] >= d[0] ? 6 : -6)}" y="${d[3] + 5}" class="g4-lettre" text-anchor="${d[2] >= d[0] ? 'start' : 'end'}">${nom}</text>`;
  return `<svg class="g4" viewBox="-10 -10 290 175" width="290" role="img" aria-label="Deux droites">${seg(d1, 'g4-d1', noms[0])}${seg(d2, 'g4-d2', noms[1])}</svg>`;
}

// ------------------------------------------------------------ développements (carrés sur une grille)
// cellules : [[x, y]] (y vers le bas) ; etiquettes : { 'x,y': texte } ; couleurs : { 'x,y': couleur }.
export function patron(cellules, { etiquettes = {}, couleurs = {}, c = 34 } = {}) {
  const xs = cellules.map((p) => p[0]), ys = cellules.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
  let s = '';
  for (const [x, y] of cellules) {
    const k = `${x},${y}`, X = 4 + (x - x0) * c, Y = 4 + (y - y0) * c;
    s += `<rect x="${X}" y="${Y}" width="${c}" height="${c}" class="pt-c" ${couleurs[k] ? `style="fill:${couleurs[k]}"` : ''}/>`;
    if (etiquettes[k]) s += `<text x="${X + c / 2}" y="${Y + c / 2 + 6}" class="pt-t" text-anchor="middle">${etiquettes[k]}</text>`;
  }
  const w = (Math.max(...xs) - x0 + 1) * c + 8, h = (Math.max(...ys) - y0 + 1) * c + 8;
  return `<svg class="g4" viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="Six carrés collés">${s}</svg>`;
}
// Cube qu'on fait rouler sur la grille : chaque case reçoit la face qui touche le sol.
// Développement du cube = les 6 cases reçoivent 6 faces différentes. Renvoie { 'x,y': face } ou null.
const ROULE = {
  E: (f) => ({ ...f, B: f.E, E: f.T, T: f.W, W: f.B }), W: (f) => ({ ...f, B: f.W, W: f.T, T: f.E, E: f.B }),
  N: (f) => ({ ...f, B: f.N, N: f.T, T: f.S, S: f.B }), S: (f) => ({ ...f, B: f.S, S: f.T, T: f.N, N: f.B }),
};
export const OPPOSEE = { B: 'T', T: 'B', N: 'S', S: 'N', E: 'W', W: 'E' };
export function plier(cellules) {
  const ens = new Set(cellules.map((p) => p.join(','))), faces = {}, file = [[cellules[0], { B: 'B', T: 'T', N: 'N', S: 'S', E: 'E', W: 'W' }]];
  while (file.length) {
    const [[x, y], f] = file.shift(), k = `${x},${y}`;
    if (k in faces) continue;
    faces[k] = f.B;
    for (const [dx, dy, d] of [[1, 0, 'E'], [-1, 0, 'W'], [0, -1, 'N'], [0, 1, 'S']]) if (ens.has(`${x + dx},${y + dy}`) && !(`${x + dx},${y + dy}` in faces)) file.push([[x + dx, y + dy], ROULE[d](f)]);
  }
  return Object.keys(faces).length === cellules.length && new Set(Object.values(faces)).size === 6 && cellules.length === 6 ? faces : null;
}
// Toutes les formes de 6 carrés collés (à une translation près), une seule fois.
const norm = (c) => { const x0 = Math.min(...c.map((p) => p[0])), y0 = Math.min(...c.map((p) => p[1])); return c.map(([x, y]) => [x - x0, y - y0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
export const HEXAMINOS = (() => {
  let formes = new Map([['0,0', [[0, 0]]]]);
  for (let n = 1; n < 6; n++) {
    const suite = new Map();
    for (const c of formes.values()) for (const [x, y] of c) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (c.some((p) => p[0] === x + dx && p[1] === y + dy)) continue;
      const nc = norm([...c, [x + dx, y + dy]]); suite.set(nc.map((p) => p.join(',')).join(';'), nc);
    }
    formes = suite;
  }
  return [...formes.values()].filter((c) => Math.max(...c.map((p) => p[0])) < 5 && Math.max(...c.map((p) => p[1])) < 5);
})();

// ------------------------------------------------------------ motifs dans un quadrillage
// Motifs de 5 carrés sans aucune symétrie : retourné, il ne ressemble jamais au motif pivoté ou glissé.
export const MOTIFS = { F: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], L: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]], P: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], N: [[1, 0], [1, 1], [0, 2], [1, 2], [0, 3]], Y: [[1, 0], [0, 1], [1, 1], [1, 2], [1, 3]] };
export const tourner = (c) => norm(c.map(([x, y]) => [-y, x])); // quart de tour
export const retourner = (c) => norm(c.map(([x, y]) => [-x, y])); // miroir (axe vertical)
export const deplacer = (c, dx, dy) => c.map(([x, y]) => [x + dx, y + dy]);
export const memeForme = (a, b) => norm(a).map((p) => p.join(',')).join(';') === norm(b).map((p) => p.join(',')).join(';');
// Grille W × H avec des groupes de cases coloriées : [[cellules, classe]] ; axe : x d'une ligne verticale (en cases).
export function grilleMotifs(groupes, { W = 12, H = 6, c = 22, axe = null, points = [] } = {}) {
  let s = '';
  for (const [cel, cls] of groupes) for (const [x, y] of cel) s += `<rect x="${4 + x * c}" y="${4 + y * c}" width="${c}" height="${c}" class="${cls}"/>`;
  for (let i = 0; i <= W; i++) s += `<line x1="${4 + i * c}" y1="4" x2="${4 + i * c}" y2="${4 + H * c}" class="pl-l"/>`;
  for (let j = 0; j <= H; j++) s += `<line x1="4" y1="${4 + j * c}" x2="${4 + W * c}" y2="${4 + j * c}" class="pl-l"/>`;
  for (const [x, y] of points) s += `<circle cx="${4 + x * c}" cy="${4 + y * c}" r="4" class="g4-pt"/>`;
  if (axe !== null) s += `<line x1="${4 + axe * c}" y1="0" x2="${4 + axe * c}" y2="${8 + H * c}" class="pl-axe"/>`;
  const w = W * c + 8, h = H * c + 8;
  return `<svg class="g4 grille-m" viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="Un quadrillage avec des motifs">${s}</svg>`;
}
// Agrandir : chaque case devient un bloc k × k (k peut valoir 0,5 si les cases sont groupées par 2 × 2).
export const agrandir = (c, kx, ky = kx) => { const out = new Set(); for (const [x, y] of c) for (let i = 0; i < kx; i++) for (let j = 0; j < ky; j++) out.add(`${x * kx + i},${y * ky + j}`); return [...out].map((k) => k.split(',').map(Number)); };

// ------------------------------------------------------------ données
// Bâtonnets groupés par 5 (le 5e barre les 4 autres).
export function batonnets(n) {
  let s = '', x = 2;
  for (let g = 0; g < Math.ceil(n / 5); g++) {
    const k = Math.min(5, n - g * 5);
    for (let i = 0; i < Math.min(k, 4); i++) s += `<line x1="${x + i * 7}" y1="3" x2="${x + i * 7}" y2="25" class="bat"/>`;
    if (k === 5) s += `<line x1="${x - 3}" y1="22" x2="${x + 24}" y2="6" class="bat bat-5"/>`;
    x += 38;
  }
  return `<svg class="bats" viewBox="0 0 ${Math.max(x, 10)} 28" width="${Math.max(x, 10)}" height="28" role="img" aria-label="Des bâtonnets">${s}</svg>`;
}
// Diagramme à bandes horizontales : [[étiquette, valeur]], échelle (valeur d'un trait), max (en traits).
export function diagramme(donnees, { echelle = 1, traits = null } = {}) {
  const max = traits ?? Math.ceil(Math.max(...donnees.map((d) => d[1])) / echelle), u = Math.min(26, Math.floor(200 / max)), g = 92, H = 30;
  let s = '';
  for (let i = 0; i <= max; i++) s += `<line x1="${g + i * u}" y1="4" x2="${g + i * u}" y2="${8 + donnees.length * H}" class="dg-l"/><text x="${g + i * u}" y="${24 + donnees.length * H}" class="dg-n" text-anchor="middle">${i * echelle}</text>`;
  donnees.forEach(([nom, v], i) => { s += `<text x="${g - 6}" y="${8 + i * H + 19}" class="dg-t" text-anchor="end">${nom}</text><rect x="${g}" y="${8 + i * H + 5}" width="${f1((v / echelle) * u)}" height="${H - 12}" class="dg-b" data-v="${v}"/>`; });
  const w = g + max * u + 16;
  return `<svg class="g4 diag" viewBox="0 0 ${w} ${30 + donnees.length * H}" width="${w}" role="img" aria-label="Un diagramme à bandes">${s}</svg>`;
}
// Deux ensembles qui se croisent : objets = [{ forme, couleur, grand, zone: 'A' | 'B' | 'AB' | 'dehors' }].
export function venn(titreA, titreB, objets) {
  const z = (k) => objets.filter((o) => o.zone === k).map((o) => jeton(o)).join('');
  return `<span class="venn"><span class="v-cadre"><span class="v-a"><b>${titreA}</b></span><span class="v-b"><b>${titreB}</b></span><span class="v-z v-za">${z('A')}</span><span class="v-z v-zab">${z('AB')}</span><span class="v-z v-zb">${z('B')}</span></span><span class="v-dehors">${z('dehors') || '&nbsp;'}</span></span>`;
}
// Arbre à 3 critères : questions [q1, q2, q3] ; les 8 cases numérotées de 1 à 8 (oui à gauche, non à droite).
export function arbre(questions, { chemin = null } = {}) {
  const W = 320, Y = [18, 70, 122, 174], xs = (niv) => Array.from({ length: 2 ** niv }, (_, i) => ((i + 0.5) * W) / 2 ** niv);
  let s = '';
  for (let niv = 0; niv < 3; niv++) xs(niv).forEach((x, i) => {
    for (const [j, mot] of [[0, 'oui'], [1, 'non']]) {
      const x2 = xs(niv + 1)[2 * i + j], actif = !!chemin && i === chemin.slice(0, niv).reduce((a, v) => a * 2 + v, 0) && chemin[niv] === j;
      s += `<line x1="${x}" y1="${Y[niv] + 8}" x2="${x2}" y2="${Y[niv + 1] - 10}" class="ar-l${actif ? ' actif' : ''}"/>`;
      if (niv < 2) s += `<text x="${f1((x + x2) / 2 + (j ? 8 : -8))}" y="${(Y[niv] + Y[niv + 1]) / 2 + 2}" class="ar-m" text-anchor="${j ? 'start' : 'end'}">${mot}</text>`; // en bas, trop serré : même règle (oui à gauche)
    }
    s += `<text x="${x}" y="${Y[niv] + 4}" class="ar-q" text-anchor="middle">${questions[niv]}</text>`;
  });
  xs(3).forEach((x, i) => { s += `<rect x="${x - 14}" y="${Y[3] - 10}" width="28" height="26" rx="5" class="ar-f"/><text x="${x}" y="${Y[3] + 8}" class="ar-n" text-anchor="middle">${i + 1}</text>`; });
  return `<svg class="g4 arbre" viewBox="0 0 ${W} 205" width="${W}" role="img" aria-label="Un arbre à trois questions">${s}</svg>`;
}
// Rectangles (développement d'un pavé) : [[x, y, largeur, hauteur]] en unités ; c pixels par unité.
export function rectangles(liste, { c = 20 } = {}) {
  const x0 = Math.min(...liste.map((r) => r[0])), y0 = Math.min(...liste.map((r) => r[1]));
  const w = Math.max(...liste.map((r) => r[0] + r[2])) - x0, h = Math.max(...liste.map((r) => r[1] + r[3])) - y0;
  const s = liste.map(([x, y, a, b]) => `<rect x="${4 + (x - x0) * c}" y="${4 + (y - y0) * c}" width="${a * c}" height="${b * c}" class="pt-c"/>`).join('');
  return `<svg class="g4" viewBox="0 0 ${w * c + 8} ${h * c + 8}" width="${w * c + 8}" role="img" aria-label="Des rectangles collés">${s}</svg>`;
}
