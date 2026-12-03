// P2 · Nombres et calculs · « Les égalités ; vérifier par l'opération inverse »
// (référentiel FWB, 2e primaire, bloc 3.2, p. 45-46 : = et ≠ ; égalité en termes d'équivalence pour les nombres
// jusqu'à 20 (15 + 5 = 4 × 5) ; vérifier la plausibilité d'un résultat avec les opérations réciproques + et −).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { estJuste } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: '= ou ≠ ; le nombre qui manque', emoji: '1f331' },
  { nom: 'Entrainement', detail: '15 + 5 = 4 × … ; vérifier', emoji: '1f680' },
  { nom: 'Défi', detail: 'Le calcul inverse, contrôler un résultat', emoji: '1f3c6' },
];
// Écritures d'un nombre v (≤ 20) : additions, soustractions, multiplications.
function ecriture(rnd, v) {
  const s = choisir(rnd, ['+', '−', '×']);
  if (s === '+') { const a = entre(rnd, 1, v - 1); return [`${a} + ${v - a}`, `${a} + ${v - a}`]; }
  if (s === '−') { const b = entre(rnd, 1, Math.min(10, 20 - v)); return b < 1 ? [`${v - 1} + 1`] : [`${v + b} − ${b}`]; }
  const d = [2, 5, 10].filter((x) => v % x === 0 && v / x > 1 && v / x <= 10);
  if (!d.length) return [`${v - 1} + 1`];
  const x = choisir(rnd, d); return [`${v / x} × ${x}`];
}
const vaut = (e) => { const [a, op, b] = e.split(' '); return op === '+' ? +a + +b : op === '−' ? a - b : a * b; };

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['egal', 'trou', 'egal', 'probleme'], ['equiv', 'trou', 'verifier', 'egal', 'probleme'], ['equiv', 'inverse', 'controle', 'verifier', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'egal') {
      const v = entre(rnd, 6, 18), [e1] = ecriture(rnd, v), w = v + choisir(rnd, [0, 0, 1, -1, 2]), [e2] = ecriture(rnd, w);
      if (e1 === e2 || (niveau === 0 && /×/.test(e1 + e2))) return null;
      return { type, e1, e2, id: `e-${e1}-${e2}`, enonce: `Quel signe faut-il mettre : = ou ≠ ?${grand(`${e1} … ${e2}`)}`, choix: ['=', '≠'], bonne: v === w ? '=' : '≠' };
    }
    if (type === 'trou') { const s = entre(rnd, 8, 20), a = entre(rnd, 1, s - 1), sorte = choisir(rnd, ['a+', '+a', '=']); const ecr = { 'a+': `${a} + … = ${s}`, '+a': `… + ${a} = ${s}`, '=': `${s} = ${a} + …` }[sorte]; return { type, s, a, sorte, id: `t-${ecr}`, enonce: `Quel nombre manque ?${grand(ecr)}`, saisie: true, bonne: String(s - a) }; }
    if (type === 'equiv') { // 15 + 5 = 4 × … ; 6 + 4 = 2 × …
      const x = choisir(rnd, [2, 5, 10]), y = entre(rnd, 2, 10), v = x * y;
      if (v > 20 || v < 6) return null;
      const a = entre(rnd, 1, v - 1);
      return { type, v, x, y, a, id: `q-${a}-${v}-${x}`, enonce: `Quel nombre manque ?${grand(`${a} + ${v - a} = ${x} × …`)}`, saisie: true, bonne: String(y) };
    }
    if (type === 'verifier') { // quel calcul pour vérifier ?
      const b = entre(rnd, 11, 39), r = entre(rnd, 11, 59), a = r + b, sous = rnd() < 0.5;
      if (a > 100) return null;
      const op = sous ? `${a} − ${b} = ${r}` : `${r} + ${b} = ${a}`, bon = sous ? `${r} + ${b}` : `${a} − ${b}`;
      return { type, op, bon, id: `v-${op}`, enonce: `Pour vérifier <b>${op}</b>, quel calcul fais-tu ?`, choix: melanger([bon, sous ? `${a} − ${b}` : `${r} + ${b}`, sous ? `${a} + ${b}` : `${a} + ${r}`], rnd), bonne: bon };
    }
    if (type === 'inverse') { const b = entre(rnd, 11, 39), r = entre(rnd, 11, 59), a = r + b; if (a > 100) return null; return { type, a, b, r, id: `i-${r}-${b}`, enonce: `On sait que <b>${r} + ${b} = ${a}</b>. Sans recalculer, trouve :${grand(`${a} − ${b} = …`)}`, saisie: true, bonne: String(r) }; }
    if (type === 'controle') { // un enfant a-t-il juste ? on vérifie avec l'opération inverse
      const qui = prenom(rnd), b = entre(rnd, 11, 29), r = entre(rnd, 11, 59), a = r + b, faux = rnd() < 0.5, montre = faux ? r + choisir(rnd, [10, -10, 2, -2]) : r;
      if (a > 100) return null;
      return { type, qui, a, b, r, montre, id: `k-${a}-${b}-${montre}`, enonce: `${qui} a calculé <b>${a} − ${b} = ${montre}</b>. Vérifie avec une addition : ${qui} a-t-${il(qui)} juste ?`, choix: ['Oui', 'Non'], bonne: montre === r ? 'Oui' : 'Non' };
    }
    // Problèmes : retrouver un nombre de départ ; vérifier.
    const qui = prenom(rnd), b = entre(rnd, 5, 25), r = entre(rnd, 10, 50), a = r + b;
    if (a > 100) return null;
    const [obj, art] = choisir(rnd, [['un jeu', 'le jeu'], ['un livre', 'le livre'], ['un ballon', 'le ballon'], ['une peluche', 'la peluche']]);
    return probleme({ id: `pb-${a}-${b}-${obj}`, histoire: `${qui} avait ${a} €. ${il(qui) === 'elle' ? 'Elle' : 'Il'} achète ${obj} et il lui reste ${r} €.`, question: `Combien coute ${art} ?`, calcul: `${a} − ${r}`, bonne: String(b), cherche: `le prix : ${r} + … = ${a}.`, etapes: [`${a} − ${r} = ${b}`, `Je vérifie : ${r} + ${b} = ${a}. C'est juste.`], phrase: `${art[0].toUpperCase() + art.slice(1)} coute ${b} €.` });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'egal') { const v1 = vaut(q.e1), v2 = vaut(q.e2); return `<p>${q.e1} = ${v1} et ${q.e2} = ${v2}. ${v1 === v2 ? 'Les deux valent autant : <b>=</b>.' : 'Ils ne valent pas autant : <b>≠</b>.'}</p>`; }
  if (q.type === 'trou') return `<p>De ${q.a} à ${q.s}, il manque ${q.s - q.a} : ${q.a} + <b>${q.s - q.a}</b> = ${q.s}.</p>`;
  if (q.type === 'equiv') return `<p>${q.a} + ${q.v - q.a} = ${q.v}. Il faut ${q.x} × … = ${q.v}. Je récite la table de ${q.x} : ${Array.from({ length: q.y }, (_, i) => q.x * (i + 1)).join(', ')}. ${q.x} × ${q.y} = ${q.v} : il manque <b>${q.y}</b>.</p>`;
  if (q.type === 'verifier') return `<p>L'addition et la soustraction se défont : pour vérifier ${q.op}, je fais l'opération inverse, <b>${q.bon}</b>. Si je retrouve le nombre de départ, c'est juste.</p>`;
  if (q.type === 'inverse') return `<p>${q.r} + ${q.b} = ${q.a}, donc ${q.a} − ${q.b} = <b>${q.r}</b> : la soustraction défait l'addition.</p>`;
  return `<p>Je vérifie : ${q.montre} + ${q.b} = ${q.montre + q.b}. ${q.montre === q.r ? `Je retrouve ${q.a} : c'est <b>juste</b>.` : `Ce n'est pas ${q.a} : c'est <b>faux</b>. La bonne réponse est ${q.r}.`}</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
