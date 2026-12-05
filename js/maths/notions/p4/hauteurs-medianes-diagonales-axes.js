// P4 · Géométrie · « Hauteurs, médianes, diagonales, axes de symétrie »
// (référentiel FWB, 4e primaire, bloc 1.2, p. 65-66 : hauteur, diagonale, médiane, axe de symétrie ; propriétés des
// diagonales et des médianes du carré, du rectangle, du losange et du parallélogramme ; hauteur d'un triangle et
// d'un parallélogramme ; axes qui coïncident avec des médianes ou des diagonales).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { forme, polygone4 } from '../../dessins-geo4.js';
import { dessin, situation, estJuste, maj } from './geo.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Diagonale, médiane ou hauteur ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Axes de symétrie, diagonales', emoji: '1f680' },
  { nom: 'Défi', detail: 'Figures sans nom, propriétés', emoji: '1f3c6' },
];
const QUADS = ['carre', 'rectangle', 'losange', 'parallelogramme'];
const NOM = { carre: 'ce carré', rectangle: 'ce rectangle', losange: 'ce losange', parallelogramme: 'ce parallélogramme', equilateral: 'ce triangle équilatéral', isocele: 'ce triangle isocèle', 'triangle-rectangle': 'ce triangle rectangle' };
// Axes de symétrie : les quadrilatères de la leçon.
const AXES = { carre: 4, rectangle: 2, losange: 2, parallelogramme: 0 };
const LESQUELS = { carre: 'ses 2 médianes et ses 2 diagonales', rectangle: 'ses 2 médianes (pas ses diagonales)', losange: 'ses 2 diagonales (pas ses médianes)', parallelogramme: 'quand on le plie, les deux moitiés ne se superposent jamais', equilateral: 'un axe par sommet, qui coupe le côté opposé en son milieu', isocele: 'l\'axe qui part du sommet entre les deux côtés égaux', 'triangle-rectangle': 'ses 3 côtés sont de longueurs différentes, aucun pliage ne superpose les deux moitiés' };
const nAxes = (n) => (n === '0' ? 'n\'a aucun axe de symétrie' : `a ${n} axe${n > 1 ? 's' : ''} de symétrie`);
const mil = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const dims = (rnd) => ({ a: entre(rnd, 45, 60) / 10, b: entre(rnd, 26, 34) / 10, ang: entre(rnd, 55, 66) });
const PROPS = [
  ['Dans quelle figure les diagonales ont-elles la même longueur, sans être perpendiculaires ?', 'le rectangle', 'Les diagonales du rectangle ont la même longueur, mais elles ne se coupent pas à angle droit.'],
  ['Dans quelle figure les diagonales sont-elles perpendiculaires, sans avoir la même longueur ?', 'le losange', 'Les diagonales du losange se coupent à angle droit, mais l\'une est plus longue que l\'autre.'],
  ['Dans quelle figure les diagonales ont-elles la même longueur et sont-elles perpendiculaires ?', 'le carré', 'Le carré est à la fois un rectangle et un losange : ses diagonales ont la même longueur et sont perpendiculaires.'],
  ['Dans quelle figure les diagonales ne sont ni de même longueur, ni perpendiculaires ?', 'le parallélogramme', 'Dans un parallélogramme (sans angle droit ni côtés tous égaux), les diagonales se coupent en leur milieu, et c\'est tout.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['quel', 'quel', 'axes', 'estaxe'], ['quel', 'axes', 'estaxe', 'prop'], ['axes', 'prop', 'quel', 'estaxe']][niveau];
  // Deux figures de même forme se dessinent pareil (le dessin est mis à l'échelle) : l'identifiant est l'énoncé.
  const memeDessin = (q) => (q && q.type !== 'situation' ? { ...q, id: `${q.type}-${q.enonce}` } : q);
  return sansDoublon(deja, () => memeDessin((() => {
    const type = choisirType(rnd, types), rot = niveau === 0 ? 0 : 15 * entre(rnd, 0, 11);
    if (type === 'quel') {
      const k = choisir(rnd, ['diagonale', 'mediane', 'hauteur']), d = dims(rnd);
      let f, fig, trait, marques = [];
      if (k === 'hauteur') {
        f = choisir(rnd, ['triangle', 'parallelogramme']); fig = forme(f, d); // pas d'isocèle : sa hauteur serait aussi un axe
        const top = f === 'parallelogramme' ? fig.pts[3] : fig.pts[2], pied = [top[0], 0];
        if (pied[0] <= 0.3 || pied[0] >= d.a - 0.3) return null; // le pied tombe bien sur la base
        trait = [top, pied]; marques = [[pied, top, fig.pts[1]]];
      } else {
        f = choisir(rnd, QUADS); fig = forme(f, d); const i = entre(rnd, 0, 1), P = fig.pts;
        trait = k === 'diagonale' ? [P[i], P[i + 2]] : [mil(P[i], P[i + 1]), mil(P[i + 2], P[(i + 3) % 4])];
      }
      const bonne = { diagonale: 'une diagonale', mediane: 'une médiane', hauteur: 'une hauteur' }[k];
      return { type, k, f, id: `q-${k}-${f}-${d.a}-${d.b}-${d.ang}-${trait.flat().map((x) => x.toFixed(1)).join('.')}-${rot}`, enonce: `Le trait rouge est-il une diagonale, une médiane ou une hauteur ?${dessin(polygone4(fig.pts, { ticks: fig.ticks, droits: fig.droits, traits: [[...trait, 'g4-rouge']], marques, rot }))}`, choix: ['une diagonale', 'une médiane', 'une hauteur'], bonne };
    }
    if (type === 'axes') {
      const f = choisir(rnd, Object.keys(AXES)), d = dims(rnd), fig = forme(f, d);
      return { type, f, id: `a-${f}-${d.a}-${d.b}-${d.ang}-${rot}-${niveau}`, enonce: `Combien d'axes de symétrie a ${niveau === 2 ? 'cette figure' : NOM[f]} ? (Les petits traits montrent les côtés de même longueur.)${dessin(polygone4(fig.pts, { ticks: fig.ticks, droits: fig.droits, rot }))}`, saisie: true, bonne: String(AXES[f]) };
    }
    if (type === 'estaxe') {
      const f = choisir(rnd, QUADS), d = dims(rnd), fig = forme(f, d), P = fig.pts, k = choisir(rnd, ['diagonale', 'mediane']), i = entre(rnd, 0, 1);
      const trait = k === 'diagonale' ? [P[i], P[i + 2]] : [mil(P[i], P[i + 1]), mil(P[i + 2], P[(i + 3) % 4])];
      const oui = f === 'carre' || (f === 'rectangle' && k === 'mediane') || (f === 'losange' && k === 'diagonale');
      return { type, f, k, oui, id: `e-${f}-${k}-${i}-${d.a}-${d.b}-${d.ang}-${rot}`, enonce: `Le trait rouge (${k === 'diagonale' ? 'une diagonale' : 'une médiane'} de ${NOM[f]}) est-il un axe de symétrie ?${dessin(polygone4(P, { ticks: fig.ticks, droits: fig.droits, traits: [[...trait, 'g4-axe']], rot }))}`, choix: ['Oui', 'Non'], bonne: oui ? 'Oui' : 'Non' };
    }
    const [qu, bon, pq] = choisir(rnd, PROPS);
    return situation({ id: `p-${qu}`, question: qu, choix: ['le carré', 'le rectangle', 'le losange', 'le parallélogramme'], bonne: bon, pourquoi: pq });
  })()));
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'quel') return `<p>${q.k === 'diagonale' ? 'Le trait relie deux sommets qui ne se suivent pas : c\'est <b>une diagonale</b>.' : q.k === 'mediane' ? 'Le trait relie les milieux de deux côtés opposés : c\'est <b>une médiane</b>.' : 'Le trait part d\'un sommet et tombe sur le côté opposé (la base) en formant un angle droit : c\'est <b>une hauteur</b>.'}</p>`;
  if (q.type === 'axes') return `<p>${maj(NOM[q.f])} ${nAxes(q.bonne).replace(/(\d+)/, '<b>$1</b>').replace('aucun', '<b>aucun</b>')} : ${LESQUELS[q.f]}.</p>`;
  return `<p>Je plie ${NOM[q.f]} le long du trait : ${q.oui ? 'les deux moitiés se superposent exactement. <b>Oui</b>, c\'est un axe de symétrie.' : 'les deux moitiés ne se superposent pas. <b>Non</b>, ce n\'est pas un axe de symétrie.'} ${q.f === 'parallelogramme' ? 'Le parallélogramme n\'a aucun axe de symétrie.' : `${maj(NOM[q.f].replace(/^ce /, 'le '))} : ses axes de symétrie sont ${LESQUELS[q.f]}.`}</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : q.type === 'axes' ? `${maj(NOM[q.f])} ${nAxes(q.bonne)}.` : '');
