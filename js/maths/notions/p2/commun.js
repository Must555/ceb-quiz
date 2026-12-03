// Outils communs aux exercices de 2e primaire (nombres et calculs jusqu'à 100).
// Mêmes réponses qu'en P1 : un nombre tapé sur le pavé, ou une proposition touchée (texte ou dessin { v, html }).
import { melanger } from '../../outils.js';
import { enLettres } from '../../lettres.js';

export { estJuste, dessin, choixDessin, situation, qte, combienDe, COLLECTION } from '../p1/commun.js';
export const LIMITE = 100; // référentiel, p. 43-46 : nombres et résultats jusqu'à 100

// Propositions : la bonne + des voisins plausibles (uniques, entre min et max), mélangées.
export function propositions(rnd, bonne, candidats, { n = 3, min = 0, max = LIMITE } = {}) {
  const autres = [...new Set(candidats.filter((c) => c !== bonne && c >= min && c <= max))];
  return melanger([bonne, ...melanger(autres, rnd).slice(0, n - 1)], rnd).map(String);
}
export const nom = (n) => enLettres(n);
export const DU = (d, u) => `${d} dizaine${d > 1 ? 's' : ''} et ${u} unité${u > 1 ? 's' : ''}`;
// Morceau du tableau des nombres (10 colonnes) : de la ligne l0 à l1 (0 = 1…10), colonnes c0…c1 ;
// cache : nombres remplacés par « ? » (le premier) ou vides ; marque : cases colorées.
export function tableau(l0, l1, c0, c1, { cache = [], vides = [], marque = [] } = {}) {
  const W = 40;
  let s = '';
  for (let l = l0; l <= l1; l++) for (let c = c0; c <= c1; c++) {
    const v = l * 10 + c + 1, x = 2 + (c - c0) * W, y = 2 + (l - l0) * W, q = cache.includes(v), vi = vides.includes(v);
    s += `<rect x="${x}" y="${y}" width="${W}" height="${W}" class="case-b${marque.includes(v) ? ' marque' : ''}${q ? ' cache' : ''}"/>`;
    if (!vi) s += `<text x="${x + W / 2}" y="${y + W / 2 + 6}" class="nb-b">${q ? '?' : v}</text>`;
  }
  const w = (c1 - c0 + 1) * W + 4, h = (l1 - l0 + 1) * W + 4;
  return `<svg class="bande tab100" viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="Un morceau du tableau des nombres">${s}</svg>`;
}
