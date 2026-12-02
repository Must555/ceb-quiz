// P4 · Géométrie · « Frises et pavages »
// (référentiel FWB, 4e primaire, bloc 1.3, p. 66 : réaliser dans un quadrillage des frises et des pavages par la
// répétition d'un motif figuratif, en appliquant glissements et retournements — le pivotement n'est pas visé ici).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { MOTIFS, tourner, retourner, deplacer, grilleMotifs } from '../../dessins-geo4.js';
import { dessin, choixDessin, estJuste } from './geo.js';

export { estJuste };
// Les questions sont elles-mêmes des situations à observer : pas de problème de calcul.
export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Quel motif vient ensuite ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Glissé ou retourné ? Paver', emoji: '1f680' },
  { nom: 'Défi', detail: 'Trouver l\'erreur, paver', emoji: '1f3c6' },
];
const cle = (c) => c.map((p) => p.join('')).join('.');
const taille = (c) => [Math.max(...c.map((p) => p[0])) + 1, Math.max(...c.map((p) => p[1])) + 1];
function motif(rnd) { let m = MOTIFS[choisir(rnd, Object.keys(MOTIFS))]; for (let i = entre(rnd, 0, 3); i > 0; i--) m = tourner(m); return m; }
// Frise : liste de motifs posés côte à côte (1 carreau d'écart), dans une bande.
function frise(liste, { c = 17, vide = false } = {}) {
  const H = Math.max(...liste.map((m) => taille(m)[1])), groupes = [];
  let x = 1;
  for (const m of liste) { groupes.push([deplacer(m, x, 1 + H - taille(m)[1]), 'm-bleu']); x += taille(m)[0] + 1; }
  if (vide) x += 3;
  return grilleMotifs(groupes, { W: x, H: H + 2, c });
}
const regle = (m, k, i) => (k === 'retourner' && i % 2 ? retourner(m) : m);
// Tuiles pour les pavages : n côtés réguliers (0 = disque), ou rectangle.
const TUILES = { carré: 4, 'triangle (côtés égaux)': 3, 'hexagone (côtés égaux)': 6, rectangle: 'r', disque: 0, 'pentagone (côtés égaux)': 5, 'octogone (côtés égaux)': 8 };
const PAVENT = new Set(['carré', 'triangle (côtés égaux)', 'hexagone (côtés égaux)', 'rectangle']);
function tuile(n) {
  let f;
  if (n === 0) f = '<circle cx="40" cy="40" r="30" class="g4-fig"/>';
  else if (n === 'r') f = '<rect x="8" y="22" width="64" height="36" class="g4-fig"/>';
  else f = `<path d="M${Array.from({ length: n }, (_, i) => { const a = (n === 4 ? -Math.PI / 4 : -Math.PI / 2) + (2 * Math.PI * i) / n; return `${(40 + 32 * Math.cos(a)).toFixed(1)} ${(44 + 32 * Math.sin(a)).toFixed(1)}`; }).join(' L')} Z" class="g4-fig"/>`;
  return `<svg class="g4" viewBox="0 0 80 82" width="70" aria-hidden="true">${f}</svg>`;
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['suite', 'suite', 'mouvement'], ['mouvement', 'pavage', 'suite', 'pavage'], ['erreur', 'pavage', 'suite', 'erreur']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), m = motif(rnd), k = choisir(rnd, ['glisser', 'retourner']);
    if (type === 'suite') {
      const n = 4, liste = Array.from({ length: n }, (_, i) => regle(m, k, i)), bon = regle(m, k, n);
      const cands = melanger([m, retourner(m), tourner(tourner(m))], rnd), kb = cands.findIndex((c) => cle(c) === cle(bon));
      const choix = cands.map((c, i) => choixDessin('ABC'[i], `<b>${'ABC'[i]}</b>${grilleMotifs([[deplacer(c, 1, 1), 'm-orange']], { W: taille(c)[0] + 2, H: taille(c)[1] + 2, c: 12 })}`));
      return { type, k, id: `s-${cle(m)}-${k}-${cands.map(cle).join('|')}`, enonce: `Quel motif vient ensuite dans cette frise ?${dessin(frise(liste, { vide: true }))}`, choix, bonne: 'ABC'[kb] };
    }
    if (type === 'mouvement') {
      const liste = Array.from({ length: 4 }, (_, i) => regle(m, k, i));
      const choix = ['par glissement', 'par retournement'];
      return { type, k, id: `m-${cle(m)}-${k}`, enonce: `Comment passe-t-on d'un motif au suivant dans cette frise ?${dessin(frise(liste))}`, choix, bonne: k === 'glisser' ? choix[0] : choix[1] };
    }
    if (type === 'erreur') {
      // Frise par retournement : on ne « répare » jamais un motif impair (la frise ressemblerait à une frise par glissement
      // avec une autre erreur) ; on retourne un motif pair de trop.
      const n = 5, faux = k === 'retourner' ? choisir(rnd, [2, 4]) : entre(rnd, 1, n - 1), liste = Array.from({ length: n }, (_, i) => regle(m, k, i));
      // Le motif fautif est retourné alors qu'il ne devait pas l'être (ou l'inverse) : seulement glisser et retourner.
      liste[faux] = retourner(liste[faux]);
      if (cle(liste[faux]) === cle(regle(m, k, faux))) return null;
      return { type, k, faux, id: `e-${cle(m)}-${k}-${faux}-${cle(liste[faux])}`, enonce: `Dans cette frise, un motif ne suit pas la règle. Lequel ? (Compte depuis la gauche.)${dessin(frise(liste))}`, choix: ['1', '2', '3', '4', '5'], bonne: String(faux + 1) };
    }
    // Pavages : une forme qui pave parmi d'autres, ou l'inverse.
    const inverse = niveau === 2 && rnd() < 0.5, oui = [...PAVENT], non = Object.keys(TUILES).filter((x) => !PAVENT.has(x));
    const noms = inverse ? [choisir(rnd, non), ...melanger(oui, rnd).slice(0, 2)] : [choisir(rnd, oui), ...melanger(non, rnd).slice(0, 2)];
    const bon = noms[0], liste = melanger(noms, rnd);
    return { type: 'pavage', inverse, bon, id: `p-${inverse}-${liste.join('.')}`, enonce: inverse ? 'Avec laquelle de ces formes (toutes pareilles) <b>ne peut-on pas</b> paver une surface sans trou ni chevauchement ?' : 'Avec laquelle de ces formes (toutes pareilles) peut-on paver une surface sans trou ni chevauchement ?', choix: liste.map((x) => choixDessin(x, `${tuile(TUILES[x])}<span>${x}</span>`)), bonne: bon };
  });
}

