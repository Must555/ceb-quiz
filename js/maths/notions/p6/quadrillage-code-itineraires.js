// P6 · Géométrie · « Quadrillage codé et itinéraires »
// (référentiel FWB, 6e primaire, bloc 1.1 : quadrillage codé ; situer un objet, se situer (photo, plan, point de vue) ;
// décrire un itinéraire avec au moins quatre repères). Synthèse : exercices repris de 4e et de 5e, et un exercice
// nouveau sur le point de vue (qui a pris la photo ?).
import { choisir, melanger, entre } from '../../outils.js';
import { plan, LIEUX } from '../../dessins-geo4.js';
import { dessin, situation } from '../p4/geo.js';
import * as P4 from '../p4/reperer-plan-code.js';
import * as P5 from '../p5/plans-itineraires.js';
import { lecon } from './geo6.js';

export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Le code d\'une case, les repères', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'À droite, à gauche ; le point de vue', emoji: '1f680' },
  { nom: 'Défi', detail: 'Décrire un itinéraire, qui a pris la photo ?', emoji: '1f3c6' },
];
// Quatre enfants regardent le plan depuis ses quatre bords.
const BORDS = [['Léa', 'le bas', [0, -1], 'du bas'], ['Hugo', 'le haut', [0, 1], 'du haut'], ['Zoé', 'la gauche', [-1, 0], 'de la gauche'], ['Paul', 'la droite', [1, 0], 'de la droite']];
const COL = 'ABCDE';
const propres = {
  photo: (niveau, rnd) => {
    const cible = choisir(rnd, ['maison', 'mairie', 'ecole']), devant = choisir(rnd, ['parc', 'stade', 'piscine', 'gare'].filter((x) => x !== cible));
    const [qui, bord, [dx, dy], du] = choisir(rnd, BORDS), c = 2, l = 3, cx = c + dx, ly = l + dy;
    const lieux = { [`${COL[c]}${l}`]: cible, [`${COL[cx]}${ly}`]: devant };
    // Deux autres lieux, jamais sur la ligne ou la colonne de la cible (ils ne cachent rien).
    const libres = [];
    for (let i = 0; i < 5; i++) for (let j = 1; j <= 5; j++) if (i !== c && j !== l) libres.push(`${COL[i]}${j}`);
    const autres = melanger(['marche', 'bibliotheque', 'pizzeria', 'usine'], rnd).slice(0, 2);
    melanger(libres, rnd).slice(0, 2).forEach((k, i) => { lieux[k] = autres[i]; });
    const nomC = LIEUX[cible][0], nomD = LIEUX[devant][0];
    return situation({
      id: `ph-${cible}-${devant}-${qui}-${entre(rnd, 0, 3)}`,
      question: `Quatre enfants prennent ${nomC} en photo, depuis les bords du plan : Léa depuis le bas, Hugo depuis le haut, Zoé depuis la gauche, Paul depuis la droite. Sur une photo, ${nomD} est juste devant ${nomC} et en cache une partie. Qui a pris cette photo ?${dessin(plan(lieux, { W: 5, H: 5 }))}`,
      choix: ['Léa', 'Hugo', 'Zoé', 'Paul'], bonne: qui,
      pourquoi: `Sur le plan, ${nomD} est du côté ${du}. Pour voir ${nomD} devant ${nomC}, il faut regarder depuis ${bord} : c'est ${qui}.`,
    });
  },
};
export const { creerQuestion, estJuste, explication, bravo, texte } = lecon({
  propres,
  repris: {
    case: [P5, [0, 1, 1], 'case'], reperes: [P5, [0, 1, 2], 'reperes'], tourner: [P5, [1, 1, 2], 'tourner'], face: [P5, [0, 1, 2], 'face'],
    lieu: [P5, [1, 1, 2], 'lieu'], chemin: [P4, 2, 'chemin'],
  },
  plan: [['case', 'reperes', 'face', 'case', 'photo'], ['tourner', 'photo', 'reperes', 'face', 'lieu'], ['chemin', 'tourner', 'photo', 'lieu', 'lieu']],
});
