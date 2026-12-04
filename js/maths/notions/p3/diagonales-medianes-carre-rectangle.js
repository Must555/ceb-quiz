// P3 · Géométrie · « Diagonales et médianes du carré et du rectangle ; l'équerre »
// (référentiel FWB, 3e primaire, bloc 1.2, p. 49-51 : diagonale, médiane, axe de symétrie ; propriétés des diagonales et
// des médianes du carré et du rectangle ; tracer un angle droit à l'équerre ; matérialiser ces tracés par pliage).
import { entre, choisir, sansDoublon, choisirType } from '../../outils.js';
import { polygone4, forme } from '../../dessins-geo4.js';
import { dessin, situation, estJuste } from '../p4/geo.js';

export { estJuste };
export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Diagonale ou médiane ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Combien ? Où se coupent-elles ?', emoji: '1f680' },
  { nom: 'Défi', detail: 'Angle droit et pliage', emoji: '1f3c6' },
];
const mil = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const PROPRIETES = [
  ['Les diagonales du carré se coupent-elles à angle droit ?', 'Oui', 'Dans le carré, l\'équerre colle là où les diagonales se croisent.'],
  ['Les diagonales du rectangle se coupent-elles à angle droit ?', 'Non', 'Dans le rectangle (qui n\'est pas un carré), les diagonales se croisent sans faire d\'angle droit.'],
  ['Les médianes du rectangle se coupent-elles à angle droit ?', 'Oui', 'Les médianes du carré et du rectangle se coupent toujours à angle droit.'],
  ['Les deux diagonales du rectangle ont-elles la même longueur ?', 'Oui', 'Les diagonales du rectangle (et du carré) ont la même longueur.'],
  ['Si je plie un rectangle le long d\'une médiane, les deux moitiés se recouvrent-elles ?', 'Oui', 'La médiane du rectangle est un axe de symétrie : les moitiés se recouvrent.'],
  ['Si je plie un rectangle le long d\'une diagonale, les deux moitiés se recouvrent-elles ?', 'Non', 'Plié le long d\'une diagonale, le rectangle ne se recouvre pas : ce n\'est pas un axe de symétrie.'],
  ['Si je plie un carré le long d\'une diagonale, les deux moitiés se recouvrent-elles ?', 'Oui', 'Dans le carré, la diagonale est aussi un axe de symétrie.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['quel', 'quel', 'combien'], ['quel', 'combien', 'prop'], ['prop', 'prop', 'quel', 'equerre']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'quel') {
      const f = choisir(rnd, ['carre', 'rectangle']), d = forme(f, { a: f === 'carre' ? 4 : entre(rnd, 5, 6), b: 3 }), P = d.pts, k = choisir(rnd, ['diagonale', 'mediane']), i = entre(rnd, 0, 1);
      const trait = k === 'diagonale' ? [P[i], P[i + 2]] : [mil(P[i], P[i + 1]), mil(P[i + 2], P[(i + 3) % 4])], rot = choisir(rnd, [0, 0, 20, 90, 160]);
      return { type, f, k, id: `qu-${f}-${k}-${i}-${rot}`, enonce: `Le trait rouge est-il une diagonale ou une médiane du ${f === 'carre' ? 'carré' : 'rectangle'} ?${dessin(polygone4(P, { ticks: d.ticks, droits: d.droits, traits: [[...trait, 'g4-rouge']], rot }))}`, choix: ['une diagonale', 'une médiane'], bonne: k === 'diagonale' ? 'une diagonale' : 'une médiane' };
    }
    if (type === 'combien') {
      const f = choisir(rnd, ['carré', 'rectangle']), k = choisir(rnd, ['diagonales', 'médianes']);
      return { type, f, k, id: `co-${f}-${k}`, enonce: `Combien de <b>${k}</b> a un ${f} ?`, saisie: true, bonne: '2' };
    }
    if (type === 'equerre') {
      const f = choisir(rnd, ['carre', 'rectangle']), d = forme(f, { a: f === 'carre' ? 4 : 6, b: 3 }), P = d.pts, k = choisir(rnd, ['diagonales', 'medianes']);
      const traits = k === 'diagonales' ? [[P[0], P[2], 'g4-rouge'], [P[1], P[3], 'g4-rouge']] : [[mil(P[0], P[1]), mil(P[2], P[3]), 'g4-rouge'], [mil(P[1], P[2]), mil(P[3], P[0]), 'g4-rouge']];
      const oui = k === 'medianes' || f === 'carre';
      return situation({ id: `eq-${f}-${k}`, question: `Je pose l'équerre là où les deux traits rouges se croisent. L'équerre colle-t-elle (angle droit) ?${dessin(polygone4(P, { ticks: d.ticks, droits: d.droits, traits }))}`, choix: ['Oui', 'Non'], bonne: oui ? 'Oui' : 'Non', pourquoi: oui ? `Les ${k === 'medianes' ? 'médianes' : 'diagonales du carré'} se coupent à angle droit.` : 'Les diagonales du rectangle ne se coupent pas à angle droit.' });
    }
    const [q, r, pq] = choisir(rnd, PROPRIETES);
    return situation({ id: `pr-${q}`, question: q, choix: ['Oui', 'Non'], bonne: r, pourquoi: pq });
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'quel') return `<p>${q.k === 'diagonale' ? 'Le trait relie deux coins (sommets) qui ne se touchent pas : c\'est une <b>diagonale</b>.' : 'Le trait relie les milieux de deux côtés opposés : c\'est une <b>médiane</b>.'}</p>`;
  return `<p>Un ${q.f} a <b>2</b> ${q.k} : ${q.k === 'diagonales' ? 'une pour chaque paire de coins opposés' : 'une dans chaque sens'}.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
