// P6 · Nombres et calculs · « Calcul mental : × 250 ; : 0,1, : 0,5, : 0,25 »
// (référentiel FWB, 6e primaire, bloc 3.2, p. 105-106 : multiplier par 0,1, 0,5, 0,25 et 250 ; diviser par 0,1, 0,5 et
// 0,25 ; comparer des nombres pour effectuer un calcul, par exemple à partir de 8 × 0,125 = 1 ; décompositions de 1).
// Résultats gardés en millièmes entiers.
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, choisirType } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { dec } from '../p5/decimaux-millieme.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: '× 0,1 et × 0,5 ; : 0,1 et : 0,5', emoji: '1f331' },
  { nom: 'Entrainement', detail: '× 0,25, : 0,25, × 250 ; calculs à connaitre', emoji: '1f680' },
  { nom: 'Défi', detail: 'Toutes les astuces, pièges, problèmes', emoji: '1f3c6' },
];
const e = espacer;
// n est en millièmes ; [écriture, tirage (millièmes), résultat (millièmes), étapes, astuce en mots].
const A = {
  'x0,1': [(n) => `${dec(n)} × 0,1`, (rnd) => 1000 * entre(rnd, 2, 999), (n) => n / 10, (n) => [`× 0,1, c'est diviser par 10`, `${dec(n)} : 10 = ${dec(n / 10)}`], 'je divise par 10'],
  'x0,5': [(n) => `${dec(n)} × 0,5`, (rnd) => 2000 * entre(rnd, 3, 250), (n) => n / 2, (n) => [`× 0,5, c'est prendre la moitié`, `la moitié de ${dec(n)} = ${dec(n / 2)}`], 'je prends la moitié'],
  'x0,25': [(n) => `${dec(n)} × 0,25`, (rnd) => 4000 * entre(rnd, 3, 125), (n) => n / 4, (n) => [`× 0,25, c'est prendre le quart : la moitié de la moitié`, `la moitié de ${dec(n)} = ${dec(n / 2)}`, `la moitié de ${dec(n / 2)} = ${dec(n / 4)}`], 'je prends le quart (la moitié de la moitié)'],
  x250: [(n) => `${dec(n)} × 250`, (rnd) => 1000 * entre(rnd, 2, 40), (n) => n * 250, (n) => [`${dec(n)} × 1 000 = ${dec(n * 1000)}`, `${dec(n * 1000)} : 4 = ${dec(n * 250)}`], 'je multiplie par 1 000, puis je divise par 4'],
  'd0,1': [(n) => `${dec(n)} : 0,1`, (rnd) => choisir(rnd, [1000 * entre(rnd, 2, 99), 100 * entre(rnd, 11, 99)]), (n) => n * 10, (n) => [`dans 1, il y a 10 dixièmes, donc diviser par 0,1, c'est multiplier par 10`, `${dec(n)} × 10 = ${dec(n * 10)}`], 'je multiplie par 10'],
  'd0,5': [(n) => `${dec(n)} : 0,5`, (rnd) => choisir(rnd, [1000 * entre(rnd, 2, 99), 500 * entre(rnd, 3, 39)]), (n) => n * 2, (n) => [`dans 1, il y a 2 moitiés, donc diviser par 0,5, c'est multiplier par 2`, `${dec(n)} × 2 = ${dec(n * 2)}`], 'je multiplie par 2'],
  'd0,25': [(n) => `${dec(n)} : 0,25`, (rnd) => choisir(rnd, [1000 * entre(rnd, 2, 50), 500 * entre(rnd, 3, 19)]), (n) => n * 4, (n) => [`dans 1, il y a 4 quarts, donc diviser par 0,25, c'est multiplier par 4`, `${dec(n)} × 4 = ${dec(n * 4)}`], 'je multiplie par 4'],
};
const NOM = { 'x0,1': '× 0,1', 'x0,5': '× 0,5', 'x0,25': '× 0,25', x250: '× 250', 'd0,1': ': 0,1', 'd0,5': ': 0,5', 'd0,25': ': 0,25' };
const PAR_NIVEAU = [['x0,1', 'x0,5', 'd0,1', 'd0,5'], ['x0,25', 'd0,25', 'x250', 'd0,5', 'd0,1', 'x0,5'], Object.keys(A)];
// Calculs à connaitre : [écriture avec …, réponse, pourquoi].
const CONNUS = [
  ['4 × 0,25 = …', '1', '4 quarts font 1.'], ['8 × 0,125 = …', '1', '0,125, c\'est un huitième, et 8 huitièmes font 1.'], ['2 × 0,5 = …', '1', '2 moitiés font 1.'],
  ['… × 0,125 = 1', '8', 'Il faut 8 huitièmes pour faire 1.'], ['… × 0,25 = 1', '4', 'Il faut 4 quarts pour faire 1.'],
  ['16 × 0,125 = …', '2', '8 × 0,125 = 1, donc 16 × 0,125 = 2.'], ['24 × 0,125 = …', '3', '8 × 0,125 = 1, donc 24 × 0,125 = 3.'], ['12 × 0,25 = …', '3', '4 × 0,25 = 1, donc 12 × 0,25 = 3.'],
  ['4 × 0,125 = …', '0,5', '8 × 0,125 = 1, donc 4 × 0,125 = la moitié de 1 = 0,5.'], ['40 × 0,25 = …', '10', '4 × 0,25 = 1, donc 40 × 0,25 = 10.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['calcul', 'calcul', 'astuce', 'un', 'calcul'], ['calcul', 'calcul', 'connu', 'astuce', 'un', 'probleme'], ['calcul', 'piege', 'connu', 'probleme', 'calcul', 'astuce']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'calcul') {
      const a = choisir(rnd, PAR_NIVEAU[niveau]), [ecr, tirer, res, etapes] = A[a], n = tirer(rnd);
      const r = res(n);
      if (!Number.isInteger(r) || r > 999999000) return null;
      return { type, a, n, r, etapes: etapes(n), id: `c-${a}-${n}`, enonce: `Calcule de tête :${grand(`${ecr(n)} = …`)}`, saisie: true, bonne: dec(r) };
    }
    if (type === 'astuce') {
      const a = choisir(rnd, PAR_NIVEAU[niveau]), bon = A[a][4], inverse = { 'x0,1': 'je multiplie par 10', 'd0,1': 'je divise par 10', 'x0,5': 'je multiplie par 2', 'd0,5': 'je prends la moitié', 'x0,25': 'je multiplie par 4', 'd0,25': 'je prends le quart (la moitié de la moitié)', x250: 'je multiplie par 100, puis je divise par 4' }[a];
      const autre = choisir(rnd, Object.values(A).map((x) => x[4]).filter((x) => x !== bon && x !== inverse));
      return { type, a, id: `a-${a}-${autre}`, enonce: `Pour calculer <b>« ${NOM[a]} »</b> de tête, quelle est l'astuce ?`, choix: melanger([bon, inverse, autre], rnd), bonne: bon };
    }
    if (type === 'connu') { const [ecr, r, pq] = choisir(rnd, CONNUS.slice(0, niveau === 1 ? 6 : 10)); return { type, pq, id: `k-${ecr}`, enonce: `Complète :${grand(ecr)}`, saisie: true, bonne: r }; }
    if (type === 'un') { // décompositions de 1
      if (rnd() < 0.6) { const a = choisir(rnd, [250, 750, 400, 600, 350, 650, 125, 875, 50, 950, 300, 700]); return { type, add: true, a, id: `u-a-${a}`, enonce: `Complète :${grand(`1 = ${dec(a)} + …`)}`, saisie: true, bonne: dec(1000 - a) }; }
      const [f, g] = choisir(rnd, [[4, 250], [8, 125], [2, 500], [10, 100], [5, 200]]);
      return { type, add: false, f, g, id: `u-m-${f}`, enonce: `Complète :${grand(`1 = ${f} × …`)}`, saisie: true, bonne: dec(g) };
    }
    if (type === 'piege') { // diviser par 0,5 ou 0,25 agrandit ; × 0,1 et : 0,1 ne donnent pas la même chose
      const a = choisir(rnd, ['d0,5', 'd0,25', 'd0,1']), n = 1000 * entre(rnd, 3, 40), r = A[a][2](n), mul = { 'd0,5': n / 2, 'd0,25': n / 4, 'd0,1': n / 10 }[a];
      if (!Number.isInteger(mul)) return null;
      const choix = [...new Set([r, mul, a === 'd0,1' ? n * 100 : n * 10].map(dec))];
      if (choix.length < 3) return null;
      return { type, a, n, r, etapes: A[a][3](n), id: `p-${a}-${n}`, enonce: `Combien fait ${grand(`${A[a][0](n)} ?`)}`, choix: melanger(choix, rnd), bonne: dec(r) };
    }
    return pb(rnd);
  });
}

