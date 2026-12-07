// P3 · Grandeurs et mesures · « Graphes fléchés et tableaux (proportionnalité) »
// (référentiel FWB, 3e primaire, blocs 2.2 et 2.5, p. 53-57 : déterminer une quantité en situation de proportionnalité
// directe (nombre de… pour…) ; la représenter par un graphe fléché ou un tableau ; associer une situation à un tableau ;
// problèmes de proportionnalité directe, par exemple capacité et nombre de récipients). × et : jusqu'à 100.
import { entre, choisir, melanger, sansDoublon, choisirType, lireNombre } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { grapheFleche } from '../../dessins-p5.js';
import { tableau2 } from '../../dessins-geo.js';
import { dessin, situation } from './commun.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Compléter un graphe fléché', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Trouver la règle, compléter un tableau', emoji: '1f680' },
  { nom: 'Défi', detail: 'Le prix de 1, proportionnel ou pas ?', emoji: '1f3c6' },
];
// Contextes et règles vraisemblables : [gauche, droite, règles possibles].
const CHOSES = [['paquets', 'biscuits', [4, 5, 6, 8, 10]], ['boites', 'œufs', [6, 10]], ['sachets', 'billes', [5, 10]], ['bouteilles', 'litres', [2]], ['tickets', 'euros', [2, 3, 4, 5]], ['bancs', 'enfants', [2, 3, 4]], ['voitures', 'roues', [4]], ['mains', 'doigts', [5]], ['araignées', 'pattes', [8]]];
const SIT = [['Le prix des pommes et le nombre de kilos achetés (même prix au kilo).', 'Oui', 'Pour 2 fois plus de kilos, on paie 2 fois plus.'], ['L\'âge d\'un enfant et sa taille.', 'Non', 'À 16 ans, on ne mesure pas 2 fois plus qu\'à 8 ans.'], ['Le nombre de tickets de bus et le prix à payer (même prix pour chaque ticket).', 'Oui', 'Chaque ticket coute pareil : 3 tickets coutent 3 fois plus qu\'un ticket.'], ['La pointure des chaussures et l\'âge.', 'Non', 'À 8 ans, on ne chausse pas 2 fois plus grand qu\'à 4 ans.'], ['Le nombre de voitures et le nombre de roues.', 'Oui', 'Chaque voiture a 4 roues : 2 fois plus de voitures, 2 fois plus de roues.'], ['Le nombre d\'heures de sommeil et l\'âge.', 'Non', 'On ne dort pas plus longtemps en grandissant.']];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['graphe', 'graphe', 'tableau', 'probleme'], ['regle', 'tableau', 'graphe', 'probleme'], ['un', 'propor', 'tableau', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const [g, d, ks] = choisir(rnd, CHOSES), k = choisir(rnd, niveau ? ks : ks.filter((x) => x <= 5).concat(ks[0]).slice(0, 3));
    if (type === 'graphe') {
      const xs = melanger([1, 2, 3, 4, 5, 6, 10], rnd).slice(0, 4).sort((a, b) => a - b), trou = entre(rnd, 1, 3);
      if (xs[trou] * k > 100) return null;
      return { type, k, xs, trou, id: `gr-${k}-${xs.join('')}-${trou}`, enonce: `Complète le graphe fléché :${dessin(grapheFleche(xs.map((x, i) => [x, i === trou ? '…' : x * k]), `× ${k}`, { gauche: g, droite: d }))}`, saisie: true, bonne: String(xs[trou] * k) };
    }
    if (type === 'regle') {
      const xs = [2, 3, 5];
      return { type, k, id: `re-${k}-${g}`, enonce: `Quelle est la règle de ce graphe fléché ?${dessin(grapheFleche(xs.map((x) => [x, x * k]), '?', { gauche: g, droite: d }))}`, choix: melanger([...new Set([`× ${k}`, `+ ${k}`, `× ${k + 1}`, `+ ${2 * k - 2}`])].slice(0, 4), rnd), bonne: `× ${k}` };
    }
    if (type === 'tableau') {
      const xs = [1, 2, 3, 5], trou = entre(rnd, 1, 3), [coin, ligne, p] = rnd() < 0.5 ? ['Cahiers', 'Prix (€)', entre(rnd, 2, niveau ? 9 : 5)] : choisir(rnd, [['Crêpes', 'Cuillères de sucre', 2], ['Gâteaux', 'Pommes', 3], ['Pizzas', 'Tomates', 4], ['Gâteaux', 'Œufs', 3]]);
      if (xs[trou] * p > 100) return null;
      return { type, p, xs, trou, coin, ligne, id: `ta-${coin}-${ligne}-${p}-${trou}`, enonce: `Complète le tableau :${dessin(tableau2([ligne], xs.map(String), [xs.map((x, i) => (i === trou ? '…' : String(x * p)))], { coin }))}`, saisie: true, bonne: String(xs[trou] * p) };
    }
    if (type === 'un') {
      const n = entre(rnd, 2, 5), p = entre(rnd, 2, 9);
      return { type, n, p, id: `un-${n}-${p}`, enonce: `${n} billets de cinéma coutent <b>${n * p} €</b>. <b>Combien coute 1 billet ?</b>`, saisie: true, bonne: String(p) };
    }
    if (type === 'propor') {
      const [phrase, rep, pourquoi] = choisir(rnd, SIT);
      return situation({ id: `pr-${phrase}`, histoire: phrase, question: 'Est-ce une situation de proportionnalité (2 fois plus de l\'un, 2 fois plus de l\'autre) ?', choix: ['Oui', 'Non'], bonne: rep, pourquoi });
    }
    const qui = prenom(rnd);
    if (niveau < 2) {
      const n = entre(rnd, 2, 9), c = choisir(rnd, [2, 3, 4, 5]);
      return probleme({ id: `pb-b-${n}-${c}`, histoire: `Un arrosoir contient ${c} litres d'eau. ${qui} vide ${n} arrosoirs dans un grand bac.`, question: 'Combien de litres y a-t-il dans le bac ?', calcul: `${n} × ${c}`, bonne: String(n * c), cherche: 'le nombre de litres pour tous les arrosoirs.', etapes: [`1 arrosoir → ${c} l`, `${n} arrosoirs → ${n} × ${c} = ${n * c} l`], phrase: `Il y a ${n * c} litres dans le bac.` });
    }
    const a = entre(rnd, 2, 4), p = entre(rnd, 2, 6), b = entre(rnd, 5, 9);
    if (b * p > 100) return null;
    return probleme({ id: `pb-c-${a}-${p}-${b}`, histoire: `${a} cahiers coutent ${a * p} €. ${qui} en veut ${b}.`, question: `Combien va-t-${il(qui)} payer ?`, calcul: `${a * p} : ${a} × ${b}`, bonne: String(b * p), cherche: 'le prix de 1 cahier, puis le prix des cahiers voulus.', etapes: [`Pour 1 cahier, ${a * p} : ${a} = ${p} €.`, `Pour ${b} cahiers, ${b} × ${p} = ${b * p} €.`], phrase: `${qui} va payer ${b * p} €.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  const v = lireNombre(String(r ?? '').trim().replace(/\s*(€|euros?|litres?|l|unités)\.?$/i, ''));
  return v !== null && v === Number(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'graphe') return `<p>La règle est × ${q.k} : ${q.xs[q.trou]} × ${q.k} = <b>${q.xs[q.trou] * q.k}</b>.</p>`;
  if (q.type === 'regle') return `<p>2 donne ${2 * q.k}. Je cherche : 2 fois combien font ${2 * q.k} ? ${2 * q.k} : 2 = ${q.k}. Je vérifie avec les autres flèches : 3 × ${q.k} = ${3 * q.k} et 5 × ${q.k} = ${5 * q.k}. La règle est <b>× ${q.k}</b>.</p>`;
  if (q.type === 'tableau') { const un = { Cahiers: 'cahier', Crêpes: 'crêpe', Gâteaux: 'gâteau', Pizzas: 'pizza' }[q.coin], n = q.xs[q.trou], prix = q.ligne.startsWith('Prix'), quoi = q.ligne.toLowerCase(); return prix ? `<p>Pour 1 ${un}, le prix est ${q.p} €. Pour ${n} ${q.coin.toLowerCase()}, c'est ${n} fois plus : ${n} × ${q.p} = <b>${n * q.p}</b> €.</p>` : `<p>Pour 1 ${un}, il faut ${q.p} ${quoi}. Pour ${n} ${q.coin.toLowerCase()}, il faut ${n} fois plus : ${n} × ${q.p} = <b>${n * q.p}</b> ${quoi}.</p>`; }
  return `<p>Je cherche le prix d'un seul. Je calcule ${q.n * q.p} : ${q.n} = <b>${q.p} €</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
