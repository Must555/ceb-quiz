// P4 · Grandeurs et mesures · « Les fractions : cinquièmes, dixièmes, centièmes… »
// (référentiel FWB, 4e primaire, bloc 2.4, p. 71 : 1/2, 1/4, 1/8, 1/3, 1/6, 1/12, 1/5, 1/10, 1/20, 1/100, 1/1000 ;
// numérateur, dénominateur ; recomposer l'unité ; représenter, reconnaitre ; équivalences ; ordonner).
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { barreFraction, disqueFraction } from '../../dessins-p4.js';
import { frac, lireFraction } from './grandeurs.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Lire une fraction coloriée', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Refaire l\'unité, fractions égales', emoji: '1f680' },
  { nom: 'Défi', detail: 'Ranger, la fraction d\'une quantité', emoji: '1f3c6' },
];
const D = [2, 3, 4, 5, 6, 8, 10, 12];
const NOM1 = { 2: 'demi', 3: 'tiers', 4: 'quart', 5: 'cinquième', 6: 'sixième', 8: 'huitième', 10: 'dixième', 12: 'douzième', 20: 'vingtième', 100: 'centième' };
const NOMS = { 2: 'demis', 3: 'tiers', 4: 'quarts', 5: 'cinquièmes', 6: 'sixièmes', 8: 'huitièmes', 10: 'dixièmes', 12: 'douzièmes', 20: 'vingtièmes', 100: 'centièmes' };
const dessin = (h) => `<span class="dessin">${h}</span>`;
const fig = (n, k, rnd) => (n <= 8 && rnd() < 0.4 ? disqueFraction(n, k) : barreFraction(n, k));
const EGAL = [[1, 2, [[2, 4], [4, 8], [3, 6], [6, 12], [5, 10], [10, 20], [50, 100]]], [1, 3, [[2, 6], [4, 12]]], [1, 4, [[2, 8], [3, 12], [5, 20], [25, 100]]], [1, 5, [[2, 10], [4, 20], [20, 100]]], [3, 4, [[6, 8], [9, 12], [75, 100]]], [2, 5, [[4, 10], [40, 100]]], [1, 10, [[10, 100], [2, 20]]]];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['lire', 'lire', 'colorier', 'probleme'], ['unite', 'egale', 'lire', 'colorier', 'probleme'], ['comparer', 'de', 'egale', 'unite', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'lire') {
      const n = choisir(rnd, niveau === 0 ? [2, 3, 4, 5, 6, 8] : D), k = entre(rnd, 1, n - 1);
      return { type, n, k, id: `l-${n}-${k}`, enonce: `Quelle fraction est coloriée ? (Écris-la comme ceci : 3/4.)${dessin(fig(n, k, rnd))}`, saisie: true, bonne: `${k}/${n}` };
    }
    if (type === 'colorier') {
      const n = choisir(rnd, D), k = entre(rnd, 1, n - 1);
      const autres = [[n, n - k], [n + (n < 12 ? 2 : -2), k], [k + 1 < n ? n : n + 1, k + 1 < n ? k + 1 : k]].filter(([a, b]) => b > 0 && b < a && !(a === n && b === k) && b * n !== a * k);
      const vus = new Set([`${n}/${k}`]), opts = [[n, k]];
      for (const x of autres) if (!vus.has(x.join('/')) && opts.length < 3) { vus.add(x.join('/')); opts.push(x); }
      if (opts.length < 3) return null;
      return { type, n, k, id: `c-${n}-${k}`, enonce: `Où vois-tu ${frac(k, n)} colorié ?`, choix: melanger(opts.map(([a, b]) => ({ v: `${b}/${a}`, html: barreFraction(a, b, { larg: 180 }) })), rnd), bonne: `${k}/${n}`, bonneTexte: `${k}/${n}` };
    }
    if (type === 'unite') {
      const n = choisir(rnd, [5, 10, 4, 8]), k = entre(rnd, 1, n - 1), o = choisir(rnd, ['tablette de chocolat', 'bouteille', 'tarte']);
      return { type, n, k, id: `u-${n}-${k}`, enonce: `J'ai ${frac(k, n)} d'une ${o}. Combien de ${NOMS[n]} me manque-t-il pour avoir la ${o} entière ?${dessin(barreFraction(n, k))}`, saisie: true, bonne: String(n - k) };
    }
    if (type === 'egale') {
      const [a, b, liste] = choisir(rnd, EGAL), [c, d] = choisir(rnd, liste), cache = rnd() < 0.7 ? 'num' : 'den';
      return { type, a, b, c, d, id: `e-${a}-${b}-${c}-${d}-${cache}`, enonce: `Complète pour que les deux fractions soient égales :${grand(`${frac(a, b)} = ${cache === 'num' ? frac('…', d) : frac(c, '…')}`)}`, consigneVoix: `${a} sur ${b} égale ${cache === 'num' ? `combien sur ${d}` : `${c} sur combien`} ?`, saisie: true, bonne: String(cache === 'num' ? c : d) };
    }
    if (type === 'comparer') {
      const meme = rnd() < 0.5 ? 'den' : 'num';
      let a, b, c, d;
      if (meme === 'den') { b = d = choisir(rnd, D); a = entre(rnd, 1, b - 1); c = entre(rnd, 1, b - 1); }
      else { a = c = entre(rnd, 1, 3); b = choisir(rnd, D.filter((x) => x > a)); d = choisir(rnd, D.filter((x) => x > c)); }
      if (a === c && b === d) return null;
      const s = a * d < c * b ? '<' : a * d > c * b ? '>' : '=';
      return { type, a, b, c, d, meme, id: `co-${a}-${b}-${c}-${d}`, enonce: `Quel signe faut-il mettre ?${grand(`${frac(a, b)} … ${frac(c, d)}`)}`, consigneVoix: `${a} sur ${b}, et ${c} sur ${d} : quel signe ?`, choix: ['<', '>', '='], bonne: s };
    }
    if (type === 'de') {
      const n = choisir(rnd, [2, 4, 5, 10, 3]), k = entre(rnd, 1, n - 1), m = n * entre(rnd, 2, 10);
      const u = choisir(rnd, ['€', 'bonbons', 'm']);
      return { type, n, k, m, u, id: `d-${n}-${k}-${m}-${u}`, enonce: `Combien font ${frac(k, n)} de ${m} ${u} ?`, consigneVoix: `Combien font ${k} sur ${n} de ${m} ${u} ?`, saisie: true, bonne: String((m / n) * k) };
    }
    const qui = prenom(rnd), n = choisir(rnd, [6, 8, 10, 12]), k = entre(rnd, 1, n - 2);
    return probleme({ id: `pb-${n}-${k}`, histoire: `Une pizza est coupée en ${n} parts égales. ${qui} et ${il(qui) === 'elle' ? 'ses amies' : 'ses amis'} en mangent ${k}.`, question: 'Combien de parts reste-t-il ? (Écris le nombre de parts.)', calcul: `${n} − ${k}`, bonne: String(n - k), cherche: `les parts qui restent sur ${n}.`, etapes: [`${n} − ${k} = ${n - k}`, `Il reste ${n - k}/${n} de la pizza.`], phrase: `Il reste ${n - k} parts, soit ${n - k}/${n} de la pizza.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'lire') { const f = lireFraction(r); return !!f && f[0] * q.n === f[1] * q.k; } // 2/4 accepté pour 1/2
  return lireNombre(r) === Number(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'lire') return `<p>L'unité est coupée en <b>${q.n}</b> parts égales (le dénominateur). <b>${q.k}</b> ${q.k > 1 ? 'parts sont coloriées' : 'part est coloriée'} (le numérateur). C'est ${frac(q.k, q.n)}.</p>`;
  if (q.type === 'colorier') return `<p>${frac(q.k, q.n)} : l'unité coupée en ${q.n} parts égales, ${q.k} ${q.k > 1 ? 'coloriées' : 'coloriée'}.</p>${dessin(barreFraction(q.n, q.k))}`;
  if (q.type === 'unite') return `<p>L'unité entière, c'est ${frac(q.n, q.n)}. J'ai ${q.k} ${q.k > 1 ? NOMS[q.n] : NOM1[q.n]} : il en manque ${q.n} − ${q.k} = <b>${q.n - q.k}</b>.</p>`;
  if (q.type === 'egale') { const f = q.c / q.a; return `<p>On multiplie le numérateur et le dénominateur par le même nombre (× ${f}) : ${frac(q.a, q.b)} = ${frac(q.c, q.d)}.</p>`; }
  if (q.type === 'comparer') return q.meme === 'den' ? `<p>Même dénominateur : les parts ont la même taille. Je compare les numérateurs : ${q.a} et ${q.c}. Réponse : <b>${q.bonne.replace('<', '&lt;').replace('>', '&gt;')}</b>.</p>` : `<p>Même numérateur : plus le dénominateur est grand, plus les parts sont petites. ${Math.max(q.b, q.d)} > ${Math.min(q.b, q.d)}, donc les parts de ${frac(q.a, Math.max(q.b, q.d))} sont plus petites. Réponse : <b>${q.bonne.replace('<', '&lt;').replace('>', '&gt;')}</b>.</p>`;
  return `<p>${frac(1, q.n)} de ${q.m}, c'est ${q.m} : ${q.n} = ${q.m / q.n}. ${q.k > 1 ? `${frac(q.k, q.n)}, c'est ${q.k} fois plus : ${q.k} × ${q.m / q.n} = ` : ''}<b>${q.bonne} ${q.u}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
