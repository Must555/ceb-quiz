// Dessins des « Exemples expliqués » (Mission Maths) : clé « annee/id » → un dessin (HTML ou SVG) par exemple, dans
// l'ordre des exemples (null = pas de dessin). Les dessins viennent des mêmes fonctions que les exercices.
// Les chemins d'images (absolus sur le disque au moment de la génération) sont rendus relatifs par maths.mjs.
import { grilleNC, latte, balanceKg, bouteilles, formeAxe, rectCarreaux, arbre2 } from '../js/maths/dessins-p2.js';
import { horloge, ecran, rectangleQuadrille, quadrillage, polygone, cubes, barreFraction, disqueFraction } from '../js/maths/dessins-p4.js';
import { tableau as numeration } from '../js/maths/outils.js';
import { parallelogramme, carre100, echelleLineaire, chronometre, cercle, deuxDroites, solide5, cubes as cubes5, rosace, venn3, circulaire, grapheFleche } from '../js/maths/dessins-p5.js';
import { rangees, blocs, droite, monnaie } from '../js/maths/dessins-p3.js';
import { tableau } from '../js/maths/notions/p2/commun.js';
import { diagramme, plan, polygone4, forme, dessinForme, patron, grilleMotifs, batonnets } from '../js/maths/dessins-geo4.js';
import { objets, cadres, mains, barres, bande } from '../js/maths/dessins.js';
import { scene, figure, assemblage, solide, empreintes, jeton, ensembles, tableau2 } from '../js/maths/dessins-geo.js';
import { rubans, sabliers, argent, figure as figureM, partage, mesure, COULEURS } from '../js/maths/dessins-mesures.js';
import { triangle as triangle6 } from '../js/maths/notions/p6/aire-triangle.js';
import { losange as losange6, trapeze as trapeze6 } from '../js/maths/notions/p6/aire-losange-trapeze.js';
import { pave as pave6 } from '../js/maths/notions/p6/volume-cube-pave.js';
import { polyReg, solideN, construction, arbre6, circulaire6 } from '../js/maths/dessins-p6geo.js';
import { bandesVerticales } from '../js/maths/dessins-p5.js';
import { MOTIFS, retourner } from '../js/maths/dessins-geo4.js';

