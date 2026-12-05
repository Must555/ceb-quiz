// P5 · Nombres et calculs · « Estimer et utiliser la calculatrice »
// (référentiel FWB, 5e primaire, bloc 3.2, p. 90 : estimer l'ordre de grandeur avant de calculer ; vérifier la
// plausibilité d'un résultat ; vérifier avec la calculatrice ou par l'opération réciproque ; utiliser la calculatrice
// en fonction de l'opération et des nombres).
import { entre, choisir, melanger, sansDoublon, grand, fmt, choisirType } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, il } from '../../contextes.js';
import { situation } from '../p4/geo.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Estimer une addition, une multiplication', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Possible ou pas ? L\'opération inverse', emoji: '1f680' },
  { nom: 'Défi', detail: 'Erreurs de calculatrice, décider', emoji: '1f3c6' },
];
const e = espacer;
// Arrondi comme dans la leçon : à la dizaine sous 1 000 (38 → 40 ; 346 → 350), à la centaine au-delà (4 528 → 4 500).
const arr = (x) => (x < 1000 ? Math.round(x / 10) * 10 : Math.round(x / 100) * 100);
// On n'arrondit jamais un « 5 » (pas de convention à choisir) : 35, 450, 2 350 sont écartés.
const sans5 = (x) => (x < 1000 ? x % 10 !== 5 : Math.floor((x % 100) / 10) !== 5);
function operation(rnd, niveau) {
  const o = operation0(rnd, niveau);
  return o && sans5(o.a) && sans5(o.b) ? o : null;
}
function operation0(rnd, niveau) {
  const op = choisir(rnd, niveau === 0 ? ['+', '×'] : ['+', '−', '×']);
  if (op === '×') { const a = entre(rnd, 12, niveau === 0 ? 99 : 999), b = entre(rnd, 11, 99); return { op, a, b, exact: a * b, est: arr(a) * arr(b), calc: `${e(a)} × ${b}`, estTxt: `${e(arr(a))} × ${arr(b)}` }; }
  const a = entre(rnd, 1100, 9800), b = entre(rnd, op === '−' ? 1100 : 1100, op === '−' ? a - 600 : 9800);
  if (b <= 0 || (op === '−' && arr(a) <= arr(b))) return null;
  return { op, a, b, exact: op === '+' ? a + b : a - b, est: op === '+' ? arr(a) + arr(b) : arr(a) - arr(b), calc: `${e(a)} ${op} ${e(b)}`, estTxt: `${e(arr(a))} ${op} ${e(arr(b))}` };
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['estimer', 'estimer', 'outil', 'reciproque'], ['estimer', 'plausible', 'reciproque', 'outil', 'budget'], ['plausible', 'plausible', 'budget', 'estimer', 'reciproque']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'estimer') {
      const o = operation(rnd, niveau);
      if (!o || o.est <= 0) return null;
      const choix = melanger([o.est / 10, o.est, o.est * 10].filter(Number.isInteger).map((x) => e(x)), rnd);
      if (choix.length < 3) return null;
      return { type, ...o, id: `e-${o.calc}`, enonce: `Sans calculer exactement, quel est l'ordre de grandeur de ${grand(`${o.calc} ?`)}`, choix, bonne: e(o.est) };
    }
    if (type === 'plausible') {
      const o = operation(rnd, 1);
      if (!o) return null;
      const faux = choisir(rnd, [null, 'zero', 'chiffres', 'touche']);
      const aff = faux === 'zero' ? o.exact * 10 : faux === 'chiffres' ? Number(String(o.exact).split('').reverse().join('')) : faux === 'touche' ? o.exact + choisir(rnd, [1, -1]) * 10 ** (String(o.exact).length - 1) * entre(rnd, 2, 4) : o.exact;
      // « plausible » = proche de l'estimation (moins de 30 % d'écart) ; on écarte les cas limites.
      const ok = Math.abs(aff - o.est) <= 0.3 * o.est, exactOk = Math.abs(o.exact - o.est) <= 0.3 * o.est;
      if (!exactOk || (faux && ok) || aff <= 0 || aff === o.exact && faux || (faux === 'chiffres' && o.exact % 10 === 0)) return null;
      return { type: 'situation', id: `p-${o.calc}-${aff}`, enonce: `<span class="histoire">La calculatrice affiche : ${o.calc} = ${e(aff)}.</span> <b>Ce résultat est-il plausible ?</b>`, choix: ['Oui', 'Non'], bonne: ok ? 'Oui' : 'Non', pourquoi: `J'estime : ${o.estTxt} = ${e(o.est)}. ${ok ? `${e(aff)} est proche de ${e(o.est)} : c'est plausible.` : `${e(aff)} est très loin de ${e(o.est)}  : ce résultat ne peut pas être juste (le bon résultat est ${e(o.exact)}).`}` };
    }
    if (type === 'outil') {
      const [calc, outil] = choisir(rnd, [['300 × 2', 'mental'], ['50 : 10', 'mental'], ['1 000 − 1', 'mental'], ['25 × 4', 'mental'], ['4 000 + 600', 'mental'], ['4 528 × 37', 'calc'], ['98 765 + 45 678 + 12 345', 'calc'], ['76 543 − 18 769', 'calc'], ['8 976 × 49', 'calc']]);
      const choix = ['de tête (calcul mental)', 'avec la calculatrice'];
      return situation({ id: `o-${calc}`, question: `Pour calculer ${calc}, quel est le plus rapide et le plus sûr ?`, choix, bonne: outil === 'mental' ? choix[0] : choix[1], pourquoi: outil === 'mental' ? `${calc} se calcule de tête en un instant : sortir la calculatrice serait plus long.` : `Avec de si grands nombres, la calculatrice est plus sûre. Mais j'estime d'abord pour vérifier son résultat.` });
    }
    if (type === 'reciproque') {
      const sorte = choisir(rnd, ['div', 'mul', 'sous']);
      if (sorte === 'div') { const b = entre(rnd, 2, 9), q = entre(rnd, 12, 300), a = b * q, bon = `${e(q)} × ${b}`; return situation({ id: `r-d-${a}-${b}`, question: `Pour vérifier ${e(a)} : ${b} = ${e(q)}, quel calcul faut-il faire ?`, choix: melanger([bon, `${e(q)} : ${b}`, `${e(a)} × ${b}`], rnd), bonne: bon, pourquoi: `La multiplication est l'opération réciproque de la division : ${e(q)} × ${b} doit redonner ${e(a)}.` }); }
      if (sorte === 'mul') { const a = entre(rnd, 12, 99), b = entre(rnd, 2, 9), bon = `${e(a * b)} : ${b}`; return situation({ id: `r-m-${a}-${b}`, question: `Pour vérifier ${a} × ${b} = ${e(a * b)}, quel calcul peut-on faire ?`, choix: melanger([bon, `${e(a * b)} × ${b}`, `${e(a * b)} − ${b}`], rnd), bonne: bon, pourquoi: `La division est l'opération réciproque de la multiplication : ${e(a * b)} : ${b} doit redonner ${a}.` }); }
      const a = entre(rnd, 500, 9999), b = entre(rnd, 100, a - 100), bon = `${e(a - b)} + ${e(b)}`;
      return situation({ id: `r-s-${a}-${b}`, question: `Pour vérifier ${e(a)} − ${e(b)} = ${e(a - b)}, quel calcul faut-il faire ?`, choix: melanger([bon, `${e(a - b)} − ${e(b)}`, `${e(a)} + ${e(b)}`], rnd), bonne: bon, pourquoi: `L'addition est l'opération réciproque de la soustraction : ${e(a - b)} + ${e(b)} doit redonner ${e(a)}.` });
    }
    // Budget : estimer suffit pour décider.
    // Prix en ,99 / ,90 / ,49 (jamais ,50 : pas d'arrondi d'un « 5 ») ; budget 5 à 15 € au-dessus ou en dessous : oui une fois sur deux.
    const qui = prenom(rnd), prix = [entre(rnd, 8, 25), entre(rnd, 8, 25), entre(rnd, 8, 25)].map((x) => x * 100 - choisir(rnd, [1, 10, 51])), total = prix.reduce((a, b) => a + b, 0);
    const ok = rnd() < 0.5, budget = ok ? Math.ceil((total + entre(rnd, 5, 15) * 100) / 500) * 500 : Math.floor((total - entre(rnd, 5, 15) * 100) / 500) * 500;
    if (Math.abs(total - budget) < 500) return null; // la décision doit pouvoir se faire en estimant
    const est = prix.map((p) => Math.round(p / 100)), sEst = est.reduce((a, b) => a + b, 0);
    return situation({ id: `b-${prix.join('-')}-${budget}`, histoire: `${qui} a ${budget / 100} €. ${maj(il(qui))} voudrait acheter trois cadeaux à ${fmt(prix[0], 2)} €, ${fmt(prix[1], 2)} € et ${fmt(prix[2], 2)} €.`, question: 'A-t-' + il(qui) + ' assez d\'argent ?', choix: ['Oui', 'Non'], bonne: ok ? 'Oui' : 'Non', pourquoi: `J'arrondis à l'euro : ${est.join(' + ')} = ${sEst} €. ${ok ? `C'est moins que ${budget / 100} € : oui, c'est assez` : `C'est plus que ${budget / 100} € : non, ce n'est pas assez`} (le total exact est ${fmt(total, 2)} €).` });
  });
}
const maj = (s) => s[0].toUpperCase() + s.slice(1);

export function estJuste(q, r) { return String(r) === String(q.bonne); }

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  return `<p>J'arrondis les nombres : ${q.estTxt} = <b>${e(q.est)}</b>. (Le calcul exact donne ${e(q.exact)}${Math.abs(q.exact - q.est) <= 0.2 * q.est ? ' : c\'est bien proche' : ''}.)</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
