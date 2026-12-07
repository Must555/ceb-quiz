// P2 · Nombres et calculs · « Compter par 2, par 5, par 10 »
// (référentiel FWB, 2e primaire, bloc 3.1, p. 43-44 : compter de 2 en 2 jusqu'à 20, de 5 en 5 jusqu'à 50, de 10 en 10
// jusqu'à 100 ; dénombrer des collections jusqu'à 100 en comptant par 1, 2, 5 ou 10).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { barres, mains, objets } from '../../dessins.js';
import { estJuste, dessin } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Continuer la suite, compter des paquets', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Le nombre qui manque', emoji: '1f680' },
  { nom: 'Défi', detail: 'Compter à l\'envers, barres et cubes', emoji: '1f3c6' },
];
const MAX = { 2: 20, 5: 50, 10: 100 };

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['suite', 'combien', 'suite', 'probleme'], ['trou', 'combien', 'suite', 'probleme'], ['trou', 'envers', 'combien', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), p = choisir(rnd, [2, 5, 10]), max = MAX[p];
    if (type === 'suite' || type === 'trou' || type === 'envers') {
      const k = entre(rnd, 1, max / p - 4), termes = [0, 1, 2, 3].map((i) => (k + i) * p);
      if (type === 'suite') return { type, p, termes, id: `s-${p}-${k}`, enonce: `Continue la suite :${grand(`${termes.join(', ')}, …`)}`, saisie: true, bonne: String((k + 4) * p) };
      if (type === 'envers') { const t = [...termes, (k + 4) * p].reverse(); return { type, p, termes: t, id: `v-${p}-${k}`, enonce: `On compte à l'envers. Continue :${grand(`${t.slice(0, 4).join(', ')}, …`)}`, saisie: true, bonne: String(t[4]) }; }
      const i = entre(rnd, 1, 2), aff = termes.map((x, j) => (j === i ? '…' : x));
      return { type, p, termes, id: `t-${p}-${k}-${i}`, enonce: `Quel nombre manque ?${grand(aff.join(', '))}`, saisie: true, bonne: String(termes[i]) };
    }
    if (type === 'combien') {
      if (p === 5) { const n = entre(rnd, 2, niveau ? 9 : 6); return { type, p, n, id: `c-5-${n}`, enonce: `Combien de doigts ? (Une main a 5 doigts.)${dessin(mains(5 * n))}`, saisie: true, bonne: String(5 * n) }; }
      if (p === 2) { const n = entre(rnd, 3, 10); return { type, p, n, id: `c-2-${n}`, enonce: `Combien de carottes ? Compte-les deux par deux.${dessin(objets(2 * n, 'carotte', { disposition: 'paires' }))}`, saisie: true, bonne: String(2 * n) }; }
      const d = entre(rnd, 2, 9), u = niveau ? entre(rnd, 1, 9) : 0;
      return { type, p, n: d * 10 + u, d, u, id: `c-10-${d}-${u}`, enonce: `Combien de cubes ? (Une barre vaut 10.)${dessin(barres(d, u))}`, saisie: true, bonne: String(d * 10 + u) };
    }
    // Problèmes : paires de chaussettes, boites de 5, sachets de 10.
    const qui = prenom(rnd);
    if (p === 2) { const n = entre(rnd, 3, 10); return probleme({ id: `pb-2-${n}`, histoire: `${qui} range ${n} paires de chaussettes.`, question: 'Combien de chaussettes y a-t-il ?', calcul: `${n} × 2`, implicites: [2], bonne: String(2 * n), cherche: 'le nombre de chaussettes.', etapes: [`Une paire, c'est 2 chaussettes. Je compte par 2 : ${Array.from({ length: n }, (_, i) => 2 * (i + 1)).join(', ')}.`], phrase: `Il y a ${2 * n} chaussettes.` }); }
    if (p === 5) { const n = entre(rnd, 3, 10); return probleme({ id: `pb-5-${n}`, histoire: `Pour la fête, ${qui} achète ${n} boites de 5 ballons.`, question: `Combien de ballons ${qui} a-t-${il(qui)} ?`, calcul: `${n} × 5`, bonne: String(5 * n), cherche: 'le nombre de ballons.', etapes: [`Je compte par 5 : ${Array.from({ length: n }, (_, i) => 5 * (i + 1)).join(', ')}.`], phrase: `${qui} a ${5 * n} ballons.` }); }
    const n = entre(rnd, 3, 9), u = entre(rnd, 0, 4);
    const [obj, pq] = choisir(rnd, [['bonbons', 'sachets'], ['crayons', 'boites'], ['œufs', 'boites'], ['cartes', 'paquets']]);
    return probleme({ id: `pb-10-${n}-${u}-${obj}`, histoire: `Le marchand a ${n} ${pq} de 10 ${obj}${u ? ` et ${u} ${obj.replace(/s$/, '')}${u > 1 ? 's' : ''} ${obj === 'cartes' ? 'seule' : 'seul'}${u > 1 ? 's' : ''}` : ''}.`, question: `Combien ${/^[œ]/.test(obj) ? 'd\'' : 'de '}${obj} a-t-il ?`, calcul: u ? `${n} × 10 + ${u}` : `${n} × 10`, bonne: String(10 * n + u), cherche: `le nombre ${/^[œ]/.test(obj) ? 'd\'' : 'de '}${obj}.`, etapes: [`Je compte par 10 : ${Array.from({ length: n }, (_, i) => 10 * (i + 1)).join(', ')}.`, ...(u ? [`Puis par 1 : ${Array.from({ length: u }, (_, i) => 10 * n + i + 1).join(', ')}.`] : [])], phrase: `Il a ${10 * n + u} ${obj}.` });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'combien') return q.p === 10 ? `<p>Je compte les barres par 10 : ${Array.from({ length: Math.floor(q.n / 10) }, (_, i) => 10 * (i + 1)).join(', ')}.${q.u ? ` Puis les cubes par 1 : ${Array.from({ length: q.u }, (_, i) => Math.floor(q.n / 10) * 10 + i + 1).join(', ')}.` : ''} Il y en a <b>${q.n}</b>.</p>` : `<p>Je compte par ${q.p} : ${Array.from({ length: q.n }, (_, i) => q.p * (i + 1)).join(', ')}. Il y en a <b>${q.bonne}</b>.</p>`;
  return `<p>On ${q.type === 'envers' ? 'enlève' : 'ajoute'} ${q.p} à chaque fois : ${q.type === 'envers' ? q.termes.join(', ') : [...q.termes, ...(q.type === 'suite' ? [Number(q.bonne)] : [])].join(', ')}. La réponse est <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
