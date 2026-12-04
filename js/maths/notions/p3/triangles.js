// P3 · Géométrie · « Les triangles : rectangle, isocèle, équilatéral »
// (référentiel FWB, 3e primaire, bloc 1.2, p. 49-51 : identifier les triangles rectangles, isocèles et équilatéraux, leurs
// côtés, sommets, angles droits, côtés de même longueur ; angle droit (pliage, équerre) ; comparer deux triangles ;
// tracer sur papier tramé — sauf l'équilatéral — et tracer un triangle dans un carré ou un rectangle).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { polygone4, forme } from '../../dessins-geo4.js';
import { dessin, situation, estJuste } from '../p4/geo.js';

export { estJuste };
export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Reconnaitre les trois triangles', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Avec les mesures des côtés', emoji: '1f680' },
  { nom: 'Défi', detail: 'Vrai ou faux, l\'intrus', emoji: '1f3c6' },
];
// Propositions qui s'excluent (un équilatéral est aussi isocèle : on classe d'après le nombre de côtés égaux).
const MES = ['3 côtés égaux : équilatéral', '2 côtés égaux seulement : isocèle', 'aucun côté égal'];
const NOMS = { rectangle: 'un triangle rectangle', isocele: 'un triangle isocèle', equilateral: 'un triangle équilatéral', aucun: 'aucun des trois' };
// Dessin : sorte → points et codage (angle droit, petits traits des côtés égaux), tourné de rot degrés.
function triangle(sorte, rnd) {
  const a = entre(rnd, 4, 6), b = entre(rnd, 2, 4) + (sorte === 'rectangle' && 0);
  const f = sorte === 'rectangle' ? forme('triangle-rectangle', { a, b: b === a ? b + 1 : b }) : sorte === 'isocele' ? forme('isocele', { a, b: a + 1 }) : sorte === 'equilateral' ? forme('equilateral', { a }) : forme('triangle', { a, b });
  return { pts: f.pts, ticks: f.ticks, droits: f.droits, rot: choisir(rnd, [0, 0, 30, 90, 150, 200, 270]) };
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['nom', 'nom', 'angle'], ['mesures', 'nom', 'angle', 'mesures'], ['vrai', 'intrus', 'mesures', 'nom']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'nom') {
      const sorte = choisir(rnd, ['rectangle', 'isocele', 'equilateral', ...(niveau ? ['aucun'] : [])]), t = triangle(sorte, rnd);
      // Un équilatéral est aussi isocèle : jamais les deux noms dans les propositions.
      const choix = (sorte === 'equilateral' ? ['rectangle', 'equilateral', 'aucun'] : sorte === 'aucun' || niveau ? ['rectangle', 'isocele', 'aucun'] : ['rectangle', 'isocele', 'equilateral']).map((k) => NOMS[k]);
      return { type, sorte, id: `no-${sorte}-${t.pts.flat().join('.')}-${t.rot}`, enonce: `Quel est le nom de ce triangle ?${dessin(polygone4(t.pts, { ticks: t.ticks, droits: t.droits, rot: t.rot }))}`, choix, bonne: NOMS[sorte] };
    }
    if (type === 'mesures') {
      const sorte = choisir(rnd, ['isocele', 'equilateral', 'aucun']), c = entre(rnd, 3, 9);
      const cotes = sorte === 'equilateral' ? [c, c, c] : sorte === 'isocele' ? melanger([c, c, c + choisir(rnd, [-2, -1, 1, 2])], rnd) : [c, c + 1, c + 3];
      if (cotes.some((x) => x < 2) || 2 * Math.max(...cotes) >= cotes.reduce((x, y) => x + y, 0)) return null;
      return { type, sorte, cotes, id: `me-${cotes.join('-')}`, enonce: `Un triangle a des côtés de <b>${cotes.join(' cm, ')} cm</b>. <b>Quel est son nom ?</b>`, choix: MES, bonne: MES[{ equilateral: 0, isocele: 1, aucun: 2 }[sorte]] };
    }
    if (type === 'angle') {
      const [q, r, pq] = choisir(rnd, [['Combien d\'angles droits a un triangle rectangle ?', '1', 'Un triangle rectangle a un seul angle droit.'], ['Combien de côtés égaux a un triangle équilatéral ?', '3', 'Équilatéral : les trois côtés ont la même longueur.'], ['Combien de côtés égaux a un triangle isocèle (qui n\'est pas équilatéral) ?', '2', 'Isocèle : deux côtés de même longueur.'], ['Combien de sommets a un triangle ?', '3', 'Un triangle a 3 sommets et 3 côtés.'], ['Avec quel instrument vérifie-t-on un angle droit ?', 'l\'équerre', 'Le coin de l\'équerre est un angle droit.']]);
      return situation({ id: `an-${q}`, question: q, choix: r === 'l\'équerre' ? ['l\'équerre', 'la latte', 'le compas'] : ['1', '2', '3'], bonne: r, pourquoi: pq });
    }
    if (type === 'vrai') {
      const [q, r, pq] = choisir(rnd, [['Un triangle peut-il avoir deux angles droits ?', 'Non', 'Avec deux angles droits, les deux côtés ne se rejoindraient jamais : impossible.'], ['Un triangle équilatéral est-il aussi isocèle ?', 'Oui', 'Il a trois côtés égaux, donc il a bien (au moins) deux côtés égaux.'], ['Un triangle rectangle peut-il aussi être isocèle ?', 'Oui', 'Oui : un angle droit et deux côtés égaux, comme la moitié d\'un carré coupé par sa diagonale.'], ['Si je tourne un triangle rectangle, reste-t-il rectangle ?', 'Oui', 'L\'angle droit ne change pas quand on tourne la figure.']]);
      return situation({ id: `vr-${q}`, question: q, choix: ['Oui', 'Non'], bonne: r, pourquoi: pq });
    }
    // L'intrus : trois triangles d'une sorte, un d'une autre.
    const sorte = choisir(rnd, ['rectangle', 'equilateral']), autre = sorte === 'rectangle' ? 'isocele' : 'aucun', pos = entre(rnd, 0, 3);
    const figs = [0, 1, 2, 3].map((i) => triangle(i === pos ? autre : sorte, rnd));
    return { type, sorte, pos, id: `in-${sorte}-${pos}-${figs.map((t) => t.rot).join('')}`, enonce: `Quel triangle n'est pas ${NOMS[sorte].replace('un triangle ', '')} ?${dessin(`<span class="ex-cote">${figs.map((t, i) => `<span class="ex-lot"><b>${'ABCD'[i]}</b>${polygone4(t.pts, { ticks: t.ticks, droits: t.droits, rot: t.rot, L: 110, Hm: 90 })}</span>`).join('')}</span>`)}`, choix: ['A', 'B', 'C', 'D'], bonne: 'ABCD'[pos] };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'nom') return `<p>${{ rectangle: 'Le petit carré marque un angle droit : c\'est un <b>triangle rectangle</b>.', isocele: 'Deux côtés portent le même petit trait : ils sont égaux. C\'est un <b>triangle isocèle</b>.', equilateral: 'Les trois côtés portent le même petit trait : ils sont égaux. C\'est un <b>triangle équilatéral</b>.', aucun: 'Pas d\'angle droit, pas de côtés égaux : <b>aucun des trois</b>.' }[q.sorte]}</p>`;
  if (q.type === 'mesures') return `<p>${q.cotes.join(' cm, ')} cm : ${q.sorte === 'equilateral' ? 'les trois côtés sont égaux → <b>équilatéral</b>' : q.sorte === 'isocele' ? 'deux côtés sont égaux, pas le troisième → <b>isocèle</b>' : '<b>aucun côté égal</b> à un autre'}.</p>`;
  return `<p>Le triangle <b>${q.bonne}</b> n'a pas ${q.sorte === 'rectangle' ? 'd\'angle droit' : 'trois côtés égaux'} : c'est l'intrus.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