function pb(rnd) {
  const qui = prenom(rnd), s = choisir(rnd, ['verres', 'paquets', 'demi']);
  if (s === 'verres') { const l = entre(rnd, 2, 9); return probleme({ id: `pb-v-${l}`, histoire: `${qui} verse ${l} litres de jus dans des verres de 0,25 litre.`, question: 'Combien de verres remplit-' + il(qui) + ' ?', calcul: `${l} : 0,25`, bonne: String(l * 4), cherche: 'le nombre de verres : combien de fois 0,25 l dans ' + l + ' l.', etapes: ['Dans 1 litre, il y a 4 verres de 0,25 l', `${l} : 0,25 = ${l} × 4 = ${l * 4}`], phrase: `${qui} remplit ${l * 4} verres.` }); }
  if (s === 'paquets') { const n = entre(rnd, 3, 16); return probleme({ id: `pb-p-${n}`, histoire: `Un paquet de biscuits pèse 250 g. ${qui} achète ${n} paquets.`, question: 'Combien de grammes pèsent tous les paquets ?', calcul: `${n} × 250`, bonne: String(n * 250), cherche: 'la masse de tous les paquets.', etapes: ['250 g, c\'est 1 000 g divisé par 4.', `${n} × 1 000 = ${e(n * 1000)}`, `${e(n * 1000)} : 4 = ${e(n * 250)} g`], phrase: `Les paquets pèsent ${e(n * 250)} g.` }); }
  const m = entre(rnd, 3, 20);
  return probleme({ id: `pb-d-${m}`, histoire: `Pour un bricolage, ${qui} coupe une ficelle de ${m} m en morceaux de 0,5 m.`, question: 'Combien de morceaux obtient-' + il(qui) + ' ?', calcul: `${m} : 0,5`, bonne: String(m * 2), cherche: 'combien de fois 0,5 m dans ' + m + ' m.', etapes: ['Dans 1 m, il y a 2 morceaux de 0,5 m', `${m} : 0,5 = ${m} × 2 = ${m * 2}`], phrase: `${qui} obtient ${m * 2} morceaux.` });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  return lireNombre(r, 3) === lireNombre(q.bonne, 3);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'calcul' || q.type === 'piege') {
    const t = q.etapes.join(' ; ');
    return `<p>${t[0].toUpperCase() + t.slice(1)}. Réponse : <b>${q.bonne}</b>.</p>${q.type === 'piege' ? '<p>Diviser par un nombre plus petit que 1 donne un résultat <b>plus grand</b>.</p>' : ''}`;
  }
  if (q.type === 'astuce') return `<p>« ${NOM[q.a]} » : <b>${q.bonne}</b>. ${q.a.startsWith('d') ? `Diviser par ${NOM[q.a].slice(2)}, c'est chercher combien de fois ${NOM[q.a].slice(2)} il y a dans le nombre.` : q.a === 'x250' ? '250 = 1 000 : 4.' : `Multiplier par ${NOM[q.a].slice(2)}, c'est prendre une partie du nombre.`}</p>`;
  if (q.type === 'connu') return `<p>${q.pq} Réponse : <b>${q.bonne}</b>.</p>`;
  return q.add ? `<p>Il manque ${q.bonne} pour aller de ${dec(q.a)} à 1, car ${dec(q.a)} + <b>${q.bonne}</b> = 1.</p>` : `<p>Il faut ${q.f} fois ce nombre pour faire 1. ${q.f} × <b>${q.bonne}</b> = 1, car 1 : ${q.f} = ${q.bonne}.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