export function explication(q) {
  if (q.type === 'suite') return `<p>${q.k === 'glisser' ? 'Chaque motif est le même que le précédent, juste un peu plus loin : il a glissé.' : 'Les motifs sont retournés une fois sur deux, comme dans un miroir.'} Le motif suivant est le motif <b>${q.bonne}</b>.</p>`;
  if (q.type === 'mouvement') return `<p>${q.k === 'glisser' ? 'Tous les motifs sont tournés dans le même sens : on passe de l\'un à l\'autre <b>par glissement</b>.' : 'Chaque motif est l\'image du précédent dans un miroir : on passe de l\'un à l\'autre <b>par retournement</b>.'}</p>`;
  if (q.type === 'erreur') return `<p>La règle : ${q.k === 'glisser' ? 'tous les motifs sont pareils (glissement)' : 'un motif sur deux est retourné'}. Le motif n° <b>${q.bonne}</b> a été retourné alors qu'il ne devait pas l'être : il ne suit pas la règle.</p>`;
  return `<p>${q.inverse ? `Avec des ${q.bon.split(' ')[0]}s, il reste des trous entre les formes : on <b>ne peut pas</b> paver. Les carrés, les rectangles, les triangles et les hexagones à côtés égaux, eux, s'emboitent sans trou.` : `Les ${q.bon.split(' ')[0]}s s'emboitent sans trou ni chevauchement, comme un carrelage : on peut paver avec des <b>${q.bon.split(' ')[0]}s</b>. Avec des disques, ou des pentagones et des octogones à côtés égaux, il reste des trous.`}</p>`;
}
export const bravo = () => '';
