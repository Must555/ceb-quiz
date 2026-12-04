// Dessins des « Exemples expliqués » (Mission Maths) : clé « annee/id » → un dessin (HTML ou SVG) par exemple, dans
// l'ordre des exemples (null = pas de dessin). Les dessins viennent des mêmes fonctions que les exercices.
// Les chemins d'images (absolus sur le disque au moment de la génération) sont rendus relatifs par maths.mjs.
import { grilleNC, latte, balanceKg, bouteilles, formeAxe, rectCarreaux } from '../js/maths/dessins-p2.js';
import { horloge, ecran, rectangleQuadrille, quadrillage, polygone, cubes, barreFraction, disqueFraction } from '../js/maths/dessins-p4.js';
import { tableau as numeration } from '../js/maths/outils.js';
import { rangees, blocs, droite } from '../js/maths/dessins-p3.js';
import { tableau } from '../js/maths/notions/p2/commun.js';
import { diagramme, plan, polygone4, forme, dessinForme, patron, grilleMotifs, batonnets } from '../js/maths/dessins-geo4.js';
import { objets, cadres, mains, barres, bande } from '../js/maths/dessins.js';
import { scene, figure, assemblage, solide, empreintes, jeton, ensembles, tableau2 } from '../js/maths/dessins-geo.js';
import { rubans, sabliers, argent, figure as figureM, partage, mesure, COULEURS } from '../js/maths/dessins-mesures.js';

const BASE = new URL('../assets/emoji/', import.meta.url).href;
const img = (code, t = 34) => `<img src="${BASE}${code}.webp" alt="" width="${t}" height="${t}">`;
const groupe = (titre, codes) => `<span class="ensemble"><b>${titre}</b><span>${codes.map((c) => img(c)).join('')}</span></span>`;
// Mise en page : plusieurs dessins côte à côte ; un dessin avec son titre au-dessus.
const cote = (...d) => `<span class="ex-cote">${d.join('')}</span>`;
const petits = (...d) => `<span class="ex-cote ex-petits">${d.join('')}</span>`; // dessins réduits côte à côte (horloges)
const avec = (titre, d) => `<span class="ex-lot"><b>${titre}</b>${d}</span>`;
// Dessins l'un sous l'autre, avec un signe entre eux (pour les dessins larges : lisible sur téléphone).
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
// Opération posée : haut, bas (chiffres alignés à droite), signe, résultat ; sur (petits chiffres rouges au-dessus de
// chaque colonne : retenues ou chiffres après l'emprunt) ; raye : colonnes du haut barrées (emprunt).
function posee(haut, bas, signe, res, { sur = [], raye = [] } = {}) {
  const n = Math.max(String(haut).length, String(bas).length, String(res).length);
  const cols = (v) => String(v).padStart(n, ' ').split('');
  const ligne = (cells, cls = '') => `<tr${cls ? ` class="${cls}"` : ''}>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`;
  const s = Array.from({ length: n }, (_, i) => sur[i - (n - sur.length)] ?? '');
  return `<table class="ex-pose" aria-hidden="true">${ligne(['', ...s], 'r')}${ligne(['', ...cols(haut).map((c, i) => (raye.includes(i - (n - String(haut).length)) ? `<span class="ex-raye">${c}</span>` : c))])}${ligne([signe, ...cols(bas)])}${ligne(['', ...cols(res)], 't')}</table>`;
}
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
    tableau2(['Tom', 'Zoé'], [animal('1f431', 'chat'), animal('1f436', 'chien'), animal('1f430', 'lapin')], [['', '', X], ['', '', '']]),
    tableau2(['Tom', 'Zoé'], [animal('1f431', 'chat'), animal('1f436', 'chien'), animal('1f430', 'lapin')], [['', '', ''], [X, X, V]]),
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
    tableau2(['Hugo', 'Alice', 'Emma'], ['judo', 'tennis', 'danse', 'natation'], [[V, X, X, X], [X, '', '', ''], [X, '', '', '']]),
    tableau2(['Hugo', 'Alice', 'Emma'], ['judo', 'tennis', 'danse', 'natation'], [[V, X, X, X], [X, X, X, V], [X, '', '', X]]),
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
};
