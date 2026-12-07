// P3 · Nombres et calculs · « Calcul mental : décomposer, compenser »
// (référentiel FWB, 3e primaire, bloc 3.2, p. 61 : commutativité, associativité ; décomposition, distributivité,
// compensation ; additions de trois termes ; soustractions avec emprunt ou compensation).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { estJuste, esp } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Décomposer : 46 + 38', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Compenser : + 9, − 19, + 99 ; trois nombres', emoji: '1f680' },
  { nom: 'Défi', detail: '6 × 12 = (6 × 10) + (6 × 2) ; jusqu\'à 1 000', emoji: '1f3c6' },
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['decomposer', 'decomposer', 'moins', 'probleme'], ['compenser', 'trois', 'decomposer', 'moins', 'probleme'], ['distrib', 'compenser', 'trois', 'moins', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'decomposer') { const a = niveau === 2 ? entre(rnd, 120, 700) : entre(rnd, 15, 69), b = entre(rnd, 12, 39); if ((a % 10) + (b % 10) < 10 && niveau) return null; return { type, a, b, id: `d-${a}-${b}`, enonce: `Calcule de tête :${grand(`${esp(a)} + ${b}`)}`, saisie: true, bonne: String(a + b) }; }
    if (type === 'moins') { const a = niveau === 0 ? entre(rnd, 40, 99) : entre(rnd, 120, 900), b = niveau === 0 ? entre(rnd, 12, 35) : entre(rnd, 12, 48); if (b % 10 <= a % 10 && rnd() < 0.7) return null; return { type, a, b, id: `m-${a}-${b}`, enonce: `Calcule de tête :${grand(`${esp(a)} − ${b}`)}`, saisie: true, bonne: String(a - b) }; }
    if (type === 'compenser') {
      const r = choisir(rnd, [10, 20, 30, 100]), b = r - 1, plus = rnd() < 0.5, a = r === 100 ? entre(rnd, 150, 850) : entre(rnd, 35, 480);
      return { type, a, b, r, plus, id: `c-${a}-${plus}-${b}`, enonce: `Calcule de tête :${grand(`${esp(a)} ${plus ? '+' : '−'} ${b}`)}`, saisie: true, bonne: String(plus ? a + b : a - b) };
    }
    if (type === 'trois') {
      const ami = choisir(rnd, [10, 10, 100]), x = ami === 10 ? entre(rnd, 2, 8) : 5 * entre(rnd, 2, 18), y = ami - x, z = ami === 10 ? entre(rnd, 11, 59) : entre(rnd, 21, 140);
      const ordre = melanger([x, z, y], rnd);
      if (ordre[1] !== z && rnd() < 0.7) return null; // le plus souvent, les amis ne sont pas côte à côte
      return { type, x, y, z, ami, ordre, id: `t-${ordre.join('.')}`, enonce: `Calcule de tête, en commençant par les plus faciles :${grand(ordre.join(' + '))}`, saisie: true, bonne: String(x + y + z) };
    }
    if (type === 'distrib') { const k = entre(rnd, 2, 6), n = entre(rnd, 11, Math.min(19, Math.floor(100 / k))); /* produit jusqu'à 100 */ return { type, k, n, id: `x-${k}-${n}`, enonce: `Calcule en découpant :${grand(`${k} × ${n}`)}`, saisie: true, bonne: String(k * n) }; }
    // probleme
    const qui = prenom(rnd);
    if (niveau === 0 || rnd() < 0.5) {
      const a = entre(rnd, 25, 68), b = entre(rnd, 15, 29);
      return probleme({ id: `pb-a-${a}-${b}`, histoire: `${qui} a ${a} images. Pour son anniversaire, on lui en offre ${b}.`, question: `Combien d'images a-t-${il(qui)} maintenant ?`, calcul: `${a} + ${b}`, bonne: String(a + b),
        cherche: `${a} + ${b}.`, etapes: b % 10 ? [`${a} + ${b - (b % 10)} = ${a + b - (b % 10)}`, `${a + b - (b % 10)} + ${b % 10} = ${a + b}`] : [`${b}, ce sont des dizaines entières : ${a} + ${b} = ${a + b}`], phrase: `${qui} a maintenant ${a + b} images.` });
    }
    const a = entre(rnd, 120, 450), b = choisir(rnd, [19, 29, 99]);
    if (b >= a) return null;
    return probleme({ id: `pb-c-${a}-${b}`, histoire: `Un livre a ${esp(a)} pages. ${qui} en a déjà lu ${b}.`, question: 'Combien de pages lui reste-t-il à lire ?', calcul: `${a} − ${b}`, bonne: String(a - b),
      cherche: `${esp(a)} − ${b} (je compense : j'enlève ${b + 1}, puis je rajoute 1).`, etapes: [`${esp(a)} − ${b + 1} = ${esp(a - b - 1)}`, `${esp(a - b - 1)} + 1 = ${esp(a - b)}`], phrase: `Il reste ${esp(a - b)} pages à lire.` });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if ((q.type === 'decomposer' || q.type === 'moins') && q.b % 10 === 0) return `<p>${q.b}, ce sont des dizaines entières : je les ${q.type === 'moins' ? 'enlève' : 'ajoute'} d'un coup. ${esp(q.a)} ${q.type === 'moins' ? '−' : '+'} ${q.b} = <b>${esp(q.type === 'moins' ? q.a - q.b : q.a + q.b)}</b>.</p>`;
  if (q.type === 'decomposer') { const d = q.b - (q.b % 10); return `<p>Je décompose ${q.b} = ${d} + ${q.b % 10}. Puis ${esp(q.a)} + ${d} = ${esp(q.a + d)}, puis ${esp(q.a + d)} + ${q.b % 10} = <b>${esp(q.a + q.b)}</b>.</p>`; }
  if (q.type === 'moins') { const d = q.b - (q.b % 10); return `<p>Je décompose ${q.b} = ${d} + ${q.b % 10}. Puis ${esp(q.a)} − ${d} = ${esp(q.a - d)}, puis ${esp(q.a - d)} − ${q.b % 10} = <b>${esp(q.a - q.b)}</b>.</p>`; }
  if (q.type === 'compenser') return q.plus
    ? `<p>${q.b} = ${q.r} − 1. J'ajoute ${q.r} : ${esp(q.a)} + ${q.r} = ${esp(q.a + q.r)}. J'ai ajouté 1 de trop : j'enlève 1 → <b>${esp(q.a + q.b)}</b>.</p>`
    : `<p>${q.b} = ${q.r} − 1. J'enlève ${q.r} : ${esp(q.a)} − ${q.r} = ${esp(q.a - q.r)}. J'ai enlevé 1 de trop : je rajoute 1 → <b>${esp(q.a - q.b)}</b>.</p>`;
  if (q.type === 'trois') return `<p>Je cherche les amis de ${q.ami} : ${q.x} + ${q.y} = ${q.ami}. Puis ${q.ami} + ${q.z} = <b>${esp(q.x + q.y + q.z)}</b>.</p>`;
  return `<p>Je découpe ${q.n} = 10 + ${q.n - 10}. Puis ${q.k} × 10 = ${q.k * 10} et ${q.k} × ${q.n - 10} = ${q.k * (q.n - 10)}. Enfin, ${q.k * 10} + ${q.k * (q.n - 10)} = <b>${q.k * q.n}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
