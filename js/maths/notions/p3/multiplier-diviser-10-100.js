// P3 · Nombres et calculs · « × 10, × 100, × 20, × 4, × 8 ; : 10 et : 4 »
// (référentiel FWB, 3e primaire, bloc 3.2, p. 61 : multiplications par 10, 100, 20, 4 et 8 ; divisions par 10 et 4).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { estJuste, esp, propositions } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: '× 10, × 100, : 10', emoji: '1f331' },
  { nom: 'Entrainement', detail: '× 4 (double du double), × 20', emoji: '1f680' },
  { nom: 'Défi', detail: '× 8, : 4 (moitié de la moitié)', emoji: '1f3c6' },
];
// [opération, nombre] ; résultats jusqu'à 1 000 pour × 10, × 100, × 20 et : 10 ; jusqu'à 100 pour × 4, × 8 et : 4.
function tirer(op, rnd) {
  return { 'x10': entre(rnd, 3, 99), 'x100': entre(rnd, 2, 10), 'x20': choisir(rnd, [entre(rnd, 3, 15), 5 * entre(rnd, 2, 10)]), 'x4': entre(rnd, 6, 25), 'x8': entre(rnd, 3, 12), 'd10': 10 * entre(rnd, 3, 99), 'd4': 4 * entre(rnd, 3, 25) }[op];
}
const calc = (op, n) => ({ x10: n * 10, x100: n * 100, x20: n * 20, x4: n * 4, x8: n * 8, d10: n / 10, d4: n / 4 })[op];
const ecr = (op) => ({ x10: '× 10', x100: '× 100', x20: '× 20', x4: '× 4', x8: '× 8', d10: ': 10', d4: ': 4' })[op];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const ops = [['x10', 'x100', 'd10', 'x10'], ['x4', 'x20', 'x10', 'd10', 'x100'], ['x8', 'd4', 'x4', 'x20', 'd10']][niveau];
  const types = [['calcul', 'calcul', 'piege', 'probleme'], ['calcul', 'calcul', 'piege', 'probleme'], ['calcul', 'calcul', 'piege', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'probleme') return probleme3(niveau, rnd);
    const op = choisir(rnd, ops), n = tirer(op, rnd), r = calc(op, n);
    if (r > 1000 || !Number.isInteger(r)) return null;
    if (type === 'piege') {
      const faux = { x10: [n * 100, n + 10, n], x100: [n * 10, n * 1000, n + 100], x20: [n * 2, n * 200, n + 20], x4: [n * 2, n + 4, n * 8], x8: [n * 4, n + 8, n * 6], d10: [n / 100, n - 10, n * 10, n / 10 + 10, n / 10 - 1], d4: [n / 2, n - 4, n / 8, n / 4 + 4] }[op];
      return { type, op, n, r, id: `p-${op}-${n}`, enonce: `Combien font ${grand(`${esp(n)} ${ecr(op)}`)} ?`, choix: propositions(rnd, r, faux.filter((x) => Number.isInteger(x) && x > 0)), bonne: esp(r) };
    }
    return { type, op, n, r, id: `c-${op}-${n}`, enonce: `Calcule :${grand(`${esp(n)} ${ecr(op)}`)}`, saisie: true, bonne: String(r) };
  });
}

function probleme3(niveau, rnd) {
  const qui = prenom(rnd);
  if (niveau === 0) { const n = entre(rnd, 3, 9); return probleme({ id: `pb-10-${n}`, histoire: `Un paquet contient 10 cartes. ${qui} achète ${n} paquets.`, question: 'Combien de cartes a-t-' + il(qui) + ' ?', calcul: `${n} × 10`, bonne: String(n * 10), cherche: `${n} × 10.`, etapes: [`${n} × 10 = ${esp(n * 10)} (les chiffres glissent d'un rang vers la gauche)`], phrase: `${qui} a ${esp(n * 10)} cartes.` }); }
  if (niveau === 1) { const n = entre(rnd, 6, 24); return probleme({ id: `pb-4-${n}`, histoire: `Une table a 4 pieds. Dans la classe, il y a ${n} tables.`, question: 'Combien de pieds de table y a-t-il en tout ?', calcul: `${n} × 4`, bonne: String(n * 4), cherche: `${n} × 4, c'est-à-dire le double du double.`, etapes: [`Le double de ${n}, c'est ${n * 2}.`, `Le double de ${n * 2}, c'est ${n * 4}.`], phrase: `Il y a ${n * 4} pieds de table.` }); }
  const n = 4 * entre(rnd, 5, 25);
  return probleme({ id: `pb-d4-${n}`, histoire: `${qui} partage ${n} autocollants en 4 tas égaux.`, question: 'Combien d\'autocollants y a-t-il dans un tas ?', calcul: `${n} : 4`, bonne: String(n / 4), cherche: `${n} : 4, c'est-à-dire la moitié de la moitié.`, etapes: [`La moitié de ${n}, c'est ${n / 2}.`, `La moitié de ${n / 2}, c'est ${n / 4}.`], phrase: `Il y a ${n / 4} autocollants dans un tas.` });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  const n = q.n, r = q.r;
  const comment = {
    x10: `× 10 : chaque chiffre glisse d'un rang vers la gauche, un 0 prend la place des unités`,
    x100: `× 100 : chaque chiffre glisse de deux rangs vers la gauche, deux 0 prennent la place des dizaines et des unités`,
    x20: `× 20, c'est × 2 puis × 10 : ${esp(n)} × 2 = ${esp(n * 2)}, puis ${esp(n * 2)} × 10`,
    x4: `× 4, c'est le double du double : ${esp(n)} → ${esp(n * 2)} → ${esp(n * 4)}`,
    x8: `Pour × 8, je double trois fois : ${esp(n)} → ${esp(n * 2)} → ${esp(n * 4)} → ${esp(n * 8)}`,
    d10: `Diviser par 10 un nombre qui finit par 0 : chaque chiffre glisse d'un rang vers la droite, et le 0 des unités disparait`,
    d4: `Diviser par 4, c'est prendre la moitié de la moitié : ${esp(n)} → ${esp(n / 2)} → ${esp(n / 4)}`,
  }[q.op];
  return `<p>${comment}. ${esp(n)} ${ecr(q.op)} = <b>${esp(r)}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
