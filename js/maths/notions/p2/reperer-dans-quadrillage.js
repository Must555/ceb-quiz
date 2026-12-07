// P2 · Géométrie · « Se repérer dans un quadrillage »
// (référentiel FWB, 2e primaire, bloc 1.1, p. 36-37 : lignes, colonnes, cases ; situer et placer dans un quadrillage
// non codé selon des consignes ou un modèle ; expliquer un trajet avec des repères ; reproduire l'agencement d'au
// moins six objets vus du dessus). Les colonnes se comptent depuis la gauche, les lignes depuis le bas.
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { OBJETS2, grilleNC } from '../../dessins-p2.js';
import { estJuste, dessin, situation } from './commun.js';

export { estJuste };
export const SANS_PROBLEME = true; // des déplacements dans le quadrillage à la place
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Ligne ou colonne ? Quelle colonne ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Où est l\'objet ?, suivre un trajet', emoji: '1f680' },
  { nom: 'Défi', detail: 'Comme le modèle, six objets rangés dans le quadrillage', emoji: '1f3c6' },
];
const nomO = (n) => OBJETS2[n][1];
const deO = (n) => nomO(n).replace(/^le /, 'du ').replace(/^les /, 'des ').replace(/^la /, 'de la ').replace(/^l'/, 'de l\'');
const est = (n) => (n === 'livres' ? 'sont' : 'est');
const rang = (k) => (k === 1 ? '1re' : `${k}e`);
// k objets à des cases différentes d'une grille W × H.
function placer(rnd, W, H, k) {
  const cases = melanger(Array.from({ length: W * H }, (_, i) => [(i % W) + 1, Math.floor(i / W) + 1]), rnd).slice(0, k);
  return melanger(Object.keys(OBJETS2), rnd).slice(0, k).map((n, i) => [...cases[i], n]);
}
const VOC = [
  ['Les cases côte à côte, de gauche à droite, forment…', 'une ligne', 'Une ligne va de gauche à droite, comme une ligne d\'écriture.'],
  ['Les cases les unes au-dessus des autres forment…', 'une colonne', 'Une colonne monte de bas en haut, comme une colonne de bâtiment.'],
  ['Un quadrillage de 4 colonnes et 3 lignes a combien de cases ?', '12', '3 lignes de 4 cases : 4 + 4 + 4 = 12 cases.'],
  ['Vu du dessus, c\'est comme…', 'un oiseau qui regarde d\'en haut', 'Vu du dessus, on voit le dessus des objets, comme un oiseau.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['colonne', 'voc', 'colonne', 'ligne'], ['ou', 'trajet', 'ligne', 'colonne'], ['modele', 'trajet', 'ou', 'modele']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), W = niveau === 0 ? 4 : 5, H = niveau === 0 ? 3 : 4;
    if (type === 'voc') { const [question, bonne, pourquoi] = choisir(rnd, VOC), autres = { 'une ligne': ['une colonne', 'une case'], 'une colonne': ['une ligne', 'une case'], 12: ['7', '10'], 'un oiseau qui regarde d\'en haut': ['regarder de côté', 'regarder par en dessous'] }[bonne]; return situation({ id: `v-${question}`, question, choix: melanger([bonne, ...autres], rnd), bonne, pourquoi }); }
    const items = placer(rnd, W, H, niveau === 2 ? 6 : 3), [col, lig, n] = items[0];
    if (type === 'colonne' || type === 'ligne') { const k = type === 'colonne' ? col : lig; return { type, items, n, k, W, H, id: `${type}-${items.flat().join('')}`, enonce: `Dans quelle ${type} ${est(n)} ${nomO(n)} ? (Les colonnes se comptent depuis la gauche, les lignes depuis le bas.)${dessin(grilleNC(W, H, items))}`, choix: Array.from({ length: type === 'colonne' ? W : H }, (_, i) => rang(i + 1)), bonne: rang(k) }; }
    if (type === 'ou') { const vrai = `${rang(col)} colonne, ${rang(lig)} ligne`, f1 = `${rang(lig)} colonne, ${rang(col)} ligne`, f2 = `${rang(col === W ? col - 1 : col + 1)} colonne, ${rang(lig)} ligne`; return { type, items, n, id: `o-${items.flat().join('')}`, enonce: `Où ${est(n)} ${nomO(n)} ?${dessin(grilleNC(W, H, items))}`, choix: melanger([...new Set([vrai, f1, f2])], rnd), bonne: vrai }; }
    if (type === 'trajet') {
      const [c2, l2, n2] = items[1], dx = c2 - col, dy = l2 - lig; if (!dx || !dy) return null;
      const txt = `${Math.abs(dx)} case${Math.abs(dx) > 1 ? 's' : ''} vers la ${dx > 0 ? 'droite' : 'gauche'}, puis de ${Math.abs(dy)} case${Math.abs(dy) > 1 ? 's' : ''} vers le ${dy > 0 ? 'haut' : 'bas'}`;
      return { type, items, n, n2, txt, id: `t-${items.flat().join('')}`, enonce: `Je pars ${deO(n)}. Je me déplace de ${txt}. Sur quoi est-ce que j'arrive ?${dessin(grilleNC(W, H, items))}`, choix: melanger(items.slice(1).map((x) => nomO(x[2])), rnd), bonne: nomO(n2) };
    }
    // modele : un objet n'est pas à la même place sur la copie
    const k = entre(rnd, 0, items.length - 1), libres = Array.from({ length: W * H }, (_, i) => [(i % W) + 1, Math.floor(i / W) + 1]).filter(([a, b]) => !items.some((x) => x[0] === a && x[1] === b)), [na, nb] = choisir(rnd, libres);
    const copie = items.map((x, i) => (i === k ? [na, nb, x[2]] : x));
    return { type: 'modele', items, k, id: `m-${items.flat().join('')}-${k}-${na}${nb}`, enonce: `Six objets sont rangés dans le quadrillage. On a voulu refaire le modèle sur la copie. Sur la copie, quel objet n'est pas à sa place ?${dessin(`<div class="fig-ab"><b>Modèle</b>${grilleNC(W, H, items, { c: 34 })}</div>`, `<div class="fig-ab"><b>Copie</b>${grilleNC(W, H, copie, { c: 34 })}</div>`)}`, choix: melanger(items.map((x) => nomO(x[2])), rnd).slice(0, 6), bonne: nomO(items[k][2]) };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'colonne' || q.type === 'ligne') return `<p>Je compte les ${q.type}s depuis ${q.type === 'colonne' ? 'la gauche' : 'le bas'} : ${nomO(q.n)} ${est(q.n)} dans la <b>${q.bonne}</b> ${q.type}.</p>`;
  if (q.type === 'ou') return `<p>Je compte les colonnes depuis la gauche, puis les lignes depuis le bas : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'trajet') return `<p>Depuis ${nomO(q.n)}, je me déplace de ${q.txt} : j'arrive sur <b>${q.bonne}</b>.</p>`;
  return `<p>Je compare chaque objet case par case avec le modèle : <b>${q.bonne}</b> n'est pas à la même place.</p>`;
}
export const bravo = () => '';
