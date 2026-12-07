// P3 · Géométrie · « Glisser et retourner »
// (référentiel FWB, 3e primaire, bloc 1.3, p. 51 : premiers mouvements, glisser et retourner, et leur vocabulaire ;
// exécuter un glissement ou un retournement pour passer d'un motif à son image). Pas de pivotement en 3e.
// Les motifs (5 carrés) n'ont aucune symétrie : un motif retourné ne ressemble jamais au motif glissé.
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { MOTIFS, tourner, retourner, deplacer, grilleMotifs } from '../../dessins-geo4.js';
import { dessin, choixDessin, situation, estJuste } from '../p4/geo.js';

export { estJuste };
export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Glissé ou retourné ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'De combien de cases a-t-il glissé ?', emoji: '1f680' },
  { nom: 'Défi', detail: 'Trouver la bonne image', emoji: '1f3c6' },
];
const cle = (c) => c.map((p) => p.join('')).join('.');
function motif(rnd) { let m = MOTIFS[choisir(rnd, Object.keys(MOTIFS))]; for (let i = entre(rnd, 0, 3); i > 0; i--) m = tourner(m); return rnd() < 0.5 ? retourner(m) : m; }
const taille = (c) => [Math.max(...c.map((p) => p[0])) + 1, Math.max(...c.map((p) => p[1])) + 1];
const VIE = [
  ['ton image dans un miroir', 'retourner', 'Dans le miroir, ta main droite devient une main gauche : ton image est retournée.'],
  ['une crêpe qu\'on fait sauter dans la poêle', 'retourner', 'La crêpe se retrouve sur l\'autre face : elle est retournée.'],
  ['l\'empreinte laissée par un tampon encreur', 'retourner', 'Le dessin du tampon est imprimé à l\'envers, comme dans un miroir : il est retourné.'],
  ['un tiroir qu\'on ouvre', 'glisser', 'Le tiroir avance tout droit, sans tourner : il glisse.'],
  ['une voiture sur une route toute droite', 'glisser', 'La voiture avance tout droit sans tourner : elle glisse.'],
  ['un livre qu\'on pousse sur la table', 'glisser', 'Le livre avance sans tourner : il glisse.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['quel', 'quel', 'vie'], ['cases', 'quel', 'cases', 'vie'], ['image', 'cases', 'quel']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'vie') {
      const [o, k, pq] = choisir(rnd, VIE);
      return situation({ id: `v-${o}`, question: `Pour ${o}, quel est le mouvement : glisser ou retourner ?`, choix: ['glisser', 'retourner'], bonne: k, pourquoi: pq });
    }
    const m = motif(rnd), [w, h] = taille(m);
    if (type === 'quel') {
      const k = choisir(rnd, ['glisser', 'retourner']), im = k === 'glisser' ? m : rnd() < 0.5 ? retourner(m) : tourner(tourner(retourner(m)));
      const [w2, h2] = taille(im), y1 = entre(rnd, 0, 6 - h), y2 = entre(rnd, 0, 6 - h2), x2 = entre(rnd, w + 2, 13 - w2);
      if (x2 < w + 2) return null;
      return { type, k, id: `q-${k}-${cle(m)}-${cle(im)}-${y1}-${x2}-${y2}`, enonce: `Le motif bleu est devenu le motif orange. A-t-il glissé ou a-t-il été retourné ?${dessin(grilleMotifs([[deplacer(m, 1, y1), 'm-bleu'], [deplacer(im, x2, y2), 'm-orange']], { W: 14, H: 6, c: 20 }))}`, choix: ['il a glissé', 'il a été retourné'], bonne: k === 'glisser' ? 'il a glissé' : 'il a été retourné' };
    }
    if (type === 'cases') {
      const dx = entre(rnd, w + 1, 12 - w), y = entre(rnd, 0, 6 - h);
      if (1 + dx + w > 14) return null;
      return { type, dx, id: `c-${cle(m)}-${dx}-${y}`, enonce: `Le motif bleu a glissé vers la droite et il est devenu le motif orange. <b>De combien de cases a-t-il glissé ?</b>${dessin(grilleMotifs([[deplacer(m, 1, y), 'm-bleu'], [deplacer(m, 1 + dx, y), 'm-orange']], { W: 14, H: 6, c: 20 }))}`, saisie: true, bonne: String(dx) };
    }
    // La bonne image d'un glissement de d cases vers la droite, parmi : glissé (juste), retourné, glissé d'une case de trop.
    const d = entre(rnd, w + 1, 7), y = entre(rnd, 0, 5 - h), M = deplacer(m, 1, y);
    const bon = deplacer(m, 1 + d, y), ret = deplacer(retourner(m), 1 + d, y), trop = deplacer(m, 2 + d, y);
    if ([bon, ret, trop].some((c) => c.some(([a]) => a > 11))) return null;
    const k = entre(rnd, 0, 2), cands = melanger([ret, trop], rnd); cands.splice(k, 0, bon);
    return { type, d, id: `i-${cle(M)}-${d}-${k}`, enonce: `On fait glisser le motif bleu de <b>${d} cases vers la droite</b>. Quelle est la bonne image (en orange) ?${dessin(grilleMotifs([[M, 'm-bleu']], { W: 12, H: 6, c: 20 }))}`, choix: cands.map((c, i) => choixDessin('ABC'[i], `<b>${'ABC'[i]}</b>${grilleMotifs([[M, 'm-bleu'], [c, 'm-orange']], { W: 12, H: 6, c: 17 })}`)), bonne: 'ABC'[k] };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'quel') return `<p>${q.k === 'glisser' ? 'Le motif orange est tourné dans le même sens que le bleu : il a seulement <b>glissé</b>.' : 'Le motif orange est comme le bleu vu dans un miroir : il a été <b>retourné</b>.'}</p>`;
  if (q.type === 'cases') return `<p>Je prends un carré du motif bleu et le même carré du motif orange, puis je compte de combien de cases ce carré avance : <b>${q.dx}</b> cases vers la droite.</p>`;
  return `<p>Glisser, c'est déplacer sans tourner ni retourner : le motif garde son sens et avance de ${q.d} cases exactement. C'est l'image <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
