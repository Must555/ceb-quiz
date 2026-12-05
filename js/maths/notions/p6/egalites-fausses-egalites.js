// P6 · Nombres et calculs · « Égalités et fausses égalités ; les parenthèses »
// (référentiel FWB, 6e primaire, bloc 3.2, p. 105 : utiliser « = », « ≠ » et les parenthèses ; utiliser l'égalité en termes
// de résultat et d'équivalence ; corriger une fausse égalité ; appliquer la commutativité et l'associativité de l'addition
// et de la multiplication). Valeurs en millièmes entiers ; les calculs sans parenthèses n'ont qu'un seul signe
// (aucune règle de priorité n'est demandée en 6e).
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, choisirType, fmt } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { espacer } from '../../lettres.js';
import { dec } from '../p5/decimaux-millieme.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Vrai ou faux ? = ou ≠ ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Corriger une fausse égalité, les parenthèses', emoji: '1f680' },
  { nom: 'Défi', detail: 'Changer l\'ordre, placer les parenthèses, problèmes', emoji: '1f3c6' },
];
// Un calcul simple (un seul signe) qui vaut v (millièmes) : a + b, a − b, a × b, a : b.
function calcul(rnd, v, decimaux) {
  const op = choisir(rnd, ['+', '−', '×', ':']), u = decimaux ? 100 : 1000; // décimaux : pas de 0,1
  if (op === '+') { const a = u * entre(rnd, 1, Math.max(1, v / u - 1)); return a < v ? [`${dec(a)} + ${dec(v - a)}`, op] : null; }
  if (op === '−') { const b = u * entre(rnd, 1, 20); return [`${dec(v + b)} − ${dec(b)}`, op]; }
  if (op === '×') { if (v % 1000) return null; const d = choisir(rnd, [2, 3, 4, 5, 10].filter((x) => (v / 1000) % x === 0 && v / 1000 / x > 1)); return d ? [`${v / 1000 / d} × ${d}`, op] : null; }
  const d = choisir(rnd, [2, 4, 5, 10]); return v % 1000 ? null : [`${dec(v * d)} : ${d}`, op];
}
const eur = (v) => fmt(v / 10, 2); // millièmes → euros avec 2 chiffres (1,90 €)
const valeur = (t) => {
  const js = t.replace(/(\d) (?=\d{3}\b)/g, '$1').replace(/(\d),(\d)/g, '$1.$2').replace(/×/g, '*').replace(/:/g, '/').replace(/−/g, '-');
  return Math.round(Function(`return (${js});`)() * 1000);
};

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['vrai', 'signe', 'vrai', 'ordre'], ['corriger', 'parentheses', 'vrai', 'signe', 'proprio', 'probleme'], ['ou', 'ordre', 'corriger', 'parentheses', 'proprio', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'vrai' || type === 'signe') { // deux calculs simples ; vrais une fois sur deux
      const v = 1000 * entre(rnd, 6, niveau ? 120 : 60) + (niveau && rnd() < 0.4 ? 500 : 0), g = calcul(rnd, v, niveau > 0), oui = rnd() < 0.5;
      const w = oui ? v : v + choisir(rnd, [-1000, 1000, 2000, -500].filter((x) => niveau || x % 1000 === 0)), d = calcul(rnd, w, niveau > 0);
      if (!g || !d || g[0] === d[0] || w <= 0) return null;
      if (type === 'vrai') return { type, g: g[0], d: d[0], v, w, id: `v-${g[0]}-${d[0]}`, enonce: `Cette égalité est-elle vraie ?${grand(`${g[0]} = ${d[0]}`)}`, choix: ['Vrai', 'Faux'], bonne: v === w ? 'Vrai' : 'Faux' };
      return { type, g: g[0], d: d[0], v, w, id: `s-${g[0]}-${d[0]}`, enonce: `Quel signe faut-il écrire ?${grand(`${g[0]} … ${d[0]}`)}`, choix: ['=', '≠'], bonne: v === w ? '=' : '≠' };
    }
    if (type === 'corriger') { // « 40 : 8 = 4 + 2 » est faux ; quel nombre à la place du dernier ?
      const v = 1000 * entre(rnd, 5, 60), g = calcul(rnd, v, false), b = 1000 * entre(rnd, 1, Math.min(9, v / 1000 - 1)), a = v - b, faux = b + choisir(rnd, [-1000, 1000, 2000]);
      if (!g || faux <= 0) return null;
      const op = rnd() < 0.5 ? '+' : '−', ecr = op === '+' ? `${dec(a)} + …` : `${dec(v + b)} − …`;
      return { type, g: g[0], v, op, ecr, id: `c-${g[0]}-${op}-${b}`, enonce: `Cette égalité est <b>fausse</b> : ${grand(`${g[0]} = ${op === '+' ? dec(a) : dec(v + b)} ${op} ${dec(faux)}`)}Change le dernier nombre pour qu'elle soit vraie :${grand(`${g[0]} = ${ecr}`)}`, saisie: true, bonne: dec(b) };
    }
    if (type === 'parentheses') { // calculer : d'abord la parenthèse
      const a = entre(rnd, 2, 20), b = entre(rnd, 2, 12), c = entre(rnd, 2, 9), forme = choisir(rnd, ['(a+b)×c', 'a+(b×c)', 'a×(b+c)', '(a×b)−c', 'a−(b−c)', '(a−b)−c']);
      const t = { '(a+b)×c': `(${a} + ${b}) × ${c}`, 'a+(b×c)': `${a} + (${b} × ${c})`, 'a×(b+c)': `${c} × (${a} + ${b})`, '(a×b)−c': `(${a} × ${b}) − ${c}`, 'a−(b−c)': `${a + b + c} − (${b + c} − ${c})`, '(a−b)−c': `(${a + b + c} − ${b}) − ${c}` }[forme];
      const v = valeur(t);
      if (v <= 0) return null;
      return { type, t, forme, id: `p-${t}`, enonce: `Calcule (d'abord ce qui est entre parenthèses) :${grand(`${t} = …`)}`, saisie: true, bonne: dec(v) };
    }
    if (type === 'ou') { // où placer les parenthèses pour obtenir le résultat ?
      const a = entre(rnd, 2, 12), b = entre(rnd, 2, 9), c = entre(rnd, 2, 9), op = choisir(rnd, ['+', '−']);
      const t1 = `(${a} ${op} ${b}) × ${c}`, t2 = `${a} ${op} (${b} × ${c})`, v1 = valeur(t1), v2 = valeur(t2), but = rnd() < 0.5 ? v1 : v2;
      if (v1 === v2 || v1 <= 0 || v2 <= 0) return null;
      return { type, t1, t2, but, id: `o-${t1}-${but}`, enonce: `Quelle écriture donne <b>${dec(but)}</b> ?`, choix: melanger([t1, t2], rnd), bonne: but === v1 ? t1 : t2 };
    }
    if (type === 'ordre') { // changer l'ordre ou grouper autrement pour calculer vite
      const sorte = choisir(rnd, niveau === 0 ? ['+'] : ['+', '×', '×']);
      if (sorte === '+') { const x = choisir(rnd, [[25, 75], [36, 64], [45, 55], [18, 82], [250, 750]]), m = entre(rnd, 13, 97); const t = melanger([x[0], x[1], m], rnd); if (t[1] !== m) return null; /* la paire est séparée : il faut changer l'ordre */ return { type, sorte, t, id: `r-${t.join('+')}`, enonce: `Calcule vite, en changeant l'ordre :${grand(`${t.join(' + ')} = …`)}`, saisie: true, bonne: espacer(x[0] + x[1] + m), x, m }; }
      const [p, q] = choisir(rnd, [['0,25', 4], ['0,5', 2], ['0,125', 8], ['25', 4], ['5', 2]]), m = entre(rnd, 13, 99);
      const t = rnd() < 0.5 ? [p, m, q] : [q, m, p], v = valeur(`${p} × ${q}`) / 1000 * m;
      return { type, sorte, t, p, q, m, id: `r-${t.join('x')}`, enonce: `Calcule vite, en changeant l'ordre :${grand(`${t.join(' × ')} = …`)}`, saisie: true, bonne: String(v) };
    }
    if (type === 'proprio') { // quelle égalité est fausse ? (soustraction et division ne changent pas d'ordre)
      const a = entre(rnd, 11, 40), b = entre(rnd, 2, 9);
      const vraies = melanger([`${a} + ${b} = ${b} + ${a}`, `${a} × ${b} = ${b} × ${a}`, `(${a} + ${b}) + 10 = ${a} + (${b} + 10)`, `(${a} × ${b}) × 2 = ${a} × (${b} × 2)`], rnd).slice(0, 2);
      const fausse = choisir(rnd, [`${a} − ${b} = ${b} − ${a}`, `${a * b} : ${b} = ${b} : ${a * b}`, `(${a} − ${b}) − 1 = ${a} − (${b} − 1)`]);
      return { type, fausse, id: `f-${fausse}-${vraies.join('|')}`, enonce: 'Une de ces égalités est <b>fausse</b>. Laquelle ?', choix: melanger([...vraies, fausse], rnd), bonne: fausse };
    }
    return pb(rnd);
  });
}

