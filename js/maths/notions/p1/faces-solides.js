// P1 · Géométrie · « Les faces des solides (empreintes) »
// (référentiel FWB, 1re primaire, bloc 1.2, p. 27 : associer les empreintes des faces d'un solide aux figures ;
// dessiner le contour de toutes les faces d'une boite).
import { choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { solide, empreintes, NOMS_SOLIDES } from '../../dessins-geo.js';
import { estJuste, dessin, choixDessin, situation } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'L\'empreinte d\'un solide', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Quel solide a laissé ces empreintes ?', emoji: '1f680' },
  { nom: 'Défi', detail: 'Combien de faces ?', emoji: '1f3c6' },
];

const maj = (s) => s[0].toUpperCase() + s.slice(1);
const EMP = { cube: 'carre', pave: 'rectangle', cylindre: 'disque', boule: 'point' };
const NOMS_EMP = { carre: 'des carrés', rectangle: 'des rectangles', disque: 'des disques', point: 'juste un petit point' };
const OBJETS_E = [['le cube', 'cube'], ['un dé', 'cube'], ['un glaçon', 'cube'], ['le pavé', 'pave'], ['une brique', 'pave'], ['une boite à chaussures', 'pave'], ['le cylindre', 'cylindre'], ['une boite de conserve', 'cylindre'], ['un bâton de colle', 'cylindre'], ['une bougie', 'cylindre']];
const FACES = [['un cube', 6, 'des carrés'], ['une boite à chaussures', 6, 'des rectangles'], ['un dé', 6, 'des carrés'], ['une brique', 6, 'des rectangles'], ['une boite de conserve', 2, 'des disques (les faces plates)'], ['une boule', 0, 'aucune face plate']];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['empreinte', 'empreinte', 'solide'], ['solide', 'empreinte', 'solide'], ['faces', 'faces', 'solide', 'empreinte']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const s = choisir(rnd, niveau === 0 ? ['cube', 'pave', 'cylindre'] : ['cube', 'pave', 'cylindre', 'boule']);
    if (type === 'empreinte') {
      // Un objet de tous les jours (ou le solide lui-même) posé dans la pâte à modeler.
      const [o, so] = choisir(rnd, OBJETS_E);
      return { type, s: so, o, id: `e-${o}`, enonce: `On pose ${o} dans la pâte à modeler. Quelle empreinte laisse une de ses faces plates ?${dessin(solide(so))}`, choix: melanger(['carre', 'rectangle', 'disque'], rnd).map((e) => choixDessin(e, empreintes(e))), bonne: EMP[so], bonneTexte: NOMS_EMP[EMP[so]].replace('des ', 'un ').replace('un carrés', 'un carré').replace('un rectangles', 'un rectangle').replace('un disques', 'un disque') };
    }
    if (type === 'solide') {
      const n = s === 'cylindre' ? 2 : s === 'boule' ? 1 : 3;
      return { type, s, id: `s-${s}`, enonce: `Quel solide a laissé ces empreintes ?${dessin(empreintes(EMP[s], n))}`, choix: ['cube', 'pave', 'cylindre', 'boule'].map((x) => choixDessin(x, solide(x))), bonne: s, bonneTexte: NOMS_SOLIDES[s] };
    }
    const [o, n, quoi] = choisir(rnd, FACES);
    return situation({ id: `f-${o}`, question: `Combien de faces plates a ${o} ?`, choix: ['0', '2', '4', '6'], bonne: String(n), pourquoi: `${maj(o)} ${n === 0 ? "n'a aucune face plate : elle roule partout" : `a ${n} faces plates : ${quoi}`}.` });
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  return `<p>${q.o && !/^(le|la) /.test(q.o) ? `${maj(q.o)}, c'est comme ${NOMS_SOLIDES[q.s]}. ` : ''}${maj(NOMS_SOLIDES[q.s])} laisse ${NOMS_EMP[EMP[q.s]]}.${q.s === 'pave' ? ' Le pavé a des faces rectangles.' : q.s === 'cylindre' ? ' Les deux bouts du cylindre sont des disques.' : q.s === 'boule' ? ' La boule n\'a pas de face plate.' : ' Toutes les faces du cube sont des carrés.'}</p>${dessin(empreintes(EMP[q.s]))}`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
