// P6 · Géométrie · « Glisser, retourner, pivoter ; agrandir et réduire »
// (référentiel FWB, 6e primaire, bloc 1.3 : glisser, retourner, pivoter ; image d'un assemblage par une symétrie dans un
// quadrillage ; agrandissement (le double), réduction (la moitié)). Nouveau en 6e : l'aire est multipliée par 4 quand
// les longueurs doublent (divisée par 4 quand elles sont divisées par 2). Exercices repris de 5e (mouvements, symétrie)
// et de 4e (agrandir, réduire).
import { choisir, entre } from '../../outils.js';
import { situation } from '../p4/geo.js';
import * as P4 from '../p4/agrandir-reduire-dans-quadrillage.js';
import * as P5 from '../p5/reconnaitre-mouvement.js';
import { lecon } from './geo6.js';

export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Quel mouvement ? Agrandir, réduire', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'L\'image par une symétrie, l\'aire', emoji: '1f680' },
  { nom: 'Défi', detail: 'Le bon agrandissement, l\'aire × 4', emoji: '1f3c6' },
];
const VF = [
  ['Quand on agrandit une figure le double, son aire est multipliée par 2.', false, 'Les deux côtés doublent : l\'aire est multipliée par 2 × 2 = 4.'],
  ['Quand on agrandit une figure le double, ses angles droits restent droits.', true, 'Agrandir ne change pas la forme : les angles restent les mêmes.'],
  ['Un demi-tour donne l\'image d\'un motif dans un miroir.', false, 'Un demi-tour met le motif la tête en bas. L\'image dans un miroir, c\'est retourner.'],
  ['Quand un motif glisse, il ne tourne pas.', true, 'Glisser, c\'est se déplacer sans tourner et sans se retourner.'],
  ['Quand on réduit un rectangle de moitié (toutes ses longueurs divisées par 2), son aire est divisée par 4.', true, 'Les deux côtés sont divisés par 2 : l\'aire est divisée par 2 × 2 = 4.'],
  ['Une case collée à l\'axe de symétrie a son image collée à l\'axe, de l\'autre côté.', true, 'L\'image est à la même distance de l\'axe : ici, 0 case.'],
];
const propres = {
  aire: (niveau, rnd) => {
    const reduire = niveau > 0 && rnd() < 0.4, a = reduire ? 2 * entre(rnd, 2, 5) : entre(rnd, 2, 6), b = reduire ? 2 * entre(rnd, 1, 4) : entre(rnd, 1, 4);
    if (a === b && rnd() < 0.7) return null;
    const nom = a === b ? 'carré' : 'rectangle', A = reduire ? (a / 2) * (b / 2) : 2 * a * (2 * b);
    return { type: 'aire', a, b, reduire, nom, id: `a-${a}-${b}-${reduire}`, enonce: `Un ${nom} mesure ${a} carreaux sur ${b} carreaux. On ${reduire ? 'le <b>réduit de moitié</b> (chaque longueur est divisée par 2)' : 'l\'<b>agrandit le double</b> (chaque longueur est multipliée par 2)'}. Quelle est l'aire du nouveau ${nom}, en carreaux ?`, saisie: true, bonne: A };
  },
  fois: (niveau, rnd) => {
    const reduire = rnd() < 0.4, a = 2 * entre(rnd, 1, 4), b = 2 * entre(rnd, 1, 3), avant = a * b, apres = reduire ? avant / 4 : avant * 4;
    return { type: 'fois', reduire, a, b, id: `f-${avant}-${reduire}`, enonce: `Un rectangle a une aire de ${avant} carreaux. On ${reduire ? 'le réduit de moitié (chaque longueur est divisée par 2)' : 'l\'agrandit le double (chaque longueur est multipliée par 2)'}. Combien de carreaux mesure son aire maintenant ?`, saisie: true, bonne: apres };
  },
  vf: (niveau, rnd) => { const [d, v, pourquoi] = choisir(rnd, VF); return situation({ id: `v-${d}`, question: `Vrai ou faux ? ${d}`, choix: ['vrai', 'faux'], bonne: v ? 'vrai' : 'faux', pourquoi: `${v ? 'Vrai' : 'Faux'}. ${pourquoi}` }); },
};
export const { creerQuestion, estJuste, explication, bravo, texte } = lecon({
  propres,
  repris: {
    quel: [P5, [0, 1, 1], 'quel'], vie: [P5, 0, 'vie'], image: [P5, [1, 1, 2], 'image'], case: [P5, [1, 1, 2], 'case'],
    cote: [P4, [0, 1, 1], 'cote'], nature: [P4, [0, 2, 2], 'nature'], bon: [P4, [1, 1, 2], 'bon'], facteur: [P4, [1, 1, 2], 'facteur'],
  },
  plan: [['quel', 'cote', 'vie', 'quel', 'nature'], ['image', 'case', 'aire', 'cote', 'quel', 'vf'], ['case', 'bon', 'fois', 'aire', 'image', 'vf', 'facteur']],
  explication: (q) => {
    if (q.type === 'aire') {
      const [c, d] = q.reduire ? [q.a / 2, q.b / 2] : [2 * q.a, 2 * q.b];
      return `<p>D'abord, ${q.reduire ? 'je divise chaque côté par 2' : 'je multiplie chaque côté par 2'}. ${q.a} → ${c}, et ${q.b} → ${d}. Ensuite, je calcule l'aire : ${c} × ${d} = <b>${q.bonne}</b> carreaux.</p><p>${q.reduire ? `Avant, l'aire était ${q.a * q.b} carreaux. Elle est divisée par 4.` : `Avant, l'aire était ${q.a * q.b} carreaux. Elle est multipliée par 4, et pas par 2.`}</p>`;
    }
    return `<p>${q.reduire ? `Les deux côtés sont divisés par 2 : l'aire est divisée par 2 × 2 = 4. ${q.a * q.b} : 4 = <b>${q.bonne}</b>.` : `Les deux côtés doublent : l'aire est multipliée par 2 × 2 = 4. ${q.a * q.b} × 4 = <b>${q.bonne}</b>.`}</p><p>Par exemple, un rectangle de ${q.a} sur ${q.b} devient ${q.reduire ? `${q.a / 2} sur ${q.b / 2}` : `${2 * q.a} sur ${2 * q.b}`} : ${q.reduire ? `${q.a / 2} × ${q.b / 2}` : `${2 * q.a} × ${2 * q.b}`} = ${q.bonne}.</p>`;
  },
});
