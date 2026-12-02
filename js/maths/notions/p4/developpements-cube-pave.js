// P4 · Géométrie · « Développements du cube et du pavé »
// (référentiel FWB, 4e primaire, bloc 1.2, p. 65-66 : cube et parallélépipède rectangle — faces, arêtes, sommets ;
// dessiner le développement ; associer un développement correct parmi des propositions).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { patron, plier, OPPOSEE, HEXAMINOS, rectangles } from '../../dessins-geo4.js';
import { dessin, choixDessin, situation, estJuste } from './geo.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Est-ce un développement du cube ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Les faces face à face', emoji: '1f680' },
  { nom: 'Défi', detail: 'Le développement du pavé', emoji: '1f3c6' },
];
const BONS = HEXAMINOS.filter((c) => plier(c)), MAUVAIS = HEXAMINOS.filter((c) => !plier(c));
const COUL = { B: '#f6c445', T: '#f6c445', N: '#7fd6a3', S: '#7fd6a3', E: '#f2a3a3', W: '#f2a3a3' };
const cle = (c) => c.map((p) => p.join('')).join('.');
const COMPTER = [
  ['Combien de faces a un cube ?', '6', 'Le cube a 6 faces carrées : dessus, dessous, devant, derrière, gauche, droite.'],
  ['Combien d\'arêtes a un cube ?', '12', 'Le cube a 12 arêtes : 4 en haut, 4 en bas et 4 debout.'],
  ['Combien de sommets a un cube ?', '8', 'Le cube a 8 sommets : 4 en haut et 4 en bas.'],
  ['Combien de faces a un pavé ?', '6', 'Le pavé a 6 faces rectangulaires, comme une boite à chaussures.'],
  ['Combien d\'arêtes a un pavé ?', '12', 'Comme le cube, le pavé a 12 arêtes : 4 en haut, 4 en bas et 4 debout.'],
  ['Combien de sommets a un pavé ?', '8', 'Comme le cube, le pavé a 8 sommets : 4 en haut et 4 en bas.'],
  ['Combien de carrés faut-il pour un développement du cube ?', '6', 'Un cube a 6 faces : son développement a 6 carrés.'],
];
// Développement d'un pavé L × l × h (unités) : bande de 4 faces + 2 rabats ; variantes fausses.
function pave(L, l, h, sorte) {
  const larg = sorte === 'bande' ? [L, L, L, l] : [L, l, L, l], xs = larg.reduce((t, w, i) => [...t, (t[i] ?? 0) + w], [0]);
  const r = larg.map((w, i) => [xs[i], l, w, h]);
  const rab = sorte === 'rabat' ? l : L;
  r.push([0, 0, rab, l], [0, l + h, rab, l]);
  return r;
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['patron', 'patron', 'compter'], ['patron', 'opposee', 'compter', 'opposee'], ['opposee', 'pave', 'patron', 'pave']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'patron') {
      const bon = rnd() < 0.5, c = choisir(rnd, bon ? BONS : MAUVAIS);
      return { type, c, id: `p-${cle(c)}`, enonce: `Ces 6 carrés forment-ils un développement du cube ?${dessin(patron(c))}`, choix: ['Oui', 'Non'], bonne: bon ? 'Oui' : 'Non' };
    }
    if (type === 'opposee') {
      const c = choisir(rnd, BONS), faces = plier(c), ks = c.map((p) => p.join(',')), etoile = choisir(rnd, ks);
      const lettres = {}; melanger(ks.filter((k) => k !== etoile), rnd).forEach((k, i) => { lettres[k] = 'ABCDE'[i]; });
      const face = ks.find((k) => faces[k] === OPPOSEE[faces[etoile]]);
      return { type, c, etoile, lettres, id: `o-${cle(c)}-${etoile}`, enonce: `On plie ce développement pour faire un cube. Quelle lettre sera sur la face <b>en face</b> de l'étoile ?${dessin(patron(c, { etiquettes: { ...lettres, [etoile]: '★' }, couleurs: { [etoile]: '#f6c445' } }))}`, choix: ['A', 'B', 'C', 'D', 'E'], bonne: lettres[face] };
    }
    if (type === 'pave') {
      const L = entre(rnd, 4, 5), l = entre(rnd, 2, 3), h = entre(rnd, 1, 2), k = entre(rnd, 0, 2);
      if (h >= l) return null;
      const sortes = melanger(['rabat', 'bande'], rnd); sortes.splice(k, 0, 'bon');
      const choix = sortes.map((s, i) => choixDessin('ABC'[i], `<b>${'ABC'[i]}</b>${rectangles(pave(L, l, h, s), { c: 15 })}`));
      return { type, L, k, sortes, id: `pv-${L}-${l}-${h}-${sortes.join('.')}`, enonce: `Une boite (un pavé) a été dépliée. Quel est le bon développement ?`, choix, bonne: 'ABC'[k] };
    }
    const [qu, rep, pq] = choisir(rnd, COMPTER);
    return situation({ id: `c-${qu}`, question: qu, choix: ['4', '6', '8', '12'], bonne: rep, pourquoi: pq });
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'patron') {
    if (q.bonne === 'Oui') { const faces = plier(q.c), coul = COUL; return `<p><b>Oui.</b> Quand je plie, chaque carré trouve sa place : les 6 faces du cube sont toutes là, sans chevauchement. Les faces de même couleur seront face à face.</p>${dessin(patron(q.c, { couleurs: Object.fromEntries(Object.entries(faces).map(([k, f]) => [k, coul[f]])) }))}`; }
    return '<p><b>Non.</b> Quand je plie, deux carrés arrivent au même endroit : il manque une face, le cube ne se ferme pas.</p>';
  }
  if (q.type === 'opposee') { const faces = plier(q.c); return `<p>Je plie dans ma tête. Astuce : dans une rangée de 3 carrés, le 1<sup>er</sup> et le 3<sup>e</sup> seront face à face. Les faces de même couleur se retrouvent face à face : en face de l'étoile, il y a la lettre <b>${q.bonne}</b>.</p>${dessin(patron(q.c, { etiquettes: { ...q.lettres, [q.etoile]: '★' }, couleurs: Object.fromEntries(Object.entries(faces).map(([k, f]) => [k, COUL[f]])) }))}`; }
  const pq = q.sortes.map((s, i) => `${'ABC'[i]} : ${s === 'bon' ? 'les faces qui seront face à face ont la même taille, tout se ferme' : s === 'rabat' ? 'les rabats sont trop petits pour fermer le dessus et le dessous' : 'la bande a 3 grandes faces au lieu de 2 grandes et 2 petites'}`).join(' ; ');
  return `<p>${pq}. Le bon développement est <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
