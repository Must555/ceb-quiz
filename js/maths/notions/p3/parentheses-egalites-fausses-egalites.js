// P3 · Nombres et calculs · « Parenthèses, égalités et fausses égalités »
// (référentiel FWB, 3e primaire, bloc 3.2, p. 60-61 : égalité (=, ≠) ; parenthèses ; égalité en équivalence jusqu'à
// 100 ; enchainements ; ajuster une fausse égalité).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { estJuste } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: '= ou ≠ ? ; 8 + 7 = … + 5', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Les parenthèses d\'abord ; 25 + 25 = 5 × …', emoji: '1f680' },
  { nom: 'Défi', detail: 'Corriger une fausse égalité', emoji: '1f3c6' },
];
// Une écriture qui vaut v (jusqu'à 100) : addition, soustraction ou multiplication des tables.
function ecriture(rnd, v, sorte) {
  if (sorte === '+') { const a = entre(rnd, 1, v - 1); return [`${a} + ${v - a}`, a, v - a]; }
  if (sorte === '−') { const b = entre(rnd, 1, 30); return v + b <= 100 ? [`${v + b} − ${b}`, v + b, b] : null; }
  const ds = [2, 3, 4, 5, 6, 10].filter((d) => v % d === 0 && v / d <= 10 && v / d >= 2);
  if (!ds.length) return null;
  const d = choisir(rnd, ds);
  return [`${v / d} × ${d}`, v / d, d];
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['signe', 'trou', 'signe', 'probleme'], ['parentheses', 'equivalence', 'signe', 'trou', 'probleme'], ['corriger', 'parentheses', 'equivalence', 'corriger', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'signe') {
      const v = choisir(rnd, [12, 15, 16, 18, 20, 24, 30, 36, 40, 50]), g = ecriture(rnd, v, choisir(rnd, ['+', '×'])), egal = rnd() < 0.5, w = egal ? v : v + choisir(rnd, [-2, -1, 1, 2]), d = ecriture(rnd, w, choisir(rnd, ['+', '−', '×']));
      if (!g || !d || g[0] === d[0]) return null;
      return { type, g: g[0], d: d[0], v, w, id: `s-${g[0]}-${d[0]}`, enonce: `Quel signe faut-il ?${grand(`${g[0]} … ${d[0]}`)}`, choix: ['=', '≠'], bonne: v === w ? '=' : '≠' };
    }
    if (type === 'trou') { const a = entre(rnd, 6, 9), b = entre(rnd, 5, 9), c = entre(rnd, 2, Math.min(9, a + b - 1)); return { type, a, b, c, id: `t-${a}-${b}-${c}`, enonce: `Quel nombre manque ?${grand(`${a} + ${b} = … + ${c}`)}`, saisie: true, bonne: String(a + b - c) }; }
    if (type === 'parentheses') {
      const sorte = choisir(rnd, ['(+)×', '−(+)', '(−)×', '+(×)']), a = entre(rnd, 2, 9), b = entre(rnd, 2, 9), c = entre(rnd, 2, 6);
      const [txt, v, etape] = { '(+)×': [`(${a} + ${b}) × ${c}`, (a + b) * c, `${a} + ${b} = ${a + b}, puis ${a + b} × ${c}`], '−(+)': [`${10 * a + 30} − (${b} + ${c * 3})`, 10 * a + 30 - b - c * 3, `${b} + ${c * 3} = ${b + c * 3}, puis ${10 * a + 30} − ${b + c * 3}`], '(−)×': [`(${a + b + 2} − ${b}) × ${c}`, (a + 2) * c, `${a + b + 2} − ${b} = ${a + 2}, puis ${a + 2} × ${c}`], '+(×)': [`${a * 5} + (${b} × ${c})`, a * 5 + b * c, `${b} × ${c} = ${b * c}, puis ${a * 5} + ${b * c}`] }[sorte];
      return v > 0 && v <= 100 ? { type, sorte, txt, v, etape, id: `p-${txt}`, enonce: `Calcule :${grand(txt)}`, saisie: true, bonne: String(v) } : null;
    }
    if (type === 'equivalence') {
      const v = choisir(rnd, [20, 24, 30, 36, 40, 50, 60]), g = ecriture(rnd, v, '+'), ds = [2, 3, 4, 5, 6, 10].filter((d) => v % d === 0 && v / d <= 10);
      if (!g || !ds.length) return null;
      const d = choisir(rnd, ds);
      return { type, g: g[0], d, v, id: `e-${g[0]}-${d}`, enonce: `Complète :${grand(`${g[0]} = ${d} × …`)}`, saisie: true, bonne: String(v / d) };
    }
    if (type === 'corriger') {
      const v = choisir(rnd, [12, 18, 20, 24, 30, 36, 40]), g = ecriture(rnd, v, '×'), b = entre(rnd, 2, 9), faux = entre(rnd, 1, 9);
      if (!g || faux === b || v + b > 100 || `${g[0]} ${v + b}`.includes(String(faux))) return null; // le nombre à changer n'apparait qu'une fois
      const droite = `${v + b} − ${faux}`;
      return { type, g: g[0], v, b, faux, id: `c-${g[0]}-${v + b}-${faux}`, enonce: `Cette égalité est fausse :${grand(`${g[0]} = ${droite}`)}Quel nombre faut-il écrire à la place du ${faux} pour qu'elle devienne juste ?`, saisie: true, bonne: String(b) };
    }
    // probleme : un enchainement avec parenthèses
    const qui = prenom(rnd), p = entre(rnd, 3, 8), n = entre(rnd, 2, 5), m = entre(rnd, 2, 5);
    return probleme({ id: `pb-${p}-${n}-${m}`, histoire: `${qui} achète ${n} cahiers et ${m} classeurs. Chaque article coute ${p} €.`, question: `Combien paie-t-${il(qui)} en tout ?`, calcul: `(${n} + ${m}) × ${p}`, bonne: String((n + m) * p),
      cherche: `le nombre d'articles, puis le prix : (${n} + ${m}) × ${p}.`, etapes: [`D'abord les parenthèses : ${n} + ${m} = ${n + m} articles`, `Puis ${n + m} × ${p} = ${(n + m) * p}`], phrase: `${qui} paie ${(n + m) * p} € en tout.` });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'signe') return `<p>Je calcule chaque côté : ${q.g} = ${q.v} et ${q.d} = ${q.w}. ${q.v === q.w ? `${q.v} = ${q.w} : c'est une égalité, <b>=</b>.` : `${q.v} n'est pas égal à ${q.w} : <b>≠</b>.`}</p>`;
  if (q.type === 'trou') return `<p>À gauche : ${q.a} + ${q.b} = ${q.a + q.b}. À droite aussi, il faut ${q.a + q.b} : ${q.a + q.b} − ${q.c} = <b>${q.bonne}</b>. Le signe = veut dire « vaut autant que ».</p>`;
  if (q.type === 'parentheses') return `<p>D'abord les parenthèses : ${q.etape} = <b>${q.v}</b>.</p>`;
  if (q.type === 'equivalence') return `<p>À gauche : ${q.g} = ${q.v}. À droite, il faut aussi ${q.v}. Je cherche ${q.d} × … = ${q.v}. Dans la table de ${q.d}, je trouve ${q.d} × <b>${q.bonne}</b> = ${q.v}.</p>`;
  return `<p>À gauche : ${q.g} = ${q.v}. À droite : ${q.v + q.b} − ${q.faux} = ${q.v + q.b - q.faux}, ce n'est pas ${q.v}. Il faut ${q.v + q.b} − … = ${q.v}. Pour trouver le nombre qui manque, je calcule ${q.v + q.b} − ${q.v} = <b>${q.b}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
