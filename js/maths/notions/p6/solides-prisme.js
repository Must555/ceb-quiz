// P6 · Géométrie · « Les solides, dont le prisme (synthèse) »
// (référentiel FWB, 6e primaire, bloc 1.2 : polyèdre, cube, parallélépipède rectangle, prisme, pyramide, cylindre,
// cône, sphère ; leurs faces, arêtes et sommets). Prisme droit à base de n côtés : n + 2 faces, 3n arêtes, 2n sommets.
// Pyramide à base de n côtés : n + 1 faces, 2n arêtes, n + 1 sommets. Exercices de 5e repris : nature, polyèdre, faces
// latérales, développements.
import { choisir, melanger } from '../../outils.js';
import { solideN } from '../../dessins-p6geo.js';
import { dessin, situation } from '../p4/geo.js';
import * as P5 from '../p5/prismes-pyramides-developpements.js';
import { lecon } from './geo6.js';

export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Nommer, polyèdre ou pas, les faces', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Compter faces, arêtes, sommets ; les objets', emoji: '1f680' },
  { nom: 'Défi', detail: 'Bases à 7 ou 8 côtés, vrai ou faux', emoji: '1f3c6' },
];
const BASE = { 3: 'triangulaire', 4: 'carrée', 5: 'pentagonale', 6: 'hexagonale', 7: 'heptagonale', 8: 'octogonale' };
const COTES = { 3: 'triangle', 4: 'carré', 5: 'pentagone', 6: 'hexagone', 7: 'heptagone', 8: 'octogone' };
const nomS = (sorte, n) => `${sorte === 'prisme' ? 'un prisme droit' : 'une pyramide'} à base ${BASE[n]}`;
const COMPTE = {
  prisme: { faces: (n) => n + 2, arêtes: (n) => 3 * n, sommets: (n) => 2 * n },
  pyramide: { faces: (n) => n + 1, arêtes: (n) => 2 * n, sommets: (n) => n + 1 },
};
const OBJETS = [
  ['une boite de Toblerone', 'un prisme droit à base triangulaire'], ['un crayon à 6 pans, pas encore taillé', 'un prisme droit à base hexagonale'],
  ['une boite à chaussures', 'un pavé'], ['un dé', 'un cube'], ['un cornet de glace', 'un cône'], ['un ballon', 'une sphère'],
  ['une boite de conserve', 'un cylindre'], ['la pyramide du Louvre, posée sur sa base carrée', 'une pyramide à base carrée'],
  ['une brique de lait', 'un pavé'], ['un chapeau pointu de fête', 'un cône'], ['une tente canadienne, avec son tapis de sol', 'un prisme droit à base triangulaire'],
];
const TOUS = [...new Set(OBJETS.map((o) => o[1]))];
const QUI = [
  ['J\'ai 2 bases hexagonales et 6 faces rectangulaires.', 'un prisme droit à base hexagonale', ['une pyramide à base hexagonale', 'un cylindre'], '2 bases pareilles reliées par des rectangles : c\'est un prisme droit. Sa base est un hexagone.'],
  ['J\'ai une base pentagonale et 5 faces triangulaires.', 'une pyramide à base pentagonale', ['un prisme droit à base pentagonale', 'un cône'], 'Une seule base et des triangles qui se rejoignent : c\'est une pyramide. Sa base est un pentagone.'],
  ['J\'ai 2 bases en forme de disque et une surface arrondie.', 'un cylindre', ['un cône', 'un prisme droit à base hexagonale'], 'Deux disques et une surface arrondie : c\'est le cylindre.'],
  ['J\'ai 6 faces carrées, toutes pareilles.', 'un cube', ['un prisme droit à base triangulaire', 'une pyramide à base carrée'], '6 faces carrées : c\'est le cube.'],
  ['J\'ai 7 faces : 2 pentagones et 5 rectangles.', 'un prisme droit à base pentagonale', ['une pyramide à base hexagonale', 'un prisme droit à base hexagonale'], '2 pentagones pareils reliés par 5 rectangles : un prisme droit à base pentagonale.'],
  ['J\'ai une seule base, en forme de disque, et une pointe.', 'un cône', ['un cylindre', 'une pyramide à base carrée'], 'Une base ronde et une pointe : c\'est le cône. Ce n\'est pas un polyèdre.'],
  ['J\'ai 5 faces : un carré et 4 triangles.', 'une pyramide à base carrée', ['un prisme droit à base triangulaire', 'un cube'], 'Une base carrée et 4 triangles qui se rejoignent : une pyramide à base carrée.'],
];
const VF = [
  ['Le cube est un prisme droit.', true, 'Il a 2 faces carrées en face l\'une de l\'autre, reliées par 4 carrés.'],
  ['Le pavé est un prisme droit.', true, 'Ses deux bases sont des rectangles pareils, reliés par des rectangles.'],
  ['Le cylindre est un polyèdre.', false, 'Le cylindre a une surface arrondie : ce n\'est pas un polyèdre.'],
  ['Une pyramide a 2 bases.', false, 'Une pyramide n\'a qu\'une seule base.'],
  ['La sphère n\'a aucune face plate.', true, 'La sphère est toute ronde.'],
  ['Les faces latérales d\'une pyramide sont des rectangles.', false, 'Ce sont des triangles, qui se rejoignent au sommet.'],
  ['Le cône est une pyramide.', false, 'Le cône a une base ronde et une surface arrondie : ce n\'est pas un polyèdre.'],
  ['Un prisme à base triangulaire a 5 faces.', true, '3 rectangles, et les 2 triangles des bases : 3 + 2 = 5.'],
  ['Une pyramide à base hexagonale a 8 faces.', false, '6 triangles et 1 base : 6 + 1 = 7 faces.'],
];
const propres = {
  compter: (niveau, rnd) => {
    const sorte = choisir(rnd, ['prisme', 'pyramide']), n = choisir(rnd, niveau === 0 ? [3, 4, 5, 6] : niveau === 1 ? [3, 4, 5, 6, 8] : [5, 6, 7, 8]);
    const quoi = choisir(rnd, niveau === 0 ? ['faces'] : niveau === 1 ? ['faces', 'sommets', 'arêtes'] : ['arêtes', 'sommets', 'faces']), voir = niveau < 2;
    return { type: 'compter', sorte, n, quoi, id: `k-${sorte}-${n}-${quoi}-${voir}`, enonce: `Combien ${quoi === 'arêtes' ? 'd\'' : 'de '}<b>${quoi}</b> a ${nomS(sorte, n)} ?${voir ? dessin(solideN(n, sorte)) : ''}`, saisie: true, bonne: COMPTE[sorte][quoi](n) };
  },
  objet: (niveau, rnd) => {
    const [o, bonne] = choisir(rnd, OBJETS), faux = melanger(TOUS.filter((x) => x !== bonne && !(bonne === 'un cube' && x === 'un pavé')), rnd).slice(0, 2);
    return situation({ id: `o-${o}-${faux.join()}`, question: `Quel solide a la forme ${o.startsWith('un') ? `d'${o}` : `de ${o}`} ?`, choix: melanger([bonne, ...faux], rnd), bonne, pourquoi: `${o[0].toUpperCase()}${o.slice(1)} a la forme d'${bonne}.`.replace(/, [^,]+ a la forme/, ' a la forme') });
  },
  quisuisje: (niveau, rnd) => { const [d, bonne, faux, pourquoi] = choisir(rnd, QUI); return situation({ id: `q-${d}`, question: `${d} Qui suis-je ?`, choix: melanger([bonne, ...faux], rnd), bonne, pourquoi }); },
  vf: (niveau, rnd) => { const [d, v, pourquoi] = choisir(rnd, VF); return situation({ id: `v-${d}`, question: `Vrai ou faux ? ${d}`, choix: ['vrai', 'faux'], bonne: v ? 'vrai' : 'faux', pourquoi: `${v ? 'Vrai' : 'Faux'}. ${pourquoi}` }); },
};
export const { creerQuestion, estJuste, explication, bravo, texte } = lecon({
  propres,
  repris: { nature: [P5, [0, 1, 1], 'nature'], polyedre: [P5, 0, 'polyedre'], lateral: [P5, 0, 'lateral'], developpement: [P5, 2, 'developpement'] },
  plan: [['nature', 'polyedre', 'compter', 'lateral', 'objet'], ['compter', 'objet', 'quisuisje', 'compter', 'nature'], ['compter', 'vf', 'quisuisje', 'developpement', 'compter']],
  explication: (q) => {
    const n = q.n, c = COTES[n];
    if (q.sorte === 'prisme') return `<p>Sa base est un ${c} : ${n} côtés. ${{ faces: `Il y a ${n} rectangles, un par côté, et les 2 bases : ${n} + 2 = <b>${q.bonne}</b> faces.`, sommets: `Chaque base a ${n} sommets, et il y a 2 bases : 2 × ${n} = <b>${q.bonne}</b> sommets.`, arêtes: `Chaque base a ${n} arêtes, et il y a ${n} arêtes debout entre les deux bases : ${n} + ${n} + ${n} = <b>${q.bonne}</b> arêtes.` }[q.quoi]}</p>`;
    return `<p>Sa base est un ${c} : ${n} côtés. ${{ faces: `Il y a ${n} triangles, un par côté, et la base : ${n} + 1 = <b>${q.bonne}</b> faces.`, sommets: `La base a ${n} sommets, et il y a la pointe : ${n} + 1 = <b>${q.bonne}</b> sommets.`, arêtes: `La base a ${n} arêtes, et ${n} arêtes montent jusqu'à la pointe : ${n} + ${n} = <b>${q.bonne}</b> arêtes.` }[q.quoi]}</p>`;
  },
});
