// P2 · Géométrie · « Les figures : côtés, sommets, angles droits ; le cercle »
// (référentiel FWB, 2e primaire, bloc 1.2, p. 37-38 : identifier carré, rectangle, triangle, disque, cercle ; énoncer
// leurs composantes (côtés, sommets, angles droits) et caractéristiques ; comparer carré et rectangle ; construire
// un carré, un rectangle ou un triangle en assemblant des figures).
import { choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { figure, assemblage } from '../../dessins-geo.js';
import { rond, coin } from '../../dessins-p2.js';
import { estJuste, dessin, choixDessin, situation } from './commun.js';

export { estJuste };
export const SANS_PROBLEME = true; // des situations de tous les jours à la place
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Le nom des figures, côtés et sommets', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Angles droits, cercle ou disque', emoji: '1f680' },
  { nom: 'Défi', detail: 'Carré ou rectangle ?, figures en morceaux', emoji: '1f3c6' },
];
const NOMS = { carre: 'un carré', rectangle: 'un rectangle', triangle: 'un triangle', disque: 'un disque', cercle: 'un cercle' };
const maj = (s) => s[0].toUpperCase() + s.slice(1);
const COUL = ['#2f6fe0', '#e0533f', '#2e8b57', '#c77d0a'];
// [côtés, sommets, angles droits]
const PARTIES = { carre: [4, 4, 4], rectangle: [4, 4, 4], triangle: [3, 3, 0], disque: [0, 0, 0] };
const QUOI = { cotes: ['côtés', 0], sommets: ['sommets', 1], droits: ['angles droits', 2] };
const dessinF = (f, angle, couleur) => (f === 'disque' || f === 'cercle' ? rond(f, couleur) : figure(f, { angle, couleur, taille: f === 'triangle' ? 1 : 0.9 }));
const VIE = [
  ['Le tour d\'une assiette, tracé au crayon', 'un cercle', 'Le trait rond tout autour, c\'est un cercle.'],
  ['Une crêpe toute ronde, vue du dessus', 'un disque', 'Toute la surface ronde, c\'est un disque.'],
  ['Une serviette de table : 4 côtés de même longueur, 4 angles droits', 'un carré', '4 côtés de même longueur et 4 angles droits : c\'est un carré.'],
  ['Une porte : 2 grands côtés, 2 petits côtés, 4 angles droits', 'un rectangle', '2 grands côtés, 2 petits côtés et 4 angles droits : c\'est un rectangle.'],
  ['Un panneau « attention » : 3 côtés et 3 sommets', 'un triangle', '3 côtés et 3 sommets : c\'est un triangle.'],
  ['Le dessin d\'un anneau de gymnastique, juste un trait rond', 'un cercle', 'Juste le trait rond, sans l\'intérieur : c\'est un cercle.'],
  ['Une feuille de cahier', 'un rectangle', 'Une feuille a 2 grands côtés, 2 petits côtés et 4 angles droits : c\'est un rectangle.'],
  ['Une part de pizza coupée bien droite, avec 3 côtés droits', 'un triangle', '3 côtés droits : c\'est un triangle.'],
];
const VRAI = [
  ['Le carré a 4 angles droits.', true, 'Oui : le carré a 4 coins bien carrés.'],
  ['Le rectangle a 4 angles droits.', true, 'Oui : comme le carré, le rectangle a 4 angles droits.'],
  ['Le rectangle a 4 côtés de même longueur.', false, 'Non : le rectangle a 2 grands côtés et 2 petits côtés. C\'est le carré qui a 4 côtés de même longueur.'],
  ['Le triangle a 4 sommets.', false, 'Non : le triangle a 3 côtés et 3 sommets.'],
  ['Le disque a des sommets.', false, 'Non : le disque est tout rond, il n\'a ni côté droit ni sommet.'],
  ['Un carré tourné reste un carré.', true, 'Oui : tourner une figure ne change pas son nom.'],
  ['Le cercle, c\'est l\'intérieur colorié.', false, 'Non : le cercle, c\'est le trait rond ; l\'intérieur, c\'est le disque.'],
  ['Le carré et le rectangle ont tous les deux 4 côtés.', true, 'Oui : tous les deux ont 4 côtés, 4 sommets et 4 angles droits.'],
];
const ASSEMBLAGES = { 'carre-2triangles': ['carré', '2 triangles'], 'carre-2rectangles': ['carré', '2 rectangles'], 'rectangle-2carres': ['rectangle', '2 carrés'], 'rectangle-2rectangles': ['rectangle', '2 rectangles'] };

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['nom', 'compter', 'vie', 'compter'], ['droit', 'rond', 'compter', 'vie', 'nom'], ['vrai', 'morceaux', 'droit', 'compter', 'vie']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), couleur = choisir(rnd, COUL);
    if (type === 'nom') { const f = choisir(rnd, ['carre', 'rectangle', 'triangle', 'disque']), angle = f === 'disque' || !niveau ? 0 : choisir(rnd, [20, 30, 45]); return { type, f, angle, id: `n-${f}-${angle}`, enonce: `Comment s'appelle cette figure ?${dessin(dessinF(f, angle, couleur))}`, choix: ['carre', 'rectangle', 'triangle', 'disque'].map((t) => maj(NOMS[t])), bonne: maj(NOMS[f]) }; }
    if (type === 'compter') {
      const f = choisir(rnd, ['carre', 'rectangle', 'triangle']), q = choisir(rnd, niveau ? ['cotes', 'sommets', 'droits'] : ['cotes', 'sommets']), angle = niveau ? choisir(rnd, [0, 20, 45]) : 0, [mot, k] = QUOI[q];
      return { type, f, q, angle, id: `c-${f}-${q}-${angle}`, enonce: `Combien ${q === 'droits' ? 'd\'angles droits' : `de ${mot}`} a cette figure ?${dessin(dessinF(f, angle, couleur))}`, saisie: true, bonne: String(PARTIES[f][k]) };
    }
    if (type === 'droit') {
      const faux = melanger([45, 60, 120, 135], rnd).slice(0, 2), rot = choisir(rnd, [0, 0, 15, -15]);
      const choix = melanger([choixDessin('90', coin(90, rot)), ...faux.map((d) => choixDessin(String(d), coin(d, rot)))], rnd);
      return { type, rot, id: `d-${faux.join('.')}-${rot}-${choix.map((c) => c.v).join('')}`, enonce: 'Touche le coin qui est un <b>angle droit</b>. Tu peux vérifier avec le coin d\'une feuille.', choix, bonne: '90', bonneTexte: 'le coin bien carré' };
    }
    if (type === 'rond') { const f = choisir(rnd, ['cercle', 'disque']); return { type, f, id: `r-${f}-${couleur}`, enonce: `Est-ce un cercle ou un disque ?${dessin(rond(f, couleur))}`, choix: ['Un cercle', 'Un disque'], bonne: maj(NOMS[f]) }; }
    if (type === 'vie') { const [question, bonne, pourquoi] = choisir(rnd, VIE); return situation({ id: `v-${question}`, question: `${question} : quelle figure est-ce ?`, choix: Object.values(NOMS).map(maj), bonne: maj(bonne), pourquoi }); }
    if (type === 'vrai') { const [phrase, v, pourquoi] = choisir(rnd, VRAI); return situation({ id: `t-${phrase}`, question: `Vrai ou faux ? « ${phrase} »`, choix: ['Vrai', 'Faux'], bonne: v ? 'Vrai' : 'Faux', pourquoi }); }
    const sorte = choisir(rnd, Object.keys(ASSEMBLAGES)), [tout, morceaux] = ASSEMBLAGES[sorte];
    return { type: 'morceaux', sorte, id: `m-${sorte}`, enonce: `Ce ${tout} est fait de deux morceaux. Lesquels ?${dessin(assemblage(sorte))}`, choix: ['2 triangles', '2 carrés', '2 rectangles'], bonne: morceaux };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  const regle = { carre: '4 côtés de même longueur, 4 sommets, 4 angles droits', rectangle: '2 grands côtés et 2 petits côtés, 4 sommets, 4 angles droits', triangle: '3 côtés, 3 sommets', disque: 'tout rond, ni côté droit ni sommet', cercle: 'juste le trait rond' };
  if (q.type === 'nom' || q.type === 'compter') return `<p>${maj(NOMS[q.f])} : ${regle[q.f]}.${q.angle ? ' Même tourné, il garde son nom.' : ''}${q.type === 'compter' && q.f === 'triangle' && q.bonne === '0' ? ' Ce triangle n\'a aucun coin bien carré, comme le coin d\'une feuille.' : ''}${q.type === 'compter' ? ` Réponse : <b>${q.bonne}</b>.` : ''}</p>`;
  if (q.type === 'droit') return `<p>Un angle droit est un coin <b>bien carré</b>, comme le coin d'une feuille. Les autres coins sont trop ouverts ou trop fermés.</p>${dessin(coin(90))}`;
  if (q.type === 'rond') return `<p>${q.f === 'cercle' ? 'Seulement le trait rond : c\'est le <b>cercle</b>.' : 'Toute la surface ronde est coloriée : c\'est le <b>disque</b>.'}</p>`;
  return `<p>Le trait pointillé coupe le ${ASSEMBLAGES[q.sorte][0]} en <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
