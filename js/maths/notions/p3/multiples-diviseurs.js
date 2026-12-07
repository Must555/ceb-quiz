// P3 · Nombres et calculs · « Multiples et diviseurs : premiers pas »
// (référentiel FWB, 3e primaire, bloc 3.1, p. 58 : pair, impair ; multiple et diviseur, à partir des tables).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { prenom, il } from '../../contextes.js';
import { rangees } from '../../dessins-p3.js';
import { estJuste, dessin, situation } from './commun.js';

export { estJuste };
export const SANS_PROBLEME = true; // des situations « paquets sans reste » à la place
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Multiples de 2, 5, 10 ; les jetons en rangées', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Multiples de 3, 4, 6 ; diviseur ou pas ?', emoji: '1f680' },
  { nom: 'Défi', detail: 'L\'intrus, multiple ou diviseur ?', emoji: '1f3c6' },
];
const K = [[2, 5, 10], [3, 4, 6, 5], [3, 4, 6, 2]];
// Un nombre jusqu'à 100 : multiple de k (à coup sûr ou pas, selon « oui »).
function nombre(rnd, k, oui) {
  if (oui) return k * entre(rnd, 2, Math.min(10, Math.floor(100 / k)));
  const n = entre(rnd, 2 * k + 1, Math.min(10 * k, 99)); // entre deux nombres de la table : l'enfant peut vérifier
  return n % k ? n : null;
}
const OBJETS = [['œufs', 'boites de 6', 6], ['crayons', 'paquets de 4', 4], ['cartes', 'tas de 5', 5], ['chaises', 'rangées de 3', 3], ['biscuits', 'sachets de 10', 10], ['chaussettes', 'paires', 2]];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['multiple', 'jetons', 'multiple', 'situation'], ['multiple', 'diviseur', 'jetons', 'situation'], ['intrus', 'mot', 'diviseur', 'multiple', 'situation']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), k = choisir(rnd, K[niveau]), oui = rnd() < 0.5;
    if (type === 'multiple') { const n = nombre(rnd, k, oui); if (!n) return null; return { type, k, n, id: `m-${k}-${n}`, enonce: `${n} est-il un multiple de ${k} ?`, choix: ['Oui', 'Non'], bonne: n % k ? 'Non' : 'Oui' }; }
    if (type === 'diviseur') { const n = nombre(rnd, k, oui); if (!n) return null; return { type, k, n, id: `d-${k}-${n}`, enonce: `${k} est-il un diviseur de ${n} ?`, choix: ['Oui', 'Non'], bonne: n % k ? 'Non' : 'Oui' }; }
    if (type === 'jetons') {
      const n = niveau ? entre(rnd, 12, 36) : entre(rnd, 8, 25), kk = niveau ? choisir(rnd, [3, 4, 5, 6]) : choisir(rnd, [2, 5]);
      if (n > 10 * kk) return null; // les tables s'arrêtent à 10 ×
      return { type, k: kk, n, id: `j-${kk}-${n}`, enonce: `On range ${n} jetons en rangées de ${kk}. ${n} est-il un multiple de ${kk} ?${dessin(rangees(n, kk))}`, choix: ['Oui', 'Non'], bonne: n % kk ? 'Non' : 'Oui' };
    }
    if (type === 'intrus') {
      const bons = melanger(Array.from({ length: Math.min(10, Math.floor(100 / k)) - 1 }, (_, i) => k * (i + 2)), rnd).slice(0, 3);
      let x = null;
      for (let t = 0; t < 20 && !x; t++) { const c = choisir(rnd, bons) + choisir(rnd, [-1, 1, 2, -2]); if (c > 0 && c % k) x = c; }
      if (!x || bons.includes(x)) return null;
      return { type, k, bons, x, id: `i-${k}-${[...bons].sort().join('.')}-${x}`, enonce: `Lequel n'est pas un multiple de ${k} ?`, choix: melanger([...bons, x], rnd).map(String), bonne: String(x) };
    }
    if (type === 'mot') {
      const n = k * entre(rnd, 2, Math.min(10, Math.floor(100 / k))), vrai = rnd() < 0.5;
      const phrase = vrai ? choisir(rnd, [`${n} est un multiple de ${k}.`, `${k} est un diviseur de ${n}.`]) : choisir(rnd, [`${k} est un multiple de ${n}.`, `${n} est un diviseur de ${k}.`]);
      return situation({ id: `w-${phrase}`, question: `Vrai ou faux ? « ${phrase} »`, choix: ['Vrai', 'Faux'], bonne: vrai ? 'Vrai' : 'Faux', pourquoi: `${n} = ${n / k} × ${k} : ${n} est un multiple de ${k}, et ${k} est un diviseur de ${n}. Ici, ${k} est le diviseur et ${n} est le multiple.` });
    }
    // situation : des paquets pareils, sans reste ?
    const qui = prenom(rnd), [obj, paquet, kk] = choisir(rnd, OBJETS.filter((o) => (niveau ? true : [2, 5, 10].includes(o[2])))), n = nombre(rnd, kk, oui) ?? kk * 7 + 1, sans = n % kk === 0;
    return situation({ id: `s-${obj}-${n}`, histoire: `${qui} a ${n} ${obj}. ${il(qui) === 'elle' ? 'Elle' : 'Il'} veut les ranger en ${paquet}, sans qu'il en reste.`, question: 'Est-ce possible ?', choix: ['Oui', 'Non'], bonne: sans ? 'Oui' : 'Non', pourquoi: sans ? `${n} est un multiple de ${kk} : ${n} = ${n / kk} × ${kk}. Il ne reste rien.` : `${n} n'est pas un multiple de ${kk} : ${Math.floor(n / kk)} × ${kk} = ${Math.floor(n / kk) * kk}, il en reste ${n % kk}.`, n, k: kk });
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  const k = q.k, n = q.n ?? q.x;
  if (q.type === 'intrus') return `<p>${q.bons.map((b) => `${b} = ${b / k} × ${k}`).join(' ; ')} : ce sont des multiples de ${k}. <b>${q.x}</b> n'est pas dans la table de ${k} : il en reste ${q.x % k}.</p>`;
  const oui = n % k === 0, mot = q.type === 'diviseur' ? `${k} est un diviseur de ${n}` : `${n} est un multiple de ${k}`;
  return `<p>${oui ? `${n} = ${n / k} × ${k} : il est dans la table de ${k}. Donc <b>oui</b>, ${mot}.` : `${Math.floor(n / k) * k} = ${Math.floor(n / k)} × ${k} et ${Math.floor(n / k) * k + k} = ${Math.floor(n / k) + 1} × ${k} : ${n} est entre les deux, il en reste ${n % k}. Donc <b>non</b>.`}${q.type === 'jetons' && !oui ? ' (Les jetons rouges sont ceux de la rangée qui n\'est pas complète.)' : ''}</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
