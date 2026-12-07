// P3 · Nombres et calculs · « Double, moitié, quadruple, quart »
// (référentiel FWB, 3e primaire, blocs 3.1, p. 58 et 3.2, p. 61 : « vaut le double, la moitié, le quadruple, le quart » ;
// × 4 et : 4 par doublements et moitiés successifs).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { estJuste, esp, propositions } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Le double, la moitié', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Le quadruple, le quart', emoji: '1f680' },
  { nom: 'Défi', detail: '« Vaut le double de… », problèmes', emoji: '1f3c6' },
];
const MOTS = { double: ['le double', 2], moitie: ['la moitié', 0.5], quadruple: ['le quadruple', 4], quart: ['le quart', 0.25] };
function nombre(sorte, niveau, rnd) {
  if (sorte === 'double') return niveau ? choisir(rnd, [entre(rnd, 11, 49), 5 * entre(rnd, 5, 50), 25 * entre(rnd, 1, 20)]) : choisir(rnd, [entre(rnd, 6, 49), 10 * entre(rnd, 2, 25)]);
  if (sorte === 'moitie') return niveau ? 2 * choisir(rnd, [entre(rnd, 11, 49), 5 * entre(rnd, 3, 50)]) : 2 * choisir(rnd, [entre(rnd, 3, 25), 10 * entre(rnd, 1, 25)]);
  if (sorte === 'quadruple') return choisir(rnd, [entre(rnd, 3, 25), 5 * entre(rnd, 2, 20), 25 * entre(rnd, 1, 10)]);
  return 4 * choisir(rnd, [entre(rnd, 3, 25), 5 * entre(rnd, 2, 20), 25 * entre(rnd, 1, 10)]);
}
const res = (sorte, n) => n * MOTS[sorte][1];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['double', 'moitie', 'double', 'moitie', 'probleme'], ['quadruple', 'quart', 'double', 'moitie', 'probleme'], ['vaut', 'quadruple', 'quart', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'probleme') return probleme3(niveau, rnd);
    if (type === 'vaut') {
      const sorte = choisir(rnd, Object.keys(MOTS)), n = nombre(sorte, 1, rnd), r = res(sorte, n);
      if (r > 1000) return null;
      return { type, sorte, n, r, id: `v-${sorte}-${n}`, enonce: `Complète :${grand(`${esp(r)} vaut ${MOTS[sorte][0]} de …`)}`, saisie: true, bonne: String(n) };
    }
    const n = nombre(type, niveau, rnd), r = res(type, n);
    if (r > 1000) return null;
    const faux = { double: [n + 2, n * 4, n / 2], moitie: [n * 2, n - 2, n / 4], quadruple: [n * 2, n + 4, n * 8], quart: [n / 2, n - 4, n * 4] }[type];
    return { type, n, r, id: `${type}-${n}`, enonce: `Quel${type === 'moitie' ? 'le' : ''} est ${MOTS[type][0]} de ${esp(n)} ?`, ...(niveau === 0 ? { saisie: true, bonne: String(r) } : { choix: propositions(rnd, r, faux.filter(Number.isInteger)), bonne: esp(r) }) };
  });
}

function probleme3(niveau, rnd) {
  const qui = prenom(rnd), elle = il(qui) === 'elle';
  const sorte = choisir(rnd, niveau ? ['double', 'quadruple', 'moitie', 'quart'] : ['double', 'moitie']), n = nombre(sorte, niveau ? 1 : 0, rnd), r = res(sorte, n);
  if (r > 1000 || (sorte === 'quadruple' && n > 50)) return null; // une bille coute au plus 50 c
  const H = {
    double: [`${qui} a ${n} images. Sa sœur en a le double.`, 'Combien d\'images a sa sœur ?', `${n} × 2`, `Sa sœur a ${esp(r)} images.`],
    quadruple: [`Une bille coute ${n} c. Une toupie coute le quadruple.`, 'Combien de centimes coute la toupie ?', `${n} × 4`, `La toupie coute ${esp(r)} centimes.`],
    moitie: [`${qui} a ${n} billes. ${elle ? 'Elle' : 'Il'} en donne la moitié à son frère.`, 'Combien de billes donne-t-' + il(qui) + ' ?', `${n} : 2`, `${qui} donne ${esp(r)} billes.`],
    quart: [`Un rouleau de ${esp(n)} cm de ruban est coupé en 4 morceaux égaux.`, 'Combien mesure un morceau ?', `${n} : 4`, `Un morceau mesure ${esp(r)} cm.`],
  }[sorte];
  const etapes = sorte === 'quadruple' ? [`Le double de ${n}, c'est ${n * 2}.`, `Le double de ${n * 2}, c'est ${esp(r)}.`] : sorte === 'quart' ? [`La moitié de ${n}, c'est ${n / 2}.`, `La moitié de ${n / 2}, c'est ${esp(r)}.`] : [`${H[2]} = ${esp(r)}`];
  return probleme({ id: `pb-${sorte}-${n}`, histoire: H[0], question: H[1], calcul: H[2], implicites: [2, 4], bonne: String(r), cherche: `${MOTS[sorte][0]} de ${esp(n)}.`, etapes, phrase: H[3] });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  const s = q.type === 'vaut' ? q.sorte : q.type, n = q.n, r = q.r;
  const comment = { double: `${esp(n)} × 2 = ${esp(r)}`, moitie: `${esp(n)} : 2 = ${esp(r)}`, quadruple: `le double du double : ${esp(n)} → ${esp(n * 2)} → ${esp(r)}`, quart: `la moitié de la moitié : ${esp(n)} → ${esp(n / 2)} → ${esp(r)}` }[s];
  if (q.type === 'vaut') { const inv = { double: `je prends la moitié de ${esp(r)}, et ${esp(r)} : 2 = ${esp(n)}`, moitie: `je prends le double de ${esp(r)}, et ${esp(r)} × 2 = ${esp(n)}`, quadruple: `je prends le quart de ${esp(r)}, la moitié de la moitié : ${esp(r)} → ${esp(r / 2)} → ${esp(n)}`, quart: `je prends le quadruple de ${esp(r)}, le double du double : ${esp(r)} → ${esp(r * 2)} → ${esp(n)}` }[s]; return `<p>Je cherche le nombre dont ${esp(r)} est ${MOTS[s][0]}. Je fais le contraire : ${inv}. Je vérifie : ${MOTS[s][0]} de ${esp(n)}, c'est bien ${esp(r)}. Réponse : <b>${esp(n)}</b>.</p>`; }
  return `<p>${MOTS[s][0][0].toUpperCase() + MOTS[s][0].slice(1)} de ${esp(n)}, c'est ${comment}. Réponse : <b>${esp(r)}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
