// P2 · Grandeurs et mesures · « Longueur, largeur, hauteur : comparer »
// (référentiel FWB, 2e primaire, bloc 2.1, p. 39 : longueur, largeur, épaisseur, profondeur, hauteur, contour ;
// comparer deux objets (court/long, léger/lourd, vide/plein) ; classer selon la masse ; comparer à une référence).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { rubans, balance, verres } from '../../dessins-mesures.js';
import { estJuste, dessin, situation } from './commun.js';

export { estJuste };
export const SANS_PROBLEME = true; // des situations de la vie à la place
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Les mots, le plus long, la balance', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Ranger, les verres, deux pesées', emoji: '1f680' },
  { nom: 'Défi', detail: 'Rubans décalés, trois paquets : le plus lourd, le plus léger', emoji: '1f3c6' },
];
const L = ['A', 'B', 'C'];
const MOTS = [
  ['De bas en haut, une armoire a une grande…', 'hauteur', 'La hauteur se mesure de bas en haut.'],
  ['Le côté le plus long d\'une table, c\'est sa…', 'longueur', 'La longueur, c\'est le côté le plus long.'],
  ['Le côté le plus court du dessus d\'une table, c\'est sa…', 'largeur', 'La largeur, c\'est l\'autre côté, plus court que la longueur.'],
  ['Un dictionnaire est gros, une feuille est fine : on compare leur…', 'épaisseur', 'L\'épaisseur dit si un objet est fin ou épais.'],
  ['De devant jusqu\'au fond d\'un tiroir, c\'est sa…', 'profondeur', 'La profondeur se mesure de devant jusqu\'au fond.'],
  ['Une girafe est très grande : on parle de sa…', 'hauteur', 'De ses pieds à sa tête, de bas en haut : la hauteur.'],
  ['Une piscine de 25 m dans le sens où l\'on nage : c\'est sa…', 'longueur', 'Le sens le plus long de la piscine : sa longueur.'],
  ['On mesure si le lac est profond, jusqu\'au fond de l\'eau : c\'est sa…', 'profondeur', 'Jusqu\'au fond : la profondeur.'],
];
const LOURDS = [['une plume', 'un livre'], ['une feuille de papier', 'un cartable rempli'], ['une cerise', 'une pastèque'], ['un crayon', 'une chaise'], ['une fourmi', 'un chat'], ['un ballon de baudruche', 'une boule de pétanque'], ['une gomme', 'une brique'], ['un mouchoir', 'un dictionnaire']];
const COMPAR = [
  ['Pour comparer la longueur de deux crayons, je les pose…', ['côte à côte, au même point de départ', 'n\'importe comment', 'l\'un sur l\'autre en croix'], 'côte à côte, au même point de départ', 'Côte à côte et au même départ : celui qui dépasse est le plus long.'],
  ['Pour savoir quel paquet est le plus lourd, sans balance, je…', ['soupèse un paquet dans chaque main', 'regarde lequel est le plus grand', 'compte les couleurs'], 'soupèse un paquet dans chaque main', 'Je soupèse : un objet dans chaque main. Un gros objet n\'est pas toujours lourd.'],
  ['Sur une balance à plateaux, le plateau le plus lourd…', ['descend', 'monte', 'ne bouge pas'], 'descend', 'Le côté le plus lourd descend ; le plus léger monte.'],
  ['Un gros ballon et une petite pierre : le plus lourd est…', ['on ne peut pas savoir sans soupeser', 'toujours le ballon, car il est gros', 'toujours la pierre'], 'on ne peut pas savoir sans soupeser', 'La taille ne dit pas la masse : il faut soupeser ou peser.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['mot', 'long', 'balance', 'mot', 'lourd'], ['ranger', 'verres', 'comment', 'mot', 'trois'], ['decale', 'trois', 'ranger', 'comment', 'verres']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'mot') { const [q, bonne, pq] = choisir(rnd, MOTS); return situation({ id: `m-${q}`, question: q, choix: melanger([bonne, ...melanger(['longueur', 'largeur', 'hauteur', 'épaisseur', 'profondeur'].filter((x) => x !== bonne), rnd).slice(0, 2)], rnd), bonne, pourquoi: pq }); }
    if (type === 'comment') { const [question, choix, bonne, pourquoi] = choisir(rnd, COMPAR); return situation({ id: `c-${question}`, question, choix: melanger(choix, rnd), bonne, pourquoi }); }
    if (type === 'lourd') { const [a, b] = choisir(rnd, LOURDS), leger = rnd() < 0.4, M = (x) => x[0].toUpperCase() + x.slice(1); return situation({ id: `l-${a}-${leger}`, question: `Qu'est-ce qui est le plus ${leger ? 'léger' : 'lourd'} : ${a} ou ${b} ?`, choix: melanger([M(a), M(b)], rnd), bonne: M(leger ? a : b), pourquoi: `${M(b)} pèse bien plus que ${a}.` }); }
    if (type === 'long' || type === 'decale') {
      const k = type === 'long' ? 2 + (niveau > 0 ? 1 : 0) : 3, s = new Set(); while (s.size < k) s.add(entre(rnd, 3, 11));
      const t = [...s]; if (t.some((x, i) => t.some((y, j) => i !== j && Math.abs(x - y) < 3))) return null;
      const court = rnd() < 0.4, x = type === 'decale' ? t.map((v) => (v === Math.max(...t) ? 0 : entre(rnd, 1, 4))) : t.map(() => 0);
      if (type === 'decale') { const fin = t.map((v, i) => v + x[i]); if (fin.indexOf(Math.max(...fin)) === t.indexOf(Math.max(...t))) return null; }
      return { type, t, court, id: `${type}-${t.join('.')}-${x.join('.')}-${court}`, enonce: `Quel ruban est le plus ${court ? 'court' : 'long'} ?${type === 'decale' ? ' Attention : ils ne partent pas du même endroit.' : ''}${dessin(rubans(t.map((v, i) => ({ l: v, x: x[i] }))))}`, choix: L.slice(0, k), bonne: L[t.indexOf(court ? Math.min(...t) : Math.max(...t))] };
    }
    if (type === 'ranger') {
      const s = new Set(); while (s.size < 3) s.add(entre(rnd, 3, 11)); const t = [...s];
      if (t.some((x, i) => t.some((y, j) => i !== j && Math.abs(x - y) < 2))) return null;
      const ordre = [0, 1, 2].sort((i, j) => t[i] - t[j]).map((i) => L[i]).join(', '), autres = new Set();
      while (autres.size < 2) { const m = melanger([...L], rnd).join(', '); if (m !== ordre) autres.add(m); }
      return { type, t, id: `r-${t.join('.')}`, enonce: `Range les rubans du plus court au plus long.${dessin(rubans(t.map((v) => ({ l: v }))))}`, choix: melanger([ordre, ...autres], rnd), bonne: ordre };
    }
    if (type === 'balance') { const [g, d] = melanger(['rouge', 'bleu', 'vert', 'orange'], rnd).slice(0, 2), p = choisir(rnd, ['g', 'd']), leger = rnd() < 0.4; return { type, g, d, p, leger, id: `b-${g}-${d}-${p}-${leger}`, enonce: `Quel paquet est le plus ${leger ? 'léger' : 'lourd'} ?${dessin(balance(g, d, p))}`, choix: [`Le paquet ${g}`, `Le paquet ${d}`], bonne: `Le paquet ${(p === 'g') !== leger ? g : d}` }; }
    if (type === 'verres') { const k = niveau === 1 ? 2 : 3, s = new Set(); while (s.size < k) s.add(entre(rnd, 2, 9)); const t = [...s], moins = rnd() < 0.4; if (t.some((x, i) => t.some((y, j) => i !== j && Math.abs(x - y) < 2))) return null; return { type, t, moins, id: `v-${t.join('.')}-${moins}`, enonce: `Les verres sont pareils. Quel verre est le ${moins ? 'moins' : 'plus'} rempli ?${dessin(verres(t))}`, choix: L.slice(0, k), bonne: L[t.indexOf(moins ? Math.min(...t) : Math.max(...t))] }; }
    // trois : deux pesées pour ranger trois paquets
    const [a, b, c] = melanger(['rouge', 'bleu', 'vert', 'orange'], rnd).slice(0, 3);
    const leger = rnd() < 0.5; return { type: 'trois', a, b, c, leger, id: `t-${a}-${b}-${c}-${leger}`, enonce: `Deux pesées : le paquet ${a} est plus lourd que le paquet ${b} ; le paquet ${b} est plus lourd que le paquet ${c}. Quel paquet est le plus ${leger ? 'léger' : 'lourd'} ?${dessin(balance(a, b, 'g'), balance(b, c, 'g'))}`, choix: [a, b, c].sort().map((x) => `Le paquet ${x}`), bonne: `Le paquet ${leger ? c : a}` };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'long' || q.type === 'decale') return `<p>${q.type === 'long' ? 'Les rubans partent du même endroit : je regarde celui qui dépasse.' : 'Je remets les rubans au même départ, puis je compare.'} Le ruban le plus ${q.court ? 'court' : 'long'} est <b>${q.bonne}</b>.</p>${dessin(rubans(q.t.map((v) => ({ l: v }))))}`;
  if (q.type === 'ranger') return `<p>Du plus court au plus long : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'balance') return `<p>Le plateau qui descend porte le paquet le plus lourd (${q.p === 'g' ? q.g : q.d}) ; celui qui monte, le plus léger. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'verres') return `<p>Les verres sont pareils : je regarde jusqu'où monte l'eau. Réponse : <b>${q.bonne}</b>.</p>`;
  return `<p>${q.a} est plus lourd que ${q.b}, et ${q.b} est plus lourd que ${q.c}. Du plus lourd au plus léger : ${q.a}, puis ${q.b}, puis ${q.c}. Le plus ${q.leger === false ? 'lourd' : 'léger'} est le paquet <b>${q.leger === false ? q.a : q.c}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
