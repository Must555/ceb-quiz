// P5 · Grandeurs et mesures · « Les fractions plus grandes que 1 »
// (référentiel FWB, 5e primaire, bloc 2.4, p. 86 : reconnaitre une fraction inférieure, égale ou supérieure à l'unité ;
// rôles du numérateur et du dénominateur ; additionner des grandeurs fractionnées et simplifier ; multiplier par un
// entier et simplifier ; équivalences ; ordre de fractions de même dénominateur ou de même numérateur).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { barreFraction } from '../../dessins-p4.js';
import { frac, lireFraction, simplifier, pgcd } from './grandeurs5.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Plus petite, égale ou plus grande que 1', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Additionner, multiplier, 7/4 = 1 + 3/4', emoji: '1f680' },
  { nom: 'Défi', detail: 'Simplifier, fractions égales, ranger', emoji: '1f3c6' },
];
const dessin = (h) => `<span class="dessin">${h}</span>`;
const grand = (h) => `<span class="grand">${h}</span>`;
const f = (n, d) => `${n}/${d}`;
const D = [2, 3, 4, 5, 6, 8, 10];
const signeHtml = (x) => x.replace('<', '&lt;').replace('>', '&gt;');
const PLUS1 = ['plus petite que 1', 'égale à 1', 'plus grande que 1'];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['compare1', 'lire', 'compare1', 'entier', 'probleme'], ['somme', 'produit', 'entier', 'lire', 'probleme'], ['simplifier', 'egales', 'ranger', 'somme', 'produit', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), d = choisir(rnd, D);
    if (type === 'compare1') {
      const n = choisir(rnd, [entre(rnd, 1, d - 1), d, entre(rnd, d + 1, 3 * d)]), rep = PLUS1[Math.sign(n - d) + 1];
      return { type, n, d, id: `c-${n}-${d}`, enonce: `La fraction ${grand(frac(n, d))}est-elle plus petite que 1, égale à 1 ou plus grande que 1 ?`, consigneVoix: `${n} sur ${d} : plus petite, égale ou plus grande que 1 ?`, choix: [...PLUS1], bonne: rep };
    }
    if (type === 'lire') { // des barres coloriées au-delà d'une unité
      if (d > 8) return null;
      const n = entre(rnd, d + 1, 2 * d + d - 1);
      return { type, n, d, id: `l-${n}-${d}`, enonce: `Chaque barre est une unité. Quelle fraction est coloriée ? (Écris-la comme ceci : 7/4.)${dessin(barreFraction(d, n, { larg: 220 }))}`, saisie: true, bonne: f(n, d) };
    }
    if (type === 'entier') { // 7/4 = 1 + 3/4 ; 9/4 = 2 + 1/4
      const e = entre(rnd, 1, niveau ? 3 : 2), r = entre(rnd, 1, d - 1), n = e * d + r, quoi = rnd() < 0.5 ? 'entier' : 'reste';
      return { type, n, d, e, r, quoi, id: `e-${n}-${d}-${quoi}`, enonce: `Quel nombre manque ?${grand(`${frac(n, d)} = ${quoi === 'entier' ? '…' : e} + ${quoi === 'reste' ? `<span class="frac"><span>…</span><span>${d}</span></span>` : frac(r, d)}`)}`, consigneVoix: `${n} sur ${d} égale ${quoi === 'entier' ? 'combien' : e} plus ${quoi === 'reste' ? `combien sur ${d}` : `${r} sur ${d}`} ?`, saisie: true, bonne: String(quoi === 'entier' ? e : r) };
    }
    if (type === 'somme') {
      const a = entre(rnd, 1, d - 1), b = entre(rnd, 1, d - 1);
      if (a + b <= d && rnd() < 0.7) return null; // le plus souvent, la somme dépasse 1
      return { type, a, b, d, n: a + b, id: `s-${a}-${b}-${d}`, enonce: `Calcule :${grand(`${frac(a, d)} + ${frac(b, d)} = …`)}(Écris une fraction, par exemple 7/4.)`, consigneVoix: `${a} sur ${d} plus ${b} sur ${d} ?`, saisie: true, bonne: f(a + b, d) };
    }
    if (type === 'produit') {
      const a = entre(rnd, 1, d - 1), k = entre(rnd, 2, 6);
      if (k * a <= d) return null;
      return { type, a, k, d, n: k * a, id: `p-${k}-${a}-${d}`, enonce: `Calcule :${grand(`${k} × ${frac(a, d)} = …`)}(Écris une fraction, par exemple 7/4.)`, consigneVoix: `${k} fois ${a} sur ${d} ?`, saisie: true, bonne: f(k * a, d) };
    }
    if (type === 'simplifier') {
      const d0 = choisir(rnd, [2, 3, 4, 5]), n0 = entre(rnd, d0 + 1, 3 * d0), m = choisir(rnd, [2, 3, 4]);
      if (pgcd(n0, d0) > 1) return null;
      return { type, n: n0 * m, d: d0 * m, s: [n0, d0], id: `si-${n0 * m}-${d0 * m}`, enonce: `Simplifie le plus possible :${grand(`${frac(n0 * m, d0 * m)} = …`)}`, consigneVoix: `Simplifie ${n0 * m} sur ${d0 * m}.`, saisie: true, bonne: f(n0, d0) };
    }
    if (type === 'egales') {
      const d0 = choisir(rnd, [2, 3, 4, 5]), n0 = entre(rnd, 1, 2 * d0), m = choisir(rnd, [2, 3, 4]);
      if (n0 % d0 === 0) return null;
      return { type, n: n0, d: d0, m, id: `eg-${n0}-${d0}-${m}`, enonce: `Quel nombre manque ?${grand(`${frac(n0, d0)} = <span class="frac"><span>…</span><span>${d0 * m}</span></span>`)}`, consigneVoix: `${n0} sur ${d0} égale combien sur ${d0 * m} ?`, saisie: true, bonne: String(n0 * m) };
    }
    if (type === 'ranger') { // même dénominateur ou même numérateur
      const meme = rnd() < 0.5 ? 'den' : 'num';
      let a, b, c, e;
      if (meme === 'den') { a = entre(rnd, 1, 2 * d); c = entre(rnd, 1, 2 * d); b = d; e = d; } else { a = entre(rnd, 2, 9); c = a; b = choisir(rnd, D); e = choisir(rnd, D); }
      if (a === c && b === e) return null; // deux fois la même fraction
      if (a * e === c * b && rnd() < 0.7) return null;
      const sg = a * e < c * b ? '<' : a * e > c * b ? '>' : '=';
      return { type, meme, a, b, c, e, id: `r-${a}-${b}-${c}-${e}`, enonce: `Quel signe faut-il mettre ?${grand(`${frac(a, b)} … ${frac(c, e)}`)}`, consigneVoix: `${a} sur ${b}, ${c} sur ${e} : quel signe ?`, choix: ['<', '>', '='], bonne: sg };
    }
    // Problèmes : pizzas, bouteilles, rubans (le résultat dépasse souvent 1).
    const qui = prenom(rnd), sorte = choisir(rnd, ['pizzas', 'ruban', 'somme']);
    if (sorte === 'pizzas') { const k = entre(rnd, 3, 6), a = choisir(rnd, [1, 3]), dd = 4; return probleme({ id: `pb-p-${k}-${a}`, histoire: `${k} enfants mangent chacun ${f(a, dd)} de pizza.`, question: 'Quelle quantité de pizza mangent-ils en tout ? (Écris une fraction.)', calcul: `${k} × ${a}`, bonne: f(k * a, dd), frac: true, n: k * a, d: dd, cherche: `${k} fois ${f(a, dd)} de pizza.`, etapes: [`${k} × ${f(a, dd)} = ${f(k * a, dd)}`, ...(k * a > dd ? [`${f(k * a, dd)} = ${Math.floor(k * a / dd)} + ${f(k * a % dd, dd)}`.replace(' + 0/4', '')] : [])], phrase: `Ils mangent ${f(k * a, dd)} de pizza${k * a % dd === 0 ? ` (${k * a / dd} pizzas entières)` : k * a > dd ? `, c'est-à-dire ${Math.floor(k * a / dd)} pizza${Math.floor(k * a / dd) > 1 ? 's' : ''} et ${f(k * a % dd, dd)}` : ''}.` }); }
    if (sorte === 'ruban') { const dd = choisir(rnd, [4, 5, 10]), k = entre(rnd, 3, 8), a = entre(rnd, 1, dd - 1); if (k * a <= dd) return null; return probleme({ id: `pb-r-${k}-${a}-${dd}`, histoire: `${qui} coupe ${k} morceaux de ruban de ${f(a, dd)} de mètre chacun.`, question: `Quelle longueur de ruban a-t-${il(qui)} coupée en tout ? (Écris une fraction de mètre.)`, calcul: `${k} × ${a}`, bonne: f(k * a, dd), frac: true, n: k * a, d: dd, cherche: `${k} fois ${f(a, dd)} m.`, etapes: [`${k} × ${f(a, dd)} = ${f(k * a, dd)}`], phrase: `${qui} a coupé ${f(k * a, dd)} m de ruban, c'est plus que 1 m.` }); }
    const dd = choisir(rnd, [3, 4, 6]), a = entre(rnd, 1, dd - 1), b = entre(rnd, 1, dd - 1);
    if (a + b <= dd) return null;
    return probleme({ id: `pb-s-${a}-${b}-${dd}`, histoire: `${qui} verse ${f(a, dd)} de litre de jus dans une grande carafe, puis encore ${f(b, dd)} de litre.`, question: 'Quelle quantité de jus y a-t-il dans la carafe ? (Écris une fraction de litre.)', calcul: `${a} + ${b}`, bonne: f(a + b, dd), frac: true, n: a + b, d: dd, cherche: `${f(a, dd)} + ${f(b, dd)} : même dénominateur.`, etapes: [`${a} + ${b} = ${a + b}`, `${f(a, dd)} + ${f(b, dd)} = ${f(a + b, dd)}`], phrase: `Il y a ${f(a + b, dd)} de litre de jus dans la carafe${a + b > dd ? ", plus d'un litre" : ''}.` });
  });
}

