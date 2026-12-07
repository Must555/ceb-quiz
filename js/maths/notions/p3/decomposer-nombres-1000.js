// P3 · Nombres et calculs · « Décomposer les nombres ; 1 000 et 100 »
// (référentiel FWB, 3e primaire, blocs 3.1, p. 59 et 3.2, p. 60 : décomposer et recomposer des nombres jusqu'à 1 000
// et 1 000, additivement et multiplicativement ; décompositions de 100 en deux termes ou deux facteurs, de mémoire).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { estJuste, esp, propositions } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: '347 = 300 + 40 + 7 ; 100 en deux morceaux', emoji: '1f331' },
  { nom: 'Entrainement', detail: '1 000 en deux morceaux ; 100 = 4 × …', emoji: '1f680' },
  { nom: 'Défi', detail: '34 dizaines et 7 unités ; 1 000 = 4 × …', emoji: '1f3c6' },
];
const FACT100 = [[2, 50], [4, 25], [5, 20], [10, 10], [20, 5], [25, 4], [50, 2]];
const FACT1000 = [[2, 500], [4, 250], [5, 200], [10, 100], [100, 10], [200, 5], [250, 4], [500, 2]];
const termes = (n) => [Math.floor(n / 100) * 100, (Math.floor(n / 10) % 10) * 10, n % 10].filter(Boolean);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['additive', 'manque', 'cent', 'probleme'], ['manque', 'mille', 'facteur100', 'additive', 'probleme'], ['dizaines', 'facteur1000', 'mille', 'manque', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'additive') { const n = entre(rnd, 101, 999), t = termes(n); if (t.length < 2) return null; const ordre = niveau ? melanger([...t], rnd) : t; return { type, n, id: `a-${n}-${ordre.join('.')}`, enonce: `Quel nombre est égal à :${grand(ordre.join(' + '))}`, saisie: true, bonne: String(n) }; }
    if (type === 'manque') { const n = entre(rnd, 101, 999), t = termes(n); if (t.length < 3) return null; const k = entre(rnd, 0, 2); return { type, n, k, id: `m-${n}-${k}`, enonce: `Complète :${grand(`${esp(n)} = ${t.map((x, i) => (i === k ? '…' : x)).join(' + ')}`)}`, saisie: true, bonne: String(t[k]) }; }
    if (type === 'cent' || type === 'mille') {
      const tot = type === 'cent' ? 100 : 1000, pas = type === 'cent' ? (niveau ? 5 : 10) : (niveau === 2 ? 50 : 100);
      const a = pas * entre(rnd, 1, tot / pas - 1);
      return { type, tot, a, id: `c-${tot}-${a}`, enonce: `Complète :${grand(`${esp(tot)} = ${esp(a)} + …`)}`, saisie: true, bonne: String(tot - a) };
    }
    if (type === 'facteur100' || type === 'facteur1000') {
      const [x, y] = choisir(rnd, type === 'facteur100' ? FACT100 : FACT1000), tot = x * y;
      return { type, x, y, tot, id: `f-${x}-${y}`, enonce: `Complète :${grand(`${esp(tot)} = ${x} × …`)}`, choix: propositions(rnd, y, [y * 2, y / 2, y + 10, y * 10, 100 - x, tot - x].filter(Number.isInteger), { n: 3, max: 1000 }), bonne: esp(y) };
    }
    if (type === 'dizaines') {
      const n = entre(rnd, 120, 999), d = Math.floor(n / 10), u = n % 10;
      if (!u) return null;
      return { type, n, d, u, id: `d-${n}`, enonce: `Quel nombre est égal à :${grand(`${d} dizaines et ${u} unité${u > 1 ? 's' : ''}`)}`, saisie: true, bonne: String(n) };
    }
    // probleme : compléter jusqu'à 100 ou 1 000
    const qui = prenom(rnd);
    if (niveau === 0 || rnd() < 0.5) {
      const a = 5 * entre(rnd, 3, 17);
      return probleme({ id: `pb-c-${a}`, histoire: `Un album peut contenir 100 autocollants. ${qui} en a déjà collé ${a}.`, question: 'Combien d\'autocollants lui manque-t-il pour remplir l\'album ?', calcul: `100 − ${a}`, bonne: String(100 - a),
        cherche: `ce qu'il faut ajouter à ${a} pour faire 100.`, etapes: [`${a} + … = 100`, `100 − ${a} = ${100 - a}`], phrase: `Il manque ${100 - a} autocollants à ${qui}.` });
    }
    const a = 50 * entre(rnd, 3, 17);
    return probleme({ id: `pb-m-${a}`, histoire: `${qui} fait une course de 1 000 m. ${il(qui) === 'elle' ? 'Elle' : 'Il'} a déjà couru ${esp(a)} m.`, question: 'Combien de mètres lui reste-t-il à courir ?', calcul: `1000 − ${a}`, bonne: String(1000 - a),
      cherche: `ce qu'il faut ajouter à ${esp(a)} pour faire 1 000.`, etapes: [`${esp(a)} + … = 1 000`, `1 000 − ${esp(a)} = ${esp(1000 - a)}`], phrase: `Il reste ${esp(1000 - a)} m à courir.` });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'additive' || q.type === 'manque') return `<p>${esp(q.n)} = ${Math.floor(q.n / 100)} centaine${q.n >= 200 ? 's' : ''}, ${Math.floor(q.n / 10) % 10} dizaine${Math.floor(q.n / 10) % 10 > 1 ? 's' : ''} et ${q.n % 10} unité${q.n % 10 > 1 ? 's' : ''} : <b>${esp(q.n)} = ${termes(q.n).join(' + ')}</b>.</p>`;
  if (q.type === 'cent' || q.type === 'mille') { const r = q.tot - q.a, ronde = q.tot === 100 ? Math.ceil(q.a / 10) * 10 : Math.ceil(q.a / 100) * 100; return `<p>Je complète jusqu'à ${esp(q.tot)} : ${ronde > q.a ? `de ${esp(q.a)} à ${esp(ronde)}, il faut ${ronde - q.a} ; puis ` : ''}de ${esp(ronde)} à ${esp(q.tot)}, il faut ${esp(q.tot - ronde)}.${ronde > q.a ? ` En tout : ${q.tot - ronde ? `${ronde - q.a} + ${esp(q.tot - ronde)} = ` : ''}<b>${esp(r)}</b>.` : ` Réponse : <b>${esp(r)}</b>.`} Je vérifie : ${esp(q.a)} + ${esp(r)} = ${esp(q.tot)}.</p>`; }
  if (q.type === 'dizaines') return `<p>${q.d} dizaines = ${q.d * 10} ; plus ${q.u} : <b>${esp(q.n)}</b>.</p>`;
  const { x, y, tot } = q, fin = `Donc ${x} × <b>${esp(y)}</b> = ${esp(tot)} : ${x} paquets de ${esp(y)} font ${esp(tot)}.`;
  if (y <= 10) return `<p>Je cherche combien de fois ${esp(x)} il faut pour faire ${esp(tot)}. Je compte de ${esp(x)} en ${esp(x)} : ${Array.from({ length: y }, (_, i) => esp(x * (i + 1))).join(', ')}. Cela fait ${y} fois. ${fin}</p>`;
  if (x === 2) return `<p>2 paquets pareils : je cherche la moitié de ${esp(tot)}, c'est ${esp(y)}. ${fin}</p>`;
  if (x === 4) return `<p>4 paquets pareils : je cherche la moitié de la moitié. ${esp(tot)} → ${esp(tot / 2)} → ${esp(y)}. ${fin}</p>`;
  return `<p>Avec 10 paquets, chacun ferait ${esp(tot / 10)}. Avec 5 paquets, il y a 2 fois moins de paquets : chacun est 2 fois plus gros, ${esp(tot / 10)} × 2 = ${esp(y)}. ${fin}</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
