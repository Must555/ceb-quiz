// P3 · Géométrie · « La symétrie dans un quadrillage »
// (référentiel FWB, 3e primaire, bloc 1.3, p. 51 : tracer dans un quadrillage l'image d'une figure selon un axe de
// symétrie donné ; bloc 1.2 : axe de symétrie, matérialiser par pliage). Axe vertical entre deux colonnes.
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { MOTIFS, tourner, retourner, deplacer, grilleMotifs } from '../../dessins-geo4.js';
import { dessin, choixDessin, situation, estJuste } from '../p4/geo.js';

export { estJuste };
export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'L\'image d\'une case', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Compléter le dessin', emoji: '1f680' },
  { nom: 'Défi', detail: 'Symétrique ou pas ? Le bon dessin', emoji: '1f3c6' },
];
const AXE = 6, W = 12, H = 5;
const cle = (c) => c.map((p) => p.join('')).join('.');
const miroir = (c) => c.map(([a, b]) => [2 * AXE - a - 1, b]);
function motif(rnd) { let m = MOTIFS[choisir(rnd, Object.keys(MOTIFS))]; for (let i = entre(rnd, 0, 3); i > 0; i--) m = tourner(m); return rnd() < 0.5 ? retourner(m) : m; }
const taille = (c) => [Math.max(...c.map((p) => p[0])) + 1, Math.max(...c.map((p) => p[1])) + 1];
const OBJETS = [['un papillon', 'Oui', 'Quand on plie le papillon au milieu du corps, les deux ailes se recouvrent.'], ['la lettre A', 'Oui', 'Pliée au milieu, la lettre A se recouvre.'], ['la lettre F', 'Non', 'Aucun pli ne fait se recouvrir les deux moitiés de la lettre F.'], ['un cœur', 'Oui', 'Plié au milieu, le cœur se recouvre.'], ['le chiffre 7', 'Non', 'Aucun pli ne fait se recouvrir les deux moitiés du 7.']];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['case', 'objet', 'case', 'complete'], ['complete', 'case', 'complete', 'objet'], ['sym', 'complete', 'sym', 'case']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'objet') {
      const [o, r, pq] = choisir(rnd, OBJETS);
      return situation({ id: `o-${o}`, question: `Peut-on plier ${o} en deux pour que les deux moitiés se recouvrent exactement ?`, choix: ['Oui', 'Non'], bonne: r, pourquoi: pq });
    }
    if (type === 'case') {
      const d = entre(rnd, 1, 5), l = entre(rnd, 0, H - 1), x = AXE - d;
      return { type, d, id: `c-${d}-${l}`, enonce: `Compte les carreaux depuis l'axe rouge. Où est la case symétrique de la case bleue ?${dessin(grilleMotifs([[[[x, l]], 'm-bleu']], { W, H, c: 22, axe: AXE }))}`, choix: [1, 2, 3, 4, 5].filter((k) => Math.abs(k - d) <= 2).slice(0, 3).map((k) => `à ${k} carreau${k > 1 ? 'x' : ''} à droite de l'axe`), bonne: `à ${d} carreau${d > 1 ? 'x' : ''} à droite de l'axe` };
    }
    const m = motif(rnd), [w, h] = taille(m), d = entre(rnd, 0, 2), M = deplacer(m, AXE - d - w, entre(rnd, 0, H - h)), im = miroir(M);
    if (M.some(([a]) => a < 0)) return null;
    if (type === 'complete') {
      const glisse = deplacer(M, 2 * d + w, 0), decale = deplacer(im, 1, 0);
      const k = entre(rnd, 0, 2), cands = melanger([glisse, decale], rnd); cands.splice(k, 0, im);
      if (cands.some((c) => c.some(([a]) => a >= W))) return null;
      return { type, id: `p-${cle(M)}-${k}`, enonce: `Quel dessin complète la figure bleue par symétrie (axe rouge) ?${dessin(grilleMotifs([[M, 'm-bleu']], { W, H, c: 20, axe: AXE }))}`, choix: cands.map((c, i) => choixDessin('ABC'[i], `<b>${'ABC'[i]}</b>${grilleMotifs([[M, 'm-bleu'], [c, 'm-orange']], { W, H, c: 16, axe: AXE })}`)), bonne: 'ABC'[k] };
    }
    const oui = rnd() < 0.5, raison = rnd() < 0.5 ? 'glisse' : 'loin', autre = oui ? im : raison === 'glisse' ? deplacer(M, 2 * d + w, 0) : deplacer(im, 1, 0);
    if (autre.some(([a]) => a >= W)) return null;
    return { type, oui, raison, id: `s-${cle(M)}-${oui}-${cle(autre)}`, enonce: `La figure (bleue et orange) est-elle symétrique par rapport à l'axe rouge ?${dessin(grilleMotifs([[M, 'm-bleu'], [autre, 'm-orange']], { W, H, c: 20, axe: AXE }))}`, choix: ['Oui', 'Non'], bonne: oui ? 'Oui' : 'Non' };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'case') return `<p>Je compte depuis l'axe : la case est à ${q.d} carreau${q.d > 1 ? 'x' : ''} à gauche. Son image est de l'autre côté, sur la même ligne, à la même distance : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'complete') return `<p>Chaque carré va de l'autre côté de l'axe, à la même distance, sur la même ligne : le dessin est retourné, comme dans un miroir. C'est le dessin <b>${q.bonne}</b>.</p>`;
  return q.oui ? '<p><b>Oui</b> : si je plie le long de l\'axe, chaque carré orange tombe sur un carré bleu.</p>' : q.raison === 'glisse' ? '<p><b>Non</b>. Le dessin orange n\'est pas retourné : il a seulement glissé, comme une copie. Un dessin symétrique est retourné, comme dans un miroir.</p>' : '<p><b>Non</b>. Le dessin orange est bien retourné, mais il est 1 carreau trop loin de l\'axe : chaque carré doit être à la même distance de l\'axe que son carré bleu.</p>';
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
