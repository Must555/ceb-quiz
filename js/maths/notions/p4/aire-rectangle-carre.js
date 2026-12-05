// P4 · Grandeurs et mesures · « L'aire du rectangle et du carré ; même aire, autres rectangles »
// (référentiel FWB, 4e primaire, bloc 2.3, p. 70 : formule de l'aire du rectangle et du carré en cm² ;
// par quadrillage ou par la formule ; problèmes ; variation des dimensions d'un rectangle à aire constante).
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { prenom, probleme, explicationProbleme } from '../../contextes.js';
import { rectangleQuadrille } from '../../dessins-p4.js';
import { carre } from './grandeurs.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Rectangles quadrillés', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'La formule, le carré, le côté qui manque', emoji: '1f680' },
  { nom: 'Défi', detail: 'Même aire, aire ou périmètre ?', emoji: '1f3c6' },
];
const dessin = (h) => `<span class="dessin">${h}</span>`;

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['quad', 'quad', 'quad', 'probleme'], ['formule', 'carre', 'cote', 'probleme'], ['meme', 'aireperi', 'cote', 'formule', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'quad') { const L = entre(rnd, 3, 9), l = entre(rnd, 2, 6); return { type, L, l, id: `q-${L}-${l}`, enonce: `Chaque carreau mesure 1 cm². Quelle est l'aire de ce rectangle (en cm²) ?${dessin(rectangleQuadrille(L, l))}`, saisie: true, bonne: String(L * l) }; }
    if (type === 'formule' || type === 'carre') {
      const u = choisir(rnd, ['cm', 'm']), L = entre(rnd, 4, niveau === 2 ? 40 : 15), l = type === 'carre' ? L : entre(rnd, 2, L - 1);
      if (L * l > 1000) return null;
      return { type, L, l, u, id: `${type}-${L}-${l}-${u}`, enonce: `Quelle est l'aire ${type === 'carre' ? `d'un carré de <b>${L} ${u}</b> de côté` : `d'un rectangle de <b>${L} ${u}</b> sur <b>${l} ${u}</b>`} (en ${u}²) ?`, saisie: true, bonne: String(L * l) };
    }
    if (type === 'cote') {
      const L = entre(rnd, 3, 10), l = entre(rnd, 2, L - 1); // tables jusqu'à 10
      return { type, L, l, id: `c-${L}-${l}`, enonce: `Un rectangle a une aire de <b>${L * l} cm²</b>. Sa longueur mesure <b>${L} cm</b>. Combien mesure sa largeur (en cm) ?`, saisie: true, bonne: String(l) };
    }
    if (type === 'meme') {
      const a = choisir(rnd, [12, 16, 18, 20, 24, 30, 36]);
      const div = [];
      for (let x = 1; x <= a; x++) if (a % x === 0 && x >= a / x) div.push([x, a / x]);
      const [L, l] = choisir(rnd, div);
      const autres = new Set();
      for (let e = 0; e < 40 && autres.size < 2; e++) { const x = entre(rnd, 2, 12), y = entre(rnd, 2, x); if (x * y !== a) autres.add(`${x} cm × ${y} cm`); }
      return { type, a, id: `m-${a}-${L}`, enonce: `Quel rectangle a une aire de <b>${a} cm²</b> ?`, choix: melanger([`${L} cm × ${l} cm`, ...autres], rnd), bonne: `${L} cm × ${l} cm` };
    }
    if (type === 'aireperi') {
      const [phrase, rep] = choisir(rnd, [['On pose de la moquette sur tout le sol de la chambre.', 'l\'aire'], ['On met une plinthe tout le long du bas des murs.', 'le périmètre'], ['On peint tout le mur.', 'l\'aire'], ['On entoure le potager d\'une clôture.', 'le périmètre'], ['On couvre la table d\'une nappe.', 'l\'aire'], ['On colle une bordure autour d\'un tableau.', 'le périmètre']]);
      return { type, phrase, id: `ap-${phrase}`, enonce: `${phrase} <b>Faut-il calculer l'aire ou le périmètre ?</b>`, choix: ['l\'aire', 'le périmètre'], bonne: rep };
    }
    const qui = prenom(rnd), L = entre(rnd, 3, 5), l = entre(rnd, 3, L); // une vraie chambre : 3 à 5 m de côté
    return probleme({ id: `pb-${L}-${l}`, histoire: `La chambre de ${qui} est ${L === l ? `un carré de ${L} m de côté` : `un rectangle de ${L} m sur ${l} m`}. On veut couvrir tout le sol de moquette.`, question: 'Combien de m² de moquette faut-il ?', calcul: `${L} × ${l}`, bonne: String(L * l), cherche: L === l ? 'l\'aire du sol : côté × côté.' : 'l\'aire du sol : longueur × largeur.', etapes: [`${L} × ${l} = ${L * l}`], phrase: `Il faut ${L * l} m² de moquette.` });
  });
}

export function estJuste(q, r) { return q.choix ? r === q.bonne : lireNombre(carre(r)) === Number(q.bonne); }

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'quad') return `<p>${q.l} rangées de ${q.L} carreaux : ${q.L} × ${q.l} = <b>${q.L * q.l} cm²</b>.</p>`;
  if (q.type === 'formule') return `<p>Aire du rectangle = longueur × largeur : ${q.L} × ${q.l} = <b>${q.L * q.l} ${q.u}²</b>.</p>${q.L <= 12 && q.l <= 8 ? `<span class="dessin">${rectangleQuadrille(q.L, q.l, { u: q.u })}</span>` : ''}`;
  if (q.type === 'carre') return `<p>Aire du carré = côté × côté : ${q.L} × ${q.L} = <b>${q.L * q.L} ${q.u}²</b>.</p>`;
  if (q.type === 'cote') return `<p>Longueur × largeur = aire : ${q.L} × … = ${q.L * q.l}. Dans la table de ${q.L}, je trouve ${q.L} × ${q.l} = ${q.L * q.l}. La largeur mesure <b>${q.l} cm</b>.</p>`;
  if (q.type === 'meme') return `<p>Je multiplie les deux côtés de chaque rectangle : seul <b>${q.bonne}</b> donne ${q.a} cm².</p>`;
  return `<p>${q.bonne === 'l\'aire' ? 'On couvre toute la surface : c\'est <b>l\'aire</b> (en m²).' : 'On suit le tour : c\'est <b>le périmètre</b> (en m).'}</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.choix ? '' : q.type === 'cote' ? `La largeur mesure ${q.bonne} cm.` : `L'aire est ${q.bonne} ${q.u ?? 'cm'}².`);
