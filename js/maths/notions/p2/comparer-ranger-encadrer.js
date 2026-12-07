// P2 · Nombres et calculs · « Comparer, ranger, encadrer »
// (référentiel FWB, 2e primaire, bloc 3.1, p. 43-44 : termes de comparaison et d'ordre ; signes <, > et = ;
// comparer, ordonner et placer des nombres jusqu'à 100 sur une bande numérique).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { deuxPrenoms, il, probleme, explicationProbleme } from '../../contextes.js';
import { bande } from '../../dessins.js';
import { estJuste, dessin } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: '<, > ou = ; le plus grand', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Ranger, entre deux nombres', emoji: '1f680' },
  { nom: 'Défi', detail: 'Écrire avec les signes, mêmes chiffres', emoji: '1f3c6' },
];
const signe = (a, b) => (a < b ? '<' : a > b ? '>' : '=');
// Deux nombres proches ou « miroirs » (27 et 72) pour que comparer demande de regarder les dizaines.
function paire(rnd, niveau) {
  const a = entre(rnd, 12, 98), sorte = choisir(rnd, niveau === 0 ? ['proche', 'loin', 'egal'] : ['proche', 'miroir', 'memeD', 'egal']);
  if (sorte === 'egal') return [a, a];
  if (sorte === 'miroir') { const b = Number(`${a % 10}${Math.floor(a / 10)}`); return a % 10 && b !== a ? [a, b] : null; }
  if (sorte === 'memeD') { const b = Math.floor(a / 10) * 10 + entre(rnd, 0, 9); return b !== a && b >= 10 ? [a, b] : null; }
  const b = sorte === 'proche' ? a + choisir(rnd, [-3, -2, -1, 1, 2, 3, 10, -10]) : entre(rnd, 10, 99);
  return b !== a && b >= 10 && b <= 100 ? [a, b] : null;
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['signe', 'plusgrand', 'signe', 'probleme'], ['signe', 'ranger', 'entre', 'probleme'], ['ranger', 'entre', 'phrase', 'signe', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'signe') { const p = paire(rnd, niveau); if (!p) return null; const [a, b] = p; return { type, a, b, id: `s-${a}-${b}`, enonce: `Quel signe faut-il mettre ?${grand(`${a} … ${b}`)}`, consigneVoix: `Quel signe faut-il mettre entre ${a} et ${b} ?`, choix: ['<', '>', '='], bonne: signe(a, b) }; }
    if (type === 'plusgrand') { const p = paire(rnd, 0); if (!p || p[0] === p[1]) return null; const [a, b] = p, petit = rnd() < 0.4; return { type, a, b, petit, id: `g-${a}-${b}-${petit}`, enonce: `Quel est le plus ${petit ? 'petit' : 'grand'} nombre ?`, choix: [String(a), String(b)], bonne: String(petit ? Math.min(a, b) : Math.max(a, b)) }; }
    if (type === 'ranger') {
      const l = new Set(); const d = entre(rnd, 1, 8);
      while (l.size < 4) l.add(niveau === 2 ? choisir(rnd, [d * 10 + entre(rnd, 0, 9), entre(rnd, 1, 9) * 10 + d, entre(rnd, 10, 99)]) : entre(rnd, 10, 99));
      const vrai = [...l].sort((x, y) => x - y), desordre = melanger([...l], rnd), croissant = rnd() < 0.7;
      if (desordre.join() === vrai.join()) return null;
      const bon = (croissant ? vrai : [...vrai].reverse()).join(croissant ? ' < ' : ' > ');
      const faux1 = (croissant ? [...vrai].sort((x, y) => String(x % 10).localeCompare(String(y % 10)) || x - y) : [...vrai].reverse().sort((x, y) => y % 10 - x % 10)).join(croissant ? ' < ' : ' > ');
      const faux2 = desordre.join(croissant ? ' < ' : ' > ');
      const choix = [...new Set([bon, faux1, faux2])];
      if (choix.length < 3) return null;
      return { type, vrai, croissant, id: `r-${desordre.join('.')}-${croissant}`, enonce: `Range ces nombres du plus ${croissant ? 'petit au plus grand' : 'grand au plus petit'} :${grand(desordre.join(' ; '))}`, choix: melanger(choix, rnd), bonne: bon };
    }
    if (type === 'entre') {
      const a = entre(rnd, 10, 95), ecart = niveau === 2 ? entre(rnd, 3, 5) : 2, b = a + ecart;
      if (b > 100) return null;
      if (ecart === 2) return { type, a, b, id: `e-${a}-${b}`, enonce: `Quel nombre est entre <b>${a}</b> et <b>${b}</b> ?${dessin(bande(a - 1, b + 1, { cache: [a + 1] }))}`, saisie: true, bonne: String(a + 1) };
      const dedans = entre(rnd, a + 1, b - 1), choix = melanger([dedans, a - entre(rnd, 1, 4), Math.min(100, b + entre(rnd, 1, 4))], rnd).map(String);
      if (b >= 100 || a < 5) return null; // leurres entre 0 et 100
      return { type, a, b, id: `e-${a}-${b}-${dedans}`, enonce: `Quel nombre est entre <b>${a}</b> et <b>${b}</b> ?`, choix, bonne: String(dedans) };
    }
    if (type === 'phrase') {
      const p = paire(rnd, 1); if (!p || p[0] === p[1]) return null; const [a, b] = p, mot = a > b ? 'est plus grand que' : 'est plus petit que';
      return { type, a, b, id: `p-${a}-${b}`, enonce: `Comment écrire avec un signe : « ${a} ${mot} ${b} » ?`, choix: melanger([`${a} > ${b}`, `${a} < ${b}`, `${b} ${signe(a, b)} ${a}`], rnd), bonne: `${a} ${signe(a, b)} ${b}` };
    }
    // Problèmes : comparer deux quantités, combien de plus.
    // Découverte : sans passer la dizaine (les unités du plus grand sont plus grandes).
    const [p1, p2] = deuxPrenoms(rnd), a = entre(rnd, 20, 80), b = niveau === 0 ? a + entre(rnd, 1, 2) * 10 + entre(rnd, 0, 9 - (a % 10)) : a + entre(rnd, 3, 19);
    if (b === a || b > 100) return null;
    const [obj, des] = choisir(rnd, [['billes', 'de billes'], ['images', 'd\'images'], ['points', 'de points'], ['timbres', 'de timbres']]);
    const [x, y, nx, ny] = rnd() < 0.5 ? [p1, p2, a, b] : [p2, p1, b, a];
    return probleme({ id: `pb-${a}-${b}-${x}-${obj}`, histoire: `${x} a ${nx} ${obj}. ${y} en a ${ny}.`, question: `Combien ${des} ${nx === b ? x : y} a-t-${il(nx === b ? x : y)} de plus que ${nx === b ? y : x} ?`, calcul: `${b} − ${a}`, bonne: String(b - a), cherche: `combien ${des} il y a en plus.`, etapes: [`${b} > ${a}. Pour savoir combien de plus, je calcule ${b} − ${a}.`, `${b} − ${a} = ${b - a}`], phrase: `${nx === b ? x : y} a ${b - a} ${obj} de plus.` });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'signe' || q.type === 'phrase') {
    const { a, b } = q, s = signe(a, b), da = Math.floor(a / 10), db = Math.floor(b / 10);
    const pourquoi = a === b ? 'Les deux nombres sont pareils.' : da !== db ? `Je regarde les dizaines : ${da} ${da < db ? '<' : '>'} ${db}.` : `Les dizaines sont pareilles (${da}) ; je regarde les unités : ${a % 10} ${a % 10 < b % 10 ? '<' : '>'} ${b % 10}.`;
    return `<p>${pourquoi} Donc <b>${a} ${s} ${b}</b>. ${s === '=' ? '' : 'La pointe du signe montre le plus petit nombre.'}</p>`;
  }
  if (q.type === 'plusgrand') { const { a, b } = q, da = Math.floor(a / 10), db = Math.floor(b / 10); return `<p>${da !== db ? `Je regarde les dizaines : ${da} et ${db}.` : `Les dizaines sont pareilles (${da}) ; je regarde les unités : ${a % 10} et ${b % 10}.`} Le plus ${q.petit ? 'petit' : 'grand'} est <b>${q.bonne}</b>.</p>`; }
  if (q.type === 'ranger') return `<p>Je compare d'abord les dizaines ; si elles sont pareilles, les unités. ${q.croissant ? 'Du plus petit au plus grand' : 'Du plus grand au plus petit'} : <b>${q.bonne}</b>.</p>`;
  return `<p>Entre ${q.a} et ${q.b}, il y a ${Array.from({ length: q.b - q.a - 1 }, (_, i) => q.a + 1 + i).join(', ')}. Réponse : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