// Problèmes : une même quantité de deux articles → parenthèses.
function pb(rnd) {
  const qui = prenom(rnd), n = entre(rnd, 2, 6), [x, x1, y, y1] = choisir(rnd, [['cahiers', 'cahier', 'stylos', 'stylo'], ['pains', 'pain', 'croissants', 'croissant'], ['cartes postales', 'carte postale', 'enveloppes', 'enveloppe']]);
  const px = 100 * entre(rnd, 8, 35), py = 100 * entre(rnd, 5, 20) + choisir(rnd, [0, 50]), t = px + py;
  return probleme({ id: `pb-${x}-${n}-${px}-${py}`, histoire: `${qui} achète ${n} ${x} à ${eur(px)} € et ${n} ${y} à ${eur(py)} €.`, question: `Combien paie-t-${il(qui)} en tout ?`, calcul: `(${eur(px)} + ${eur(py)}) × ${n}`, bonne: dec(t * n), cherche: `le prix de tout : je calcule d'abord le prix ${/^(carte|enveloppe)/.test(x1) ? 'd\'une' : 'd\'un'} ${x1} et ${/^(carte|enveloppe)/.test(y1) ? 'd\'une' : 'd\'un'} ${y1} ensemble (entre parenthèses), puis je multiplie par ${n}.`, etapes: [`J'écris le calcul : (${eur(px)} + ${eur(py)}) × ${n}`, `${eur(px)} + ${eur(py)} = ${eur(t)} €`, `${eur(t)} × ${n} = ${eur(t * n)} €`], phrase: `${qui} paie ${eur(t * n)} €.` });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  return lireNombre(r, 3) === lireNombre(q.bonne, 3);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'vrai' || q.type === 'signe') return `<p>Je calcule chaque côté : ${q.g} = ${dec(q.v)} et ${q.d} = ${dec(q.w)}. ${q.v === q.w ? 'Les deux côtés ont la même valeur : l\'égalité est <b>vraie</b> (signe =).' : 'Les deux côtés n\'ont pas la même valeur : l\'égalité est <b>fausse</b> (signe ≠).'}</p>`;
  if (q.type === 'corriger') return `<p>À gauche : ${q.g} = ${dec(q.v)}. À droite, il faut aussi ${dec(q.v)}. ${q.ecr.replace('…', `<b>${q.bonne}</b>`)} = ${dec(q.v)}.</p>`;
  if (q.type === 'parentheses') return `<p>Je calcule d'abord ce qui est entre parenthèses, puis le reste : ${q.t} = <b>${q.bonne}</b>.</p>`;
  if (q.type === 'ou') return `<p>${q.t1} = ${dec(valeur(q.t1))} ; ${q.t2} = ${dec(valeur(q.t2))}. Les parenthèses changent le résultat. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'ordre') return q.sorte === '+' ? `<p>J'additionne d'abord ${q.x[0]} + ${q.x[1]} = ${espacer(q.x[0] + q.x[1])}, puis ${espacer(q.x[0] + q.x[1])} + ${q.m} = <b>${q.bonne}</b>. Dans une addition, je peux changer l'ordre.</p>`
    : `<p>Je groupe ${q.p} × ${q.q} = ${dec(valeur(`${q.p} × ${q.q}`))}, puis ${dec(valeur(`${q.p} × ${q.q}`))} × ${q.m} = <b>${q.bonne}</b>. Dans une multiplication, je peux changer l'ordre.</p>`;
  return `<p>Dans une addition ou une multiplication, on peut changer l'ordre et grouper autrement. Pas dans une soustraction ni dans une division : <b>${q.bonne}</b> est faux.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
