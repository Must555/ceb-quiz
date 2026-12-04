// P6 · Grandeurs et mesures · « Fractions équivalentes ; comparer des fractions »
// (référentiel FWB, 6e primaire, bloc 2.4, p. 101-102 : transformer une grandeur fractionnée en une grandeur équivalente ;
// simplifier ; justifier l'ordre de fractions de même numérateur par le rôle des dénominateurs ; identifier des fractions
// inférieures, égales ou supérieures à l'unité).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il } from '../../contextes.js';
import { situation } from '../p4/geo.js';
import { frac, lireFraction, simplifier, pgcd } from './grandeurs6.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Fractions équivalentes, même dénominateur', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Simplifier, même numérateur', emoji: '1f680' },
  { nom: 'Défi', detail: 'L\'intrus, comparer à 1, problèmes', emoji: '1f3c6' },
];
const F = (n, d) => `${n}/${d}`;
// Une proposition écrite en fraction (valeur « 3/4 », affichée en colonne).
const fc = (t) => ({ v: t, html: frac(...t.split('/')) });
// Une barre coupée en d parts, n coloriées (pour les explications).
const barre = (n, d) => `<svg viewBox="0 0 ${d * (240 / d) + 4} 30" width="244" height="30" aria-hidden="true">${Array.from({ length: d }, (_, i) => `<rect x="${2 + i * (240 / d)}" y="2" width="${240 / d}" height="26" class="fr-p${i < n ? ' on' : ''}"/>`).join('')}</svg>`;

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['equiv', 'equiv', 'memeDen', 'equiv', 'egal'], ['simplifier', 'memeNum', 'equiv', 'memeDen', 'simplifier'], ['intrus', 'memeNum', 'unite', 'simplifier', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'equiv') { // 3/4 = …/12
      const d = choisir(rnd, [2, 3, 4, 5, 6, 8, 10]), n = entre(rnd, 1, d - 1), k = entre(rnd, 2, niveau ? 9 : 5), haut = rnd() < 0.5;
      if (pgcd(n, d) > 1) return null;
      return { type, n, d, k, haut, id: `e-${n}-${d}-${k}-${haut}`, enonce: `Complète pour avoir des fractions équivalentes :${grand(haut ? `${frac(n, d)} = ${frac('…', d * k)}` : `${frac(n, d)} = ${frac(n * k, '…')}`)}`, saisie: true, bonne: String(haut ? n * k : d * k), nombre: true };
    }
    if (type === 'egal') { // quelle fraction est égale à 1/2 ?
      const [n, d] = choisir(rnd, [[1, 2], [1, 3], [3, 4], [2, 5], [1, 4]]), k = entre(rnd, 2, 4);
      const bon = F(n * k, d * k), faux = [F(n + 1, d + 1), F(n * k, d + k), F(n + k, d * k)].filter((x) => x !== bon && simplifier(...x.split('/').map(Number)).join('/') !== F(n, d));
      const choix = [...new Set([bon, ...faux])].slice(0, 3);
      if (choix.length < 3) return null;
      return { type, n, d, k, id: `g-${n}-${d}-${k}`, enonce: `Quelle fraction est égale à ${grand(`${frac(n, d)} ?`)}`, choix: melanger(choix.map(fc), rnd), bonne: bon };
    }
    if (type === 'simplifier') {
      const d0 = choisir(rnd, [3, 4, 5, 6, 7, 8, 9]), n0 = entre(rnd, 1, d0 - 1), k = entre(rnd, 2, 6);
      if (pgcd(n0, d0) > 1) return null;
      return { type, n: n0 * k, d: d0 * k, n0, d0, k, id: `s-${n0 * k}-${d0 * k}`, enonce: `Simplifie le plus possible :${grand(`${frac(n0 * k, d0 * k)} = …`)}(Écris par exemple 3/4.)`, saisie: true, bonne: F(n0, d0) };
    }
    if (type === 'memeDen' || type === 'memeNum') { // la plus grande
      const memeNum = type === 'memeNum', n = entre(rnd, 1, 7), d = entre(rnd, 3, 12), [a, b] = memeNum ? [[n, d], [n, d + choisir(rnd, [1, 2, 3, 5])]] : [[n, d], [n + choisir(rnd, [1, 2, 3]), d]];
      if (a[0] >= a[1] || b[0] >= b[1] || (memeNum && n < 1)) return null;
      const plus = rnd() < 0.5, ga = a[0] / a[1] > b[0] / b[1], bonne = (plus ? ga : !ga) ? F(...a) : F(...b);
      return { type, a, b, plus, id: `c-${F(...a)}-${F(...b)}-${plus}`, enonce: `Quelle fraction est <b>la plus ${plus ? 'grande' : 'petite'}</b> ?`, choix: melanger([F(...a), F(...b)].map(fc), rnd), bonne };
    }
    if (type === 'intrus') { // une fraction n'est pas équivalente aux autres
      const [n, d] = choisir(rnd, [[1, 2], [2, 3], [3, 4], [1, 3], [2, 5], [3, 5]]), ks = melanger([2, 3, 4, 5, 6], rnd).slice(0, 3), faux = F(n * ks[0] + 1, d * ks[0]);
      if (simplifier(n * ks[0] + 1, d * ks[0]).join('/') === F(n, d)) return null;
      return { type, n, d, faux, id: `i-${n}-${d}-${ks.join('')}`, enonce: `Trois de ces fractions sont équivalentes. <b>Laquelle ne l'est pas ?</b>`, choix: melanger([...ks.map((k) => F(n * k, d * k)), faux].map(fc), rnd), bonne: faux };
    }
    if (type === 'unite') {
      const d = entre(rnd, 2, 10), n = choisir(rnd, [d - entre(rnd, 1, d - 1), d, d + entre(rnd, 1, 5)]), r = n < d ? 'plus petite que 1' : n === d ? 'égale à 1' : 'plus grande que 1';
      return { type, n, d, id: `u-${n}-${d}`, enonce: `La fraction ${grand(frac(n, d))}est…`, choix: ['plus petite que 1', 'égale à 1', 'plus grande que 1'], bonne: r };
    }
    // Problème : comparer deux parts (même numérateur)
    const [a, b] = melanger([prenom(rnd), prenom(rnd)], rnd), n = entre(rnd, 1, 3), d1 = entre(rnd, n + 1, 6), d2 = d1 + entre(rnd, 2, 4);
    if (a === b) return null;
    return situation({ id: `p-${n}-${d1}-${d2}`, histoire: `Deux tartes pareilles. ${a} mange ${F(n, d1)} de la première, ${b} mange ${F(n, d2)} de la seconde.`, question: 'Qui a mangé le plus de tarte ?', choix: melanger([a, b, 'les deux autant'], rnd), bonne: a, pourquoi: `Même numérateur (${n}) : la tarte coupée en ${d1} a de plus grandes parts que celle coupée en ${d2}. ${F(n, d1)} > ${F(n, d2)} : c'est ${a}.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.nombre) return Number(String(r ?? '').trim()) === Number(q.bonne);
  const f = lireFraction(r); return !!f && F(...f) === q.bonne;
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'equiv') return `<p>${q.haut ? `${q.d} × ${q.k} = ${q.d * q.k} : le dénominateur a été multiplié par ${q.k}. Je multiplie aussi le numérateur : ${q.n} × ${q.k} = <b>${q.n * q.k}</b>.` : `${q.n} × ${q.k} = ${q.n * q.k} : le numérateur a été multiplié par ${q.k}. Je multiplie aussi le dénominateur : ${q.d} × ${q.k} = <b>${q.d * q.k}</b>.`}</p>`;
  if (q.type === 'egal') return `<p>Je multiplie le numérateur et le dénominateur par le même nombre : ${q.n} × ${q.k} = ${q.n * q.k} et ${q.d} × ${q.k} = ${q.d * q.k}. <b>${q.bonne}</b> = ${F(q.n, q.d)}. Ajouter le même nombre en haut et en bas ne donne pas une fraction égale.</p>`;
  if (q.type === 'simplifier') return `<p>Je divise le numérateur et le dénominateur par ${q.k} : ${q.n} : ${q.k} = ${q.n0} et ${q.d} : ${q.k} = ${q.d0}. On ne peut plus simplifier : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'memeDen') return `<p>Même dénominateur : les parts ont la même taille. ${q.plus ? 'La plus grande fraction a le plus grand numérateur' : 'La plus petite fraction a le plus petit numérateur'}. Réponse : <b>${q.bonne}</b>.</p>${barre(...q.a)}<br>${barre(...q.b)}`;
  if (q.type === 'memeNum') return `<p>Même numérateur : autant de parts, mais plus le dénominateur est grand, plus les parts sont petites${q.plus ? '' : ' : la plus petite fraction a le plus grand dénominateur'}. Réponse : <b>${q.bonne}</b>.</p>${barre(...q.a)}<br>${barre(...q.b)}`;
  if (q.type === 'intrus') return `<p>Les fractions équivalentes à ${F(q.n, q.d)} s'obtiennent en multipliant le numérateur et le dénominateur par le même nombre. <b>${q.faux}</b> ne se simplifie pas en ${F(q.n, q.d)}.</p>`;
  return `<p>Numérateur ${q.n}, dénominateur ${q.d} : ${q.n < q.d ? 'le numérateur est plus petit, la fraction est plus petite que 1' : q.n === q.d ? 'ils sont égaux, la fraction vaut 1' : 'le numérateur est plus grand, la fraction est plus grande que 1'}. Réponse : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
