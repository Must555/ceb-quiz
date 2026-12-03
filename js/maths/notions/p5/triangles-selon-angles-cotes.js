// P5 · Géométrie · « Les triangles selon leurs angles et leurs côtés »
// (référentiel FWB, 5e primaire, bloc 1.2, p. 79-80 : identifier les triangles selon les angles — acutangles,
// rectangles, obtusangles — et selon les côtés — scalènes, isocèles, équilatéraux ; hauteur d'un triangle ;
// comparer deux triangles).
import { choisir, melanger, sansDoublon, choisirType, entre } from '../../outils.js';
import { polygone4 } from '../../dessins-geo4.js';
import { dessin, situation, estJuste } from '../p4/geo.js';

export { estJuste };
export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Selon les angles, selon les côtés', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Les deux noms, avec des mesures', emoji: '1f680' },
  { nom: 'Défi', detail: 'Possible ou impossible ?, la hauteur', emoji: '1f3c6' },
];
const ANG = { acut: 'acutangle', rect: 'rectangle', obtus: 'obtusangle' }, COT = { scal: 'scalène', iso: 'isocèle', equi: 'équilatéral' };
// Triangles types : points, petits traits (côtés égaux), angle droit ; sorte [angles, côtés].
const TRI = [
  [['acut', 'equi'], [[0, 0], [4, 0], [2, 3.464]], [1, 1, 1], []],
  [['acut', 'iso'], [[0, 0], [4, 0], [2, 4.2]], [0, 1, 1], []],
  [['rect', 'iso'], [[0, 0], [4, 0], [0, 4]], [1, 0, 1], [0]],
  [['obtus', 'iso'], [[0, 0], [5, 0], [2.5, 1.2]], [0, 1, 1], []],
  [['acut', 'scal'], [[0, 0], [5, 0], [2, 3.2]], [0, 0, 0], []],
  [['rect', 'scal'], [[0, 0], [5, 0], [0, 3]], [0, 0, 0], [0]],
  [['obtus', 'scal'], [[0, 0], [5, 0], [-1.5, 2.5]], [0, 0, 0], []],
];
const dessinTri = ([, pts, ticks, droits], rot = 0) => polygone4(pts, { ticks, droits, rot });
const POSSIBLE = [
  ['un triangle avec deux angles droits', 'Impossible', 'Deux angles droits laisseraient les deux côtés parallèles : ils ne se rejoindraient jamais.'],
  ['un triangle rectangle isocèle', 'Possible', 'Un angle droit entre deux côtés de même longueur : c\'est la moitié d\'un carré.'],
  ['un triangle équilatéral rectangle', 'Impossible', 'Les 3 angles d\'un triangle équilatéral sont égaux et aigus : il ne peut pas avoir d\'angle droit.'],
  ['un triangle obtusangle isocèle', 'Possible', 'Par exemple un triangle très aplati avec deux côtés égaux : l\'angle du sommet est obtus.'],
  ['un triangle avec un angle droit et un angle obtus', 'Impossible', 'Un triangle ne peut avoir qu\'un seul angle droit ou obtus ; les deux autres sont aigus.'],
  ['un triangle équilatéral obtusangle', 'Impossible', 'Un triangle équilatéral a 3 angles aigus égaux : il est toujours acutangle.'],
  ['un triangle rectangle scalène', 'Possible', 'Par exemple des côtés de 3 cm, 4 cm et 5 cm, avec un angle droit.'],
  ['un triangle isocèle acutangle', 'Possible', 'Un triangle pointu avec deux côtés égaux et trois angles aigus.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['angles', 'cotes', 'angles', 'cotes'], ['deux', 'longueurs', 'angles', 'cotes'], ['deux', 'possible', 'hauteur', 'longueurs']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), tri = choisir(rnd, TRI), rot = choisir(rnd, niveau ? [0, 15, -20, 35, 120, 200] : [0, 15, -20, 180]), [[a, c]] = tri;
    if (type === 'angles') return { type, a, c, id: `a-${a}-${c}-${rot}`, enonce: `Comment s'appelle ce triangle <b>selon ses angles</b> ?${dessin(dessinTri(tri, rot))}`, choix: Object.values(ANG), bonne: ANG[a] };
    if (type === 'cotes') return { type, a, c, id: `c-${a}-${c}-${rot}`, enonce: `Quel est le nom <b>le plus précis</b> de ce triangle <b>selon ses côtés</b> ? (Les petits traits montrent les côtés de même longueur.)${dessin(dessinTri(tri, rot))}`, choix: Object.values(COT), bonne: COT[c] };
    if (type === 'deux') {
      const bon = `${ANG[a]} ${COT[c]}`, faux = TRI.map(([[x, y]]) => `${ANG[x]} ${COT[y]}`).filter((t) => t !== bon && !(c === 'equi' && t === 'acutangle isocèle')); // un équilatéral est aussi isocèle
      return { type, a, c, id: `d-${a}-${c}-${rot}`, enonce: `Quels sont les deux noms de ce triangle (angles, puis côtés) ?${dessin(dessinTri(tri, rot))}`, choix: melanger([bon, ...melanger(faux, rnd).slice(0, 2)], rnd), bonne: bon };
    }
    if (type === 'longueurs') { // trois longueurs → nom selon les côtés
      const sorte = choisir(rnd, ['equi', 'iso', 'scal']), x = entre(rnd, 3, 9);
      const l = sorte === 'equi' ? [x, x, x] : sorte === 'iso' ? melanger([x, x, entre(rnd, 2, 2 * x - 1)], rnd) : [x, x + entre(rnd, 1, 3), x + entre(rnd, 4, 5)];
      if (sorte === 'iso' && new Set(l).size !== 2) return null;
      if (Math.max(...l) * 2 >= l[0] + l[1] + l[2]) return null; // le triangle doit exister
      return { type, sorte, l, id: `l-${l.join('-')}`, enonce: `Un triangle a des côtés de <b>${l[0]} cm, ${l[1]} cm et ${l[2]} cm</b>. Quel est son nom le plus précis selon ses côtés ?`, choix: Object.values(COT), bonne: COT[sorte] };
    }
    if (type === 'possible') { const [txt, bonne, pourquoi] = choisir(rnd, POSSIBLE); return situation({ id: `p-${txt}`, question: `Peut-on tracer ${txt} ?`, choix: ['Possible', 'Impossible'], bonne, pourquoi }); }
    // hauteur : quel trait en pointillés est une hauteur ? (pieds espacés d'au moins 1,5 unité, numérotés)
    const cx = choisir(rnd, [2, 6]), C = [cx, entre(rnd, 3, 4)], pts = [[0, 0], [8, 0], C], pied = [cx, 0], milieu = [4, 0], penche = [cx === 2 ? 0.5 : 7.5, 0];
    const traits = melanger([pied, milieu, penche], rnd), tr = traits.map((p, i) => [C, p, `h-tr h-tr${i + 1}`]);
    const bonne = `le trait ${traits.indexOf(pied) + 1}`;
    return { type, C, bonne, id: `h-${C.join('-')}-${traits.map((p) => p[0]).join('')}`, enonce: `Quel trait en pointillés est la <b>hauteur</b> du triangle, partant du sommet du haut ? (Le numéro de chaque trait est écrit à son pied.)${dessin(polygone4(pts, { traits: tr, textes: traits.map((p, i) => [p, String(i + 1)]) }))}`, choix: ['le trait 1', 'le trait 2', 'le trait 3'], bonne };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  const A = { acut: 'ses 3 angles sont aigus : il est <b>acutangle</b>', rect: 'il a un angle droit : il est <b>rectangle</b>', obtus: 'il a un angle obtus : il est <b>obtusangle</b>' }, C = { scal: 'ses 3 côtés ont des longueurs différentes : il est <b>scalène</b>', iso: '2 côtés ont la même longueur : il est <b>isocèle</b>', equi: 'ses 3 côtés ont la même longueur : il est <b>équilatéral</b> (il est aussi isocèle, mais « équilatéral » est plus précis)' };
  if (q.type === 'angles') return `<p>Selon les angles : ${A[q.a]}.</p>`;
  if (q.type === 'cotes') return `<p>Selon les côtés : ${C[q.c]}.</p>`;
  if (q.type === 'deux') return `<p>Selon les angles, ${A[q.a]} ; selon les côtés, ${C[q.c]}. Ses deux noms : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'longueurs') return `<p>${q.l[0]} cm, ${q.l[1]} cm et ${q.l[2]} cm : ${C[q.sorte]}.</p>`;
  return `<p>La hauteur part du sommet et tombe <b>perpendiculairement</b> (à angle droit) sur le côté opposé : c'est <b>${q.bonne}</b>. Le trait qui va au milieu du côté n'est pas une hauteur s'il est penché.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
