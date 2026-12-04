// Dessins des « Exemples expliqués » (Mission Maths) : clé « annee/id » → un dessin (HTML ou SVG) par exemple, dans
// l'ordre des exemples (null = pas de dessin). Les dessins viennent des mêmes fonctions que les exercices.
// Les chemins d'images (absolus sur le disque au moment de la génération) sont rendus relatifs par maths.mjs.
import { grilleNC } from '../js/maths/dessins-p2.js';
import { diagramme } from '../js/maths/dessins-geo4.js';
import { objets, cadres, mains, barres, bande } from '../js/maths/dessins.js';
import { scene, figure, assemblage, solide, empreintes, jeton, ensembles, tableau2 } from '../js/maths/dessins-geo.js';
import { rubans, sabliers, argent, figure as figureM, partage, mesure, COULEURS } from '../js/maths/dessins-mesures.js';

const BASE = new URL('../assets/emoji/', import.meta.url).href;
const img = (code, t = 34) => `<img src="${BASE}${code}.webp" alt="" width="${t}" height="${t}">`;
const groupe = (titre, codes) => `<span class="ensemble"><b>${titre}</b><span>${codes.map((c) => img(c)).join('')}</span></span>`;
// Mise en page : plusieurs dessins côte à côte ; un dessin avec son titre au-dessus.
const cote = (...d) => `<span class="ex-cote">${d.join('')}</span>`;
const avec = (titre, d) => `<span class="ex-lot"><b>${titre}</b>${d}</span>`;
const fleche = (f = '→') => `<span class="ex-fl" aria-hidden="true">${f}</span>`;
// n images en rangées de 5 (paquet : images groupées par k, séparées).
const tas = (code, n, k = 5) => `<span class="ex-tas">${Array.from({ length: Math.ceil(n / k) }, (_, i) => `<span>${Array.from({ length: Math.min(k, n - i * k) }, () => img(code, 30)).join('')}</span>`).join('')}</span>`;
// Billes (disques) en rangées de 5, les b dernières barrées.
function billes(n, b = 0) {
  const R = 11, P = 28;
  const s = Array.from({ length: n }, (_, i) => {
    const x = 16 + (i % 5) * P, y = 16 + Math.floor(i / 5) * P;
    return `<circle cx="${x}" cy="${y}" r="${R}" fill="${COULEURS[1]}" stroke="var(--txt)" stroke-width="1.5"/>${i >= n - b ? `<path d="M${x - 13} ${y + 13} L${x + 13} ${y - 13}" stroke="#e0533f" stroke-width="4" stroke-linecap="round"/>` : ''}`;
  }).join('');
  const h = 4 + Math.ceil(n / 5) * P;
  return `<svg viewBox="0 0 ${5 * P + 6} ${h}" width="${5 * P + 6}" height="${h}" aria-hidden="true">${s}</svg>`;
}
// Balance avec deux images : penche 'g' (gauche plus lourd), 'd' ou '='.
function balanceImg(g, d, penche) {
  const a = penche === 'g' ? -12 : penche === 'd' ? 12 : 0, rad = (a * Math.PI) / 180, L = 90, cx = 130, cy = 40;
  const gx = cx - L * Math.cos(rad), gy = cy - L * Math.sin(rad), dx = cx + L * Math.cos(rad), dy = cy + L * Math.sin(rad);
  const plateau = (x, y, code) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 30}" class="bal-f"/><path d="M${x - 34} ${y + 30} h68 l-8 10 h-52 z" class="bal-p"/><image href="${BASE}${code}.webp" x="${x - 18}" y="${y - 6}" width="36" height="36"/>`;
  return `<svg class="balance" viewBox="0 0 260 150" width="260" height="150" aria-hidden="true"><path d="M${cx - 30} 145 h60 l-20 -16 h-20 z" class="bal-p"/><line x1="${cx}" y1="129" x2="${cx}" y2="${cy}" class="bal-f"/><line x1="${gx}" y1="${gy}" x2="${dx}" y2="${dy}" class="bal-b"/><circle cx="${cx}" cy="${cy}" r="5" class="bal-p"/>${plateau(gx, gy, g)}${plateau(dx, dy, d)}</svg>`;
}
// Une table vue de face, mesurée avec n mains posées bout à bout.
function tableMains(n) {
  const W = 34, l = n * W;
  const mainsH = Array.from({ length: n }, (_, i) => `<image href="${BASE}270b.webp" x="${10 + i * W}" y="2" width="${W}" height="${W}"/><text x="${10 + i * W + W / 2}" y="${W + 16}" class="nb-b">${i + 1}</text>`).join('');
  return `<svg viewBox="0 0 ${l + 20} 110" width="${l + 20}" height="110" aria-hidden="true">${mainsH}<rect x="10" y="56" width="${l}" height="10" class="meuble"/><rect x="18" y="66" width="8" height="40" class="meuble"/><rect x="${l - 6}" y="66" width="8" height="40" class="meuble"/></svg>`;
}
const V = '<b class="ex-v">✓</b>', X = '<b class="ex-x">✗</b>';
const animal = (code, nom) => `${img(code, 26)}<br>${nom}`;
const ENIGME = [animal('1f436', 'chien'), animal('1f431', 'chat'), animal('1f430', 'lapin')];
// Générateur au hasard reproductible (même dessin à chaque génération).
const graine = (x) => () => { x = (x + 0x6d2b79f5) | 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const sauts = (a, b) => Array.from({ length: Math.abs(b - a) }, (_, i) => (b > a ? [a + i, a + i + 1] : [a - i, a - i - 1]));

export default {
  // ------------------------------------------------------------------ P1
  'p1/additionner-soustraire-20': [cadres(7, 6), objets(15, 'pomme', { barres: 7 }), cadres(6, 5)],
  'p1/additions-10': [cadres(4, 6, { bVides: true }), bande(0, 10, { marque: [5, 7], sauts: sauts(5, 7) })],
  'p1/avancer-reculer-piste': [bande(1, 10, { marque: [5, 8], sauts: sauts(5, 8) }), bande(1, 10, { marque: [4, 6], sauts: [...sauts(4, 7), ...sauts(7, 6)] })],
  'p1/carre-rectangle-triangle-disque': [cote(img('1fa9f', 60), fleche(), figure('rectangle')), assemblage('rectangle-2carres')],
  'p1/comparer': [cote(avec('12', barres(1, 2)), avec('15', barres(1, 5))), cote(avec('9', barres(0, 9)), avec('11', barres(1, 1)))],
  'p1/compter-2-5': [tas('1f9e6', 4, 4), // une image = une paire
    cote(mains(10), mains(5))],
  'p1/compter-20': [objets(7, 'etoile', { disposition: 'vrac', rnd: graine(3) }), bande(26, 31, { marque: [30] })],
  'p1/contour-surface': [cote(img('26bd', 40), figureM('rectangle', 'contour')), figureM('rectangle', 'surface')],
  'p1/cube-pave-cylindre-boule': [cote(img('1f3b2', 50), fleche(), solide('cube')), cote(img('1f96b', 50), fleche(), solide('cylindre'))],
  'p1/decomposer-recomposer-nombres-20': [bande(1, 10, { marque: [4, 9], sauts: sauts(4, 9) }), objets(15, 'fleur', { disposition: 'paquets5' })],
  'p1/dizaines-unites-20': [barres(1, 4), barres(1, 9)],
  'p1/durees': [null, cote(avec('Léa', sabliers(2)), avec('Hugo', sabliers(4)))],
  'p1/enigmes-logiques': [
    tableau2(['Léa', 'Hugo', 'Zoé'], ENIGME, [['', X, ''], ['', X, ''], ['', V, '']]),
    tableau2(['Léa', 'Hugo', 'Zoé'], ENIGME, [[V, X, X], [X, X, V], [X, V, X]]),
  ],
  'p1/euro': [argent([10, 2, 1]), cote(avec('8 €', img('26bd', 44)), avec('6 €', img('1f4d8', 44))), cote(argent([10]), avec('7 €', img('1f94e', 44)))],
  'p1/faces-solides': [cote(solide('cube'), fleche(), empreintes('carre')), cote(empreintes('disque'), fleche('←'), solide('cylindre'))],
  'p1/lire-ecrire-nombres-20': [barres(1, 7), barres(2, 0)],
  'p1/mesurer-etalon': [tableMains(7), `<span class="ex-lot">${avec('En trombones : 8', mesure('trombone', 272, 8))}${avec('En crayons', mesure('crayon', 272, 2))}</span>`],
  'p1/moitie-quart': [partage('disque', 4), partage('disque', 4, [1, 2, 3])],
  'p1/plus-long-plus-lourd': [rubans([{ l: 6, x: 0, c: 0 }, { l: 8, x: 0, c: 1 }], { etiquettes: false }), balanceImg('1f34e', '1fab6', 'g')],
  'p1/problemes-addition-soustraction': [billes(9, 4), cote(tas('1f34e', 6), tas('1f350', 7))],
  'p1/quantites-coup-oeil': [mains(8), cadres(9)],
  'p1/ranger-placer-bande-numerique': [`<span class="ex-lot">${bande(5, 12, { marque: [6, 10] })}${bande(13, 20, { marque: [14, 19] })}</span>`, // la bande en deux morceaux (lisible sur téléphone)
    bande(13, 18, { marque: [16] })],
  'p1/situer': [scene('sur la table', '26bd'), cote(img('1f6dd', 50), avec('Léa', img('1f467', 40)), avec('Hugo', img('1f466', 40)), avec('Zoé', img('1f467', 40)))],
  'p1/soustractions-10': [bande(0, 10, { marque: [9, 7], sauts: sauts(9, 7) }), objets(10, 'pomme', { barres: 6 })],
  'p1/trier-classer': [
    `<span class="ensembles">${groupe('Fruits', ['1f34e', '1f34c', '1f350'])}${groupe('Pas fruit', ['1f955'])}</span>`,
    ensembles([["D'un côté", [{ forme: 'carre', couleur: 'rouge' }, { forme: 'disque', couleur: 'rouge' }]], ["De l'autre", [{ forme: 'carre', couleur: 'bleu' }, { forme: 'disque', couleur: 'bleu' }]]]),
  ],
  // ------------------------------------------------------------------ P2
  'p2/ensembles-arbre-tableau-diagramme': [
    `<span class="ensembles">${groupe('Groupe 1', ['1f34e', '1f353', '1f345'])}${groupe('Groupe 2', ['1f34c', '1f34b'])}</span>`,
    diagramme([['chat', 6], ['chien', 4], ['lapin', 2]]),
  ],
  'p2/reperer-dans-quadrillage': [
    // La maison en 2e colonne, 1re ligne ; l'étoile 2 cases à droite et 1 case au-dessus : 4e colonne, 2e ligne.
    grilleNC(5, 3, [[2, 1, '1f3e0'], [4, 2, '2b50']], { marque: [[3, 1], [4, 1]] }),
    grilleNC(5, 3, [], { marque: [[1, 2], [2, 2], [3, 2], [4, 2], [5, 2]] }),
  ],
};
