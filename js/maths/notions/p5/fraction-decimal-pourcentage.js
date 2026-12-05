// P5 · Grandeurs et mesures · « Fraction, nombre décimal, pourcentage »
// (référentiel FWB, 5e primaire, bloc 2.4, p. 86 : écrire la mesure d'une grandeur fractionnée sous forme de pourcentage
// et de nombre décimal ; une fraction de dénominateur 100 exprime un pourcentage, et inversement ; carré de 100).
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { carre100 } from '../../dessins-p5.js';
import { frac, lireFraction } from './grandeurs5.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Le carré de 100 : trois écritures', emoji: '1f331' },
  { nom: 'Entrainement', detail: '1/4 = 0,25 = 25 %, compléter', emoji: '1f680' },
  { nom: 'Défi', detail: 'Comparer, l\'intrus, problèmes', emoji: '1f3c6' },
];
const dessin = (h) => `<span class="dessin">${h}</span>`;
const grand = (h) => `<span class="grand">${h}</span>`;
const signeHtml = (x) => x.replace('<', '&lt;').replace('>', '&gt;');
// Parts : [numérateur, dénominateur] → pourcentage entier.
const PARTS = [[1, 2], [1, 4], [3, 4], [1, 10], [3, 10], [7, 10], [9, 10], [1, 5], [2, 5], [3, 5], [4, 5], [1, 20], [3, 20], [1, 25], [1, 50]];
const pcDe = ([n, d]) => (n * 100) / d;
const dec = (p) => (p === 100 ? '1' : `0,${String(p).padStart(2, '0')}`.replace(/0$/, '')); // 75 → « 0,75 », 50 → « 0,5 »
const ECRIT = { fraction: 'en fraction sur 100', decimal: 'en nombre décimal', pourcent: 'en pourcentage' };

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['carre', 'carre', 'completer', 'egale', 'probleme'], ['completer', 'egale', 'carre', 'completer', 'probleme'], ['comparer', 'intrus', 'completer', 'egale', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'carre') {
      const k = niveau === 0 ? choisir(rnd, [10, 20, 25, 30, 40, 50, 60, 75, 80, 90]) : entre(rnd, 3, 97), quoi = choisir(rnd, ['fraction', 'decimal', 'pourcent']);
      return { type, k, quoi, id: `c-${k}-${quoi}`, enonce: `Écris la part coloriée <b>${ECRIT[quoi]}</b>.${dessin(carre100(k))}${quoi === 'fraction' ? '(Par exemple : 30/100.)' : ''}`, saisie: true, bonne: quoi === 'fraction' ? `${k}/100` : quoi === 'decimal' ? dec(k) : `${k} %` };
    }
    if (type === 'completer') {
      const pt = choisir(rnd, niveau === 0 ? PARTS.slice(0, 7) : PARTS), p = pcDe(pt), sorte = choisir(rnd, niveau === 0 ? ['f-p', 'd-p'] : ['f-p', 'd-p', 'p-d', 'f-d', 'p-f']);
      const [g, quoi, bonne] = { 'f-p': [frac(...pt), '… %', `${p} %`], 'd-p': [dec(p), '… %', `${p} %`], 'p-d': [`${p} %`, '… (en nombre décimal)', dec(p)], 'f-d': [frac(...pt), '… (en nombre décimal)', dec(p)], 'p-f': [`${p} %`, `<span class="frac"><span>…</span><span>100</span></span>`, String(p)] }[sorte];
      return { type, pt, p, sorte, id: `k-${pt.join('-')}-${sorte}`, enonce: `Complète :${grand(`${g} = ${quoi}`)}`, saisie: true, bonne };
    }
    if (type === 'egale') { // pièges : 1/4 → « 4 % » ou « 14 % » ; 0,75 → « 0,75 % » ou « 7 % »
      const pt = choisir(rnd, PARTS), p = pcDe(pt), forme = choisir(rnd, ['fraction', 'decimal']), bon = `${p} %`;
      const pieges = forme === 'fraction' ? [`${pt[1]} %`, pt[0] * 10 + pt[1] <= 100 && pt[1] < 10 ? `${pt[0]}${pt[1]} %` : `${pt[0]} %`] : [`${dec(p)} %`, `${Math.floor(p / 10) || 1} %`];
      const cands = [...new Set([bon, ...pieges])];
      if (cands.length < 3) return null;
      return { type, pt, p, forme, id: `e-${pt.join('-')}-${forme}`, enonce: `Quel pourcentage est égal à ${grand(`${forme === 'fraction' ? frac(...pt) : dec(p)} ?`)}`, choix: melanger(cands, rnd), bonne: bon };
    }
    if (type === 'comparer') {
      const [a, b] = melanger([...PARTS], rnd), fa = choisir(rnd, ['f', 'd', 'p']), fb = choisir(rnd, ['f', 'd', 'p'].filter((x) => x !== fa));
      const ecr = (pt, f) => (f === 'f' ? frac(...pt) : f === 'd' ? dec(pcDe(pt)) : `${pcDe(pt)} %`);
      const pa = pcDe(a), pb = pcDe(b);
      return { type, a, b, pa, pb, ea: ecr(a, fa), eb: ecr(b, fb), id: `cp-${a.join('-')}-${fa}-${b.join('-')}-${fb}`, enonce: `Quel signe faut-il mettre ?${grand(`${ecr(a, fa)} … ${ecr(b, fb)}`)}`, choix: ['<', '>', '='], bonne: pa < pb ? '<' : pa > pb ? '>' : '=' };
    }
    if (type === 'intrus') {
      const pt = choisir(rnd, PARTS.filter(([n, d]) => d <= 10)), p = pcDe(pt), faux = choisir(rnd, [`${pt[1]} %`, ...(pt[1] < 10 ? [`0,${pt[0]}${pt[1]}`] : []), ...(p % 10 === 0 ? [`${p / 10} %`] : [])].filter((x) => x !== `${p} %` && x !== dec(p)));
      return { type, pt, p, faux, id: `i-${pt.join('-')}-${faux}`, enonce: 'Trois écritures sont égales. Laquelle est l\'intrus ?', choix: melanger([`${pt[0]}/${pt[1]}`, dec(p), `${p} %`, faux], rnd), bonne: faux };
    }
    // Problèmes : « les trois quarts de la classe », « 0,2 du budget », « 40 % des billes ».
    const qui = prenom(rnd), sorte = choisir(rnd, ['quarts', 'cinquiemes', 'dixiemes']);
    if (sorte === 'quarts') { const n = 4 * entre(rnd, 5, 7); return probleme({ id: `pb-q-${n}`, histoire: `La classe de ${qui} compte ${n} élèves. Les 3/4 des élèves mangent à la cantine.`, question: 'Combien d\'élèves mangent à la cantine ?', calcul: `${n} : 4 × 3`, bonne: String(n * 3 / 4), cherche: `3/4 de ${n} : je cherche 1/4 (je divise par 4), puis 3/4 (je multiplie par 3).`, etapes: [`${n} : 4 = ${n / 4}`, `${n / 4} × 3 = ${n * 3 / 4}`], phrase: `${n * 3 / 4} élèves mangent à la cantine (75 % de la classe).` }); }
    if (sorte === 'cinquiemes') { const n = 5 * entre(rnd, 4, 12); return probleme({ id: `pb-c-${n}`, histoire: `${qui} a ${n} billes. Les 2/5 de ses billes sont bleues.`, question: `Combien de billes bleues a-t-${il(qui)} ?`, calcul: `${n} : 5 × 2`, bonne: String(n * 2 / 5), cherche: `2/5 de ${n} : je divise par 5, puis je multiplie par 2.`, etapes: [`${n} : 5 = ${n / 5}`, `${n / 5} × 2 = ${n * 2 / 5}`], phrase: `${n * 2 / 5} billes sont bleues.` }); }
    const n = 10 * entre(rnd, 3, 15);
    return probleme({ id: `pb-d-${n}`, histoire: `L'école reçoit ${n} livres. Trois dixièmes des livres (3/10, c'est-à-dire 0,3) sont des bandes dessinées.`, question: 'Combien de bandes dessinées l\'école reçoit-elle ?', calcul: `${n} : 10 × 3`, bonne: String(n * 3 / 10), cherche: `3/10 de ${n} : je divise par 10, puis je multiplie par 3.`, etapes: [`${n} : 10 = ${n / 10}`, `${n / 10} × 3 = ${n * 3 / 10}`], phrase: `L'école reçoit ${n * 3 / 10} bandes dessinées (30 %).` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  const t = String(r ?? '').trim();
  if (q.type === 'carre' && q.quoi === 'fraction') { const x = lireFraction(t); return !!x && x[0] * 100 === x[1] * q.k; }
  if (/%$/.test(String(q.bonne))) return lireNombre(t.replace(/%\s*$/, '').trim()) === lireNombre(q.bonne.replace(' %', ''));
  return lireNombre(t, 3) === lireNombre(q.bonne, 3);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'carre') return `<p>${q.k} cases sur 100 : ${q.k}/100 = ${dec(q.k)} = ${q.k} %. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'comparer') return `<p>J'écris tout en pourcentage : ${q.ea.endsWith('%') ? q.ea : `${q.ea} = ${q.pa} %`} et ${q.eb.endsWith('%') ? q.eb : `${q.eb} = ${q.pb} %`}. Donc ${q.ea} <b>${signeHtml(q.bonne)}</b> ${q.eb}.</p>`;
  const pt = q.pt, p = q.p;
  if (['d-p', 'p-d'].includes(q.sorte) || (q.type === 'egale' && q.forme === 'decimal')) return `<p>${dec(p)}, ce sont ${p} centièmes : ${dec(p)} = ${frac(p, 100)} = ${p} %. Réponse : <b>${q.bonne}</b>.</p>`;
  return `<p>Je cherche la fraction sur 100 : ${frac(...pt)} = ${frac(pt[0] * (100 / pt[1]), 100)} (je multiplie en haut et en bas par ${100 / pt[1]}). Donc ${frac(...pt)} = ${dec(p)} = ${p} %. Réponse : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
