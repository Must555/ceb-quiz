// P5 · Géométrie · « Notations : A, a, [AB], //, ⊥ »
// (référentiel FWB, 5e primaire, bloc 1.2, p. 80 : associer et utiliser les symboles A (point A), a (droite a),
// [AB] (segment d'extrémités A et B), // (parallèles), ⊥ (perpendiculaires)).
// Le « vrai ou faux » sur une figure est calculé à partir des coordonnées : parallèles si les côtés ont la même
// direction, perpendiculaires s'ils forment un angle droit.
import { choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { polygone4 } from '../../dessins-geo4.js';
import { deuxDroites } from '../../dessins-p5.js';
import { dessin, situation, estJuste } from '../p4/geo.js';

export { estJuste };
export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Point, droite, segment ; // et ⊥', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Lire et écrire avec les symboles', emoji: '1f680' },
  { nom: 'Défi', detail: 'Vrai ou faux sur une figure', emoji: '1f3c6' },
];
const LETTRES = ['ABCD', 'EFGH', 'MNOP', 'RSTU', 'IJKL'];
// Figures (sommets dans l'ordre) : carré, rectangle, trapèze rectangle, parallélogramme, losange.
const FIG = {
  'le rectangle': [[0, 0], [5, 0], [5, 3], [0, 3]],
  'le carré': [[0, 0], [4, 0], [4, 4], [0, 4]],
  'le trapèze rectangle': [[0, 0], [5, 0], [3.5, 3], [0, 3]],
  'le parallélogramme': [[0, 0], [4.5, 0], [6, 3], [1.5, 3]],
  'le losange': [[0, 0], [4, 0], [6.4, 3.2], [2.4, 3.2]],
};
const vec = (P, i, j) => [P[j][0] - P[i][0], P[j][1] - P[i][1]];
function relation(P, [a, b], [c, d]) {
  const u = vec(P, a, b), v = vec(P, c, d), x = u[0] * v[1] - u[1] * v[0], s = u[0] * v[0] + u[1] * v[1];
  return Math.abs(x) < 1e-9 ? '//' : Math.abs(s) < 1e-9 ? '⊥' : '';
}
const OBJETS = [
  ['A', 'le point A'], ['a', 'la droite a'], ['[AB]', 'le segment d\'extrémités A et B'],
];
const SYMB = [['//', 'est parallèle à'], ['⊥', 'est perpendiculaire à']];
const lire = (x, y, s) => `${x.startsWith('[') ? `le segment ${x}` : `la droite ${x}`} ${s === '//' ? 'est parallèle' : 'est perpendiculaire'} ${y.startsWith('[') ? `au segment ${y}` : `à la droite ${y}`}`;

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['objet', 'symbole', 'droites', 'objet'], ['lire', 'ecrire', 'droites', 'symbole'], ['vf', 'vf', 'ecrire', 'lire']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'objet') { // A, a, [AB] : que désigne l'écriture ?
      const l = choisir(rnd, ['A', 'B', 'C', 'E', 'M']), m = choisir(rnd, ['B', 'F', 'N', 'D']), sorte = choisir(rnd, [0, 1, 2]);
      if (l === m) return null;
      const ecr = [l, l.toLowerCase(), `[${l}${m}]`][sorte], noms = [`le point ${l}`, `la droite ${l.toLowerCase()}`, `le segment d'extrémités ${l} et ${m}`];
      return { type, sorte, id: `o-${ecr}`, enonce: `Que veut dire l'écriture <b>${ecr}</b> ?`, choix: melanger([...noms], rnd), bonne: noms[sorte] };
    }
    if (type === 'symbole') {
      const [s, sens] = choisir(rnd, SYMB), inverse = rnd() < 0.5;
      return inverse
        ? { type, s, sens, id: `s-i-${s}`, enonce: `Que veut dire le symbole <b class="symb">${s}</b> ?`, choix: ['est parallèle à', 'est perpendiculaire à', 'est égal à'], bonne: sens }
        : { type, s, sens, id: `s-${s}`, enonce: `Quel symbole veut dire « <b>${sens}</b> » ?`, choix: ['//', '⊥', '=', '[AB]'], bonne: s };
    }
    if (type === 'droites') { // deux droites a et b : quelle écriture est juste ?
      const sorte = choisir(rnd, ['paralleles', 'perpendiculaires', 'secantes']), rot = choisir(rnd, [0, 20, -30, 60]);
      const bonne = { paralleles: 'a // b', perpendiculaires: 'a ⊥ b', secantes: 'ni a // b, ni a ⊥ b' }[sorte];
      return { type, sorte, id: `d-${sorte}-${rot}`, enonce: `Regarde les droites a et b. Quelle écriture est juste ?${dessin(deuxDroites(sorte, rot))}`, choix: ['a // b', 'a ⊥ b', 'ni a // b, ni a ⊥ b'], bonne };
    }
    const nom = choisir(rnd, Object.keys(FIG)), P = FIG[nom], L = choisir(rnd, LETTRES), seg = (i, j) => `[${L[i]}${L[j]}]`;
    const cotes = [[0, 1], [1, 2], [3, 2], [0, 3]].map(([i, j]) => [i, j]);
    if (type === 'lire') { // lire une écriture : « [AB] // [DC] » → phrase
      const s = choisir(rnd, ['//', '⊥']), x = choisir(rnd, [seg(0, 1), 'a', seg(1, 2)]), y = x === 'a' ? 'b' : x === seg(0, 1) ? seg(3, 2) : seg(0, 3);
      const bon = lire(x, y, s), faux = lire(x, y, s === '//' ? '⊥' : '//'), faux2 = x.startsWith('[') ? `le segment ${x} a la même longueur que le segment ${y}` : `le point ${x} ${s === '//' ? 'est parallèle au' : 'est perpendiculaire au'} point ${y}`;
      return { type, id: `l-${x}${s}${y}`, enonce: `Comment lit-on l'écriture <b>${x} ${s} ${y}</b> ?`, choix: melanger([bon, faux, faux2].map((t) => t[0].toUpperCase() + t.slice(1)), rnd), bonne: bon[0].toUpperCase() + bon.slice(1) };
    }
    if (type === 'ecrire') { // phrase → écriture
      const s = choisir(rnd, ['//', '⊥']), [p, q, r, t] = melanger([...'EFGHKM'], rnd);
      const phrase = `Le segment d'extrémités ${p} et ${q} ${s === '//' ? 'est parallèle' : 'est perpendiculaire'} au segment d'extrémités ${r} et ${t}.`;
      const bonne = `[${p}${q}] ${s} [${r}${t}]`, autre = s === '//' ? '⊥' : '//';
      return { type, id: `e-${bonne}`, enonce: `Comment écrire avec les symboles : « ${phrase} » ?`, choix: melanger([bonne, `[${p}${q}] ${autre} [${r}${t}]`, `[${p}${r}] ${s} [${q}${t}]`], rnd), bonne };
    }
    // vf : une écriture sur la figure
    const [c1, c2] = melanger(cotes, rnd), s = choisir(rnd, ['//', '⊥']), rel = relation(P, c1, c2);
    const ecr = `${seg(...c1)} ${s} ${seg(...c2)}`, bonne = rel === s ? 'Vrai' : 'Faux';
    return { type, nom, ecr, rel, id: `v-${nom}-${L}-${ecr}`, enonce: `Voici ${nom} ${L}. Vrai ou faux : <b>${ecr}</b> ? (Les petits carrés montrent les angles droits.)${dessin(polygone4(P, { lettres: [...L], droits: P.map((_, i) => i).filter((i) => relation(P, [i, (i + 1) % 4], [(i + 3) % 4, i]) === '⊥') }))}`, choix: ['Vrai', 'Faux'], bonne, s, c1: seg(...c1), c2: seg(...c2) };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'objet') return `<p>${['Une lettre majuscule désigne un <b>point</b>', 'Une lettre minuscule désigne une <b>droite</b>', 'Deux lettres entre crochets désignent un <b>segment</b>, de l\'une à l\'autre'][q.sorte]} : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'symbole') return `<p><b>//</b> veut dire « est parallèle à » (deux traits qui ne se croisent jamais) ; <b>⊥</b> veut dire « est perpendiculaire à » (un angle droit).</p>`;
  if (q.type === 'droites') return `<p>${{ paralleles: 'Les droites a et b ne se croisent jamais : elles sont parallèles, <b>a // b</b>.', perpendiculaires: 'Les droites a et b se croisent en formant un angle droit : <b>a ⊥ b</b>.', secantes: 'Les droites a et b se croisent, mais pas à angle droit : elles ne sont ni parallèles ni perpendiculaires.' }[q.sorte]}</p>`;
  if (q.type === 'lire' || q.type === 'ecrire') return `<p>// se lit « est parallèle à », ⊥ se lit « est perpendiculaire à » ; [AB] est le segment d'extrémités A et B. Réponse : <b>${q.bonne}</b>.</p>`;
  const vrai = { '//': 'parallèles', '⊥': 'perpendiculaires', '': 'ni parallèles ni perpendiculaires' }[q.rel];
  return `<p>Dans ${q.nom}, ${q.c1} et ${q.c2} ${q.rel ? `sont ${vrai}` : `ne sont ${vrai}`}. L'écriture « ${q.ecr} » est donc <b>${q.bonne === 'Vrai' ? 'vraie' : 'fausse'}</b>.</p>`;
}
export const bravo = () => '';
