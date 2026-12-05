// P6 · Nombres et calculs · « Multiplier des décimaux »
// (référentiel FWB, 6e primaire, bloc 3.2, p. 106 : multiplier, avec un produit limité à deux chiffres après la virgule ;
// estimer l'ordre de grandeur avant de calculer ; vérifier la plausibilité). Un facteur s'écrit [entier sans virgule,
// chiffres après la virgule] : 2,4 → [24, 1]. Le produit a au plus 2 chiffres après la virgule.
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, fmt, choisirType } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Un nombre décimal × un nombre entier', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Deux décimaux, placer la virgule, estimer', emoji: '1f680' },
  { nom: 'Défi', detail: 'Multiplier par moins que 1, problèmes', emoji: '1f3c6' },
];
// Écriture d'un nombre [n, k] sans zéros inutiles : [840, 2] → « 8,4 ».
const ecr = ([n, k]) => fmt(n, k).replace(/,(\d*?)0+$/, (m, d) => (d ? `,${d}` : ''));
const val = ([n, k]) => n / 10 ** k;
const prod = (a, b) => [a[0] * b[0], a[1] + b[1]];
// Un facteur décimal de k chiffres après la virgule (dernier chiffre non nul).
const facteur = (rnd, k, max) => { let n; do n = entre(rnd, 11, max); while (n % 10 === 0); return [n, k]; };

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['calcul', 'calcul', 'virgule', 'estimer', 'probleme'], ['calcul', 'virgule', 'estimer', 'calcul', 'probleme', 'chiffres'], ['calcul', 'moins1', 'virgule', 'probleme', 'estimer', 'calcul']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    // Les deux facteurs : Découverte : décimal (1 ou 2 chiffres) × entier ; ensuite : 1 chiffre × 1 chiffre aussi.
    const deux = niveau > 0 && rnd() < 0.5;
    const a = deux ? facteur(rnd, 1, 99) : facteur(rnd, entre(rnd, 1, 2), niveau === 0 ? 99 : 999);
    const b = deux ? facteur(rnd, 1, 49) : [entre(rnd, 2, niveau === 0 ? 9 : 25), 0];
    const p = prod(a, b);
    if (p[1] > 2 || val(p) > 10000) return null;
    if (type === 'calcul') return { type, a, b, p, id: `c-${ecr(a)}-${ecr(b)}`, enonce: `Calcule (pose l'opération si tu veux) :${grand(`${ecr(a)} × ${ecr(b)}`)}`, saisie: true, bonne: ecr(p) };
    if (type === 'virgule') { // on donne le calcul sans virgule, il faut placer la virgule
      if (p[1] === 0) return null;
      const choix = [...new Set([ecr(p), ecr([p[0], p[1] - 1]), ecr([p[0], p[1] + 1])])];
      if (choix.length < 3) return null;
      return { type, a, b, p, id: `v-${ecr(a)}-${ecr(b)}`, enonce: `On sait que ${grand(`${espacer(a[0])} × ${espacer(b[0])} = ${espacer(p[0])}`)}Combien fait ${grand(`${ecr(a)} × ${ecr(b)} ?`)}`, choix: melanger(choix, rnd), bonne: ecr(p) };
    }
    if (type === 'estimer') { // arrondir chaque facteur à l'unité (ou à la dizaine) la plus proche
      const ra = Math.max(1, Math.round(val(a))), rb = Math.max(1, Math.round(val(b))), est = ra * rb;
      if (val(a) < 1 || val(b) < 1 || Math.abs(val(a) - ra) === 0.5 || Math.abs(val(b) - rb) === 0.5 || est < 2) return null;
      const choix = [String(est), espacer(est * 10), fmt(est, 1).replace(/,0$/, '')];
      return { type, a, b, p, ra, rb, est, id: `e-${ecr(a)}-${ecr(b)}`, enonce: `Sans calculer exactement, quel est le résultat le plus proche de ${grand(`${ecr(a)} × ${ecr(b)} ?`)}`, choix: melanger(choix, rnd), bonne: String(est) };
    }
    if (type === 'chiffres') { // combien de chiffres après la virgule dans le produit ?
      if (p[1] === 0 || p[0] % 10 === 0) return null; // pas de zéro final qui disparaitrait
      return { type, a, b, p, id: `k-${ecr(a)}-${ecr(b)}`, enonce: `On calcule ${grand(`${ecr(a)} × ${ecr(b)}`)}d'abord sans les virgules. Combien de chiffres faut-il mettre après la virgule dans le produit ?`, choix: ['1', '2', '3'], bonne: String(p[1]) };
    }
    if (type === 'moins1') { // multiplier par un nombre plus petit que 1 donne un résultat plus petit
      const n = entre(rnd, 12, 90), f = choisir(rnd, [[5, 1], [8, 1], [25, 2], [75, 2], [2, 1], [15, 1], [12, 1], [25, 1]]), r = prod([n, 0], f), petit = val(f) < 1;
      return { type, n, f, r, petit, id: `m-${n}-${ecr(f)}`, enonce: `Sans calculer : ${grand(`${n} × ${ecr(f)}`)}est-il plus grand ou plus petit que ${n} ?`, choix: [`plus petit que ${n}`, `plus grand que ${n}`, `égal à ${n}`], bonne: `plus ${petit ? 'petit' : 'grand'} que ${n}` };
    }
    return pb(rnd);
  });
}

