// P4 · Géométrie · « Parallèles et perpendiculaires (//, ⊥) ; tracer à l'équerre »
// (référentiel FWB, 4e primaire, bloc 1.2, p. 65-66 : parallélisme et perpendicularité ; symboles // et ⊥ ;
// tracer des perpendiculaires à l'équerre, des parallèles sur papier tramé — les tracés se font sur papier).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { droites, forme, polygone4 } from '../../dessins-geo4.js';
import { dessin, situation, estJuste } from './geo.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: '// ou ⊥ ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Dans le rectangle, les symboles', emoji: '1f680' },
  { nom: 'Défi', detail: 'Droites trop courtes, tracer à l\'équerre', emoji: '1f3c6' },
];
const CHOIX = ['parallèles (//)', 'perpendiculaires (⊥)', 'ni l\'un ni l\'autre'];
const BX = 240, BY = 150, r1 = (v) => Math.round(v);
// Segment de direction a (degrés, y vers le haut) passant par (cx, cy), le plus long possible dans le cadre (marge 8), au plus 2 × lmax.
function segment(a, cx, cy, lmax = 110) {
  const u = [Math.cos((a * Math.PI) / 180), -Math.sin((a * Math.PI) / 180)];
  const tmax = (s) => Math.min(...[0, 1].map((i) => (u[i] * s > 0 ? ((i ? BY : BX) - 8 - (i ? cy : cx)) / (u[i] * s) : u[i] * s < 0 ? (8 - (i ? cy : cx)) / (u[i] * s) : Infinity)));
  const t1 = Math.min(tmax(1), lmax), t2 = Math.min(tmax(-1), lmax);
  return [r1(cx - u[0] * t2), r1(cy - u[1] * t2), r1(cx + u[0] * t1), r1(cy + u[1] * t1)];
}
const long = (d) => Math.hypot(d[2] - d[0], d[3] - d[1]);
// Les deux segments se coupent-ils (dans le dessin) ?
function coupent(p, q) {
  const o = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  const A = [p[0], p[1]], B = [p[2], p[3]], C = [q[0], q[1]], D = [q[2], q[3]];
  return o(A, B, C) !== o(A, B, D) && o(C, D, A) !== o(C, D, B);
}
const OBJETS = [
  ['les deux rails d\'une voie de chemin de fer', 0, 'Les rails gardent toujours le même écart : ils ne se croisent jamais. Ils sont parallèles.'],
  ['deux lignes d\'une page de cahier', 0, 'Les lignes du cahier gardent le même écart : elles sont parallèles.'],
  ['les bandes blanches d\'un passage pour piétons', 0, 'Les bandes gardent le même écart : leurs bords sont parallèles.'],
  ['le bord du plateau d\'une table et un de ses pieds', 1, 'Le pied tombe droit sous le plateau : ils forment un angle droit. Ils sont perpendiculaires.'],
  ['les deux aiguilles d\'une horloge à 3 h', 1, 'À 3 h, les aiguilles forment un angle droit : elles sont perpendiculaires.'],
  ['le bord du bas et le bord de gauche d\'une feuille', 1, 'Les bords d\'une feuille forment un angle droit dans le coin : ils sont perpendiculaires.'],
  ['les deux lames d\'une paire de ciseaux ouverte', 2, 'Les lames se croisent sans former d\'angle droit : elles ne sont ni parallèles ni perpendiculaires.'],
  ['les deux aiguilles d\'une horloge à 2 h', 2, 'À 2 h, les aiguilles se croisent sans angle droit : ni parallèles, ni perpendiculaires.'],
];
const TRACES = [
  ['la perpendiculaire à la droite d qui passe par le point A', ['Je pose un bord de l\'angle droit de l\'équerre sur la droite d.', 'Je fais glisser l\'équerre le long de d jusqu\'à ce que l\'autre bord touche le point A.', 'Je trace le trait le long de ce bord, en passant par A.']],
  ['une parallèle à la droite d, sur papier quadrillé', ['Je regarde comment la droite d avance dans le quadrillage (par exemple : 3 carreaux à droite pour 1 carreau vers le haut).', 'Je marque un point A, puis je compte la même chose à partir de A et je marque un 2e point.', 'Je relie les deux points avec la latte.']],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['droites', 'droites', 'objet'], ['droites', 'symbole', 'objet', 'symbole'], ['droites', 'symbole', 'trace', 'droites']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'droites') {
      const k = choisir(rnd, [0, 1, 2]), a = 15 * entre(rnd, 0, 11), piege = k === 2 && niveau === 2 && rnd() < 0.6;
      let d1, d2;
      if (k === 0) { const e = entre(rnd, 22, 32), n = [-Math.sin((a * Math.PI) / 180), -Math.cos((a * Math.PI) / 180)]; d1 = segment(a, 120 + n[0] * e, 75 + n[1] * e); d2 = segment(a, 120 - n[0] * e, 75 - n[1] * e, entre(rnd, 60, 100)); }
      else if (k === 1) { const cx = entre(rnd, 90, 150), cy = entre(rnd, 55, 95); d1 = segment(a, cx, cy); d2 = segment(a + 90, cx + entre(rnd, -10, 10), cy + entre(rnd, -10, 10), entre(rnd, 55, 80)); }
      else if (piege) { // presque parallèles, et trop courtes pour se croiser sur le dessin
        const da = choisir(rnd, [-1, 1]) * entre(rnd, 10, 14), e = 22, n = [-Math.sin((a * Math.PI) / 180), -Math.cos((a * Math.PI) / 180)];
        d1 = segment(a, 120 + n[0] * e, 75 + n[1] * e, 90); d2 = segment(a + da, 120 - n[0] * e, 75 - n[1] * e, 90);
        if (coupent(d1, d2)) return null;
      } else { const da = choisir(rnd, [1, -1]) * entre(rnd, 25, 60), cx = entre(rnd, 90, 150), cy = entre(rnd, 55, 95); d1 = segment(a, cx, cy); d2 = segment(a + da, cx, cy, entre(rnd, 60, 90)); }
      if (long(d1) < 90 || long(d2) < 70) return null;
      return { type, k, piege, id: `d-${k}-${d1.join('.')}-${d2.join('.')}`, enonce: `Les droites d1 et d2 sont-elles parallèles, perpendiculaires, ou ni l'un ni l'autre ?${dessin(droites(d1, d2))}`, choix: CHOIX, bonne: CHOIX[k] };
    }
    if (type === 'objet') {
      const [o, k, pq] = choisir(rnd, OBJETS);
      return situation({ id: `o-${o}`, question: `Comment sont ${o} ?`, choix: CHOIX, bonne: CHOIX[k], pourquoi: pq });
    }
    if (type === 'symbole') {
      const f = choisir(rnd, ['rectangle', 'parallelogramme']), fig = forme(f, { a: entre(rnd, 45, 60) / 10, b: entre(rnd, 25, 33) / 10, ang: entre(rnd, 55, 68) });
      const [x, y] = choisir(rnd, [['AB', 'DC'], ['AD', 'BC'], ['AB', 'BC'], ['BC', 'CD'], ['AD', 'DC'], ['AB', 'AD']]), opp = (x === 'AB' && y === 'DC') || (x === 'AD' && y === 'BC');
      const bonne = opp ? '//' : f === 'rectangle' ? '⊥' : 'ni l\'un ni l\'autre';
      return { type, f, x, y, id: `s-${f}-${x}${y}-${fig.pts.flat().join('.')}`, enonce: `Quel symbole faut-il écrire entre les côtés ? (${f === 'rectangle' ? 'C\'est un rectangle.' : 'C\'est un parallélogramme sans angle droit.'})<span class="grand">${x} … ${y}</span>${dessin(polygone4(fig.pts, { ticks: fig.ticks, droits: fig.droits, lettres: ['A', 'B', 'C', 'D'], rot: 15 * entre(rnd, 0, 3) }))}`, choix: ['//', '⊥', 'ni l\'un ni l\'autre'], bonne };
    }
    // Remettre dans l'ordre les étapes d'un tracé.
    const [quoi, etapes] = choisir(rnd, TRACES), ordre = melanger([0, 1, 2], rnd);
    if (ordre.join() === '0,1,2') return null;
    const lettre = (i) => 'ABC'[ordre.indexOf(i)], bon = [0, 1, 2].map(lettre).join(', ');
    const autres = new Set(); while (autres.size < 2) { const p = melanger([0, 1, 2], rnd).map(lettre).join(', '); if (p !== bon) autres.add(p); }
    return situation({ id: `t-${quoi}-${ordre.join('')}`, histoire: `Pour tracer ${quoi}, voici les étapes dans le désordre :<ol class="etapes-l" type="A">${ordre.map((i) => `<li>${etapes[i]}</li>`).join('')}</ol>`, question: 'Dans quel ordre faut-il les faire ?', choix: melanger([bon, ...autres], rnd), bonne: bon, pourquoi: `L'ordre est ${bon} : ${etapes.map((e) => e[0].toLowerCase() + e.slice(1, -1)).join(' ; ')}.`, sorte: 'trace' });
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'droites') return `<p>${q.k === 0 ? 'L\'écart entre les deux droites reste toujours le même : elles ne se croiseront jamais. Elles sont <b>parallèles</b> (d1 // d2).' : q.k === 1 ? 'Les deux droites se croisent (ou se croiseraient) en formant un angle droit : je le vérifie avec l\'équerre. Elles sont <b>perpendiculaires</b> (d1 ⊥ d2).' : q.piege ? 'Elles ne se croisent pas sur le dessin, mais l\'écart change : si je les prolonge, elles se croisent, et pas à angle droit. <b>Ni l\'un ni l\'autre</b>.' : 'Elles se croisent sans former d\'angle droit : <b>ni l\'un ni l\'autre</b>.'}</p>`;
  const opp = q.bonne === '//';
  return `<p>${opp ? `${q.x} et ${q.y} sont des côtés opposés : ils sont parallèles. ${q.x} <b>//</b> ${q.y}.` : q.f === 'rectangle' ? `${q.x} et ${q.y} se touchent dans un coin du rectangle, qui est un angle droit : ${q.x} <b>⊥</b> ${q.y}.` : `${q.x} et ${q.y} se touchent, mais ce parallélogramme n'a pas d'angle droit : <b>ni l'un ni l'autre</b> (ni //, ni ⊥).`}</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
