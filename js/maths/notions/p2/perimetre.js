// P2 · Grandeurs et mesures · « Le périmètre : la longueur du contour »
// (référentiel FWB, 2e primaire, bloc 2.3, p. 41 : savoir que le périmètre est la longueur du contour ; montrer la
// surface d'une figure ; tracer dans un quadrillage le contour déplié d'un rectangle ou d'un carré).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { rectangleQuadrille } from '../../dessins-p4.js';
import { rectCarreaux } from '../../dessins-p2.js';
import { figure, NOMS_FORMES } from '../../dessins-mesures.js';
import { estJuste, dessin, situation } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Contour ou surface ? Compter les côtés de carreaux du tour', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Le périmètre en cm, le contour déplié', emoji: '1f680' },
  { nom: 'Défi', detail: 'Le côté qui manque, problèmes', emoji: '1f3c6' },
];
const tour = (L, l) => 2 * (L + l);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['ou', 'carreaux', 'carreaux', 'ou'], ['cm', 'deplie', 'carreaux', 'probleme'], ['cm', 'manque', 'deplie', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'ou') { const f = choisir(rnd, ['carre', 'rectangle', 'triangle', 'maison']) /* pas le disque : son trait seul serait un cercle */, m = choisir(rnd, ['contour', 'surface']); return { type, f, m, id: `o-${f}-${m}`, enonce: `Sur ${NOMS_FORMES[f]}, ce qui est colorié, c'est…${dessin(figure(f, m))}`, choix: ['le contour', 'la surface'], bonne: m === 'contour' ? 'le contour' : 'la surface' }; }
    if (type === 'carreaux') { const L = entre(rnd, 2, niveau ? 7 : 5), l = entre(rnd, 1, Math.min(L, 4)); return { type, L, l, id: `c-${L}-${l}`, enonce: `Je fais le tour de cette figure en suivant le bord. Combien de côtés de carreaux le contour mesure-t-il ?${dessin(rectCarreaux(L, l))}`, saisie: true, bonne: String(tour(L, l)) }; }
    if (type === 'cm') { const L = entre(rnd, 3, 9), l = entre(rnd, 2, L), carre = L === l; return { type, L, l, id: `m-${L}-${l}`, enonce: `Quel est le périmètre de ce ${carre ? 'carré' : 'rectangle'} ? (en cm)${dessin(rectangleQuadrille(L, l, { grille: false }))}`, saisie: true, bonne: String(tour(L, l)) }; }
    if (type === 'deplie') { const L = entre(rnd, 2, 8), l = entre(rnd, 1, L), carre = L === l; return { type, L, l, id: `d-${L}-${l}`, enonce: carre ? `On déplie le contour d'un carré de ${L} carreaux de côté en une ligne droite. Combien de carreaux mesure cette ligne ?` : `On déplie le contour d'un rectangle de ${L} carreaux sur ${l} en une ligne droite. Combien de carreaux mesure cette ligne ?`, saisie: true, bonne: String(tour(L, l)) }; }
    if (type === 'manque') { const L = entre(rnd, 4, 12), l = entre(rnd, 2, L - 1), sens = rnd() < 0.5; return situation({ id: `k-${L}-${l}-${sens}`, histoire: `Un rectangle a un périmètre de ${tour(L, l)} cm. Sa longueur mesure ${L} cm.`, question: 'Combien mesure sa largeur ?', choix: melanger([...new Set([l, tour(L, l) - L, l + 1, Math.max(1, l - 1)])].slice(0, 3).map((x) => `${x} cm`), rnd), bonne: `${l} cm`, pourquoi: `Les deux longueurs font ${L} + ${L} = ${2 * L} cm. Il reste ${tour(L, l)} − ${2 * L} = ${2 * l} cm pour les deux largeurs : ${l} cm chacune.` }); }
    const qui = prenom(rnd), L = entre(rnd, 5, 20), l = entre(rnd, 3, L - 1), sorte = choisir(rnd, ['jardin', 'cadre']);
    if (tour(L, l) > 100) return null;
    const h = { jardin: [`Le jardin de ${qui} est un rectangle de ${L} m sur ${l} m. ${il(qui) === 'elle' ? 'Elle' : 'Il'} veut mettre une clôture tout autour.`, 'Quelle longueur de clôture faut-il ?', 'm', `Il faut ${tour(L, l)} m de clôture.`], cadre: [`${qui} colle un ruban tout autour d'un cadre rectangulaire de ${L} cm sur ${l} cm.`, 'Quelle longueur de ruban lui faut-il ?', 'cm', `Il lui faut ${tour(L, l)} cm de ruban.`] }[sorte];
    return probleme({ id: `pb-${sorte}-${L}-${l}`, histoire: h[0], question: h[1], calcul: `${L} + ${l} + ${L} + ${l}`, bonne: String(tour(L, l)), cherche: 'la longueur du contour : le périmètre.', etapes: [`Le tour : 2 longueurs et 2 largeurs.`, `${L} + ${l} + ${L} + ${l} = ${tour(L, l)}`], phrase: h[3] });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'ou') return `<p>${q.m === 'contour' ? 'Seul le bord est colorié : c\'est le <b>contour</b>.' : 'Tout l\'intérieur est colorié : c\'est la <b>surface</b>.'}</p>`;
  const { L, l } = q;
  return `<p>Le contour a 4 côtés : ${L} + ${l} + ${L} + ${l} = <b>${tour(L, l)}</b>.${q.type === 'carreaux' ? ' Je compte les côtés de carreaux sur le bord, pas les carreaux de l\'intérieur.' : ''}</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
