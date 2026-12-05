// P4 · Grandeurs et mesures · « Additionner des fractions, multiplier par un nombre »
// (référentiel FWB, 4e primaire, bloc 2.4, p. 71 : additionner des grandeurs fractionnées de même dénominateur puis
// simplifier ; multiplier une grandeur fractionnée par un entier puis simplifier ; équivalences).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { barreFraction } from '../../dessins-p4.js';
import { frac, lireFraction, simplifier } from './grandeurs.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Additionner (même dénominateur)', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Multiplier par un nombre', emoji: '1f680' },
  { nom: 'Défi', detail: 'Simplifier, problèmes', emoji: '1f3c6' },
];
const D = [3, 4, 5, 6, 8, 10, 12];
const f = (n, d) => `${n}/${d}`;
const dessin = (h) => `<span class="dessin">${h}</span>`;

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['somme', 'somme', 'somme', 'probleme'], ['produit', 'somme', 'produit', 'probleme'], ['simplifier', 'somme', 'produit', 'probleme', 'simplifier']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const d = choisir(rnd, D);
    if (type === 'somme') {
      const a = entre(rnd, 1, d - 1), b = entre(rnd, 1, d - a);
      return { type, a, b, d, n: a + b, id: `s-${a}-${b}-${d}`, enonce: `Calcule :${grand(`${frac(a, d)} + ${frac(b, d)} = …`)}${niveau === 0 ? dessin(`${barreFraction(d, a, { larg: 150 })} <b>+</b> ${barreFraction(d, b, { larg: 150 })}`) : ''}`, consigneVoix: `${a} sur ${d} plus ${b} sur ${d} ?`, saisie: true, bonne: f(a + b, d) };
    }
    if (type === 'produit') {
      const a = entre(rnd, 1, 3), k = entre(rnd, 2, Math.floor(d / a));
      if (k * a > d || k < 2) return null;
      return { type, a, k, d, n: k * a, id: `p-${k}-${a}-${d}`, enonce: `Calcule :${grand(`${k} × ${frac(a, d)} = …`)}`, consigneVoix: `${k} fois ${a} sur ${d} ?`, saisie: true, bonne: f(k * a, d) };
    }
    if (type === 'simplifier') {
      const [n0, d0] = choisir(rnd, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 6], [5, 6]]), m = entre(rnd, 2, 4);
      if (![4, 6, 8, 10, 12, 20].includes(d0 * m)) return null; // dénominateurs du programme de P4
      return { type, n: n0 * m, d: d0 * m, s: [n0, d0], id: `si-${n0 * m}-${d0 * m}`, enonce: `Simplifie le plus possible :${grand(`${frac(n0 * m, d0 * m)} = …`)}`, consigneVoix: `Simplifie ${n0 * m} sur ${d0 * m}.`, saisie: true, bonne: f(n0, d0) };
    }
    const qui = prenom(rnd);
    if (rnd() < 0.5) {
      const a = entre(rnd, 1, Math.floor(d / 2)), b = entre(rnd, 1, Math.min(Math.floor(d / 2), d - a - 1));
      return probleme({ id: `pb-s-${a}-${b}-${d}`, histoire: `${qui} mange ${f(a, d)} d'un gâteau, et son frère en mange ${f(b, d)}.`, question: 'Quelle part du gâteau ont-ils mangée ensemble ? (Écris une fraction.)', calcul: `${a} + ${b}`, bonne: f(a + b, d), cherche: `${f(a, d)} + ${f(b, d)} : même dénominateur.`, etapes: [`${a} + ${b} = ${a + b}`, `${f(a, d)} + ${f(b, d)} = ${f(a + b, d)}${simplifier(a + b, d)[1] !== d ? ` = ${f(...simplifier(a + b, d))}` : ''}`], phrase: `Ils ont mangé ${f(a + b, d)} du gâteau.`, n: a + b, d, frac: true });
    }
    const k = entre(rnd, 2, 5), q4 = choisir(rnd, [4, 8, 10]);
    if (k > q4) return null;
    return probleme({ id: `pb-p-${k}-${q4}`, histoire: `${qui} coupe ${k} morceaux de ruban de ${f(1, q4)} de mètre chacun.`, question: 'Quelle longueur de ruban a-t-' + il(qui) + ' coupée en tout ? (Écris une fraction de mètre.)', calcul: `${k} × 1`, bonne: f(k, q4), cherche: `${k} fois ${f(1, q4)} m.`, etapes: [`${k} × ${f(1, q4)} = ${f(k, q4)}${k === q4 ? ' = 1' : simplifier(k, q4)[1] !== q4 ? ` = ${f(...simplifier(k, q4))}` : ''}`], phrase: k === q4 ? `${qui} a coupé ${f(k, q4)} m de ruban, c'est-à-dire 1 m.` : `${qui} a coupé ${f(k, q4)} m de ruban.`, n: k, d: q4, frac: true, implicites: [1] });
  });
}

// Juste : la fraction égale (simplifiée ou non), sauf pour « simplifie » (la forme la plus simple seulement). 1 accepté pour d/d.
export function estJuste(q, r) {
  if (q.type === 'simplifier') { const x = lireFraction(r); return !!x && x[0] === q.s[0] && x[1] === q.s[1]; }
  const x = lireFraction(r);
  if (x) return x[0] * q.d === x[1] * q.n;
  return q.n === q.d && /^\s*1(\s*(m|mètres?|metres?|gâteau|unité))?\s*$/i.test(String(r));
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  const simp = simplifier(q.n, q.d), s = q.n === q.d ? '' : simp[1] !== q.d ? ` = ${frac(...simp)}` : '';
  if (q.type === 'somme') return `<p>Même dénominateur : j'additionne les numérateurs et je garde le dénominateur : ${q.a} + ${q.b} = ${q.n}. Donc ${frac(q.a, q.d)} + ${frac(q.b, q.d)} = <b>${frac(q.n, q.d)}</b>${s}${q.n === q.d ? ' = 1' : ''}.</p>`;
  if (q.type === 'produit') return `<p>${q.k} × ${frac(q.a, q.d)}, c'est ${frac(q.a, q.d)} pris ${q.k} fois : ${q.k} × ${q.a} = ${q.n}. Réponse : <b>${frac(q.n, q.d)}</b>${s}${q.n === q.d ? ' = 1' : ''}.</p>`;
  const g = q.n / q.s[0];
  return `<p>Je divise le numérateur et le dénominateur par le même nombre (${g}) : ${frac(q.n, q.d)} = <b>${frac(...q.s)}</b>. On ne peut plus simplifier.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