function pb(rnd) {
  const qui = prenom(rnd), s = choisir(rnd, ['kilo', 'aire', 'essence']);
  if (s === 'kilo') {
    const [fruit, p1, p2] = choisir(rnd, [['pommes', 180, 395], ['poires', 210, 420], ['cerises', 650, 1290], ['tomates', 190, 450]]), prix = [entre(rnd, p1, p2), 2], kg = [entre(rnd, 2, 6), 0];
    const t = prod(prix, kg);
    return probleme({ id: `pb-k-${fruit}-${prix[0]}-${kg[0]}`, histoire: `Au marché, 1 kg de ${fruit} coute ${fmt(prix[0], 2)} €. ${qui} en achète ${kg[0]} kg.`, question: `Combien paie-t-${il(qui)} ?`, calcul: `${fmt(prix[0], 2)} × ${kg[0]}`, bonne: ecr(t), cherche: `le prix de ${kg[0]} kg : ${kg[0]} fois le prix d'un kilo.`, etapes: [`${espacer(prix[0])} × ${kg[0]} = ${espacer(t[0])}`, `2 chiffres après la virgule : ${fmt(t[0], 2)} €`], phrase: `${qui} paie ${fmt(t[0], 2)} €.` });
  }
  if (s === 'aire') {
    const L = [entre(rnd, 21, 49), 1], l = [entre(rnd, 11, 19), 1];
    if (L[0] % 10 === 0 || l[0] % 10 === 0) return null;
    const a = prod(L, l);
    return probleme({ id: `pb-a-${L[0]}-${l[0]}`, histoire: `Un tapis rectangulaire mesure ${ecr(L)} m de long et ${ecr(l)} m de large.`, question: 'Quelle est son aire, en m² ?', calcul: `${ecr(L)} × ${ecr(l)}`, bonne: ecr(a), cherche: 'l\'aire du rectangle : longueur × largeur.', etapes: [`${L[0]} × ${l[0]} = ${espacer(a[0])}`, `1 + 1 = 2 chiffres après la virgule : ${ecr(a)} m²`], phrase: `L'aire du tapis est de ${ecr(a)} m².` });
  }
  const litre = [entre(rnd, 160, 199), 2], n = [entre(rnd, 2, 5) * 10, 0], t = prod(litre, n);
  return probleme({ id: `pb-e-${litre[0]}-${n[0]}`, histoire: `Le litre d'essence coute ${fmt(litre[0], 2)} €. Les parents de ${qui} mettent ${n[0]} litres dans la voiture.`, question: 'Combien paient-ils ?', calcul: `${fmt(litre[0], 2)} × ${n[0]}`, bonne: ecr(t), cherche: `le prix de ${n[0]} litres.`, etapes: [`${litre[0]} × ${n[0]} = ${espacer(t[0])}`, `2 chiffres après la virgule : ${fmt(t[0], 2)} €`], phrase: `Ils paient ${fmt(t[0], 2)} €.` });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  return lireNombre(r, 2) === lireNombre(q.bonne, 2);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  const sans = (q2) => `Sans les virgules : ${espacer(q2.a[0])} × ${espacer(q2.b[0])} = ${espacer(q2.p[0])}. Chiffres après la virgule : ${q2.a[1]} + ${q2.b[1]} = ${q2.p[1]}.`;
  if (q.type === 'calcul' || q.type === 'virgule') return `<p>${sans(q)} ${q.p[1] ? `Je place la virgule : ${fmt(q.p[0], q.p[1])}${ecr(q.p) !== fmt(q.p[0], q.p[1]) ? ` = ${ecr(q.p)}` : ''}.` : ''} Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'chiffres') return `<p>Je compte les chiffres après la virgule dans les deux facteurs : ${q.a[1]} + ${q.b[1]} = <b>${q.p[1]}</b>. (${ecr(q.a)} × ${ecr(q.b)} = ${ecr(q.p)}.)</p>`;
  if (q.type === 'estimer') return `<p>J'arrondis : ${[[q.a, q.ra], [q.b, q.rb]].filter(([x, r]) => ecr(x) !== String(r)).map(([x, r]) => `${ecr(x)} ≈ ${r}`).join(' et ')} ; ${q.ra} × ${q.rb} = <b>${q.est}</b>. (Le calcul exact donne ${ecr(q.p)}.)</p>`;
  return q.petit ? `<p>${ecr(q.f)} est plus petit que 1 : on prend seulement une partie de ${q.n}. ${q.n} × ${ecr(q.f)} = ${ecr(q.r)}, <b>plus petit que ${q.n}</b>.</p>` : `<p>${ecr(q.f)} est plus grand que 1 : on prend ${q.n} plus d'une fois. ${q.n} × ${ecr(q.f)} = ${ecr(q.r)}, <b>plus grand que ${q.n}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
