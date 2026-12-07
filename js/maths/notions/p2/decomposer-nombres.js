// P2 · Nombres et calculs · « Décomposer les nombres »
// (référentiel FWB, 2e primaire, bloc 3.1, p. 44 : décomposer et recomposer les nombres jusqu'à 100 (76 = 7 dizaines et
// 6 unités) ; 100 additivement (80 + 20) et multiplicativement (2 × 50) ; 12, 24, 48 ; 12, 36, 72 ; 12, 60 ; 15, 45).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { barres } from '../../dessins.js';
import { estJuste, dessin } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Dizaines + unités : 58 = 50 + 8', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Compléter 100 avec des dizaines', emoji: '1f680' },
  { nom: 'Défi', detail: '100 = 65 + …, 48 = 2 × …', emoji: '1f3c6' },
];
// Décompositions multiplicatives du référentiel : [n, a, b] avec n = a × b.
// Seulement des paquets de 2, de 3 (avec 12 et 15) ou de 5 : on peut tout retrouver par addition répétée.
const MULTI = [[12, 2, 6], [24, 2, 12], [48, 2, 24], [72, 2, 36], [100, 2, 50], [36, 3, 12], [45, 3, 15], [60, 5, 12], [20, 2, 10], [50, 5, 10], [30, 3, 10], [40, 2, 20], [60, 2, 30], [15, 3, 5]];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['du', 'recompose', 'du', 'probleme'], ['cent', 'du', 'manque', 'recompose', 'probleme'], ['multi', 'cent2', 'manque', 'multi', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), n = entre(rnd, 21, 99), d = Math.floor(n / 10), u = n % 10;
    if (type === 'du') { if (!u) return null; const quoi = choisir(rnd, ['d', 'u']); return { type, n, quoi, id: `d-${n}-${quoi}`, enonce: `Quel nombre manque ?${grand(quoi === 'u' ? `${n} = ${d * 10} + …` : `${n} = … + ${u}`)}`, saisie: true, bonne: String(quoi === 'u' ? u : d * 10) }; }
    if (type === 'recompose') { if (!u) return null; const inv = niveau && rnd() < 0.4; return { type, n, id: `r-${n}-${inv}`, enonce: `Calcule :${grand(inv ? `${u} + ${d * 10} = …` : `${d * 10} + ${u} = …`)}${niveau ? '' : dessin(barres(d, u))}`, saisie: true, bonne: String(n) }; }
    if (type === 'cent') { const a = entre(rnd, 1, 9) * 10; return { type, a, id: `c-${a}`, enonce: `Quel nombre manque ?${grand(`100 = ${a} + …`)}`, saisie: true, bonne: String(100 - a) }; }
    if (type === 'cent2') { const a = entre(rnd, 11, 89); if (a % 10 === 0) return null; return { type, a, id: `c2-${a}`, enonce: `Quel nombre manque ?${grand(`100 = ${a} + …`)}`, saisie: true, bonne: String(100 - a) }; }
    if (type === 'manque') { const a = entre(rnd, 1, d - 1) * 10; if (d < 2) return null; return { type, n, a, id: `m-${n}-${a}`, enonce: `Quel nombre manque ?${grand(`${n} = ${a} + …`)}`, saisie: true, bonne: String(n - a) }; }
    if (type === 'multi') { const [x, a, b] = choisir(rnd, MULTI), inv = rnd() < 0.5; return { type, x, a, b, id: `x-${x}-${a}-${inv}`, enonce: `Quel nombre manque ? (Des paquets pareils.)${grand(inv ? `${x} = … × ${b}` : `${x} = ${a} × …`)}`, saisie: true, bonne: String(inv ? a : b), inv }; }
    // Problèmes : compléter jusqu'à 100, partager en deux paquets pareils.
    const qui = prenom(rnd);
    if (niveau === 2 && rnd() < 0.5) { const [x, a, b] = choisir(rnd, MULTI.filter((m) => m[1] === 2)); return probleme({ id: `pb-m-${x}`, histoire: `${qui} range ${x} cartes en 2 paquets pareils.`, question: 'Combien de cartes y a-t-il dans chaque paquet ?', calcul: `${x} : ${a}`, bonne: String(b), cherche: 'le nombre de cartes dans un paquet.', etapes: [`2 paquets pareils : c'est la moitié de ${x}.`, ...(x % 10 ? [`${x} = ${x - (x % 10)} + ${x % 10} ; la moitié de ${x - (x % 10)} est ${(x - (x % 10)) / 2}, la moitié de ${x % 10} est ${(x % 10) / 2}.`, `${(x - (x % 10)) / 2} + ${(x % 10) / 2} = ${b}`] : [`${b} + ${b} = ${x}`])], phrase: `Il y a ${b} cartes dans chaque paquet.` }); }
    const a = niveau === 0 ? entre(rnd, 2, 8) * 10 : entre(rnd, 15, 85);
    const ctx = choisir(rnd, [[`${qui} veut acheter un vélo à 100 €. ${il(qui) === 'elle' ? 'Elle' : 'Il'} a déjà ${a} € dans sa tirelire.`, 'Combien d\'euros lui manque-t-il ?', `Il lui manque ${100 - a} €.`], [`Le livre de ${qui} a 100 pages. ${il(qui) === 'elle' ? 'Elle' : 'Il'} a déjà lu ${a} pages.`, 'Combien de pages lui reste-t-il à lire ?', `Il lui reste ${100 - a} pages à lire.`], [`La classe veut ramasser 100 bouchons. Elle en a déjà ${a}.`, 'Combien de bouchons manque-t-il ?', `Il manque ${100 - a} bouchons.`]]);
    return probleme({ id: `pb-c-${a}-${ctx[1].length}`, histoire: ctx[0], question: ctx[1], calcul: `100 − ${a}`, bonne: String(100 - a), cherche: 'ce qui manque pour aller jusqu\'à 100.', etapes: a % 10 ? [`De ${a} à ${Math.ceil(a / 10) * 10} : ${Math.ceil(a / 10) * 10 - a}. De ${Math.ceil(a / 10) * 10} à 100 : ${100 - Math.ceil(a / 10) * 10}.`, `${Math.ceil(a / 10) * 10 - a} + ${100 - Math.ceil(a / 10) * 10} = ${100 - a}`] : [`100 = 10 dizaines ; ${a} = ${a / 10} dizaines.`, `Il manque ${10 - a / 10} dizaine${10 - a / 10 > 1 ? 's' : ''} : ${100 - a}.`], phrase: ctx[2] });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'du' || q.type === 'recompose') { const d = Math.floor(q.n / 10), u = q.n % 10; return `<p>${q.n} = ${d} dizaine${d > 1 ? 's' : ''} et ${u} unité${u > 1 ? 's' : ''} = ${d * 10} + ${u}. Réponse : <b>${q.bonne}</b>.</p>${dessin(barres(d, u))}`; }
  if (q.type === 'cent') return `<p>100, c'est 10 dizaines. ${q.a} = ${q.a / 10} dizaines ; il manque ${10 - q.a / 10} dizaine${10 - q.a / 10 > 1 ? 's' : ''} : <b>${q.bonne}</b>. (${q.a} + ${q.bonne} = 100.)</p>`;
  if (q.type === 'cent2') { const up = Math.ceil(q.a / 10) * 10; return `<p>De ${q.a} à ${up} : ${up - q.a}. De ${up} à 100 : ${100 - up}. ${up - q.a} + ${100 - up} = <b>${q.bonne}</b>. (${q.a} + ${q.bonne} = 100.)</p>`; }
  if (q.type === 'manque') return `<p>${q.n} − ${q.a} = <b>${q.bonne}</b> : ${q.a} + ${q.bonne} = ${q.n}.</p>`;
  const { a, b, x } = q, fin = `Donc ${x} = ${a} × ${b}. Il manque <b>${q.bonne}</b>.`;
  if (q.inv) return `<p>Combien de paquets de ${b} pour faire ${x} ? Je compte par ${b} : ${Array.from({ length: a }, (_, i) => b * (i + 1)).join(', ')}. Cela fait ${a} paquets. ${fin}</p>`;
  if (a === 2) { const d = x - (x % 10), u = x % 10; return `<p>2 paquets pareils : je cherche la moitié de ${x}. ${u ? `${x} = ${d} + ${u}. La moitié de ${d}, c'est ${d / 2} ; la moitié de ${u}, c'est ${u / 2}. ${d / 2} + ${u / 2} = ${b}.` : `La moitié de ${x}, c'est ${b}.`} ${fin}</p>`; }
  const p1 = Math.floor(x / (10 * a)) * 10 * a, r = x - p1, k = r / a;
  return `<p>Je partage ${x} en ${a} paquets pareils.${p1 ? ` ${p1}, c'est ${a} paquets de ${p1 / a}.` : ''}${r ? ` ${p1 ? 'Il reste' : 'Je partage'} ${r} : je compte par ${a}, ${Array.from({ length: k }, (_, i) => a * (i + 1)).join(', ')}, cela fait ${k} dans chaque paquet.` : ''}${p1 && r ? ` ${p1 / a} + ${k} = ${b}.` : ''} ${fin}</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
