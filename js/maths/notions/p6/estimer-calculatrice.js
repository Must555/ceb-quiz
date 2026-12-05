// P6 · Nombres et calculs · « Estimer et utiliser la calculatrice »
// (référentiel FWB, 6e primaire, bloc 3.2, p. 106 : estimer l'ordre de grandeur du résultat avant de calculer ; utiliser la
// calculatrice selon l'opération et les nombres, et pour vérifier un résultat ; vérifier la plausibilité, notamment avec
// les opérations réciproques). Nombres en dixièmes ou centièmes entiers pour les calculs exacts.
import { entre, choisir, melanger, sansDoublon, grand, fmt, choisirType } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, il } from '../../contextes.js';
import { situation } from '../p4/geo.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Estimer, lire l\'affichage de la calculatrice', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Plausible ou pas ? Les touches, l\'opération inverse', emoji: '1f680' },
  { nom: 'Défi', detail: 'Erreurs de virgule, arrondir, décider', emoji: '1f3c6' },
];
const c2 = (v) => fmt(v, 2).replace(/,?0+$/, ''); // centièmes → « 12,5 »
// Une opération à estimer (nombres en centièmes) : on arrondit chaque nombre à l'unité ou à la dizaine.
function operation(rnd) {
  const op = choisir(rnd, ['×', '+', '−', '×']);
  if (op === '×') { const a = entre(rnd, 21, 499) * 10, b = entre(rnd, 2, 9) * 100 + choisir(rnd, [1, 2, 3, 7, 8, 9]) * 10; // 19,8 × 4,1 (un chiffre après la virgule)
    // Nombres faciles : le grand facteur à la dizaine (42,7 ≈ 40), le petit à l'unité (4,1 ≈ 4).
    const A = a / 100, ra = A >= 10 ? Math.round(A / 10) * 10 : Math.round(A), rb = Math.round(b / 100);
    if (Math.abs(A - ra) >= (A >= 10 ? 3.5 : 0.45) || Math.abs(b / 100 - rb) >= 0.45 || ra < 2) return null;
    return { op, a, b, exact: (a * b) / 100, est: ra * rb * 100, calc: `${c2(a)} × ${c2(b)}`, estTxt: `${ra} × ${rb}` }; }
  const a = entre(rnd, 1100, 9800) * 10 + entre(rnd, 1, 9), b = entre(rnd, 110, 980) * 10 + entre(rnd, 1, 9); // 112,35 + 45,67
  const ra = Math.round(a / 1000) * 10, rb = Math.round(b / 1000) * 10;
  if (Math.abs(a / 1000 - Math.round(a / 1000)) >= 0.4 || Math.abs(b / 1000 - Math.round(b / 1000)) >= 0.4 || (op === '−' && ra <= rb)) return null;
  return { op, a, b, exact: op === '+' ? a + b : a - b, est: (op === '+' ? ra + rb : ra - rb) * 100, calc: `${c2(a)} ${op} ${c2(b)}`, estTxt: `${ra} ${op} ${rb}` };
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['estimer', 'affichage', 'estimer', 'touches'], ['plausible', 'estimer', 'inverse', 'touches', 'affichage'], ['plausible', 'arrondir', 'budget', 'estimer', 'inverse', 'plausible']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'estimer') {
      const o = operation(rnd);
      if (!o || o.est <= 0) return null;
      const choix = melanger([o.est / 10, o.est, o.est * 10].map(c2), rnd);
      if (new Set(choix).size < 3) return null;
      return { type, ...o, id: `e-${o.calc}`, enonce: `Sans calculer exactement, quel est le résultat le plus proche de ${grand(`${o.calc} ?`)}`, choix, bonne: c2(o.est) };
    }
    if (type === 'plausible') { // la virgule mal placée par la calculatrice ou à la main : 10 fois trop grand ou trop petit
      const o = operation(rnd), qui = prenom(rnd);
      if (!o || o.est <= 0) return null;
      const oui = rnd() < 0.45, r = oui ? o.exact : choisir(rnd, [o.exact * 10, o.exact / 10]);
      if (!Number.isInteger(r)) return null;
      return situation({ id: `p-${o.calc}-${oui}`, histoire: `${qui} a trouvé ${o.calc} = ${c2(r)}.`, question: 'Ce résultat est-il plausible ?', choix: ['Oui', 'Non'], bonne: oui ? 'Oui' : 'Non', pourquoi: `J'estime : ${o.estTxt} = ${c2(o.est)}. ${oui ? `${c2(r)} est proche de ${c2(o.est)} : c'est plausible.` : `${c2(r)} est ${r > o.est ? 'beaucoup trop grand' : 'beaucoup trop petit'} : ce n'est pas plausible (le bon résultat est ${c2(o.exact)}).`}` });
    }
    if (type === 'affichage') { // le point de la calculatrice
      const e = entre(rnd, 1, 99), d = choisir(rnd, [entre(rnd, 1, 9), entre(rnd, 11, 99)]), s = d < 10 ? `0${d}` : String(d);
      // Pièges : le zéro oublié (7,05 → 7,5), la virgule déplacée (12,45 → 1,245), le point lu comme un séparateur de milliers.
      const bon = `${e},${s}`, choix = [...new Set([bon, d < 10 ? `${e},${d}` : `${Math.floor(e / 10) || 0},${e % 10 + (e >= 10 ? '' : '')}${s}`.replace(/^0,(\d)/, '0,$1'), espacer(Number(`${e}${s}`))])];
      if (choix.length < 3) return null;
      return { type, e, s, id: `a-${e}-${s}`, enonce: `La calculatrice affiche <b class="ecran-calc">${e}.${s}</b> Quel nombre est-ce ?`, choix: melanger(choix, rnd), bonne: bon };
    }
    if (type === 'touches') {
      const a = entre(rnd, 12, 99), b = entre(rnd, 2, 9), op = choisir(rnd, [':', '−']), t = op === ':' ? '÷' : '−';
      const bon = `${a} ${t} ${b} =`, choix = [bon, `${b} ${t} ${a} =`, `${a} ${op === ':' ? '×' : '+'} ${b} =`];
      return { type, a, b, op, id: `t-${a}-${b}-${op}`, enonce: `Pour calculer ${grand(`${a} ${op} ${b}`)}à la calculatrice, quelles touches faut-il taper ?`, choix: melanger([...choix], rnd), bonne: bon };
    }
    if (type === 'inverse') {
      const d = entre(rnd, 3, 9), q = entre(rnd, 11, 99), D = q * d, sorte = choisir(rnd, ['div', 'add']);
      if (sorte === 'div') { const bon = `${c2(q * 10)} × ${d}`; return { type, sorte, d, q, D, id: `i-d-${D}-${d}`, enonce: `Pour vérifier ${grand(`${c2(D * 10)} : ${d} = ${c2(q * 10)},`)}quel calcul faut-il faire ?`, choix: melanger([bon, `${c2(D * 10)} × ${d}`, `${c2(q * 10)} : ${d}`], rnd), bonne: bon }; }
      const a = entre(rnd, 1100, 9900), b = entre(rnd, 110, 990), bon = `${c2(a + b)} − ${c2(b)}`;
      return { type, sorte, a, b, id: `i-a-${a}-${b}`, enonce: `Pour vérifier ${grand(`${c2(a)} + ${c2(b)} = ${c2(a + b)},`)}quel calcul faut-il faire ?`, choix: melanger([bon, `${c2(a + b)} + ${c2(b)}`, `${c2(a)} − ${c2(b)}`], rnd), bonne: bon };
    }
    if (type === 'arrondir') { // un partage qui ne tombe pas juste : arrondir au centime
      const [t, n] = choisir(rnd, [[10, 3], [20, 3], [25, 3], [10, 6], [100, 7], [10, 7], [25, 7], [50, 7], [20, 6]]), v = t / n;
      const aff = v.toFixed(7), r = Math.round(v * 100), qui = prenom(rnd);
      const choix = [...new Set([fmt(r, 2), fmt(Math.floor(v * 100) === r ? r + 1 : Math.floor(v * 100), 2), aff.replace('.', ',')])];
      if (choix.length < 3) return null;
      return situation({ id: `r-${t}-${n}`, histoire: `${qui} calcule ${t} : ${n} avec la calculatrice. Elle affiche <b class="ecran-calc">${aff}</b>.`, question: 'Quel est ce résultat, arrondi au centième ?', choix: melanger(choix, rnd), bonne: fmt(r, 2), pourquoi: `Au centième près, je garde 2 chiffres après la virgule. Je regarde le 3e chiffre : s'il vaut 5 ou plus, j'ajoute 1 au 2e chiffre ; sinon, je le garde. ${aff.replace('.', ',')} ≈ ${fmt(r, 2)}.` });
    }
    // Budget : estimer pour décider (3 articles).
    const qui = prenom(rnd), p = entre(rnd, 8, 24) * 100 - choisir(rnd, [1, 5, 10]), n = 3, budget = choisir(rnd, [50, 60, 70]);
    const total = n * p, ok = total <= budget * 100;
    if (Math.abs(total - budget * 100) < 150) return null; // l'estimation doit suffire pour décider
    return situation({ id: `b-${p}-${budget}`, histoire: `${qui} a ${budget} €. ${il(qui) === 'elle' ? 'Elle' : 'Il'} veut acheter ${n} jeux à ${fmt(p, 2)} € chacun.`, question: 'A-t-' + il(qui) + ' assez d\'argent ?', choix: ['Oui', 'Non'], bonne: ok ? 'Oui' : 'Non', pourquoi: `J'estime : ${fmt(p, 2)} ≈ ${Math.round(p / 100)} ; ${n} × ${Math.round(p / 100)} = ${n * Math.round(p / 100)} €. ${ok ? `C'est moins que ${budget} € : oui, c'est assez.` : `C'est plus que ${budget} € : non, ce n'est pas assez.`}` });
  });
}

export function estJuste(q, r) { return r === q.bonne; }

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'estimer') return `<p>J'arrondis chaque nombre : ${q.estTxt} = <b>${q.bonne}</b>. (Le calcul exact donne ${c2(q.exact)}.)</p>`;
  if (q.type === 'affichage') return `<p>Sur la calculatrice, le point remplace la virgule : ${q.e}.${q.s}, c'est <b>${q.bonne}</b>.${q.s.startsWith('0') ? ' Le 0 compte : il n\'y a pas de dixième.' : ''}</p>`;
  if (q.type === 'touches') return `<p>Je tape les nombres dans l'ordre du calcul${q.op === ':' ? ' ; sur la calculatrice, la division s\'écrit ÷' : ''}. Réponse : <b>${q.bonne}</b>.</p>`;
  return q.sorte === 'div' ? `<p>La multiplication défait la division : quotient × diviseur = dividende. ${q.bonne} = ${c2(q.D * 10)}.</p>` : `<p>La soustraction défait l'addition : ${q.bonne} = ${c2(q.a)}.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
