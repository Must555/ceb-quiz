// P1 · Nombres et calculs · « Problèmes d'addition et de soustraction »
// (référentiel FWB, 1re primaire, bloc 3.2, p. 33, compétence : résoudre un problème avec des additions ou des
// soustractions — dessin, verbalisation, écriture opératoire, calcul, réponse précise ; champ opératoire jusqu'à 20).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { prenom, deuxPrenoms, il, probleme, explicationProbleme } from '../../contextes.js';
import { objets, OBJETS } from '../../dessins.js';
import { estJuste, dessin, qte, combienDe, dePl } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Histoires en images jusqu\'à 10', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Jusqu\'à 20 : + ou − ?', emoji: '1f680' },
  { nom: 'Défi', detail: 'Ce qui manque, combien de plus, la phrase réponse', emoji: '1f3c6' },
];

const Il = (p) => (il(p) === 'elle' ? 'Elle' : 'Il');
// Leurre d'une phrase réponse : un autre nombre, jamais plus de 20.
const leurre = (x, r) => (x !== r && x >= 0 && x <= 20 ? x : r + 1 <= 20 ? r + 1 : r - 1);
const un = (o) => (OBJETS[o].f ? 'une' : 'un');

// Une histoire : sorte (ajout, retrait, reunion, complement, comparaison), nombres a et b, objet o.
function histoire(sorte, rnd, max) {
  const qui = prenom(rnd);
  if (sorte === 'ajout') {
    const o = choisir(rnd, ['fleur', 'champignon', 'pomme', 'etoile', 'livre']);
    const a = entre(rnd, 2, max - 2), b = entre(rnd, 1, Math.min(9, max - a));
    const verbe = { fleur: `${Il(qui)} en cueille encore ${b}`, champignon: `${Il(qui)} en trouve encore ${b}`, pomme: `Sa maman lui en donne ${b}`, etoile: `La maitresse lui en donne ${b}`, livre: `${Il(qui)} en reçoit ${b} pour son anniversaire` }[o];
    return { sorte, qui, o, a, b, op: '+', r: a + b, texte: `${qui} a ${qte(a, o)}. ${verbe}.`, question: `${combienDe(o)} ${qui} a-t-${il(qui)} maintenant ?`, phrase: `${qui} a maintenant ${qte(a + b, o)}.`, fausses: [`${qui} a reçu ${qte(a + b, o)}.`, `${qui} a maintenant ${qte(leurre(Math.abs(a - b), a + b), o)}.`], img: () => objets(a + b, o, { plus: b }), cherche: `${a} et encore ${b}.` };
  }
  if (sorte === 'retrait') {
    const o = choisir(rnd, ['ballon', 'papillon', 'pomme', 'carotte', 'diamant']);
    const a = entre(rnd, 3, max), b = entre(rnd, 1, Math.min(9, a - 1));
    const verbe = { ballon: b === 1 ? 'Un ballon s\'envole' : `${b} ballons s'envolent`, papillon: b === 1 ? 'Un papillon s\'envole' : `${b} papillons s'envolent`, pomme: `${Il(qui)} en mange ${b}`, carotte: `Son lapin en mange ${b}`, diamant: `${Il(qui)} en perd ${b}` }[o];
    if (o === 'papillon') return { sorte, qui, o, a, b, op: '−', r: a - b, texte: `Dans le jardin de ${qui}, il y a ${qte(a, o)}. ${verbe}.`, question: `${combienDe(o)} reste-t-il dans le jardin ?`, phrase: `Il reste ${qte(a - b, o)} dans le jardin.`, fausses: [`${qte(a - b, o)} se sont envolés.`.replace(/^1 papillon se sont envolés/, '1 papillon s\'est envolé'), `Il reste ${qte(leurre(a + b, a - b), o)} dans le jardin.`], vraiDouble: a - b === b, img: () => objets(a, o, { barres: b }), cherche: `ce qui reste quand on enlève ${b} à ${a}.` };
    return { sorte, qui, o, a, b, op: '−', r: a - b, texte: `${qui} a ${qte(a, o)}. ${verbe}.`, question: `${combienDe(o)} reste-t-il à ${qui} ?`, phrase: `Il reste ${qte(a - b, o)} à ${qui}.`, fausses: [`${qui} a perdu ${qte(a - b, o)}.`, `Il reste ${qte(leurre(a + b, a - b), o)} à ${qui}.`], vraiDouble: a - b === b, img: () => objets(a, o, { barres: b }), cherche: `ce qui reste quand on enlève ${b} à ${a}.` };
  }
  if (sorte === 'reunion') {
    const o = choisir(rnd, ['fleur', 'livre', 'oeuf', 'cadeau']);
    const [l1, l2] = { fleur: ['dans le vase', 'sur la table'], livre: ["sur l'étagère", 'sur le bureau'], oeuf: ['dans la boite', 'dans le panier'], cadeau: ['sous le sapin', 'sur la chaise'] }[o];
    const a = entre(rnd, 1, max - 1), b = entre(rnd, 1, Math.min(9, max - a));
    return { sorte, qui, o, a, b, op: '+', r: a + b, texte: `Chez ${qui}, il y a ${qte(a, o)} ${l1} et ${qte(b, o)} ${l2}.`, question: `${combienDe(o)} y a-t-il en tout ?`, phrase: `Il y a ${qte(a + b, o)} en tout.`, fausses: [`Il y a ${qte(a + b, o)} ${l1}.`, `Il y a ${qte(leurre(Math.abs(a - b), a + b), o)} en tout.`], img: () => `${objets(a, o)} ${objets(b, o)}`, cherche: `les ${OBJETS[o].p} ${l1} et ${l2}, ensemble.` };
  }
  if (sorte === 'complement') {
    const o = choisir(rnd, ['etoile', 'diamant', 'livre']);
    const r = entre(rnd, 8, max), a = entre(rnd, 2, r - 1), b = r - a;
    return { sorte, qui, o, a: r, b: a, op: '−', r: b, texte: `${qui} veut avoir ${qte(r, o)}. ${Il(qui)} en a déjà ${a}.`, question: `${combienDe(o)} lui manque-t-il ?`, phrase: `Il manque ${qte(b, o)} à ${qui}.`, fausses: [`${qui} a ${qte(leurre(r + b, r), o)}.`, `Il manque ${qte(leurre(r + a, b), o)} à ${qui}.`], img: () => objets(r, o, { plus: b }), cherche: `ce qu'il faut ajouter à ${a} pour arriver à ${r} : ${a} + … = ${r}.` };
  }
  const [x, y] = deuxPrenoms(rnd), o = choisir(rnd, ['livre', 'diamant', 'etoile']);
  const g = entre(rnd, 5, Math.min(max, 10)), p = entre(rnd, 2, g - 1); // comparer : jusqu'à 10
  return { sorte: 'comparaison', qui: y, o, a: g, b: p, op: '−', r: g - p, texte: `${x} a ${qte(p, o)}. ${y} en a ${g}.`, question: `${combienDe(o)} ${y} a-t-${il(y)} de plus que ${x} ?`, phrase: `${y} a ${qte(g - p, o)} de plus que ${x}.`, fausses: [`${y} a ${qte(leurre(g + p, g - p), o)} de plus que ${x}.`, `${x} a ${qte(g - p, o)} de plus que ${y}.`], img: () => `${objets(p, o)} ${objets(g, o)}`, cherche: `la différence entre ${g} et ${p} : ${p} + … = ${g}.` };
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['resoudre', 'resoudre', 'operation'], ['resoudre', 'resoudre', 'operation'], ['resoudre', 'resoudre', 'operation', 'phrase']][niveau];
  const sortes = [['ajout', 'retrait', 'reunion'], ['ajout', 'retrait', 'reunion'], ['ajout', 'retrait', 'reunion', 'complement', 'comparaison', 'complement', 'comparaison']][niveau];
  const max = niveau === 0 ? 10 : 20;
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const h = histoire(choisir(rnd, sortes), rnd, max);
    if (h.r < 0 || h.r > 20 || h.a > 20) return null;
    const avecImage = niveau === 0 || (niveau === 1 && rnd() < 0.5);
    const calcul = `${h.a} ${h.op} ${h.b}`;
    const etapes = [h.sorte === 'complement' || h.sorte === 'comparaison' ? `${h.b} + ${h.r} = ${h.a}, donc ${h.a} − ${h.b} = ${h.r}.` : `${calcul} = ${h.r}`];
    const base = { cherche: h.cherche, etapes, phrase: h.phrase, sorte: h.sorte, a: h.a, b: h.b, op: h.op, r: h.r };
    const histoireHtml = `${h.texte}${avecImage ? dessin(h.img()) : ''}`;
    const id = `${h.sorte}-${h.a}-${h.b}-${h.o}`;
    if (type === 'operation') {
      const autre = `${h.a} ${h.op === '+' ? '−' : '+'} ${h.b}`;
      const choix = melanger([calcul, autre], rnd);
      return probleme({ id: `op-${id}`, histoire: histoireHtml, question: `${h.question} Quel calcul faut-il faire ?`, calcul, bonne: calcul, choix, ...base });
    }
    if (type === 'phrase') {
      if (h.vraiDouble) return null; // « il a perdu 6 » serait aussi vrai
      const choix = melanger([h.phrase, ...h.fausses], rnd);
      if (new Set(choix).size < 3) return null;
      return probleme({ id: `ph-${id}`, histoire: histoireHtml, question: `${h.question} Quelle est la bonne phrase réponse ?`, calcul, bonne: h.phrase, choix, ...base });
    }
    return probleme({ id: `r-${id}`, histoire: histoireHtml, question: h.question, calcul, bonne: String(h.r), ...base });
  });
}

export function explication(q) {
  return `${explicationProbleme(q)}${q.choix && q.bonne !== q.phrase ? `<p>${['ajout', 'reunion'].includes(q.sorte) ? 'On ajoute ou on réunit : c\'est une <b>addition</b>.' : q.sorte === 'retrait' ? 'On enlève : c\'est une <b>soustraction</b>.' : 'On cherche ce qui manque : je peux compter en avançant, ou faire une <b>soustraction</b>.'}</p>` : ''}`;
}

export const bravo = (q) => q.phrase;
