// P4 · Géométrie · « Angles droits, aigus, obtus »
// (référentiel FWB, 4e primaire, bloc 1.2, p. 65 : identifier un angle aigu ou obtus par comparaison à l'angle droit ;
// nombre d'angles de chaque type dans une figure ; sans mesure en degrés).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { angle, forme, polygone4 } from '../../dessins-geo4.js';
import { horloge } from '../../dessins-p4.js';
import { dessin, situation, estJuste } from './geo.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Aigu, droit ou obtus ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Angles tournés, compter dans une figure', emoji: '1f680' },
  { nom: 'Défi', detail: 'Compter, triangles', emoji: '1f3c6' },
];
const PL = { aigu: 'aigus', droit: 'droits', obtus: 'obtus' };
const nAngles = (n, s) => (n === 0 ? `aucun angle ${s}` : `${n} angle${n > 1 ? 's' : ''} ${n > 1 ? PL[s] : s}`);
const sorte = (deg) => (deg < 89.5 ? 'aigu' : deg > 90.5 ? 'obtus' : 'droit');
// Angles intérieurs (en degrés) d'un polygone donné par ses sommets.
export function angles(pts) {
  return pts.map((p, i) => {
    const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
    const u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]];
    return (Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))) * 180) / Math.PI;
  });
}
const FIGURES = ['rectangle', 'parallelogramme', 'losange', 'trapeze', 'triangle-rectangle', 'isocele', 'equilateral', 'obtusangle'];
const NOM = { rectangle: 'ce rectangle', parallelogramme: 'ce parallélogramme', losange: 'ce losange', trapeze: 'ce quadrilatère', 'triangle-rectangle': 'ce triangle', isocele: 'ce triangle', equilateral: 'ce triangle', obtusangle: 'ce triangle' };
const OBJETS = [
  ['le coin d\'une feuille de papier', 'droit', 'Le coin d\'une feuille est exactement comme le coin de l\'équerre : c\'est un angle droit.'],
  ['le coin d\'un cadre de porte', 'droit', 'Le montant et le haut du cadre forment un angle droit, comme l\'équerre.'],
  ['la pointe d\'une part de pizza (coupée en 8)', 'aigu', 'La pointe est très fermée, plus fermée que le coin de l\'équerre : l\'angle est aigu.'],
  ['les lames d\'une paire de ciseaux à peine ouverte', 'aigu', 'Les lames sont peu écartées, moins que l\'angle droit : l\'angle est aigu.'],
  ['l\'écran d\'un ordinateur portable bien penché en arrière', 'obtus', 'L\'écran est plus ouvert que l\'angle droit : l\'angle est obtus.'],
  ['les deux côtés d\'un toit de maison très plat', 'obtus', 'Un toit très plat est plus ouvert que l\'angle droit : l\'angle est obtus.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['type', 'type', 'horloge', 'objet'], ['type', 'compter', 'horloge', 'objet'], ['compter', 'type', 'triangle', 'compter']][niveau];
  // Deux figures de même forme se dessinent pareil (le dessin est mis à l'échelle) : l'identifiant est l'énoncé.
  const memeDessin = (q) => (q && q.type !== 'situation' ? { ...q, id: `${q.type}-${q.enonce}` } : q);
  return sansDoublon(deja, () => memeDessin((() => {
    const type = choisirType(rnd, types);
    if (type === 'type') {
      const s = choisir(rnd, ['aigu', 'droit', 'obtus']), deg = s === 'droit' ? 90 : s === 'aigu' ? 5 * entre(rnd, 5, 13) : 5 * entre(rnd, 23, 31);
      const rot = niveau === 0 ? 5 * entre(rnd, 0, 4) : 15 * entre(rnd, 0, 23), l1 = entre(rnd, 5, 12) / 10, l2 = entre(rnd, 5, 12) / 10;
      return { type, deg, s, id: `t-${deg}-${rot}-${l1}-${l2}`, enonce: `Cet angle est-il aigu, droit ou obtus ?${dessin(angle(deg, { rot, l1, l2 }))}`, choix: ['aigu', 'droit', 'obtus'], bonne: s };
    }
    if (type === 'horloge') {
      const h = choisir(rnd, [1, 2, 3, 4, 5, 7, 8, 9, 10, 11]), deg = 30 * Math.min(h, 12 - h), s = sorte(deg);
      return situation({ id: `h-${h}`, question: `À ${h} h pile, les deux aiguilles forment un angle. Est-il aigu, droit ou obtus ?${dessin(horloge(h, 0))}`, choix: ['aigu', 'droit', 'obtus'], bonne: s, pourquoi: s === 'droit' ? `À ${h} h, les aiguilles forment un angle droit, comme le coin de l'équerre.` : `À ${h} h, l'angle entre les aiguilles est plus ${s === 'aigu' ? 'fermé' : 'ouvert'} que l'angle droit (3 h) : il est ${s}.` });
    }
    if (type === 'objet') {
      const [o, s, pq] = choisir(rnd, OBJETS);
      return situation({ id: `o-${o}`, question: `Quel angle ${o.startsWith('les ') ? 'forment' : 'forme'} ${o} ?`, choix: ['aigu', 'droit', 'obtus'], bonne: s, pourquoi: pq });
    }
    if (type === 'triangle') {
      const [qu, bon, faux, pq] = choisir(rnd, [
        ['Comment s\'appelle un triangle qui a un angle droit ?', 'un triangle rectangle', ['un triangle équilatéral', 'un triangle isocèle'], 'Un triangle qui a un angle droit est un triangle rectangle.'],
        ['Combien d\'angles droits un triangle peut-il avoir, au plus ?', '1', ['2', '3'], 'Avec deux angles droits, les deux côtés seraient parallèles et ne se rejoindraient jamais : un triangle a au plus 1 angle droit.'],
        ['Un triangle équilatéral (3 côtés de même longueur) a…', '3 angles aigus', ['1 angle droit', '1 angle obtus'], 'Ses 3 angles sont pareils, et tous plus fermés que l\'angle droit : 3 angles aigus.'],
        ['Un triangle rectangle a 1 angle droit. Ses deux autres angles sont…', 'aigus', ['obtus', 'droits'], 'Dans un triangle rectangle, les deux autres angles sont toujours aigus.'],
      ]);
      return situation({ id: `tr-${qu}`, question: qu, choix: melanger([bon, ...faux], rnd), bonne: bon, pourquoi: pq });
    }
    // Compter les angles d'une sorte dans une figure (angles droits marqués d'un petit carré).
    const f = choisir(rnd, FIGURES), a = entre(rnd, 40, 60) / 10, b = entre(rnd, 25, 35) / 10, ang = entre(rnd, 50, 68);
    const fig = f === 'obtusangle' ? { pts: [[0, 0], [a, 0], [-1.6, b * 0.7]], ticks: [], droits: [] } : forme(f, { a, b, ang });
    const degres = angles(fig.pts);
    // Jamais un angle « presque droit », et tout angle droit est marqué d'un petit carré.
    if (degres.some((d, i) => d > 78 && d < 102 && !(fig.droits.includes(i) && Math.abs(d - 90) < 0.01))) return null;
    const as = degres.map(sorte), s = choisir(rnd, ['aigu', 'droit', 'obtus']), n = as.filter((x) => x === s).length;
    const rot = 15 * entre(rnd, 0, 23);
    return { type: 'compter', f, s, n, as, id: `c-${f}-${a}-${b}-${ang}-${s}`, enonce: `Combien d'angles <b>${PL[s]}</b> a ${NOM[f]} ? (Un petit carré marque un angle droit.)${dessin(polygone4(fig.pts, { ticks: fig.ticks, droits: fig.droits, rot }))}`, saisie: true, bonne: String(n) };
  })()));
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'type') return `<p>Je pose le coin de l'équerre sur le sommet. ${q.s === 'droit' ? 'Les deux côtés suivent exactement l\'équerre : l\'angle est <b>droit</b>.' : q.s === 'aigu' ? 'L\'angle est plus fermé que l\'angle droit : il est <b>aigu</b>.' : 'L\'angle est plus ouvert que l\'angle droit : il est <b>obtus</b>.'} La longueur des côtés ne compte pas.</p>`;
  const c = (s) => q.as.filter((x) => x === s).length;
  return `<p>Je vérifie chaque angle avec l'équerre : ${nAngles(c('droit'), 'droit')}, ${nAngles(c('aigu'), 'aigu')}, ${nAngles(c('obtus'), 'obtus')}. Réponse : <b>${q.n}</b> (${nAngles(q.n, q.s)}).</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : q.type === 'compter' ? `Oui : ${nAngles(q.n, q.s)}.` : '');
