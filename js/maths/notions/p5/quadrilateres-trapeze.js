// P5 · Géométrie · « Les quadrilatères, dont le trapèze »
// (référentiel FWB, 5e primaire, bloc 1.2, p. 79-80 : identifier carré, rectangle, losange, parallélogramme, trapèze,
// trapèze isocèle, trapèze rectangle ; propriétés des diagonales et des médianes ; quadrilatères dont les diagonales ou
// les médianes sont des axes de symétrie ; comparer deux quadrilatères).
// Les trapèzes dessinés ont exactement deux côtés parallèles, et aucune question ne demande si un parallélogramme est
// un trapèze : les deux définitions en usage (« au moins » ou « exactement » deux côtés parallèles) donnent les mêmes réponses.
import { choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { polygone4, forme } from '../../dessins-geo4.js';
import { dessin, situation, estJuste } from '../p4/geo.js';

export { estJuste };
export const SANS_PROBLEME = true; // des situations « vrai ou faux » et « qui suis-je ? » à la place
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Nommer, les trois trapèzes', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Qui suis-je ?, axes de symétrie', emoji: '1f680' },
  { nom: 'Défi', detail: 'La famille, diagonales, comparer', emoji: '1f3c6' },
];
const NOMS = { carre: 'le carré', rectangle: 'le rectangle', losange: 'le losange', parallelogramme: 'le parallélogramme', trapeze: 'le trapèze', 'trapeze-isocele': 'le trapèze isocèle', 'trapeze-rectangle': 'le trapèze rectangle' };
// Points de chaque quadrilatère (exactement deux côtés parallèles pour les trapèzes), avec son codage.
function figure(type, rnd) {
  if (type === 'trapeze-isocele') { const a = choisir(rnd, [5, 6]), b = choisir(rnd, [2.5, 3]), d = choisir(rnd, [1, 1.5]); return { pts: [[0, 0], [a, 0], [a - d, b], [d, b]], ticks: [0, 1, 0, 1], droits: [] }; }
  if (type === 'trapeze-rectangle') { const a = choisir(rnd, [5, 6]), b = choisir(rnd, [2.5, 3]), d = choisir(rnd, [1.5, 2]); return { pts: [[0, 0], [a, 0], [a - d, b], [0, b]], ticks: [], droits: [0, 3] }; }
  if (type === 'trapeze') { const a = choisir(rnd, [5, 6]), b = choisir(rnd, [2.5, 3]); return { pts: [[0, 0], [a, 0], [a - 0.8, b], [2, b]], ticks: [], droits: [] }; }
  return forme(type, { a: choisir(rnd, [4, 5]), b: choisir(rnd, [2.5, 3]), ang: choisir(rnd, [55, 65]) });
}
const dessinFig = (type, rnd, rot = 0) => { const f = figure(type, rnd); return polygone4(f.pts, { ticks: f.ticks, droits: f.droits, rot }); };
const QUI = [
  ['J\'ai deux côtés parallèles ; mes deux autres côtés ne sont pas parallèles, mais ils ont la même longueur.', 'trapeze-isocele', 'Deux côtés parallèles, les deux autres de même longueur : c\'est le trapèze isocèle.'],
  ['J\'ai deux côtés parallèles, deux côtés qui ne le sont pas, et deux angles droits.', 'trapeze-rectangle', 'Deux côtés parallèles et deux angles droits : c\'est le trapèze rectangle.'],
  ['J\'ai 4 côtés de même longueur, mais pas d\'angle droit.', 'losange', '4 côtés égaux sans angle droit : c\'est le losange (avec des angles droits, ce serait le carré).'],
  ['J\'ai 4 angles droits, mais mes côtés n\'ont pas tous la même longueur.', 'rectangle', '4 angles droits, côtés pas tous égaux : c\'est le rectangle (pas le carré).'],
  ['Mes côtés opposés sont parallèles ; je n\'ai ni angle droit ni 4 côtés égaux.', 'parallelogramme', 'Côtés opposés parallèles, sans angle droit ni 4 côtés égaux : c\'est le parallélogramme.'],
  ['J\'ai 4 angles droits et 4 côtés de même longueur.', 'carre', '4 angles droits et 4 côtés égaux : c\'est le carré (il est aussi un rectangle et un losange, mais « carré » est le nom le plus précis).'],
];
const AXES = { carre: 4, rectangle: 2, losange: 2, parallelogramme: 0, 'trapeze-isocele': 1, 'trapeze-rectangle': 0 };
const VF = [
  ['Un carré est aussi un rectangle.', 'Vrai', 'Le carré a 4 angles droits : c\'est un rectangle particulier.'],
  ['Un carré est aussi un losange.', 'Vrai', 'Le carré a 4 côtés de même longueur : c\'est un losange particulier.'],
  ['Un rectangle est toujours un carré.', 'Faux', 'Un rectangle peut avoir des côtés de longueurs différentes : il n\'est pas toujours un carré.'],
  ['Un losange est un parallélogramme.', 'Vrai', 'Les côtés opposés du losange sont parallèles : c\'est un parallélogramme particulier.'],
  ['Un trapèze rectangle a deux angles droits.', 'Vrai', 'Un de ses côtés est perpendiculaire aux deux bases : cela fait deux angles droits.'],
  ['Le parallélogramme a deux axes de symétrie.', 'Faux', 'Le parallélogramme (qui n\'est ni rectangle ni losange) n\'a aucun axe de symétrie.'],
  ['Les diagonales d\'un rectangle ont la même longueur.', 'Vrai', 'Dans le rectangle (et le carré), les diagonales ont la même longueur.'],
  ['Les diagonales d\'un losange ont toujours la même longueur.', 'Faux', 'Les diagonales du losange sont perpendiculaires, mais pas de même longueur (sauf pour le carré).'],
  ['Les diagonales d\'un parallélogramme se coupent en leur milieu.', 'Vrai', 'Dans le parallélogramme, le rectangle, le losange et le carré, les diagonales se coupent en leur milieu.'],
  ['Les diagonales d\'un losange sont perpendiculaires.', 'Vrai', 'Dans le losange (et le carré), les diagonales se coupent à angle droit.'],
  ['Les médianes d\'un rectangle sont ses axes de symétrie.', 'Vrai', 'Le rectangle a 2 axes de symétrie : ses médianes.'],
  ['Les diagonales d\'un rectangle sont ses axes de symétrie.', 'Faux', 'Si on plie un rectangle le long d\'une diagonale, les deux parties ne se superposent pas (sauf si ce rectangle est un carré).'],
  ['En reliant les milieux des côtés d\'un rectangle, on obtient un losange.', 'Vrai', 'Les 4 segments ont la même longueur : c\'est un losange inscrit dans le rectangle.'],
];
// Propriétés à comparer.
const PROPS = [
  ['4 angles droits', ['carre', 'rectangle']],
  ['4 côtés de même longueur', ['carre', 'losange']],
  ['deux paires de côtés opposés parallèles', ['carre', 'rectangle', 'losange', 'parallelogramme']],
  ['au moins deux côtés parallèles', ['carre', 'rectangle', 'losange', 'parallelogramme', 'trapeze', 'trapeze-isocele', 'trapeze-rectangle']],
  ['au moins deux angles droits', ['carre', 'rectangle', 'trapeze-rectangle']],
  ['des diagonales perpendiculaires', ['carre', 'losange']],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['nom', 'nom', 'qui', 'vf'], ['qui', 'axes', 'nom', 'vf'], ['vf', 'comparer', 'axes', 'qui']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'nom') {
      const t = choisir(rnd, ['trapeze', 'trapeze-isocele', 'trapeze-rectangle', 'losange', 'rectangle', 'parallelogramme']), rot = niveau ? choisir(rnd, [0, 0, 20, -25, 90]) : 0;
      // Propositions : jamais un nom qui serait aussi juste (le carré n'est pas proposé : c'est aussi un rectangle, un losange…).
      const pieges = { rectangle: ['carre', 'losange'], losange: ['carre', 'rectangle'], parallelogramme: ['losange', 'rectangle', 'carre'], trapeze: ['trapeze-isocele', 'parallelogramme', 'trapeze-rectangle'], 'trapeze-isocele': ['trapeze-rectangle', 'parallelogramme', 'losange'], 'trapeze-rectangle': ['trapeze-isocele', 'parallelogramme', 'rectangle'] }[t];
      const nomQ = (x) => NOMS[x].replace(/^le /, '');
      return { type, t, id: `n-${t}-${rot}`, enonce: `Quel est le nom de ce quadrilatère ? (Les petits traits montrent les côtés de même longueur.)${dessin(dessinFig(t, rnd, rot))}`, choix: melanger([t, ...pieges].map(nomQ), rnd), bonne: nomQ(t) };
    }
    if (type === 'qui') { const [txt, t, pourquoi] = choisir(rnd, QUI); return situation({ id: `q-${t}`, question: `Qui suis-je ? « ${txt} » (Donne mon nom le plus précis.)`, choix: melanger([t, ...melanger(QUI.map((x) => x[1]).filter((x) => x !== t), rnd).slice(0, 2)].map((x) => NOMS[x].replace(/^le /, '')), rnd), bonne: NOMS[t].replace(/^le /, ''), pourquoi }); }
    if (type === 'axes') {
      const t = choisir(rnd, Object.keys(AXES));
      return { type, t, id: `a-${t}`, enonce: `Combien d'axes de symétrie a ${NOMS[t]} ?${dessin(dessinFig(t, rnd))}`, choix: ['0', '1', '2', '4'], bonne: String(AXES[t]) };
    }
    if (type === 'vf') { const [txt, bonne, pourquoi] = choisir(rnd, VF); return situation({ id: `v-${txt}`, question: `Vrai ou faux ? ${txt}`, choix: ['Vrai', 'Faux'], bonne, pourquoi }); }
    // comparer : la propriété commune aux deux quadrilatères (une seule parmi les propositions)
    const [a, b] = melanger(Object.keys(NOMS), rnd), communes = PROPS.filter(([, l]) => l.includes(a) && l.includes(b)), autres = PROPS.filter(([, l]) => !(l.includes(a) && l.includes(b)));
    if (!communes.length || autres.length < 2) return null;
    const bon = choisir(rnd, communes)[0];
    return { type, a, b, bon, id: `c-${a}-${b}-${bon}`, enonce: `Qu'ont en commun ces deux quadrilatères : ${NOMS[a]} et ${NOMS[b]} ?${dessin(dessinFig(a, rnd), dessinFig(b, rnd))}`, choix: melanger([bon, ...melanger(autres, rnd).slice(0, 2).map((x) => x[0])], rnd), bonne: bon };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'nom') return `<p>${((t) => t[0].toUpperCase() + t.slice(1))({ carre: '4 angles droits et 4 côtés égaux', rectangle: '4 angles droits, côtés pas tous égaux', losange: '4 côtés égaux, sans angle droit', parallelogramme: 'côtés opposés parallèles, sans angle droit et côtés pas tous égaux', trapeze: 'deux côtés parallèles (les bases), les deux autres de longueurs différentes, sans angle droit', 'trapeze-isocele': 'deux côtés parallèles, et les deux autres de même longueur', 'trapeze-rectangle': 'deux côtés parallèles et deux angles droits' }[q.t])} : c'est <b>${NOMS[q.t]}</b>.</p>`;
  if (q.type === 'axes') return `<p>Axes de symétrie : carré 4 (diagonales et médianes) ; rectangle 2 (médianes) ; losange 2 (diagonales) ; trapèze isocèle 1 ; parallélogramme et trapèze rectangle : aucun. ${NOMS[q.t][0].toUpperCase() + NOMS[q.t].slice(1)} : <b>${q.bonne}</b>.</p>`;
  return `<p>${NOMS[q.a][0].toUpperCase() + NOMS[q.a].slice(1)} et ${NOMS[q.b]} ont tous les deux <b>${q.bon}</b>. Les autres propositions ne sont pas vraies pour les deux.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
