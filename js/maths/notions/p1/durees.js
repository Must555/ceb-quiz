// P1 · Grandeurs et mesures · « Les durées : plus long, plus court »
// (référentiel FWB, 1re primaire, blocs 2.1-2.2, p. 28-29 : comparer la durée de situations vécues à une durée
// de référence (sablier, chanson) : plus, moins ; utiliser une durée de référence pour déterminer une durée).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { deuxPrenoms, prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { sabliers } from '../../dessins-mesures.js';
import { estJuste, dessin, situation } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Plus longtemps, moins longtemps', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Compter les sabliers', emoji: '1f680' },
  { nom: 'Défi', detail: 'Ranger 3 actions, combien de plus', emoji: '1f3c6' },
];

// Actions de tous les jours et leur durée approximative (secondes) : on ne compare que des durées très différentes.
const ACTIONS = [
  ['cligner des yeux', 0.3], ['éternuer', 1], ['taper dans les mains', 1], ['se laver les mains', 30], ['mettre ses chaussures', 90],
  ['se brosser les dents', 120], ['manger une pomme', 300], ['s\'habiller', 300], ['prendre une douche', 600], ['jouer à un jeu de société', 1800],
  ['regarder un film', 5400], ['une journée d\'école', 25000], ['dormir la nuit', 36000], ['partir en vacances un mois', 2600000],
];
const maj = (s) => s[0].toUpperCase() + s.slice(1);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['actions', 'actions', 'sabliers', 'probleme'], ['sabliers', 'actions', 'chanson', 'probleme'], ['ranger', 'sabliers', 'actions', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'actions') {
      const [a, b] = melanger([...ACTIONS], rnd).slice(0, 2);
      if (Math.max(a[1], b[1]) / Math.min(a[1], b[1]) < (niveau === 0 ? 20 : 5)) return null;
      const moins = rnd() < 0.4, bon = (a[1] > b[1]) !== moins ? a : b;
      return situation({ id: `a-${a[0]}-${b[0]}-${moins}`, question: `Qu'est-ce qui dure le ${moins ? 'moins' : 'plus'} longtemps ?`, choix: [maj(a[0]), maj(b[0])], bonne: maj(bon[0]), pourquoi: `${maj(bon[0])} dure ${moins ? 'beaucoup moins' : 'beaucoup plus'} longtemps que ${(bon === a ? b : a)[0]}.` });
    }
    if (type === 'ranger') {
      // Défi : la plus longue (ou la plus courte) parmi 3 actions.
      const t = melanger([...ACTIONS], rnd).slice(0, 3);
      const s2 = [...t].sort((x, y) => x[1] - y[1]);
      if (s2[1][1] / s2[0][1] < 5 || s2[2][1] / s2[1][1] < 5) return null;
      const moins = rnd() < 0.5, bon = moins ? s2[0] : s2[2];
      return situation({ id: `r-${s2.map((x) => x[0]).join('-')}-${moins}`, question: `Qu'est-ce qui dure le ${moins ? 'moins' : 'plus'} longtemps ?`, choix: t.map((x) => maj(x[0])), bonne: maj(bon[0]), pourquoi: `De la plus courte à la plus longue : ${s2.map((x) => x[0]).join(', puis ')}.` });
    }
    if (type === 'sabliers') {
      const [x, y] = deuxPrenoms(rnd), a = entre(rnd, 1, niveau === 0 ? 4 : 7), b = a + choisir(rnd, niveau === 0 ? [-2, 2, 3] : [-2, -1, 1, 2]);
      if (b < 1 || b > 8) return null;
      const moins = niveau > 0 && rnd() < 0.5, bon = (a > b) !== moins ? x : y;
      return situation({ id: `s-${a}-${b}-${moins}-${x}`, histoire: `${x} et ${y} rangent chacun leur bureau. On compte les sabliers.<span class="lignes-q"><span>${x} : ${sabliers(a)}</span><span>${y} : ${sabliers(b)}</span></span>`, question: `Qui a mis le ${moins ? 'moins' : 'plus'} de temps ?`, choix: [x, y], bonne: bon, pourquoi: `${x} : ${a} sablier${a > 1 ? 's' : ''} ; ${y} : ${b} sablier${b > 1 ? 's' : ''}. ${Math.max(a, b)} est plus grand que ${Math.min(a, b)} : ${a > b ? x : y} a mis le plus de temps${moins ? `, donc ${bon} a mis le moins de temps` : ''}.`, a, b });
    }
    if (type === 'chanson') {
      const qui = prenom(rnd), k = entre(rnd, 2, 5), s = entre(rnd, 1, 2);
      return probleme({ id: `ch-${k}-${s}`, histoire: `La chanson de la classe dure ${s === 1 ? 'un' : 'deux'} sablier${s > 1 ? 's' : ''}. ${qui} la chante ${k} fois de suite.`, question: `Pendant combien de sabliers ${qui} a-t-${il(qui)} chanté ?`, calcul: Array(k).fill(s).join(' + '), bonne: String(k * s), cherche: `${k} fois ${s === 1 ? 'un sablier' : 'deux sabliers'}.`, etapes: [`Je compte${s === 2 ? ' par 2' : ''} : ${Array.from({ length: k }, (_, i) => s * (i + 1)).join(', ')}.`], phrase: `Le chant a duré ${k * s} sabliers.`, k, s, implicites: s === 1 ? [1] : [2] });
    }
    // Problème : combien de sabliers de plus (Entrainement, Défi) ; qui a fini le plus vite (Découverte).
    const [x, y] = deuxPrenoms(rnd), a = entre(rnd, 3, 9), b = entre(rnd, 1, a - 1);
    if (niveau === 0) return situation({ id: `pb-v-${x}-${y}`, histoire: `${x} et ${y} font le même puzzle. Ils commencent en même temps. ${x} a fini avant ${y}.`, question: 'Qui a mis le plus de temps ?', choix: [x, y], bonne: y, pourquoi: `${x} a fini avant : ${il(x) === 'elle' ? 'elle' : 'il'} a été plus rapide. ${y} a mis plus de temps.` });
    return probleme({ id: `pb-${a}-${b}`, histoire: `${x} lit une histoire pendant ${a} sabliers. ${y} lit une histoire pendant ${b} sablier${b > 1 ? 's' : ''}.`, question: `Pendant combien de sabliers de plus ${x} a-t-${il(x)} lu ?`, calcul: `${a} − ${b}`, bonne: String(a - b), cherche: `la différence entre ${a} sabliers et ${b} sablier${b > 1 ? 's' : ''} : ${b} + … = ${a}.`, etapes: [`${b} + ${a - b} = ${a}`, `${a} − ${b} = ${a - b}`], phrase: `${x} a lu pendant ${a - b} sablier${a - b > 1 ? 's' : ''} de plus que ${y}.`, a, b });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  return `<p>${q.pourquoi}</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.pourquoi ?? '');
