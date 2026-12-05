// P6 · Géométrie · « Frises, pavages, rosaces »
// (référentiel FWB, 6e primaire, bloc 1.3 : construire et reconnaitre frises, pavages, rosaces par glissements,
// retournements et pivotements). Nouveau en 6e : les polygones réguliers qui pavent seuls (triangle équilatéral,
// carré, hexagone) ; octogones et carrés ensemble ; la fraction de tour d'une rosace de 3 à 10 motifs. Exercices
// repris de 5e.
import { choisir, melanger, entre } from '../../outils.js';
import { rosace } from '../../dessins-p5.js';
import { polyReg } from '../../dessins-p6geo.js';
import { dessin, situation, choixDessin } from '../p4/geo.js';
import * as P5 from '../p5/frises-pavages-rosaces.js';
import { lecon } from './geo6.js';

export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Continuer une frise, compter les motifs', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Quel mouvement ? Quels polygones pavent ?', emoji: '1f680' },
  { nom: 'Défi', detail: 'La fraction de tour, l\'erreur', emoji: '1f3c6' },
];
const FRAC = { 2: 'un demi-tour', 3: 'un tiers de tour', 4: 'un quart de tour', 5: 'un cinquième de tour', 6: 'un sixième de tour', 8: 'un huitième de tour', 10: 'un dixième de tour' };
const NOM = { 3: 'triangles équilatéraux', 4: 'carrés', 5: 'pentagones réguliers', 6: 'hexagones réguliers', 8: 'octogones réguliers' };
const PAVE = { 3: true, 4: true, 5: false, 6: true, 8: false };
const propres = {
  fraction: (niveau, rnd) => {
    const n = choisir(rnd, niveau < 2 ? [3, 4, 6, 8] : [3, 4, 5, 6, 8, 10]), depart = choisir(rnd, [0, 20, 45]);
    const faux = melanger(Object.keys(FRAC).map(Number).filter((k) => k !== n), rnd).slice(0, 2);
    return { type: 'fraction', n, id: `f-${n}-${depart}-${faux.join('')}`, enonce: `Cette rosace a ${n} motifs. De quelle fraction de tour pivote chaque motif pour donner le suivant ?${dessin(rosace(n, { depart, numeros: true }))}`, choix: melanger([n, ...faux], rnd).map((k) => FRAC[k]), bonne: FRAC[n] };
  },
  motifs: (niveau, rnd) => { const n = choisir(rnd, [3, 4, 5, 6, 8, 10]); return { type: 'motifs', n, id: `m-${n}`, enonce: `Dans une rosace, chaque motif pivote d'${FRAC[n]} pour donner le suivant. Combien de motifs compte la rosace ?`, saisie: true, bonne: n }; },
  pave: (niveau, rnd) => {
    const oui = choisir(rnd, [3, 4, 6]), non = melanger([5, 8], rnd), ordre = melanger([oui, ...non], rnd);
    return { type: 'pave', oui, id: `p-${ordre.join('')}`, enonce: `Lequel de ces polygones réguliers peut paver une surface <b>tout seul</b>, sans trou ?`, choix: ordre.map((n, i) => choixDessin('ABC'[i], `<b>${'ABC'[i]}</b>${polyReg(n, { taille: 80 })}`)), bonne: 'ABC'[ordre.indexOf(oui)] };
  },
  pavevf: (niveau, rnd) => {
    const n = choisir(rnd, [3, 4, 5, 6, 8]);
    return situation({ id: `pv-${n}`, question: `Peut-on paver une surface, sans trou ni chevauchement, avec seulement des ${NOM[n]} ?`, choix: ['oui', 'non'], bonne: PAVE[n] ? 'oui' : 'non', pourquoi: PAVE[n] ? 'Oui. Seuls trois polygones réguliers pavent tout seuls : le triangle équilatéral, le carré et l\'hexagone régulier.' : `Non : avec des ${NOM[n]}, il reste des trous. Seuls le triangle équilatéral, le carré et l'hexagone régulier pavent tout seuls.` });
  },
  octo: (niveau, rnd) => situation({ id: `o-${entre(rnd, 0, 2)}`, question: 'Des octogones réguliers laissent des trous quand on pave. Avec quelle figure peut-on remplir ces trous ?', choix: melanger(['des carrés', 'des disques', 'des pentagones'], rnd), bonne: 'des carrés', pourquoi: 'Entre quatre octogones réguliers, il reste un trou carré : on le remplit avec un carré.' }),
};
export const { creerQuestion, estJuste, explication, bravo, texte } = lecon({
  propres,
  repris: {
    suite: [P5, [0, 1, 1], 'suite'], combien: [P5, [0, 1, 1], 'combien'], vie: [P5, 0, 'vie'], mouvement: [P5, 1, 'mouvement'],
    pavage: [P5, [1, 1, 2], 'pavage'], erreur: [P5, 2, 'erreur'], erreurRosace: [P5, 2, 'erreurRosace'],
  },
  plan: [['suite', 'combien', 'vie', 'pavevf', 'fraction'], ['mouvement', 'pave', 'fraction', 'pavevf', 'suite', 'octo'], ['fraction', 'motifs', 'erreur', 'pave', 'erreurRosace', 'octo']],
  explication: (q) => {
    if (q.type === 'fraction') return `<p>Les ${q.n} motifs font ensemble un tour complet. Chaque motif pivote donc d'un tour partagé en ${q.n} : <b>${q.bonne}</b>.</p>`;
    if (q.type === 'motifs') return `<p>Le tour complet est partagé en parts égales : ${FRAC[q.n]}, c'est 1 tour partagé en ${q.n}. Il y a donc <b>${q.n}</b> motifs.</p>`;
    return `<p>Parmi les polygones réguliers, seuls le triangle équilatéral, le carré et l'hexagone régulier pavent tout seuls. Le pentagone et l'octogone laissent des trous. La bonne réponse est <b>${q.bonne}</b>.</p>`;
  },
});
