// P1 · Géométrie · « Carré, rectangle, triangle, disque »
// (référentiel FWB, 1re primaire, bloc 1.2, p. 27 : identifier carré, rectangle, triangle, disque ; construire
// un carré ou un rectangle en assemblant deux figures données).
import { choisir, melanger, sansDoublon, entre, choisirType } from '../../outils.js';
import { figure, assemblage } from '../../dessins-geo.js';
import { estJuste, dessin, choixDessin, situation } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Le nom des 4 figures', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Figures tournées, objets de tous les jours', emoji: '1f680' },
  { nom: 'Défi', detail: 'Côtés, figures en deux morceaux', emoji: '1f3c6' },
];

const NOMS = { carre: 'un carré', rectangle: 'un rectangle', triangle: 'un triangle', disque: 'un disque' };
const TYPES = Object.keys(NOMS);
const COUL = ['#2f6fe0', '#e0533f', '#2e8b57', '#c77d0a'];
const maj = (s) => s[0].toUpperCase() + s.slice(1);
const OBJETS = [['une porte d\'armoire', 'rectangle'], ['un tableau de classe', 'rectangle'], ['une porte', 'rectangle'], ['une feuille de cahier', 'rectangle'], ['une assiette', 'disque'], ['une pièce de 1 €', 'disque'], ['le dessus d\'une boite de camembert', 'disque'], ['un panneau « attention »', 'triangle'], ['l\'équerre de la classe', 'triangle'], ['une case du damier', 'carre'], ['un carreau du sol', 'carre'], ['un post-it', 'carre']];
const COTES = { carre: 4, rectangle: 4, triangle: 3, disque: 0 };
const ASSEMBLAGES = { 'carre-2triangles': ['un carré', '2 triangles'], 'carre-2rectangles': ['un carré', '2 rectangles'], 'rectangle-2carres': ['un rectangle', '2 carrés'], 'rectangle-2rectangles': ['un rectangle', '2 rectangles'] };

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['nom', 'nom', 'trouve'], ['nom', 'trouve', 'objet'], ['cotes', 'morceaux', 'trouve', 'objet']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const opts = () => ({ angle: niveau === 0 ? 0 : choisir(rnd, [0, 15, 30, 45, 60, 90]), taille: niveau === 0 ? 1 : choisir(rnd, [0.6, 0.8, 1, 1.15]), couleur: choisir(rnd, COUL) });
    if (type === 'nom') {
      const f = choisir(rnd, TYPES), o = opts();
      if (f === 'disque' && o.angle) return null;
      if (f === 'triangle') o.taille = Math.min(o.taille, 1);
      return { type, f, o, id: `n-${f}-${o.angle}-${o.taille}`, enonce: `Comment s'appelle cette figure ?${dessin(figure(f, o))}`, choix: TYPES.map((t) => maj(NOMS[t])), bonne: maj(NOMS[f]) };
    }
    if (type === 'trouve') {
      const f = choisir(rnd, TYPES);
      const choix = melanger(TYPES.map((t) => choixDessin(t, figure(t, opts()))), rnd);
      return { type, f, id: `t-${f}-${choix.map((c) => c.v).join('')}`, enonce: `Touche <b>${NOMS[f]}</b>.`, choix, bonne: f, bonneTexte: NOMS[f] };
    }
    if (type === 'objet') {
      const [o, f] = choisir(rnd, OBJETS);
      return situation({ id: `o-${o}`, question: `${maj(o)} : quelle figure a cette forme ?`, choix: TYPES.map((t) => maj(NOMS[t])), bonne: maj(NOMS[f]), pourquoi: `${maj(o)} a la forme d'${NOMS[f]}.` });
    }
    if (type === 'cotes') {
      const f = choisir(rnd, ['carre', 'rectangle', 'triangle']), o = opts();
      return { type, f, o, id: `c-${f}-${o.angle}`, enonce: `Combien de côtés a cette figure ?${dessin(figure(f, o))}`, saisie: true, bonne: String(COTES[f]) };
    }
    const sorte = choisir(rnd, Object.keys(ASSEMBLAGES)), [tout, morceaux] = ASSEMBLAGES[sorte];
    return { type, sorte, id: `m-${sorte}`, enonce: `Ce ${tout.slice(3)} est fait de deux morceaux. Lesquels ?${dessin(assemblage(sorte))}`, choix: ['2 triangles', '2 carrés', '2 rectangles'], bonne: morceaux };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  const regle = { carre: '4 côtés tous pareils', rectangle: '4 côtés : 2 longs et 2 courts', triangle: '3 côtés', disque: 'tout rond, sans côté droit' };
  if (q.type === 'nom' || q.type === 'trouve' || q.type === 'cotes') return `<p>${maj(NOMS[q.f])} : ${regle[q.f]}.${q.o?.angle ? ' Même tourné, il garde son nom.' : ''}</p>${dessin(figure(q.f))}`;
  return `<p>Le trait pointillé coupe la figure en <b>${q.bonne}</b> pareils.</p>`;
}

export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
