// P1 · Géométrie · « Cube, pavé, cylindre, boule »
// (référentiel FWB, 1re primaire, bloc 1.2, p. 27 : désigner cube, parallélépipède rectangle (pavé), cylindre,
// sphère (boule) ; désigner un objet courant de forme semblable).
import { choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { solide, NOMS_SOLIDES } from '../../dessins-geo.js';
import { estJuste, dessin, choixDessin, situation } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Le nom des 4 solides', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Les objets de tous les jours', emoji: '1f680' },
  { nom: 'Défi', detail: 'Rouler ou glisser', emoji: '1f3c6' },
];

const S = Object.keys(NOMS_SOLIDES);
const maj = (s) => s[0].toUpperCase() + s.slice(1);
const OBJ = [['un dé', 'cube'], ['un glaçon', 'cube'], ['un cube de construction', 'cube'], ['une boite à chaussures', 'pave'], ['une brique', 'pave'], ['un carton de lait', 'pave'], ['une boite de conserve', 'cylindre'], ['un rouleau de papier', 'cylindre'], ['un tuyau', 'cylindre'], ['un ballon', 'boule'], ['une bille', 'boule'], ['une orange', 'boule']];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['nom', 'trouve', 'objet'], ['objet', 'objet', 'nom', 'trouve'], ['roule', 'objet', 'nom', 'roule']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'nom') { const s = choisir(rnd, S); return { type, s, id: `n-${s}`, enonce: `Comment s'appelle ce solide ?${dessin(solide(s))}`, choix: S.map((x) => maj(NOMS_SOLIDES[x])), bonne: maj(NOMS_SOLIDES[s]) }; }
    if (type === 'trouve') { const s = choisir(rnd, S); return { type, s, id: `t-${s}`, enonce: `Touche <b>${NOMS_SOLIDES[s]}</b>.`, choix: melanger(S.map((x) => choixDessin(x, solide(x))), rnd), bonne: s, bonneTexte: NOMS_SOLIDES[s] }; }
    if (type === 'objet') {
      const [o, s] = choisir(rnd, OBJ);
      return situation({ id: `o-${o}`, question: `${maj(o)} ressemble à quel solide ?`, choix: S.map((x) => maj(NOMS_SOLIDES[x])), bonne: maj(NOMS_SOLIDES[s]), pourquoi: `${maj(o)} ressemble ${NOMS_SOLIDES[s].replace(/^le /, 'au ').replace(/^la /, 'à la ')}.` });
    }
    const sorte = choisir(rnd, ['tous', 'pas', 'un-sens']);
    if (sorte === 'tous') return situation({ id: 'r-tous', question: 'Quel solide peut rouler dans tous les sens ?', choix: S.map((x) => maj(NOMS_SOLIDES[x])), bonne: 'La boule', pourquoi: 'La boule est toute ronde : elle roule dans tous les sens.' });
    if (sorte === 'pas') { const c = choisir(rnd, ['cube', 'pave']); return situation({ id: `r-pas-${c}`, question: 'Quel solide ne peut pas rouler du tout ?', choix: melanger([maj(NOMS_SOLIDES[c]), 'Le cylindre', 'La boule'], rnd), bonne: maj(NOMS_SOLIDES[c]), pourquoi: `${maj(NOMS_SOLIDES[c])} n'a que des faces plates : il glisse, il ne roule pas.` }); }
    return situation({ id: 'r-un', question: 'Quel solide roule tout droit quand on le couche, mais glisse quand on le met debout ?', choix: S.map((x) => maj(NOMS_SOLIDES[x])), bonne: 'Le cylindre', pourquoi: 'Le cylindre a un côté arrondi (il roule) et deux disques plats (il glisse).' });
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  const r = { cube: 'toutes ses faces sont des carrés pareils', pave: 'ses faces sont des rectangles', cylindre: 'deux disques et un tour arrondi', boule: 'toute ronde, sans face plate' };
  return `<p>${maj(NOMS_SOLIDES[q.s])} : ${r[q.s]}.</p>${dessin(solide(q.s))}`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
