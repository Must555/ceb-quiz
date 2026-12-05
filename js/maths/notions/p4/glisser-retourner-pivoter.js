// P4 · Géométrie · « Glisser, retourner, pivoter »
// (référentiel FWB, 4e primaire, bloc 1.3, p. 66 : identifier le glissement, le retournement ou le pivotement qui fait
// passer d'un motif à son image ; tracer dans un quadrillage l'image d'une figure selon un axe de symétrie donné).
// Les motifs (5 carrés) n'ont aucune symétrie : retourné, un motif ne ressemble jamais au motif glissé ou pivoté.
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { MOTIFS, tourner, retourner, deplacer, grilleMotifs, plan, nomCase, LETTRES } from '../../dessins-geo4.js';
import { dessin, choixDessin, situation, estJuste, pl } from './geo.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Glissé, retourné ou pivoté ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'L\'image par rapport à l\'axe', emoji: '1f680' },
  { nom: 'Défi', detail: 'Retourner dans un quadrillage codé', emoji: '1f3c6' },
];
const MOUV = { glisser: 'il a glissé', retourner: 'il a été retourné', pivoter: 'il a pivoté' };
const cle = (c) => c.map((p) => p.join('')).join('.');
// Motif de départ : une des formes, tournée et peut-être retournée (sa position de départ ne compte pas).
function motif(rnd) {
  let m = MOTIFS[choisir(rnd, Object.keys(MOTIFS))];
  for (let i = entre(rnd, 0, 3); i > 0; i--) m = tourner(m);
  return rnd() < 0.5 ? retourner(m) : m;
}
const taille = (c) => [Math.max(...c.map((p) => p[0])) + 1, Math.max(...c.map((p) => p[1])) + 1];
const VIE = [
  ['ton image dans un miroir', 'retourner', 'Dans le miroir, ta main droite devient une main gauche : ton image est retournée.'],
  ['une crêpe qu\'on fait sauter dans la poêle', 'retourner', 'La crêpe se retrouve sur l\'autre face : elle est retournée.'],
  ['l\'empreinte laissée par un tampon encreur', 'retourner', 'Le dessin du tampon est imprimé à l\'envers, comme dans un miroir : il est retourné.'],
  ['un tiroir qu\'on ouvre', 'glisser', 'Le tiroir avance tout droit, sans tourner : il glisse.'],
  ['une voiture sur une route toute droite', 'glisser', 'La voiture avance tout droit sans tourner : elle glisse.'],
  ['la grande aiguille d\'une horloge', 'pivoter', 'L\'aiguille tourne autour du centre de l\'horloge : elle pivote.'],
  ['une porte qu\'on ouvre', 'pivoter', 'La porte tourne autour de ses charnières : elle pivote.'],
  ['la roue d\'un vélo posé à l\'envers, qu\'on fait tourner à la main', 'pivoter', 'La roue tourne autour de son axe, sans avancer : elle pivote.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['quel', 'quel', 'vie'], ['quel', 'image', 'vie', 'image'], ['case', 'image', 'quel', 'case']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'quel') {
      const m = motif(rnd), k = choisir(rnd, ['glisser', 'retourner', 'pivoter']);
      let im = m;
      if (k === 'retourner') im = rnd() < 0.5 ? retourner(m) : tourner(tourner(retourner(m))); // miroir vertical ou horizontal
      if (k === 'pivoter') for (let i = entre(rnd, 1, 3); i > 0; i--) im = tourner(im);
      const [w1, h1] = taille(m), [w2, h2] = taille(im), y1 = entre(rnd, 0, 6 - h1), y2 = entre(rnd, 0, 6 - h2), x2 = entre(rnd, w1 + 2, 13 - w2);
      if (x2 < w1 + 2) return null;
      return { type, k, id: `q-${k}-${cle(m)}-${cle(im)}-${y1}-${x2}-${y2}`, enonce: `Le motif bleu est devenu le motif orange. A-t-il glissé, été retourné ou pivoté ?${dessin(grilleMotifs([[deplacer(m, 1, y1), 'm-bleu'], [deplacer(im, x2, y2), 'm-orange']], { W: 14, H: 6, c: 20 }))}`, choix: Object.values(MOUV), bonne: MOUV[k] };
    }
    if (type === 'vie') {
      const [o, k, pq] = choisir(rnd, VIE);
      return situation({ id: `v-${o}`, question: `Pour ${o}, quel est le mouvement : glisser, retourner ou pivoter ?`, choix: ['glisser', 'retourner', 'pivoter'], bonne: k, pourquoi: pq, sorte: 'vie' });
    }
    if (type === 'image') {
      const m = motif(rnd), [w, h] = taille(m), axe = 6, d = entre(rnd, 0, 2), x = axe - d - w, y = entre(rnd, 0, 5 - h);
      const M = deplacer(m, x, y), image = M.map(([a, b]) => [2 * axe - a - 1, b]);
      const glisse = deplacer(M, 2 * d + w, 0), decale = deplacer(image, choisir(rnd, [1, 2]), 0), pivote = deplacer(tourner(tourner(m)), axe + d, y);
      const faux = melanger([glisse, decale, pivote], rnd).slice(0, 2), k = entre(rnd, 0, 2), cands = [...faux]; cands.splice(k, 0, image);
      if (cands.some((c) => c.some(([a]) => a > 11) || c.some(([, b]) => b > 5))) return null;
      const choix = cands.map((c, i) => choixDessin('ABC'[i], `<b>${'ABC'[i]}</b>${grilleMotifs([[M, 'm-bleu'], [c, 'm-orange']], { W: 12, H: 6, c: 17, axe })}`));
      return { type, d, id: `i-${cle(M)}-${cands.map(cle).join('|')}`, enonce: `On retourne le motif bleu par rapport à l'axe rouge. Quelle est la bonne image (en orange) ?${dessin(grilleMotifs([[M, 'm-bleu']], { W: 12, H: 6, c: 20, axe }))}`, choix, bonne: 'ABC'[k] };
    }
    // Retourner une case dans un quadrillage codé : axe vertical entre deux colonnes.
    const axe = entre(rnd, 3, 5), c = entre(rnd, 0, axe - 1), l = entre(rnd, 1, 5), ci = 2 * axe - c - 1;
    if (ci > 7) return null;
    return { type: 'case', axe, c, l, id: `c-${axe}-${c}-${l}`, enonce: `On retourne la case jaune par rapport à l'axe rouge. Dans quelle case arrive son image ? (Écris la lettre, puis le chiffre.)${dessin(plan({}, { W: 8, H: 5, axe, colorie: [nomCase(c, l)] }))}`, saisie: true, case: true, bonne: nomCase(ci, l) };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'quel') return `<p>${q.k === 'glisser' ? 'Le motif orange est tourné dans le même sens que le bleu : il a seulement <b>glissé</b>.' : q.k === 'retourner' ? 'Le motif orange est comme le bleu vu dans un miroir : il a été <b>retourné</b>. On ne pourrait pas le remettre à sa place en le faisant tourner.' : 'Le motif orange est le bleu qui a tourné : il a <b>pivoté</b>. En le faisant tourner, on peut le remettre comme le bleu.'}</p>`;
  if (q.type === 'image') return `<p>Chaque carré va de l'autre côté de l'axe, à la même distance (je compte les carreaux depuis l'axe). Le motif est vu comme dans un miroir. C'est l'image <b>${q.bonne}</b>.</p>`;
  const dist = q.axe - q.c;
  return `<p>La case ${nomCase(q.c, q.l)} est à ${pl(dist, 'colonne')} à gauche de l'axe. Son image est à ${pl(dist, 'colonne')} à droite de l'axe, sur la même ligne : <b>${q.bonne}</b> (colonne ${LETTRES[2 * q.axe - q.c - 1]}).</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : q.type === 'case' ? `C'est bien ${q.bonne}.` : '');
