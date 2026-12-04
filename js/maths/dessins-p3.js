// Dessins de 3e primaire : plaques de 100, barres de 10 et cubes ; droite graduée jusqu'à 1 000 ; jetons en rangées.

import { espacer } from './lettres.js';
import { argent } from './dessins-mesures.js';

// Plaques (100), barres (10) et cubes (1). Les plaques sont des carrés quadrillés 10 × 10.
export function blocs(c, d, u, { t = 4.4 } = {}) {
  const P = 10 * t, E = 8;
  let s = '', x = 2;
  for (let i = 0; i < c; i++) {
    s += `<rect x="${x}" y="2" width="${P}" height="${P}" class="bl-p"/>`;
    for (let k = 1; k < 10; k++) s += `<line x1="${x + k * t}" y1="2" x2="${x + k * t}" y2="${2 + P}" class="bl-q"/><line x1="${x}" y1="${2 + k * t}" x2="${x + P}" y2="${2 + k * t}" class="bl-q"/>`;
    x += P + E;
  }
  if (c && (d || u)) x += 4;
  for (let i = 0; i < d; i++) {
    s += `<rect x="${x}" y="2" width="${t}" height="${P}" class="bl-d"/>`;
    for (let k = 1; k < 10; k++) s += `<line x1="${x}" y1="${2 + k * t}" x2="${x + t}" y2="${2 + k * t}" class="bl-q"/>`;
    x += t + 5;
  }
  if (d && u) x += 6;
  for (let i = 0; i < u; i++) s += `<rect x="${x + (i % 3) * (t + 4)}" y="${2 + P - t - Math.floor(i / 3) * (t + 4)}" width="${t}" height="${t}" class="bl-u"/>`;
  const w = x + (u ? Math.min(u, 3) * (t + 4) : 0) + 2;
  return `<svg class="blocs" viewBox="0 0 ${w} ${P + 4}" width="${Math.round(w * 1.8)}" height="${Math.round((P + 4) * 1.8)}" role="img" aria-label="${c} plaque${c > 1 ? 's' : ''} de 100, ${d} barre${d > 1 ? 's' : ''} de 10 et ${u} cube${u > 1 ? 's' : ''}">${s}</svg>`;
}

// Droite graduée de « de » à « a », un trait tous les « pas » ; « ecrits » : valeurs écrites ; « fleche » : valeur montrée ;
// « cache » : valeurs remplacées par « ? » ; « points » : { lettre: valeur }.
export function droite(de, a, pas, { ecrits = [de, a], fleche = null, cache = [], points = {} } = {}) {
  const n = Math.round((a - de) / pas), W = Math.min(34, Math.floor(320 / n)), x = (v) => 14 + ((v - de) / pas) * W;
  let s = `<line x1="${x(de) - 6}" y1="40" x2="${x(a) + 10}" y2="40" class="dr-l"/><path d="M${x(a) + 10} 35 l8 5 l-8 5 z" class="dr-p"/>`;
  for (let i = 0; i <= n; i++) {
    const v = de + i * pas, grand = ecrits.includes(v) || cache.includes(v);
    s += `<line x1="${x(v)}" y1="${grand ? 31 : 34}" x2="${x(v)}" y2="${grand ? 49 : 46}" class="dr-t"/>`;
    if (grand) s += `<text x="${x(v)}" y="66" class="dr-n" text-anchor="middle">${cache.includes(v) ? '?' : espacer(v)}</text>`;
  }
  if (fleche !== null) s += `<path d="M${x(fleche)} 28 l-6 -12 h12 z" class="dr-f"/>`;
  for (const [l, v] of Object.entries(points)) s += `<circle cx="${x(v)}" cy="40" r="5" class="dr-f"/><text x="${x(v)}" y="20" class="dr-n" text-anchor="middle">${l}</text>`;
  const w = x(a) + 26;
  return `<svg class="droite3" viewBox="0 0 ${w} 74" width="${w}" role="img" aria-label="Une droite graduée de ${de} à ${a}">${s}</svg>`;
}

// n jetons rangés en rangées de k (la dernière rangée, incomplète, est colorée autrement).
export function rangees(n, k) {
  const C = 18, E = 6, lignes = Math.ceil(n / k);
  let s = '';
  for (let i = 0; i < n; i++) {
    const l = Math.floor(i / k), c = i % k, incomplete = l === lignes - 1 && n % k;
    s += `<circle cx="${4 + C / 2 + c * (C + E)}" cy="${4 + C / 2 + l * (C + E)}" r="${C / 2}" class="${incomplete ? 'jt-r' : 'jt'}"/>`;
  }
  const w = 8 + k * (C + E), h = 8 + lignes * (C + E);
  return `<svg class="rangees" viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="${n} jetons en rangées de ${k}">${s}</svg>`;
}

// ============================================================ 3e primaire : grandeurs, géométrie
// Pièces et billets en centimes : 1 c à 50 c (pièces cuivre ou dorées), 1 € et 2 € (pièces), 5 € et plus (billets).
export function monnaie(liste) {
  return `<span class="argent" role="img" aria-label="Des pièces et des billets">${liste.map((c) => (c < 100
    ? `<svg class="piece" viewBox="0 0 60 60" width="${c >= 10 ? 44 : 38}" height="${c >= 10 ? 44 : 38}"><circle cx="30" cy="30" r="28" class="${c >= 10 ? 'p-or' : 'p-cu'}"/><text x="30" y="37" class="p-t">${c} c</text></svg>`
    : argent([c / 100]).replace(/^<span[^>]*>|<\/span>$/g, ''))).join('')}</span>`;
}
// Cône vu de biais : base en ellipse (moitié arrière en pointillés), pointe en haut.
export const cone = () => `<svg class="g4 solide5" viewBox="0 0 140 120" width="130" role="img" aria-label="un cône"><path d="M20 95 L70 12 L120 95" class="s5-f"/><path d="M20 95 A50 14 0 0 0 120 95" class="s5-a"/><path d="M20 95 A50 14 0 0 1 120 95" class="s5-c"/><path d="M20 95 L70 12 L120 95" fill="none" class="s5-a"/></svg>`;