const BASE = new URL('../assets/emoji/', import.meta.url).href;
const img = (code, t = 34) => `<img src="${BASE}${code}.webp" alt="" width="${t}" height="${t}">`;
const groupe = (titre, codes) => `<span class="ensemble"><b>${titre}</b><span>${codes.map((c) => img(c)).join('')}</span></span>`;
// Mise en page : plusieurs dessins côte à côte ; un dessin avec son titre au-dessus.
const cote = (...d) => `<span class="ex-cote">${d.join('')}</span>`;
const petits = (...d) => `<span class="ex-cote ex-petits">${d.join('')}</span>`; // dessins réduits côte à côte (horloges)
const avec = (titre, d) => `<span class="ex-lot"><b>${titre}</b>${d}</span>`;
// Dessins l'un sous l'autre, avec un signe entre eux (pour les dessins larges : lisible sur téléphone).
// Une case à 3 cases au-dessus d'un axe horizontal, et son image (P6).
const axeH = () => { const c = 20; let t = ''; for (let i = 0; i <= 5; i++) t += `<line x1="${4 + i * c}" y1="4" x2="${4 + i * c}" y2="${4 + 6 * c}" class="pl-l"/>`; for (let j = 0; j <= 6; j++) t += `<line x1="4" y1="${4 + j * c}" x2="${4 + 5 * c}" y2="${4 + j * c}" class="pl-l"/>`; t = `<rect x="${4 + 2 * c}" y="4" width="${c}" height="${c}" class="m-bleu"/><rect x="${4 + 2 * c}" y="${4 + 5 * c}" width="${c}" height="${c}" class="m-orange"/>${t}<line x1="0" y1="${4 + 3 * c}" x2="${8 + 5 * c}" y2="${4 + 3 * c}" class="pl-axe"/>`; return `<svg class="g4" viewBox="0 0 ${8 + 5 * c} ${8 + 6 * c}" width="${8 + 5 * c}" role="img" aria-label="Une case et son image de l'autre côté de l'axe">${t}</svg>`; };
const pile = (signe, ...d) => `<span class="ex-lot">${d.join(`<span class="ex-fl" aria-hidden="true">${signe}</span>`)}</span>`;
const fleche = (f = '→') => `<span class="ex-fl" aria-hidden="true">${f}</span>`;
// n images en rangées de 5 (paquet : images groupées par k, séparées).
const tas = (code, n, k = 5, cls = '') => `<span class="ex-tas${cls ? ` ${cls}` : ''}">${Array.from({ length: Math.ceil(n / k) }, (_, i) => `<span>${Array.from({ length: Math.min(k, n - i * k) }, () => img(code, 30)).join('')}</span>`).join('')}</span>`;
// Billes (disques) en rangées de 5, les b dernières barrées.
function billes(n, b = 0, couleur = COULEURS[1]) {
  const R = 11, P = 28;
  const s = Array.from({ length: n }, (_, i) => {
    const x = 16 + (i % 5) * P, y = 16 + Math.floor(i / 5) * P;
    return `<circle cx="${x}" cy="${y}" r="${R}" fill="${couleur}" stroke="var(--txt)" stroke-width="1.5"/>${i >= n - b ? `<path d="M${x - 13} ${y + 13} L${x + 13} ${y - 13}" stroke="#e0533f" stroke-width="4" stroke-linecap="round"/>` : ''}`;
  }).join('');
  const h = 4 + Math.ceil(n / 5) * P;
  return `<svg viewBox="0 0 ${5 * P + 6} ${h}" width="${5 * P + 6}" height="${h}" aria-hidden="true">${s}</svg>`;
}
// Images en rangées de 5, les b dernières barrées.
const tasBarre = (code, n, b) => `<span class="ex-tas">${Array.from({ length: Math.ceil(n / 5) }, (_, i) => `<span>${Array.from({ length: Math.min(5, n - i * 5) }, (_, j) => `<span class="ex-img${i * 5 + j >= n - b ? ' ex-barre' : ''}">${img(code, 30)}</span>`).join('')}</span>`).join('')}</span>`;
// Jetons groupés par 2 (paires) ; le dernier seul si n est impair.
function paires(n) {
  const R = 10, s = Array.from({ length: n }, (_, i) => { const x = 14 + Math.floor(i / 2) * 56 + (i % 2) * 24; return `<circle cx="${x}" cy="16" r="${R}" fill="${COULEURS[i === n - 1 && n % 2 ? 0 : 1]}" stroke="var(--txt)" stroke-width="1.5"/>`; }).join('');
  const w = 8 + Math.ceil(n / 2) * 56;
  return `<svg viewBox="0 0 ${w} 32" width="${w}" height="32" aria-hidden="true">${s}</svg>`;
}
// Bandes de longueurs comparées, avec leur nom à gauche, au même départ : [[nom, longueur (u), couleur]].
function bandesNommees(liste, U = 26) {
  const s = liste.map(([nom, l, c], i) => `<text x="0" y="${20 + i * 34}" class="ex-nom">${nom}</text><rect x="70" y="${4 + i * 34}" width="${l * U}" height="22" rx="5" fill="${COULEURS[c]}"/>`).join('');
  const w = 76 + Math.max(...liste.map((x) => x[1])) * U;
  return `<svg viewBox="0 0 ${w} ${liste.length * 34}" width="${w}" aria-hidden="true"><line x1="70" y1="0" x2="70" y2="${liste.length * 34}" stroke="var(--txt)" stroke-dasharray="3 3"/>${s}</svg>`;
}
// Opération posée, lignes [signe, texte, trait au-dessus ?] alignées à droite ; sur : petits chiffres rouges au-dessus
// de la 1re ligne (retenues ou chiffres après l'emprunt) ; raye : colonnes de la 1re ligne barrées (emprunt).
function poseeN(lignes, { sur = [], raye = [] } = {}) {
  const n = Math.max(...lignes.map((l) => String(l[1]).length));
  const ligne = (cells, cls = '') => `<tr${cls ? ` class="${cls}"` : ''}>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`;
  const s = Array.from({ length: n }, (_, i) => sur[i - (n - sur.length)] ?? '');
  const corps = lignes.map(([signe, t, trait], k) => {
    const cols = String(t).padStart(n, ' ').split('').map((c, i) => (k === 0 && raye.includes(i - (n - String(t).length)) ? `<span class="ex-raye">${c}</span>` : c));
    return ligne([signe, ...cols], trait ? 't' : '');
  }).join('');
  return `<table class="ex-pose" aria-hidden="true">${sur.length ? ligne(['', ...s], 'r') : ''}${corps}</table>`;
}
const posee = (haut, bas, signe, res, o = {}) => poseeN([['', haut], [signe, bas], ['', res, true]], { sur: o.sur ?? [''], raye: o.raye });
// Division posée en potence : étapes de gauche [signe, texte, trait ?], diviseur, quotient.
const potence = (gauche, diviseur, quotient) => `<span class="ex-potence">${poseeN(gauche)}<span class="ex-div"><b>${diviseur}</b><b>${quotient}</b></span></span>`;
// Droite graduée de nombres décimaux : de, a, pas ; écrits ; cachés (« ? ») ; flèche.
function droiteDec(de, a, pas, { ecrits = [de, a], cache = [], fleche = null } = {}) {
  const n = Math.round((a - de) / pas), W = Math.min(40, Math.floor(320 / n)), x = (v) => 24 + Math.round(((v - de) / pas) * W);
  const egal = (u, v) => Math.abs(u - v) < pas / 2, ecrit = (v) => String(Math.round(v * 1000) / 1000).replace('.', ',');
  let s = `<line x1="${x(de) - 6}" y1="40" x2="${x(a) + 10}" y2="40" class="dr-l"/><path d="M${x(a) + 10} 35 l8 5 l-8 5 z" class="dr-p"/>`;
  for (let i = 0; i <= n; i++) {
    const v = de + i * pas, c = cache.some((u) => egal(u, v)), e = ecrits.some((u) => egal(u, v));
    s += `<line x1="${x(v)}" y1="${e || c ? 31 : 34}" x2="${x(v)}" y2="${e || c ? 49 : 46}" class="dr-t"/>`;
    if (e || c) s += `<text x="${x(v)}" y="66" class="dr-n" text-anchor="middle">${c ? '?' : ecrit(v)}</text>`;
  }
  if (fleche !== null) s += `<path d="M${x(fleche)} 28 l-6 -12 h12 z" class="dr-f"/>`;
  const w = x(a) + 30;
  return `<svg class="droite3" viewBox="0 0 ${w} 74" width="${w}" aria-hidden="true">${s}</svg>`;
}
// Deux segments parallèles nommés [EF] et [GH].
const segmentsParalleles = () => `<svg class="g4" viewBox="0 0 220 110" width="220" aria-hidden="true"><line x1="30" y1="30" x2="190" y2="20" class="g4-rouge"/><line x1="30" y1="85" x2="190" y2="75" class="g4-rouge"/>${[['E', 22, 34], ['F', 198, 22], ['G', 22, 92], ['H', 198, 80]].map(([l, x, y]) => `<text x="${x}" y="${y}" class="g4-lettre" text-anchor="middle">${l}</text>`).join('')}</svg>`;
// Pavé de cubes L × l × h pour cubes() de P5 ([x, y, z], y vers le haut).
const pave = (L, l, h) => { const out = []; for (let y = 0; y < h; y++) for (let z = l - 1; z >= 0; z--) for (let x = 0; x < L; x++) out.push([x, y, z]); return out; };
// Drapeau sur son mât : sens 1 = flotte vers la droite, -1 = vers la gauche (vu dans un miroir).
const drapeau = (sens = 1) => `<svg viewBox="0 0 60 70" width="48" height="56" aria-hidden="true"><g transform="${sens < 0 ? 'translate(60 0) scale(-1 1)' : ''}"><line x1="12" y1="4" x2="12" y2="66" stroke="var(--txt)" stroke-width="3"/><path d="M13 6 h34 l-8 10 l8 10 h-34 z" fill="#e0533f" stroke="var(--txt)" stroke-width="1.5"/></g></svg>`;
// Disques posés les uns contre les autres : il reste des trous entre eux.
function pavageDisques() {
  let s = '';
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) s += `<circle cx="${22 + i * 40}" cy="${22 + j * 40}" r="20" fill="#7fb8f0" stroke="var(--txt)" stroke-width="1.5"/>`;
  return `<svg viewBox="0 0 204 124" width="204" height="124" aria-hidden="true"><rect x="2" y="2" width="200" height="120" fill="#f6c445"/>${s}</svg>`;
}
// Cases d'un rectangle L × l dans un quadrillage (départ x0, y0).
const rect = (L, l, x0 = 0, y0 = 0) => Array.from({ length: L * l }, (_, i) => [x0 + (i % L), y0 + Math.floor(i / L)]);
// Droite graduée avec de la place à gauche et à droite pour les grands nombres écrits.
const marge = (svg, m = 22) => svg.replace(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+)" width="(\d+(?:\.\d+)?)"/, (x, w, h, l) => `viewBox="-${m} 0 ${+w + 2 * m} ${h}" width="${+l + 2 * m}"`);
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
  'p2/acheter-100': [cote(avec('15 €', img('1f4d8', 44)), avec('32 €', img('1f3ae', 44))), cote(argent([50]), fleche(), avec('Prix : 20 €', img('1f4e6', 44)))],
  'p2/additionner-soustraire-100': [pile('+', barres(4, 6), barres(3, 2)), bande(44, 53, { marque: [52, 50, 45], sauts: [[52, 50], [50, 45]] })],
  'p2/comparer-ranger-encadrer': [cote(avec('58', barres(5, 8)), avec('85', barres(8, 5))), bande(37, 43, { marque: [39, 41], cache: [40] })],
  'p2/compter-2-5-10': [cote(mains(10), mains(10), mains(10)), barres(4, 3)],
  'p2/decomposer-nombres': [barres(5, 8), pile('+', avec('70', barres(7, 0)), avec('30', barres(3, 0)))],
  'p2/demi-quart-trois-quarts': [avec('En couleur : ce qui reste', partage('rectangle', 4, [1, 2, 3])), avec('En couleur : ce qui reste', partage('disque', 4, [3]))],
  'p2/devant-derriere-droite-gauche': [scene('sous la table', '26bd').replace('</svg>', `<image href="${BASE}1f408.webp" x="110" y="32" width="40" height="40"/></svg>`), // le chat sur la table
    bande(1, 10, { marque: [4, 7], sauts: sauts(4, 7) })],
  'p2/dizaines-unites': [barres(5, 3), barres(6, 0)],
  'p2/doubles-moities': [cote(cadres(8), cadres(8)), cote(cadres(7), cadres(7, 1))],
  'p2/egalites-operation-inverse': [cote(cadres(6, 4), fleche('='), rangees(10, 5)), null],
  'p2/enigmes-logiques': [
    tableau2(['Théo', 'Zoé'], [animal('1f431', 'chat'), animal('1f436', 'chien'), animal('1f430', 'lapin')], [['', '', X], ['', '', '']]),
    tableau2(['Théo', 'Zoé'], [animal('1f431', 'chat'), animal('1f436', 'chien'), animal('1f430', 'lapin')], [['', '', ''], [X, X, V]]),
  ],
  'p2/ensembles-arbre-tableau-diagramme': [
    `<span class="ensembles">${groupe('Groupe 1', ['1f34e', '1f353', '1f345'])}${groupe('Groupe 2', ['1f34c', '1f34b'])}</span>`,
    diagramme([['chat', 6], ['chien', 4], ['lapin', 2]]),
  ],
  'p2/reperer-dans-quadrillage': [
    // La maison en 2e colonne, 1re ligne ; l'étoile 2 cases à droite et 1 case au-dessus : 4e colonne, 2e ligne.
    grilleNC(5, 3, [[2, 1, '1f3e0'], [4, 2, '2b50']], { marque: [[3, 1], [4, 1]] }),
    grilleNC(5, 3, [], { marque: [[1, 2], [2, 2], [3, 2], [4, 2], [5, 2]] }),
  ],
  'p2/estimer-mesure': [latte(0, 15), null],
  'p2/figures': [figure('triangle'), figure('rectangle')],
  'p2/kilo-litre': [balanceKg(3, '='), bouteilles(5)],
  'p2/lire-heure': [horloge(8, 0), ecran(10, 15)],
  'p2/longueur-largeur-hauteur': [bandesNommees([['crayon', 6, 0], ['latte', 9, 1]]), balanceImg('1f34e', '1f352', 'g')],
  'p2/metre-centimetre': [latte(0, 14), null],
  'p2/multiplication': [tas('1f95a', 18, 6, 'ex-boites'), rangees(10, 5)],
  'p2/nombres-100': [barres(8, 6), barres(7, 5)],
  'p2/pair-impair': [paires(9), null],
  'p2/perimetre': [rectangleQuadrille(3, 3, { grille: false }), rectCarreaux(5, 2)],
  'p2/problemes': [pile('+', billes(25), billes(8, 0, COULEURS[2])), tasBarre('1f426', 20, 6)],
  'p2/secondes-minutes': [null, null],
  'p2/solides': [cote(img('1f3b2', 50), fleche(), solide('cube')), cote(img('1f96b', 50), fleche(), empreintes('disque'))],
  'p2/tableau-nombres-100': [tableau(3, 4, 4, 9, { marque: [37, 47] }), tableau(5, 5, 4, 9, { marque: [59] })],
  'p2/tables-2-5-10': [cote(mains(10), mains(10), mains(10), mains(5)), cote(...[1, 2, 3, 4].map(() => `<span class="ex-groupe">${barres(2, 0)}</span>`))],
  'p2/tables-addition': [cadres(7, 6), bande(8, 16, { marque: [9, 10, 15], sauts: [[9, 10], [10, 15]] })],
  'p2/tracer-latte': [formeAxe('coeur', 'v'), formeAxe('rectangle', 'h')],
  // ------------------------------------------------------------------ P3
  'p3/additions-soustractions-ecrites': [posee(456, 278, '+', 734, { sur: ['1', '1', ''] }), posee(700, 245, '−', 455, { sur: ['6', '9', '10'], raye: [0, 1, 2] })],
  'p3/calcul-mental': [null, cote(rangees(40, 10), fleche('+'), rangees(20, 5))],
  'p3/comparer-ranger-encadrer': [pile('', avec('706', blocs(7, 0, 6, { t: 3.4 })), avec('760', blocs(7, 6, 0, { t: 3.4 }))), droite(500, 600, 10, { ecrits: [500, 600], points: { 581: 581 } })],
  'p3/compter-10-20-25-50': [droite(375, 500, 25, { ecrits: [375, 400, 425], cache: [450, 475, 500] }), droite(0, 1000, 200, { ecrits: [0, 200, 400, 600, 800, 1000] })],
  'p3/decomposer-nombres-1000': [droite(600, 1000, 50, { ecrits: [650, 700, 1000] }), droite(0, 1000, 250, { ecrits: [0, 250, 500, 750, 1000] })],
  'p3/division-signe': [rangees(24, 6), rangees(30, 5)],
  'p3/double-moitie-quadruple-quart': [cote(...[1, 2, 3, 4].map(() => `<span class="ex-groupe">${blocs(0, 2, 5)}</span>`)), avec('200', partage('rectangle', 4, [0]))],
  'p3/droite-graduee-1000': [droite(500, 560, 10, { ecrits: [500], fleche: 530 }), droite(0, 200, 50, { ecrits: [0, 200] })],
  'p3/estimer-verifier-resoudre-problemes': [droite(100, 600, 100, { ecrits: [100, 200, 300, 400, 500, 600], points: { 315: 315 } }), posee(248, 263, '+', 511, { sur: ['1', '1', ''] })],
  'p3/multiples-diviseurs': [rangees(18, 6), rangees(14, 4)],
  'p3/multiplier-diviser-10-100': [null, null],
  'p3/nombres-1000': [blocs(6, 7, 2, { t: 3.4 }), blocs(4, 0, 9, { t: 3.4 })],
  'p3/parentheses-egalites-fausses-egalites': [null, null],
  'p3/suites-nombres': [droite(920, 990, 10, { ecrits: [960, 970, 980, 990], cache: [930, 940, 950] }), null],
  'p3/tables-3-4-6': [cote(rangees(18, 9), fleche('+'), rangees(18, 9)), rangees(42, 6)],
  // ------------------------------------------------------------------ P3
  'p3/additions-soustractions-ecrites': [posee(456, 278, '+', 734, { sur: ['1', '1', ''] }), posee(700, 245, '−', 455, { sur: ['6', '9', '10'], raye: [0, 1, 2] })],
  'p3/calcul-mental': [null, cote(rangees(40, 10), fleche('+'), rangees(20, 5))],
  'p3/comparer-ranger-encadrer': [pile('', avec('706', blocs(7, 0, 6, { t: 3.4 })), avec('760', blocs(7, 6, 0, { t: 3.4 }))), droite(500, 600, 10, { ecrits: [500, 600], points: { 581: 581 } })],
  'p3/compter-10-20-25-50': [droite(375, 500, 25, { ecrits: [375, 400, 425], cache: [450, 475, 500] }), droite(0, 1000, 200, { ecrits: [0, 200, 400, 600, 800, 1000] })],
  'p3/decomposer-nombres-1000': [droite(600, 1000, 50, { ecrits: [650, 700, 1000] }), droite(0, 1000, 250, { ecrits: [0, 250, 500, 750, 1000] })],
  'p3/division-signe': [rangees(24, 6), rangees(30, 5)],
  'p3/double-moitie-quadruple-quart': [cote(...[1, 2, 3, 4].map(() => `<span class="ex-groupe">${blocs(0, 2, 5)}</span>`)), avec('200', partage('rectangle', 4, [0]))],
  'p3/droite-graduee-1000': [droite(500, 560, 10, { ecrits: [500], fleche: 530 }), droite(0, 200, 50, { ecrits: [0, 200] })],
  'p3/estimer-verifier-resoudre-problemes': [droite(100, 600, 100, { ecrits: [100, 200, 300, 400, 500, 600], points: { 315: 315 } }), posee(248, 263, '+', 511, { sur: ['1', '1', ''] })],
  'p3/multiples-diviseurs': [rangees(18, 6), rangees(14, 4)],
  'p3/multiplier-diviser-10-100': [null, null],
  'p3/nombres-1000': [blocs(6, 7, 2, { t: 3.4 }), blocs(4, 0, 9, { t: 3.4 })],
  'p3/parentheses-egalites-fausses-egalites': [null, null],
  'p3/suites-nombres': [droite(920, 990, 10, { ecrits: [960, 970, 980, 990], cache: [930, 940, 950] }), null],
  'p3/tables-3-4-6': [cote(rangees(18, 9), fleche('+'), rangees(18, 9)), rangees(42, 6)],
  // ------------------------------------------------------------------ P4
  'p4/achats': [cote(avec('8 €', img('1f4d8', 44)), fleche('+'), avec('moitié prix : 4 €', img('1f4d8', 44))), cote(avec('achat : 6 €', img('1f4d6', 44)), fleche(), avec('vente : 9 €', img('1f4d6', 44)))],
  'p4/additionner-fractions-multiplier-nombre': [disqueFraction(8, 5), pile('=', barreFraction(8, 6), barreFraction(4, 3))],
  'p4/agrandir-reduire-dans-quadrillage': [pile('× 2', quadrillage(rect(4, 2, 1, 1), [], { W: 6, H: 4 }), quadrillage(rect(8, 4, 1, 1), [], { W: 10, H: 6 })), pile(': 2', quadrillage(rect(6, 6, 1, 1), [], { W: 8, H: 8 }), quadrillage(rect(3, 3, 1, 1), [], { W: 5, H: 5 }))],
  'p4/aire-rectangle-carre': [rectangleQuadrille(7, 4), rectangleQuadrille(6, 6, { u: 'm' })],
  'p4/aire': [quadrillage([...rect(3, 3, 1, 1)], [[4, 1, 0], [4, 2, 3]], { W: 6, H: 5 }), null],
  'p4/angles-droits-aigus-obtus': [petits(avec('3 h', horloge(3, 0)), avec('2 h', horloge(2, 0)), avec('5 h', horloge(5, 0))), dessinForme('parallelogramme', { a: 5, b: 3, ang: 60 })],
  'p4/annees-decennies-siecles': [null, null],
  'p4/calcul-ecrit': [posee('345,6', '78,9', '+', '424,5', { sur: ['1', '1', '1', '', ''] }), posee(4005, 1278, '−', 2727, { sur: ['3', '9', '9', '15'], raye: [0, 1, 2, 3] }), posee(247, 4, '×', 988, { sur: ['1', '2', ''] })],
  'p4/calcul-mental': [null, null, null],
  'p4/capacites-masses': [null, null],
  'p4/comparer-ranger': [pile('', numeration(['DM', 'UM', 'C', 'D', 'U'], [4, 7, 3, 8, 5]), numeration(['DM', 'UM', 'C', 'D', 'U'], [4, 7, 3, 5, 8])), marge(droite(62700, 62800, 20, { ecrits: [62700, 62800], points: { '62 718': 62718 } })), droite(750, 1500, 250, { ecrits: [750, 1000, 1250], cache: [1500] })],
  'p4/decimaux': [numeration(['U', 'd', 'c'], ['3,', 2, 5]), numeration(['U', 'd', 'c'], ['6,', 0, 4]), numeration(['U', 'd', 'c'], ['0,', 3, 5])],
  'p4/decomposer': [numeration(['DM', 'UM', 'C', 'D', 'U'], [7, 0, 4, 0, 5]), numeration(['DM', 'UM', 'C', 'D', 'U'], [3, 0, 8, 0, 6]), numeration(['UM', 'C', 'D', 'U'], [3, 4, 0, 5])],
  'p4/developpements-cube-pave': [patron([[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]]), patron([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]])],
  'p4/egalites': [null, null, null],
  'p4/enigmes-logiques': [
    tableau2(['Hugo', 'Alice', 'Emma', 'Paul'], ['judo', 'tennis', 'danse', 'natation'], [[V, X, X, X], [X, '', '', ''], [X, '', '', ''], [X, '', '', '']]),
    tableau2(['Hugo', 'Alice', 'Emma', 'Paul'], ['judo', 'tennis', 'danse', 'natation'], [[V, X, X, X], [X, X, X, V], [X, '', '', X], [X, '', '', X]]),
  ],
  'p4/fractions': [disqueFraction(6, 5), barreFraction(5, 3)],
  'p4/frises-pavages': [cote(drapeau(1), drapeau(-1), drapeau(1), drapeau(-1), '<b class="ex-fl">?</b>'), pavageDisques()],
  'p4/glisser-retourner-pivoter': [cote(drapeau(1), fleche(), drapeau(-1)), grilleMotifs([], { W: 8, H: 2, axe: 4, points: [[2, 1], [6, 1]] })],
  'p4/hauteurs-medianes-diagonales-axes': [
    polygone4(forme('rectangle', { a: 5, b: 3 }).pts, { droits: [0, 1, 2, 3], traits: [[[2.5, 0], [2.5, 3], 'g4-axe'], [[0, 1.5], [5, 1.5], 'g4-axe'], [[0, 0], [5, 3], 'g4-rouge']] }),
    polygone4([[0, 0], [5, 0], [1.6, 3]], { traits: [[[1.6, 3], [1.6, 0], 'g4-rouge']], marques: [[[1.6, 0], [1.6, 3], [5, 0]]] }),
  ],
  'p4/heure-seconde': [petits(horloge(16, 10), fleche(), horloge(16, 50)), petits(horloge(10, 20), fleche(), horloge(10, 35))],
  'p4/longueurs-mm-km': [numeration(['km', 'hm', 'dam', 'm', 'dm', 'cm'], ['', '', '', 3, 0, 0]), numeration(['km', 'hm', 'dam', 'm'], [2, 5, 0, 0])],
  'p4/mesures-decimaux': [numeration(['m', 'dm', 'cm'], ['1,', 3, 5]), numeration(['l', 'dl', 'cl'], ['0,', 2, 0])],
  'p4/nombres-100000': [numeration(['DM', 'UM', 'C', 'D', 'U'], [7, 0, 4, 0, 5]), numeration(['DM', 'UM', 'C', 'D', 'U'], [8, 0, 6, 1, 2]), numeration(['DM', 'UM', 'C', 'D', 'U'], [1, 2, 0, 0, 9])],
  'p4/paralleles-perpendiculaires': [dessinForme('rectangle', { a: 5, b: 3 }, { lettres: ['D', 'C', 'B', 'A'] }), null],
  'p4/parallelogramme-losange': [dessinForme('losange', { a: 5, b: 3.4 }), dessinForme('parallelogramme', { a: 6, b: 3, ang: 60 })],
  'p4/perimetre-polygone': [polygone(['6 cm', '4 cm', '5 cm'], [6, 4, 5]), polygone(['7 cm', '8 cm', '?'], [7, 8, 5])],
  'p4/poser-question-recolter-donnees': [null, batonnets(8)],
  'p4/reperer-plan-code': [plan({ D2: 'ecole' }, { W: 5, H: 4 }), plan({ A1: 'maison' }, { W: 5, H: 4, chemin: ['A1', 'D1', 'D3'] })],
  'p4/tableaux-proportionnalite': [tableau2(['Prix (€)'], ['1', '3', '5'], [['2', '6', '10']], { coin: 'Masse (kg)' }), tableau2(['Œufs'], ['4', '12'], [['1', '3']], { coin: 'Crêpes' })],
  'p4/tables-7-8-9': [cote(rangees(24, 6), fleche('+'), rangees(24, 6)), rangees(63, 7), rangees(72, 9)],
  'p4/trier-trois-criteres': [null, diagramme([['vélo', 6], ['à pied', 8], ['voiture', 4]], { echelle: 2 })],
  'p4/volume': [cubes([[3, 3, 3, 3, 3], [3, 3, 3, 3, 3]]), cubes([[4]])],
  // ------------------------------------------------------------------ P5
  'p5/achats': [avec('60 € en 10 parts : 10 % = 6 €', barreFraction(10, 2)), cote(...['8 €', '10 €', '12 €'].map((p) => avec(p, img('1f455', 44))))],
  'p5/additions-soustractions-decimaux': [poseeN([['', '12,500'], ['+', '3,075'], ['+', '0,460'], ['', '16,035', true]], { sur: ['', '1', '', '1', '', ''] }), posee('8,00', '2,35', '−', '5,65', { sur: ['7', '', '9', '10'], raye: [0, 2, 3] })],
  'p5/aires': [cote(...[1, 2, 3].map(() => carre100(100, { taille: 9 }))), null],
  'p5/calcul-mental': [null, null],
  'p5/cercle': [cercle({ traits: [[[-1, 0], [1, 0], 'g4-rouge'], [[0, 0], [0.7, 0.71], 'g4-axe']] }), cercle({ traits: [[[0, 0], [1, 0], 'g4-rouge']] })],
  'p5/comparer-encadrer-dixieme': [pile('', numeration(['U', 'd', 'c'], ['3,', 4, 5]), numeration(['U', 'd', 'c'], ['3,', 5, ''])), droiteDec(8.7, 8.8, 0.01, { ecrits: [8.7, 8.8], fleche: 8.72 })],
  'p5/compter-dixiemes': [droiteDec(1, 2.25, 0.25, { ecrits: [1, 1.25, 1.5, 1.75], cache: [2] }), droiteDec(0, 1, 0.2, { ecrits: [0, 0.2, 0.4, 0.6, 0.8, 1] })],
  'p5/decimaux-millieme': [numeration(['U', 'd', 'c', 'm'], ['7,', 3, 0, 8]), droiteDec(2.4, 2.5, 0.01, { fleche: 2.43 })],
  'p5/division-ecrite': [tableau2(['800 : 4', '40 : 4', '8 : 4', 'J\'additionne'], ['Résultat'], [['200'], ['10'], ['2'], ['200 + 10 + 2 = 212']]), tableau2(['1er paquet', '2e paquet', '3e paquet', 'À la fin'], ['Dans le coffre', 'Pour chaque pirate'], [['857 − 600 = 257', '100'], ['257 − 240 = 17', '40'], ['17 − 12 = 5', '2'], ['reste 5', '100 + 40 + 2 = 142']]), potence([['', '857'], ['−', '6  '], ['', '25 ', true], ['−', '24 '], ['', ' 17', true], ['−', ' 12'], ['', '  5', true]], 6, 142) /* espaces : chaque étape sous son chiffre */, posee(142, 6, '×', 852)],
  'p5/durees': [petits(horloge(14, 50), fleche(), horloge(15, 15)), petits(horloge(18, 40), fleche(), horloge(19, 25))],
  'p5/eau': [null, null],
  'p5/echelles-cartes': [null, echelleLineaire('5 km', 7)],
  'p5/enigmes-logiques': [
    tableau2(['Hugo', 'Lucie', 'Emma'], ['guitare', 'violon', 'flute', 'batterie', 'piano'], [[V, X, X, X, X], [X, '', '', '', ''], [X, '', '', '', '']]),
    tableau2(['Hugo', 'Lucie', 'Emma'], ['guitare', 'violon', 'flute', 'batterie', 'piano'], [[V, X, X, X, X], [X, X, X, X, V], [X, '', '', '', X]]),
  ],
  'p5/estimer-calculatrice': [null, null],
  'p5/fraction-decimal-pourcentage': [carre100(40), cote(avec('0,3 = 30 %', carre100(30, { taille: 12 })), avec('1/4 = 25 %', carre100(25, { taille: 12 })))],
  'p5/fractions-plus-grandes-1': [petits(disqueFraction(4, 4), disqueFraction(4, 4), disqueFraction(4, 1)), petits(disqueFraction(4, 3), fleche('+'), disqueFraction(4, 3))],
  'p5/frises-pavages-rosaces': [rosace(6), pavageDisques()],
  'p5/millenaire': [null, cote(avec('Léa', chronometre(982)), avec('Hugo', chronometre(1005)))],
  'p5/multiplication-ecrite': [poseeN([['', '58'], ['×', '34'], ['', '232', true], ['+', '1740'], ['', '1972', true]]), null],
  'p5/nombres-million': [numeration(['CM', 'DM', 'UM', 'C', 'D', 'U'], [6, 0, 7, 0, 4, 0]), numeration(['CM', 'DM', 'UM', 'C', 'D', 'U'], [3, 5, 2, 4, 0, 6])],
  'p5/notations': [deuxDroites('perpendiculaires'), segmentsParalleles()],
  'p5/perimetre-polygone': [parallelogramme(8, 5, 3.32, { cote: '6' }), cote(rectangleQuadrille(6, 4), rectangleQuadrille(12, 2))],
  'p5/plans-itineraires': [plan({ D2: 'piscine' }, { W: 5, H: 4 }), null],
  'p5/pourcentages': [carre100(25), carre100(20)],
  'p5/prefixes-conversions': [numeration(['kg', 'hg', 'dag', 'g'], [2, 5, 0, 0]), numeration(['l', 'dl', 'cl', 'ml'], ['0,', 8, 0, 0])],
  'p5/prismes-pyramides-developpements': [solide5('prisme-triangle'), solide5('pyramide-carree')],
  'p5/proportionnalite': [tableau2(['Prix (€)'], ['3', '1', '5'], [['6', '2', '10']], { coin: 'Masse (kg)' }), null],
  'p5/quadrilateres-trapeze': [polygone4([[0, 0], [5, 0], [3.8, 2.6], [1.2, 2.6]], { ticks: [0, 1, 0, 1] }), dessinForme('carre', { a: 3 })],
  'p5/reconnaitre-mouvement': [grilleMotifs([[[[1, 1]], 'm-bleu'], [[[6, 1]], 'm-orange']], { W: 8, H: 3, axe: 4 }), pile('× 2', quadrillage(rect(3, 2, 1, 1), [], { W: 5, H: 4 }), quadrillage(rect(6, 4, 1, 1), [], { W: 8, H: 6 }))],
  'p5/resoudre-problemes': [null, null],
  'p5/triangles-selon-angles-cotes': [dessinForme('triangle-rectangle', { a: 4, b: 4 }, { ticks: [1, 0, 1] }), null],
  'p5/trois-ensembles-croisent': [venn3(['Sport', 'Musique', 'Lecture'], { AB: 'Léa' }), circulaire([['vélo', 1], ['à pied', 2], ['voiture', 1]])],
  'p5/volume-boite': [cubes5(pave(6, 4, 3), { c: 22 }), null],
  'p5/volume': [cubes5(pave(3, 2, 2), { c: 30 }), cote(cubes5(pave(1, 1, 8), { c: 18 }), cubes5(pave(2, 2, 2), { c: 30 }))],
  // ------------------------------------------------------------------ P3 Grandeurs, Géométrie, Données
  'p3/longueurs': [numeration(['m', 'dm', 'cm'], [3, 0, 0]), bandesNommees([['2 m', 8, 1], ['150 cm', 6, 0]])],
  'p3/capacites-masses': [avec('4 verres de 25 cl = 1 l', barreFraction(4, 4)), bandesNommees([['750 g', 7.5, 0], ['1 kg', 10, 1]], 22)],
  'p3/euros-centimes': [cote(avec('2 € 50 c', monnaie([200, 50])), avec('1 € 20 c', monnaie([100, 20])), avec('80 c', monnaie([50, 20, 10]))), cote(monnaie([1000]), fleche(), avec('7 € 40 c', img('1f4d8', 44)))],
  'p3/lire-heure': [petits(horloge(4, 30)), petits(horloge(6, 45))],
  'p3/durees': [petits(horloge(2, 30), fleche(), horloge(3, 15)), petits(horloge(10, 15), fleche(), horloge(11, 0))],
  'p3/perimetre-rectangle-carre': [rectangleQuadrille(8, 3, { grille: false }), rectangleQuadrille(6, 6, { grille: false, etiquettes: ['?', '?'] })],
  'p3/aire-carreaux': [rectCarreaux(4, 3), cote(avec('5 sur 1', rectCarreaux(5, 1, 22)), avec('4 sur 2', rectCarreaux(4, 2, 22)))],
  'p3/tiers-sixiemes-huitiemes': [barreFraction(6, 5), avec('1 m = 100 cm', barreFraction(4, 1))],
  'p3/fractions-egales': [pile('=', barreFraction(6, 3), barreFraction(2, 1)), `<span class="ex-lot">${[1, 3, 5, 7].map((k) => barreFraction(8, k, { larg: 200 })).join('')}</span>`],
  'p3/graphes-fleches-tableaux': [grapheFleche([[2, 6], [4, 12], [5, 15]], '× 3'), tableau2(['Prix (€)'], ['1', '4'], [['3', '12']], { coin: 'Paquets' })],
  'p3/reperer-plan': [plan({}, { W: 5, H: 4, colorie: ['D3'] }), plan({}, { W: 5, H: 4, chemin: ['A1', 'C1', 'C2'] })],
  'p3/triangles': [dessinForme('isocele', { a: 3, b: 4.8 }), dessinForme('triangle-rectangle', { a: 5, b: 3 })],
  'p3/diagonales-medianes-carre-rectangle': [polygone4(forme('rectangle', { a: 5, b: 3 }).pts, { droits: [0, 1, 2, 3], traits: [[[0, 3], [5, 0], 'g4-rouge']] }), polygone4(forme('carre', { a: 4 }).pts, { ticks: [1, 1, 1, 1], droits: [0, 1, 2, 3], traits: [[[0, 0], [4, 4], 'g4-rouge'], [[4, 0], [0, 4], 'g4-rouge']], marques: [[[2, 2], [4, 4], [0, 4]]] })],
  'p3/cone-pyramide': [solide5('pyramide-carree'), patron([[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]])],
  'p3/glisser-retourner': [grilleMotifs([[[[1, 0], [2, 0], [1, 1], [1, 2]], 'm-bleu'], [[[4, 0], [5, 0], [4, 1], [4, 2]], 'm-orange']], { W: 8, H: 3 }), cote(drapeau(1), fleche(), drapeau(-1))],
  'p3/symetrie-dans-quadrillage': [grilleMotifs([[[[3, 1]], 'm-bleu'], [[[8, 1]], 'm-orange']], { W: 12, H: 3, axe: 6 }), grilleMotifs([[[[4, 0], [5, 0], [5, 1], [3, 2], [4, 2], [5, 2]], 'm-bleu'], [[[7, 0], [6, 0], [6, 1], [8, 2], [7, 2], [6, 2]], 'm-orange']], { W: 12, H: 3, axe: 6 })],
  'p3/trier-deux-criteres': [null, arbre2(['Est-il rouge ?', 'Est-il rond ?'])],
  'p3/enigmes-logiques': [
    tableau2(['Emma', 'Paul', 'Jules', 'Zoé'], ['foot', 'tennis', 'danse', 'natation'], [['', V, '', ''], ['', X, '', ''], ['', X, '', ''], ['', X, '', '']].map((l, i) => (i === 0 ? [X, V, X, X] : l))),
    tableau2(['Emma', 'Paul', 'Jules', 'Zoé'], ['foot', 'tennis', 'danse', 'natation'], [['', '', '', ''], [X, X, X, V], ['', '', '', ''], ['', '', '', '']]),
  ],
  // ------------------------------------------------------------ P6 Nombres et calculs
  'p6/grands-nombres-milliards': [numeration(['milliards', 'millions', 'mille', 'unités'], [7, 305, '000', '000']), numeration(['UMi', 'CM', 'DM', 'UM', 'C', 'D', 'U'], [2, 6, 8, 4, 0, 0, 0])],
  'p6/encadrer-centieme-millieme': [pile('', numeration(['U', 'd', 'c', 'm'], ['0,', 8, 0, 0]), numeration(['U', 'd', 'c', 'm'], ['0,', 7, 5, 0]), numeration(['U', 'd', 'c', 'm'], ['0,', 8, 0, 5]), numeration(['U', 'd', 'c', 'm'], ['0,', 0, 7, 8])), null],
  'p6/regularites-tables-suites': [tableau(0, 9, 0, 9, { marque: [9, 18, 27, 36, 45, 54, 63, 72, 81, 90] }), cote('3', fleche('× 2'), '6', fleche('× 2'), '12', fleche('× 2'), '24', fleche('× 2'), '<b>48</b>')],
  'p6/calcul-mental': [avec('5 pizzas, 4 quarts dans chacune', tas('1f355', 5, 5)), null],
  'p6/egalites-fausses-egalites': [null, null],
  'p6/additions-soustractions-millieme': [poseeN([['', ' 12,500'], ['+', '  3,075'], ['+', '140,260'], ['', '155,835', true]], { sur: ['', '', '', '', '1', '', ''] }), posee('30,000', '7,465', '−', '22,535', { sur: ['2', '9', '', '9', '9', '10'], raye: [0, 1, 3, 4, 5] })],
  'p6/multiplier-decimaux': [posee('1,35', '6', '×', '8,10'), posee('2,5', '0,8', '×', '2,00')],
  'p6/diviser': [potence([['', '93,0'], ['−', '90  '], ['', ' 3 0', true], ['−', ' 3 0'], ['', '   0', true]], 15, '6,2'), potence([['', '57,6'], ['−', '54  '], ['', ' 3 6', true], ['−', ' 3 6'], ['', '   0', true]], 18, '3,2')],
  'p6/estimer-calculatrice': [null, null],
  'p6/problemes-plusieurs-etapes': [null, null],
  // P6 · Grandeurs et mesures
  'p6/are-hectare-centiare': [null, numeration(['ha', 'a', 'ca'], ['', 4, 50])],
  'p6/volumes': [numeration(['m³', 'dm³', 'cm³'], ['', 2, 500]), null],
  'p6/toutes-conversions': [numeration(['km', 'hm', 'dam', 'm'], [3, 2, 5, 0]), numeration(['m²', 'dm²', 'cm²'], [4, 50, '00'])],
  'p6/durees-plus-heure': [petits(horloge(8, 45), fleche(), horloge(11, 20)), petits(horloge(14, 25), fleche(), horloge(16, 15))],
  'p6/aire-triangle': [triangle6(8, 5, 2), triangle6(6, 4, 0, { u: 'm' })],
  'p6/aire-losange-trapeze': [losange6(10, 6, 'cm'), trapeze6(9, 5, 4, 2, 'm')],
  'p6/volume-cube-pave': [pave6(5, 4, 3, 'cm'), pave6(6, 3, 4, 'dm')],
  'p6/meme-perimetre-aires-differentes': [cote(rectangleQuadrille(10, 2), rectangleQuadrille(7, 5)), rectangleQuadrille(10, 10, { u: 'm', grille: false })],
  'p6/calculer-pourcentage': [carre100(15), avec('70 % de 40 €', barreFraction(10, 7))],
  'p6/fractions-equivalentes': [pile('=', barreFraction(16, 12), barreFraction(4, 3)), pile('>', barreFraction(4, 3), barreFraction(10, 3))],
  'p6/calculer-fractions': [petits(disqueFraction(3, 1), fleche('+'), disqueFraction(6, 1), fleche('='), disqueFraction(6, 3)), avec('30 € en 5 parts', barreFraction(5, 2))],
  'p6/echelles-distances-carte': [echelleLineaire('2,5 km', 4), null],
  'p6/proportionnalite': [tableau2(['Prix (€)'], ['1', '4', '7'], [['2,50', '10', '<b>17,50</b>']], { coin: 'Cahiers' }), null],
  // P6 Géométrie et Données (05/12/2026)
  'p6/quadrillage-code-itineraires': [plan({}, { W: 6, H: 3, colorie: ['B2', 'C2', 'D2', 'E2'], chemin: ['B2', 'C2', 'D2', 'E2'], legende: false }), plan({}, { W: 6, H: 5, robot: 'D3', chemin: ['D5', 'D4', 'D3', 'E3', 'F3'], pion: '1f466', legende: false })],
  'p6/polygones-reguliers': [polyReg(8, { taille: 120 }), polyReg(5, { taille: 120 })],
  'p6/solides-prisme': [solideN(3, 'prisme'), solideN(4, 'pyramide')],
  'p6/tracer-latte-equerre-compas': [construction('carre', 3, { w: 220 }), construction('hexagone', 3, { w: 220 })],
  'p6/developpement-cube': [patron([[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 2]], { couleurs: { '1,0': '#f6a5a0', '2,2': '#f6a5a0' } }), null],
  'p6/glisser-retourner-pivoter': [axeH(), cote(rectangleQuadrille(6, 4, { u: 'carreaux' }), rectangleQuadrille(3, 2, { u: 'carreaux' }))],
  'p6/frises-pavages-rosaces': [grilleMotifs([0, 1, 2, 3].map((i) => [(i % 2 ? retourner(MOTIFS.F) : MOTIFS.F).map(([x, y]) => [x + 1 + 4 * i, y + 1]), i % 2 ? 'm-orange' : 'm-bleu']), { W: 17, H: 5, c: 16 }), rosace(8, { numeros: true })],
  'p6/arbres-plusieurs-branches': [arbre6(['Quelle entrée ?', 'Quel plat ?'], ['soupe', 'salade', 'melon'].map((t, i) => ({ t, sous: [{ t: 'pâtes', f: String(2 * i + 1) }, { t: 'poisson', f: String(2 * i + 2) }] }))), null],
  'p6/diagrammes-bandes-batonnets-circulaires': [bandesVerticales([['foot', 9], ['danse', 5]]), circulaire6([['bus', 0.25], ['à pied', 0.5], ['vélo', 0.25]])],
  'p6/enigmes-logiques': [null, tableau2(['Léa', 'Hugo', 'Zoé', 'Paul', 'Clara'], ['piano'], [['✗'], ['✗'], ['✗'], ['✗'], ['<b>✓</b>']])],
};