// Juste : une fraction égale (simplifiée ou non), sauf pour « simplifie » (la plus simple seulement).
export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'entier' || q.type === 'egales') return String(r ?? '').trim().replace(/\D+$/, '') === q.bonne;
  const x = lireFraction(r);
  if (q.type === 'simplifier') return !!x && x[0] === q.s[0] && x[1] === q.s[1];
  const n = q.n, d = q.d;
  if (x) return x[0] * d === x[1] * n;
  return n % d === 0 && Number(String(r ?? '').trim().replace(/\D+$/, '')) === n / d; // « 2 » pour 8/4
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  const simp = q.n && q.d ? simplifier(q.n, q.d) : null, s = simp && simp[1] !== q.d ? ` = ${frac(...simp)}` : '';
  const [sn, sd] = simp ?? [q.n, q.d], ent = q.n && q.d && q.n > q.d ? ` = ${Math.floor(sn / sd)}${sn % sd ? ` + ${frac(sn % sd, sd)}` : ''}` : '';
  if (q.type === 'compare1') return `<p>Le dénominateur ${q.d} : l'unité est coupée en ${q.d} parts. ${q.n} part${q.n > 1 ? 's' : ''} : ${q.n < q.d ? `moins que ${q.d}, la fraction est <b>plus petite que 1</b>` : q.n === q.d ? `exactement ${q.d}, la fraction <b>vaut 1</b>` : `plus que ${q.d}, la fraction est <b>plus grande que 1</b>`}.</p>`;
  if (q.type === 'lire') return `<p>Chaque barre est coupée en ${q.d} parts : le dénominateur est ${q.d}. Je compte toutes les parts coloriées : ${q.n}. Réponse : <b>${frac(q.n, q.d)}</b>${ent}.</p>`;
  if (q.type === 'entier') return `<p>${frac(q.d, q.d)} = 1. Dans ${frac(q.n, q.d)}, il y a ${q.e} fois ${frac(q.d, q.d)} (${q.e * q.d} parts) et il reste ${q.r} part${q.r > 1 ? 's' : ''} : ${frac(q.n, q.d)} = <b>${q.e} + ${frac(q.r, q.d)}</b>.</p>`;
  if (q.type === 'somme') return `<p>Même dénominateur : j'additionne les numérateurs. ${q.a} + ${q.b} = ${q.n}, donc ${frac(q.a, q.d)} + ${frac(q.b, q.d)} = <b>${frac(q.n, q.d)}</b>${s}${ent}.</p>`;
  if (q.type === 'produit') return `<p>${q.k} fois ${frac(q.a, q.d)} : je multiplie le numérateur. ${q.k} × ${q.a} = ${q.n}, donc <b>${frac(q.n, q.d)}</b>${s}${ent}.</p>`;
  if (q.type === 'simplifier') { const g = q.n / q.s[0]; return `<p>Je divise le numérateur et le dénominateur par le même nombre, ${g} : ${q.n} : ${g} = ${q.s[0]} et ${q.d} : ${g} = ${q.s[1]}. Réponse : <b>${frac(...q.s)}</b>.</p>`; }
  if (q.type === 'egales') return `<p>${q.d} × ${q.m} = ${q.d * q.m} : je multiplie aussi le numérateur par ${q.m}. ${q.n} × ${q.m} = <b>${q.n * q.m}</b>.</p>`;
  return `<p>${q.meme === 'den' ? 'Même dénominateur : les parts ont la même taille, celle qui en a le plus est la plus grande.' : 'Même numérateur : le même nombre de parts ; les parts les plus grandes sont celles du plus petit dénominateur.'} ${frac(q.a, q.b)} <b>${signeHtml(q.bonne)}</b> ${frac(q.c, q.e)}.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
