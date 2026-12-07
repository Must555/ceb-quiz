// P2 · Nombres et calculs · « Les tables de 2, 5 et 10 ; × 10 et × 20 »
// (référentiel FWB, 2e primaire, bloc 3.1, p. 44 : représenter les tables T2, T5, T10 et en exprimer les régularités ;
// bloc 3.2, p. 45-46 : connaitre ces tables de mémoire ; multiplications spécifiques par 10 et par 20).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { estJuste, propositions, situation } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Tables de 2 et de 10', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Table de 5, le facteur caché', emoji: '1f680' },
  { nom: 'Défi', detail: '× 20, les régularités', emoji: '1f3c6' },
];
const REG = [
  ['Les résultats de la table de 2 sont tous…', ['pairs', 'impairs', 'plus grands que 20'], 'pairs', 'La table de 2 donne 2, 4, 6… 20 : ce sont des nombres pairs.'],
  ['Les résultats de la table de 10 finissent tous par…', ['0', '1', '5'], '0', '10, 20, 30… : tous les résultats finissent par 0.'],
  ['Les résultats de la table de 5 finissent tous par…', ['0 ou 5', '5', '2 ou 5'], '0 ou 5', '5, 10, 15, 20… : ils finissent par 5 ou par 0.'],
  ['Quel nombre est dans la table de 5 ?', ['35', '32', '27'], '35', '35 finit par 5 : 7 × 5 = 35. 32 et 27 ne finissent ni par 0 ni par 5.'],
  ['Quel nombre n\'est pas dans la table de 10 ?', ['45', '40', '70'], '45', '45 ne finit pas par 0 : il n\'est pas dans la table de 10.'],
  ['Quel nombre n\'est pas dans la table de 2 ?', ['13', '14', '18'], '13', '13 est impair : il n\'est pas dans la table de 2.'],
  ['7 × 2, c\'est aussi…', ['le double de 7', 'la moitié de 7', '7 + 7 + 7'], 'le double de 7', '7 × 2 = 7 + 7 = 14 : c\'est le double de 7.'],
  ['8 × 10, c\'est…', ['8 dizaines', '8 unités', '18'], '8 dizaines', '8 × 10 = 80 : 8 dizaines.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['table', 'table', 'trou', 'probleme'], ['table', 'trou', 'choix', 'regle', 'probleme'], ['vingt', 'trou', 'regle', 'table', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), t = choisir(rnd, niveau === 0 ? [2, 10] : [2, 5, 10]), n = entre(rnd, 1, 10), sens = rnd() < 0.5;
    const ecr = sens ? `${n} × ${t}` : `${t} × ${n}`;
    if (type === 'table') return { type, t, n, sens, id: `t-${ecr}`, enonce: `Calcule :${grand(`${ecr} = …`)}`, saisie: true, bonne: String(n * t) };
    if (type === 'trou') return { type, t, n, sens, id: `h-${ecr}`, enonce: `Quel nombre manque ?${grand(sens ? `… × ${t} = ${n * t}` : `${t} × … = ${n * t}`)}`, saisie: true, bonne: String(n) };
    if (type === 'choix') return { type, t, n, id: `c-${ecr}`, enonce: `${ecr} = …`, choix: propositions(rnd, n * t, [n + t, n * t + t, n * t - t, n * 10 + t].filter((x) => x > 0)), bonne: String(n * t) };
    if (type === 'regle') { const [question, choix, bonne, pourquoi] = choisir(rnd, REG); return situation({ id: `r-${question}`, question, choix, bonne, pourquoi }); }
    if (type === 'vingt') { const x = rnd() < 0.4 ? 10 : 20, m = entre(rnd, x === 10 ? 2 : 1, x === 10 ? 10 : 5); return { type, m, x, id: `v-${m}-${x}`, enonce: `Calcule :${grand(`${m} × ${x} = …`)}`, saisie: true, bonne: String(m * x) }; }
    // Problèmes : roues, mains, billets (au moins 2 objets).
    if (n < 2) return null;
    const qui = prenom(rnd);
    if (t === 2) return probleme({ id: `pb-2-${n}`, histoire: `Dans le garage, il y a ${n} vélo${n > 1 ? 's' : ''}. Chaque vélo a 2 roues.`, question: 'Combien de roues y a-t-il ?', calcul: `${n} × 2`, bonne: String(2 * n), cherche: 'le nombre de roues.', etapes: [`${n} vélo${n > 1 ? 's' : ''} de 2 roues : ${n} × 2.`, `${n} × 2 = ${2 * n}`], phrase: `Il y a ${2 * n} roues.` });
    if (t === 5) return probleme({ id: `pb-5-${n}`, histoire: n > 1 ? `${qui} achète ${n} cahiers à 5 € chacun.` : `${qui} achète 1 cahier à 5 €.`, question: `Combien ${qui} paie-t-${il(qui)} ?`, calcul: `${n} × 5`, bonne: String(5 * n), cherche: n > 1 ? 'le prix de tous les cahiers.' : 'le prix à payer.', etapes: [`${n} fois 5 € : ${n} × 5.`, `${n} × 5 = ${5 * n}`], phrase: `${qui} paie ${5 * n} €.` });
    if (niveau === 2) { const m = entre(rnd, 2, 5); return probleme({ id: `pb-20-${m}`, histoire: `${qui} a ${m} billets de 20 €.`, question: `Combien d'euros ${qui} a-t-${il(qui)} ?`, calcul: `${m} × 20`, bonne: String(20 * m), cherche: 'l\'argent en tout.', etapes: [`${m} × 10 = ${10 * m}`, `× 20, c'est le double de × 10 : ${10 * m} + ${10 * m} = ${20 * m}`], phrase: `${qui} a ${20 * m} €.` }); }
    return probleme({ id: `pb-10-${n}`, histoire: `${qui} a ${n} billet${n > 1 ? 's' : ''} de 10 €.`, question: `Combien d'euros ${qui} a-t-${il(qui)} ?`, calcul: `${n} × 10`, bonne: String(10 * n), cherche: 'l\'argent en tout.', etapes: [`${n} × 10 = ${10 * n} (${n} dizaine${n > 1 ? 's' : ''})`], phrase: `${qui} a ${10 * n} €.` });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'vingt') return q.x === 10 ? `<p>${q.m} × 10, c'est ${q.m} dizaines : <b>${q.m * 10}</b>.</p>` : `<p>${q.m} × 10 = ${q.m * 10} ; × 20, c'est le double : ${q.m * 10} + ${q.m * 10} = <b>${q.m * 20}</b>.</p>`;
  const { t, n } = q, suite = Array.from({ length: n }, (_, i) => t * (i + 1)).join(', ');
  return `<p>${q.sens === false && n !== t ? `${t} × ${n} = ${n} × ${t} : l'ordre ne change pas le résultat. ` : ''}Je récite la table de ${t} : ${suite}. ${n} × ${t} = <b>${n * t}</b>${q.type === 'trou' ? ` : il manque <b>${n}</b>` : ''}.${t === 2 ? ` (C'est le double de ${n}.)` : t === 10 ? ` (${n} dizaine${n > 1 ? 's' : ''}.)` : ''}</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
