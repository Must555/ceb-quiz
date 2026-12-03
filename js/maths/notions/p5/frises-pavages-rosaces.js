// P5 · Géométrie · « Frises, pavages, rosaces »
// (référentiel FWB, 5e primaire, bloc 1.3, p. 81-82 : réaliser dans un quadrillage une production par répétition
// d'un motif en appliquant glissements, retournements et pivotements : frises, pavages, rosaces).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { MOTIFS, tourner, retourner, deplacer, grilleMotifs } from '../../dessins-geo4.js';
import { rosace } from '../../dessins-p5.js';
import { dessin, choixDessin, situation, estJuste } from '../p4/geo.js';

export { estJuste };
export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Continuer une frise, compter les motifs', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Quel mouvement ?, paver', emoji: '1f680' },
  { nom: 'Défi', detail: 'Trouver l\'erreur, le tour de la rosace', emoji: '1f3c6' },
];
const cle = (c) => [...c].map((p) => p.join('')).sort().join('.');
const taille = (c) => [Math.max(...c.map((p) => p[0])) + 1, Math.max(...c.map((p) => p[1])) + 1];
function motif(rnd) { let m = MOTIFS[choisir(rnd, Object.keys(MOTIFS))]; for (let i = entre(rnd, 0, 3); i > 0; i--) m = tourner(m); return m; }
function frise(liste, { c = 17, vide = false } = {}) {
  const H = Math.max(...liste.map((m) => taille(m)[1])), groupes = [];
  let x = 1;
  for (const m of liste) { groupes.push([deplacer(m, x, 1 + H - taille(m)[1]), 'm-bleu']); x += taille(m)[0] + 1; }
  if (vide) x += 3;
  return grilleMotifs(groupes, { W: x, H: H + 2, c });
}
// Règle de la frise : glisser (tous pareils), retourner ou demi-tour (un motif sur deux).
const regle = (m, k, i) => (i % 2 === 0 || k === 'glisser' ? m : k === 'retourner' ? retourner(m) : tourner(tourner(m)));
const MV = { glisser: 'par glissement', retourner: 'par retournement', demitour: 'par demi-tour' };
const TUILES = { carré: 4, 'triangle (côtés égaux)': 3, 'hexagone (côtés égaux)': 6, rectangle: 'r', disque: 0, 'pentagone (côtés égaux)': 5, 'octogone (côtés égaux)': 8 };
const PAVENT = new Set(['carré', 'triangle (côtés égaux)', 'hexagone (côtés égaux)', 'rectangle']);
function tuile(n) {
  let f;
  if (n === 0) f = '<circle cx="40" cy="40" r="30" class="g4-fig"/>';
  else if (n === 'r') f = '<rect x="8" y="22" width="64" height="36" class="g4-fig"/>';
  else f = `<path d="M${Array.from({ length: n }, (_, i) => { const a = (n === 4 ? -Math.PI / 4 : -Math.PI / 2) + (2 * Math.PI * i) / n; return `${(40 + 32 * Math.cos(a)).toFixed(1)} ${(44 + 32 * Math.sin(a)).toFixed(1)}`; }).join(' L')} Z" class="g4-fig"/>`;
  return `<svg class="g4" viewBox="0 0 80 82" width="70" aria-hidden="true">${f}</svg>`;
}
const VIE = [
  ['Des carreaux carrés posés côte à côte sur le sol de la cuisine, sans trou.', 'un pavage', 'Ils recouvrent la surface sans trou et sans chevauchement : c\'est un pavage.'],
  ['Une bordure de papier peint où le même dessin se répète le long d\'une bande.', 'une frise', 'Le motif se répète sur une bande : c\'est une frise.'],
  ['Un vitrail rond où le même pétale tourne autour du centre.', 'une rosace', 'Le motif tourne autour d\'un point : c\'est une rosace.'],
  ['Les rayons d\'une roue de vélo, tous pareils autour du moyeu.', 'une rosace', 'Le même motif tourne autour du centre de la roue : c\'est une rosace.'],
  ['Un carrelage d\'hexagones tous pareils qui couvre le sol de la salle de bains, sans trou.', 'un pavage', 'Les hexagones couvrent toute la surface, sans trou ni chevauchement : c\'est un pavage.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['suite', 'combien', 'vie', 'suite'], ['mouvement', 'pavage', 'combien', 'suite'], ['erreur', 'tour', 'pavage', 'erreurRosace']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), m = motif(rnd), k = choisir(rnd, niveau === 0 ? ['glisser', 'retourner'] : ['glisser', 'retourner', 'demitour']);
    if (type === 'suite') {
      const n = choisir(rnd, [3, 4, 5]), liste = Array.from({ length: n }, (_, i) => regle(m, k, i)), bon = regle(m, k, n);
      const cands = melanger([m, retourner(m), tourner(tourner(m))], rnd), kb = cands.findIndex((c) => cle(c) === cle(bon));
      const choix = cands.map((c, i) => choixDessin('ABC'[i], `<b>${'ABC'[i]}</b>${grilleMotifs([[deplacer(c, 1, 1), 'm-orange']], { W: taille(c)[0] + 2, H: taille(c)[1] + 2, c: 12 })}`));
      return { type, k, id: `s-${cle(m)}-${k}-${cands.map(cle).join('|')}`, enonce: `Quel motif vient ensuite dans cette frise ?${dessin(frise(liste, { vide: true }))}`, choix, bonne: 'ABC'[kb] };
    }
    if (type === 'mouvement') {
      const liste = Array.from({ length: 4 }, (_, i) => regle(m, k, i));
      return { type, k, id: `m-${cle(m)}-${k}`, enonce: `Comment passe-t-on d'un motif au suivant dans cette frise ?${dessin(frise(liste))}`, choix: Object.values(MV), bonne: MV[k] };
    }
    if (type === 'erreur') { // un motif retourné de trop dans une frise
      const n = 5, faux = k === 'glisser' ? entre(rnd, 1, n - 1) : choisir(rnd, [2, 4]), liste = Array.from({ length: n }, (_, i) => regle(m, k, i));
      liste[faux] = retourner(liste[faux]);
      if (cle(liste[faux]) === cle(regle(m, k, faux))) return null;
      return { type, k, faux, id: `e-${cle(m)}-${k}-${faux}`, enonce: `Dans cette frise, un motif ne suit pas la règle. Lequel ? (Compte depuis la gauche.)${dessin(frise(liste))}`, choix: ['1', '2', '3', '4', '5'], bonne: String(faux + 1) };
    }
    if (type === 'combien') {
      const n = choisir(rnd, [3, 4, 5, 6, 8]), depart = choisir(rnd, [0, 20, 45]);
      return { type, n, id: `c-${n}-${depart}`, enonce: `Combien de motifs compte cette rosace ?${dessin(rosace(n, { depart }))}`, saisie: true, bonne: n };
    }
    if (type === 'tour') { // de combien tourne chaque motif ?
      const n = choisir(rnd, [2, 4]), depart = choisir(rnd, [0, 30, 60]);
      return { type, n, id: `t-${n}-${depart}`, enonce: `Dans cette rosace, de combien chaque motif a-t-il tourné par rapport au précédent ?${dessin(rosace(n, { depart }))}`, choix: ['un quart de tour', 'un demi-tour', 'un tour complet'], bonne: n === 4 ? 'un quart de tour' : 'un demi-tour' };
    }
    if (type === 'erreurRosace') {
      const n = choisir(rnd, [4, 5, 6]), faux = entre(rnd, 1, n - 1);
      return { type, n, faux, id: `r-${n}-${faux}`, enonce: `Dans cette rosace, un motif est retourné au lieu d'avoir seulement tourné. Lequel ?${dessin(rosace(n, { faux, numeros: true }))}`, choix: Array.from({ length: n }, (_, i) => String(i + 1)), bonne: String(faux + 1) };
    }
    if (type === 'vie') { const [txt, bonne, pourquoi] = choisir(rnd, VIE); return situation({ id: `v-${txt}`, question: `${txt} Est-ce une frise, un pavage ou une rosace ?`, choix: ['une frise', 'un pavage', 'une rosace'], bonne, pourquoi }); }
    const inverse = niveau === 2 && rnd() < 0.5, oui = [...PAVENT], non = Object.keys(TUILES).filter((x) => !PAVENT.has(x));
    const noms = inverse ? [choisir(rnd, non), ...melanger(oui, rnd).slice(0, 2)] : [choisir(rnd, oui), ...melanger(non, rnd).slice(0, 2)];
    const bon = noms[0], liste = melanger([...noms], rnd);
    return { type: 'pavage', inverse, bon, id: `p-${inverse}-${liste.join('.')}`, enonce: inverse ? 'Avec laquelle de ces formes (toutes pareilles) <b>ne peut-on pas</b> paver une surface sans trou ni chevauchement ?' : 'Avec laquelle de ces formes (toutes pareilles) peut-on paver une surface sans trou ni chevauchement ?', choix: liste.map((x) => choixDessin(x, `${tuile(TUILES[x])}<span>${x}</span>`)), bonne: bon };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  const r = { glisser: 'tous les motifs sont pareils, ils ont seulement glissé', retourner: 'un motif sur deux est retourné, comme dans un miroir', demitour: 'un motif sur deux a fait un demi-tour (la tête en bas)' };
  if (q.type === 'suite') return `<p>Dans cette frise, ${r[q.k]}. Le motif suivant est le motif <b>${q.bonne}</b>.</p>`;
  if (q.type === 'mouvement') return `<p>Ici, ${r[q.k]} : on passe d'un motif au suivant <b>${MV[q.k]}</b>.</p>`;
  if (q.type === 'erreur') return `<p>La règle : ${r[q.k]}. Le motif n° <b>${q.bonne}</b> a été retourné : il ne suit pas la règle.</p>`;
  if (q.type === 'combien') return `<p>Je compte les motifs en tournant autour du centre, sans en oublier ni en compter deux fois : <b>${q.n}</b>.</p>`;
  if (q.type === 'tour') return `<p>${q.n} motifs se partagent un tour complet : chaque motif tourne d'${q.n === 4 ? '<b>un quart de tour</b> (4 quarts font un tour)' : '<b>un demi-tour</b> (2 demi-tours font un tour)'}.</p>`;
  if (q.type === 'erreurRosace') return `<p>Dans une rosace, chaque motif a tourné autour du centre. Le motif n° <b>${q.bonne}</b> a son drapeau de l'autre côté : il a été retourné, comme dans un miroir.</p>`;
  return `<p>${q.inverse ? `Avec des ${q.bon.split(' ')[0]}s, il reste des trous : on <b>ne peut pas</b> paver. Les carrés, les rectangles, les triangles et les hexagones à côtés égaux s'emboitent sans trou.` : `Les ${q.bon.split(' ')[0]}s s'emboitent sans trou ni chevauchement : on peut paver avec des <b>${q.bon.split(' ')[0]}s</b>. Avec des disques, ou des pentagones et des octogones à côtés égaux, il reste des trous.`}</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
