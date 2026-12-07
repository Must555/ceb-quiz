// P2 · Géométrie · « Les solides : faces, arêtes, sommets »
// (référentiel FWB, 2e primaire, bloc 1.2, p. 37-38 : identifier cube, pavé, cylindre, sphère ; énoncer leurs
// composantes (faces, arêtes, sommets) ; associer les empreintes des faces aux figures).
import { choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { solide, empreintes } from '../../dessins-geo.js';
import { estJuste, dessin, choixDessin, situation } from './commun.js';

export { estJuste };
export const SANS_PROBLEME = true; // des objets de tous les jours à la place
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Le nom des solides, les objets', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Faces, arêtes, sommets ; les empreintes', emoji: '1f680' },
  { nom: 'Défi', detail: 'Les faces cachées, vrai ou faux', emoji: '1f3c6' },
];
const DES = { cube: 'cube', pave: 'pave', cylindre: 'cylindre', sphere: 'boule' }; // dessin utilisé
const NOMS = { cube: 'le cube', pave: 'le pavé', cylindre: 'le cylindre', sphere: 'la sphère' };
const maj = (s) => s[0].toUpperCase() + s.slice(1);
// [faces, arêtes, sommets] pour le cube et le pavé.
const PARTIES = { faces: [6, 'faces'], aretes: [12, 'arêtes'], sommets: [8, 'sommets'] };
const OBJETS = [['un dé', 'cube'], ['un glaçon', 'cube'], ['une boite à chaussures', 'pave'], ['une brique', 'pave'], ['une boite de céréales', 'pave'], ['une boite de conserve', 'cylindre'], ['un rouleau de papier essuie-tout', 'cylindre'], ['une bougie ronde et droite', 'cylindre'], ['une balle', 'sphere'], ['une bille', 'sphere'], ['une orange', 'sphere']];
const FORME = { cube: ['des carrés', 'carre'], pave: ['des rectangles', 'rectangle'], cylindre: ['des disques', 'disque'] };
const MOTS = [
  ['Une surface plate du solide, comme le dessus d\'une table, c\'est…', 'une face'],
  ['Le bord où deux faces se touchent, comme le bord d\'une table, c\'est…', 'une arête'],
  ['Une pointe, un coin où plusieurs arêtes se rejoignent, c\'est…', 'un sommet'],
];
const VRAI = [
  ['La sphère a une face plate.', false, 'Faux : la sphère roule, elle n\'a aucune face plate, ni arête, ni sommet.'],
  ['Le cube a 6 faces carrées.', true, 'Vrai : 6 faces carrées, toutes pareilles, comme un dé.'],
  ['Le pavé a 6 faces.', true, 'Vrai : dessus, dessous, devant, derrière, gauche, droite : 6 faces rectangulaires.'],
  ['Le cylindre a 2 faces plates.', true, 'Vrai : le dessus et le dessous, en forme de disque.'],
  ['Le cube et le pavé ont le même nombre de sommets.', true, 'Vrai : tous les deux ont 8 sommets (et 12 arêtes).'],
  ['Le cube a 3 faces, parce qu\'on en voit 3 sur le dessin.', false, 'Faux : on ne voit que 3 faces sur le dessin, mais les autres sont cachées. Le cube a 6 faces.'],
  ['Un solide, c\'est un dessin plat.', false, 'Faux : un solide, c\'est un objet qu\'on peut prendre en main, comme une boite ou une balle.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['nom', 'objet', 'mot', 'nom'], ['compter', 'empreinte', 'forme', 'objet', 'mot'], ['cachees', 'vrai', 'compter', 'empreinte']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'nom') { const s = choisir(rnd, Object.keys(NOMS)); return { type, s, id: `n-${s}`, enonce: `Comment s'appelle ce solide ?${dessin(solide(DES[s]))}`, choix: Object.values(NOMS).map(maj), bonne: maj(NOMS[s]) }; }
    if (type === 'objet') { const [o, s] = choisir(rnd, OBJETS); return situation({ id: `o-${o}`, question: `${maj(o)} a la forme de quel solide ?`, choix: Object.values(NOMS).map(maj), bonne: maj(NOMS[s]), pourquoi: `${maj(o)} a la forme ${s === 'sphere' ? 'd\'une sphère' : `d'un ${NOMS[s].slice(3)}`}.` }); }
    if (type === 'mot') { const [question, bonne] = choisir(rnd, MOTS); return situation({ id: `m-${bonne}`, question, choix: ['une face', 'une arête', 'un sommet'], bonne, pourquoi: question.replace(', c\'est…', ` : c'est ${bonne}.`) }); }
    if (type === 'compter') { const s = choisir(rnd, ['cube', 'pave']), p = choisir(rnd, Object.keys(PARTIES)); return { type, s, p, id: `c-${s}-${p}`, enonce: `Combien ${p === 'aretes' ? 'd\'arêtes' : `de ${PARTIES[p][1]}`} a ${NOMS[s]} ?${dessin(solide(DES[s]))}`, saisie: true, bonne: String(PARTIES[p][0]) }; }
    if (type === 'empreinte') {
      const [o, s] = choisir(rnd, OBJETS.filter((x) => x[1] !== 'sphere' && !x[0].includes('rouleau'))); // un rouleau est creux : son empreinte serait un anneau
      return { type, s, o, id: `e-${o}`, enonce: `Tu poses ${o} sur de la peinture, sur une de ses faces plates. Quelle empreinte obtiens-tu ?`, choix: melanger(['carre', 'rectangle', 'disque'], rnd).map((x) => choixDessin(x, empreintes(x))), bonne: FORME[s][1], bonneTexte: { carre: 'un carré', rectangle: 'un rectangle', disque: 'un disque' }[FORME[s][1]] };
    }
    if (type === 'forme') { const s = choisir(rnd, Object.keys(FORME)); return { type, s, id: `f-${s}`, enonce: `Quelle forme ont les faces plates ${s === 'cube' ? 'du cube' : s === 'pave' ? 'du pavé' : 'du cylindre'} ?${dessin(solide(DES[s]))}`, choix: ['des carrés', 'des rectangles', 'des disques', 'des triangles'], bonne: FORME[s][0] }; }
    if (type === 'cachees') { const s = choisir(rnd, ['cube', 'pave']); return { type, s, id: `h-${s}`, enonce: `Sur ce dessin, on voit 3 faces ${s === 'cube' ? 'du cube' : 'du pavé'}. Combien de faces a-t-il en tout ?${dessin(solide(DES[s]))}`, saisie: true, bonne: '6' }; }
    const [phrase, v, pourquoi] = choisir(rnd, VRAI);
    return situation({ id: `v-${phrase}`, question: `Vrai ou faux ? « ${phrase} »`, choix: ['Vrai', 'Faux'], bonne: v ? 'Vrai' : 'Faux', pourquoi });
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  const fiche = { cube: '6 faces carrées, 12 arêtes, 8 sommets', pave: '6 faces rectangulaires, 12 arêtes, 8 sommets', cylindre: '2 faces plates en forme de disque, et il roule', sphere: 'aucune face plate, ni arête, ni sommet : elle roule partout' };
  if (q.type === 'empreinte') return `<p>${maj(q.o)}, c'est comme ${NOMS[q.s]}. Ses faces plates sont ${FORME[q.s][0]} : l'empreinte est <b>${q.bonneTexte}</b>.</p>`;
  if (q.type === 'cachees') return `<p>Le dessin ne montre que 3 faces : les autres (dessous, derrière, un côté) sont cachées. Dessus, dessous, devant, derrière, gauche, droite : <b>6 faces</b>.</p>`;
  return `<p>${maj(NOMS[q.s])} : ${fiche[q.s]}.${q.type === 'compter' ? ` Réponse : <b>${q.bonne}</b>.` : ''}</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
