// P5 · Nombres et calculs · « Comparer, ranger, encadrer au dixième ; décomposer 1 »
// (référentiel FWB, 5e primaire, bloc 3.1, p. 88-89 : comparer et ordonner des nombres de trois à six chiffres, avec ou
// sans virgule — 12,6 = 12,600 et 12,006 < 12,6 ; encadrer un nombre décimal au dixième près ; décomposer et recomposer
// le nombre 1 additivement et multiplicativement ; bloc 3.2 : décompositions de 1 en dixièmes).
// Les nombres sont gardés en millièmes entiers. L'arrondi n'est jamais demandé quand le chiffre des centièmes est 5.
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, choisirType } from '../../outils.js';
import { deuxPrenoms, probleme, explicationProbleme, il } from '../../contextes.js';
import { dec } from './decimaux-millieme.js';
import { espacer } from '../../lettres.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Comparer, décomposer 1', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Ranger, encadrer au dixième', emoji: '1f680' },
  { nom: 'Défi', detail: 'Zéros, millièmes, arrondir', emoji: '1f3c6' },
];
const signe = (a, b) => (a < b ? '<' : a > b ? '>' : '=');
// Deux nombres à comparer, avec les pièges du référentiel (longueur trompeuse, zéros, même partie entière).
function paire(niveau, rnd) {
  const e = entre(rnd, 1, niveau === 2 ? 999 : 99), sorte = choisir(rnd, niveau === 0 ? ['long', 'egal', 'entier', 'naturel'] : ['long', 'egal', 'zero', 'proche', 'naturel']);
  if (sorte === 'naturel') { const a = entre(rnd, 100, 999999), b = rnd() < 0.5 ? a + choisir(rnd, [1, 10, 1000, 10000]) * choisir(rnd, [-1, 1]) : Number(String(a).split('').reverse().join('')); return b > 0 && b !== a ? [a * 1000, b * 1000, 'naturel'] : null; }
  if (sorte === 'long') { const d1 = entre(rnd, 1, 8), d2 = entre(rnd, 10, 99); return [e * 1000 + d1 * 100, e * 1000 + d2 * 10, sorte]; } // 3,5 et 3,45
  if (sorte === 'egal') { const d = entre(rnd, 1, 9) * 100; return [e * 1000 + d, e * 1000 + d, sorte]; } // 12,6 et 12,600
  if (sorte === 'zero') { const d = entre(rnd, 1, 9); return [e * 1000 + d, e * 1000 + d * 100, sorte]; } // 12,006 et 12,6
  if (sorte === 'entier') return [e * 1000 + entre(rnd, 1, 9) * 100, (e + 1) * 1000 + entre(rnd, 1, 9) * 100, sorte];
  const a = e * 1000 + entre(rnd, 100, 989); return [a, a + choisir(rnd, [1, 10]), sorte]; // 4,376 et 4,386
}
// Écriture d'un nombre : 12,6 peut s'écrire 12,600 quand on le veut (paire « égal »).
const ecrire = (v, sorte, i) => (sorte === 'naturel' ? espacer(v / 1000) : sorte === 'egal' && i === 1 ? `${dec(v)}00` : dec(v));
// Performances vraisemblables d'enfants de 10-11 ans : [épreuve, unité, phrase, partie entière de… à…].
const SAUTS = [['saut en longueur', 'm', 'a sauté le plus loin', 2, 3], ['lancer de balle', 'm', 'a lancé le plus loin', 12, 34]];
const CHRONO = [['course de 60 m', 9, 13], ['course de natation (25 m)', 18, 29]];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['comparer', 'comparer', 'un', 'encadrer', 'intercaler'], ['comparer', 'ranger', 'encadrer', 'intercaler', 'un', 'probleme'], ['comparer', 'ranger', 'arrondir', 'un', 'intercaler', 'probleme', 'encadrer']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'comparer') {
      const p = paire(niveau, rnd);
      if (!p) return null;
      const [x, y, sorte] = rnd() < 0.5 ? p : [p[1], p[0], p[2]], i = p[0] === x ? 0 : 1;
      const ax = ecrire(x, sorte, i), ay = ecrire(y, sorte, 1 - i);
      return { type, x, y, sorte, ax, ay, id: `c-${ax}-${ay}`, enonce: `Quel signe faut-il écrire ?${grand(`${ax} … ${ay}`)}`, choix: ['<', '>', '='], bonne: signe(x, y) };
    }
    if (type === 'ranger') {
      const e = entre(rnd, 1, 20), vs = melanger([e * 1000 + entre(rnd, 1, 9) * 100, e * 1000 + entre(rnd, 10, 99) * 10, e * 1000 + entre(rnd, 1, 9) * (niveau === 2 ? 1 : 10), (e + (rnd() < 0.5 ? 1 : 0)) * 1000 + entre(rnd, 1, 9) * 10], rnd);
      if (new Set(vs).size < 4) return null;
      const croissant = rnd() < 0.6, bon = [...vs].sort((a, b) => (croissant ? a - b : b - a)), parLongueur = [...vs].sort((a, b) => dec(a).length - dec(b).length || a - b);
      const lex = [...vs].sort((a, b) => Number(dec(a).split(',')[1] ?? 0) - Number(dec(b).split(',')[1] ?? 0));
      const cands = [bon, croissant ? parLongueur : [...parLongueur].reverse(), croissant ? lex : [...lex].reverse()].map((t) => t.map(dec).join(' ; '));
      if (new Set(cands).size < 3) return null;
      return { type, vs, croissant, id: `r-${vs.join('.')}-${croissant}`, enonce: `Range ces nombres du plus ${croissant ? 'petit au plus grand' : 'grand au plus petit'} :${grand(vs.map(dec).join(' ; '))}`, choix: melanger([...cands], rnd), bonne: cands[0] };
    }
    if (type === 'encadrer') {
      const v = entre(rnd, 1, niveau === 0 ? 20 : 99) * 1000 + entre(rnd, 1, 9) * 100 + entre(rnd, 1, 9) * 10 + (niveau === 2 ? entre(rnd, 0, 9) : 0), bas = Math.floor(v / 100) * 100, haut = bas + 100, quoi = rnd() < 0.5 ? 'bas' : 'haut';
      return { type, v, bas, haut, quoi, id: `e-${v}-${quoi}`, enonce: `Encadre ${dec(v)} au dixième près : quel nombre faut-il écrire ?${grand(quoi === 'bas' ? `… &lt; ${dec(v)} &lt; ${dec(haut)}` : `${dec(bas)} &lt; ${dec(v)} &lt; …`)}`, saisie: true, bonne: dec(quoi === 'bas' ? bas : haut) };
    }
    if (type === 'intercaler') { // un nombre (au millième au plus) strictement entre bas et haut
      const pas = niveau === 0 ? 100 : choisir(rnd, niveau === 1 ? [100, 10] : [10, 10, 100]), bas = niveau === 2 && pas === 100 ? 1000 * entre(rnd, 1, 30) + 900 : pas * entre(rnd, 11, 999), haut = bas + pas; // Défi : 2,9 et 3
      const ex = bas + pas / 2; // un exemple de réponse
      return { type, bas, haut, id: `i-${bas}-${haut}`, enonce: `Écris un nombre <b>compris entre</b> ${grand(`${dec(bas)} et ${dec(haut)}`)}(Il y a plusieurs bonnes réponses.)`, saisie: true, bonne: dec(ex), plusieurs: true };
    }
    if (type === 'arrondir') {
      const v = entre(rnd, 1, 99) * 1000 + entre(rnd, 0, 9) * 100 + choisir(rnd, [0, 1, 2, 3, 4, 6, 7, 8, 9]) * 10 + entre(rnd, 0, 9);
      const bas = Math.floor(v / 100) * 100, r = v - bas < 50 ? bas : bas + 100;
      return { type, v, bas, r, id: `a-${v}`, enonce: `Arrondis ${grand(dec(v))}au dixième le plus proche.`, saisie: true, bonne: dec(r) };
    }
    if (type === 'un') { // décomposer 1
      const add = niveau === 0 || rnd() < 0.5;
      if (add) { const a = choisir(rnd, niveau === 0 ? [100, 200, 300, 400, 500, 600, 700, 800, 900] : [100, 300, 600, 250, 750, 125, 875, 400, 50]); return { type, add, a, id: `u-a-${a}`, enonce: `Complète :${grand(`1 = ${dec(a)} + …`)}`, saisie: true, bonne: dec(1000 - a) }; }
      const f = choisir(rnd, [[10, 100], [4, 250], [2, 500], [5, 200], [8, 125]]), q = rnd() < 0.5;
      return { type, add, f, q, id: `u-m-${f[0]}-${q}`, enonce: `Complète :${grand(q ? `1 = ${f[0]} × …` : `1 = … × ${dec(f[1])}`)}`, saisie: true, bonne: q ? dec(f[1]) : String(f[0]) };
    }
    // Problème : comparer des résultats sportifs.
    const [a, b] = deuxPrenoms(rnd);
    if (rnd() < 0.5) {
      const [epreuve, u, gagne, e1, e2] = choisir(rnd, SAUTS), e = entre(rnd, e1, e2), x = e * 1000 + entre(rnd, 1, 9) * 100, y = e * 1000 + entre(rnd, 10, 99) * 10;
      if (x === y) return null;
      const g = x > y ? a : b;
      return probleme({ id: `pb-s-${x}-${y}`, histoire: `Au ${epreuve}, ${a} a fait ${dec(x)} ${u} et ${b} ${dec(y)} ${u}.`, question: `Qui ${gagne} ?`, calcul: `${dec(Math.max(x, y))} > ${dec(Math.min(x, y))}`, choix: [a, b], bonne: g, cherche: 'le plus grand nombre : je compare les parties entières, puis les dixièmes.', etapes: [`Même nombre avant la virgule (${e}) ; dixièmes : ${dec(x).split(',')[1][0]} et ${dec(y).split(',')[1][0]}.`, ...(dec(x).split(',')[1][0] === dec(y).split(',')[1][0] ? [`Dixièmes égaux : je compare les centièmes, ${dec(x).split(',')[1].padEnd(2, '0')[1]} et ${dec(y).split(',')[1].padEnd(2, '0')[1]} (${dec(x).split(',')[1].length === 1 ? `${dec(x)} = ${dec(x)}0` : `${dec(y)} = ${dec(y)}0`}).`] : []), `${dec(Math.max(x, y))} > ${dec(Math.min(x, y))}`], phrase: `${g} ${gagne}.` });
    }
    const [epreuve, c1, c2] = choisir(rnd, CHRONO), e = entre(rnd, c1, c2), x = e * 1000 + entre(rnd, 1, 9) * 10, y = e * 1000 + entre(rnd, 1, 9) * 100;
    const g = x < y ? a : b;
    return probleme({ id: `pb-c-${x}-${y}`, histoire: `À la ${epreuve}, ${a} a mis ${dec(x)} secondes et ${b} ${dec(y)} secondes.`, question: 'Qui a été le plus rapide ?', calcul: `${dec(Math.min(x, y))} < ${dec(Math.max(x, y))}`, choix: [a, b], bonne: g, cherche: 'le plus petit temps (le plus rapide met le moins de temps).', etapes: [`${dec(x)} = ${dec(x)}${dec(x).split(',')[1].length === 1 ? '0' : ''} ; ${dec(y)} = ${dec(y)}${dec(y).split(',')[1].length === 1 ? '0' : ''}`, `${dec(Math.min(x, y))} < ${dec(Math.max(x, y))}`], phrase: `${g} a été ${il(g) === 'elle' ? 'la' : 'le'} plus rapide.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'intercaler') { const v = lireNombre(r, 6); return Number.isInteger(v) && v > q.bas * 1000 && v < q.haut * 1000; } // toute réponse comprise entre les deux
  return lireNombre(r, 3) === lireNombre(q.bonne, 3);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'comparer') {
    if (q.sorte === 'naturel') return `<p>Je compare les chiffres de gauche à droite (et d'abord le nombre de chiffres) : ${q.ax} <b>${q.bonne}</b> ${q.ay}.</p>`;
    const n = (v) => { const [e, d = ''] = dec(v).split(','); return `${e},${d.padEnd(3, '0')}`; };
    return `<p>Je compare d'abord les parties entières, puis rang par rang après la virgule. J'écris avec 3 chiffres après la virgule : ${n(q.x)} et ${n(q.y)}. Donc ${q.ax} <b>${q.bonne}</b> ${q.ay}.</p>`;
  }
  if (q.type === 'ranger') return `<p>Je compare les parties entières, puis les dixièmes, puis les centièmes… (le nombre le plus long n'est pas toujours le plus grand). Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'intercaler') { const n = q.haut - q.bas === 1000 ? 1 : q.haut - q.bas === 100 ? 2 : 3; return `<p>J'ajoute des zéros à droite, pour avoir un chiffre de plus après la virgule : ${dec(q.bas)} = ${(dec(q.bas).includes(',') ? dec(q.bas) : `${dec(q.bas)},`).padEnd(dec(q.bas).split(',')[0].length + 1 + n, '0')} et ${dec(q.haut)} = ${(dec(q.haut).includes(',') ? dec(q.haut) : `${dec(q.haut)},`).padEnd(dec(q.haut).split(',')[0].length + 1 + n, '0')}. Entre les deux, il y a par exemple <b>${dec(q.bas + (q.haut - q.bas) / 2)}</b>, mais aussi ${dec(q.bas + (q.haut - q.bas) / 10)} ou ${dec(q.bas + (9 * (q.haut - q.bas)) / 10)}.</p>`; }
  if (q.type === 'encadrer') return `<p>Je garde le chiffre des dixièmes : ${dec(q.v)} est entre <b>${dec(q.bas)}</b> et <b>${dec(q.haut)}</b>.</p>`;
  if (q.type === 'arrondir') return `<p>${dec(q.v)} est entre ${dec(q.bas)} et ${dec(q.bas + 100)}. Il est plus près de <b>${dec(q.r)}</b> (je regarde le chiffre des centièmes : ${Math.floor((q.v % 100) / 10)}).</p>`;
  if (q.add) return `<p>1 = 10 dixièmes = 1 000 millièmes. 1 − ${dec(q.a)} = <b>${q.bonne}</b>.</p>`;
  return `<p>${q.f[0]} × ${dec(q.f[1])} = 1 (${q.f[0]} fois ${dec(q.f[1])} font une unité). Réponse : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
