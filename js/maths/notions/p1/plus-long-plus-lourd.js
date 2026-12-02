// P1 · Grandeurs et mesures · « Plus long, plus lourd, plus court : comparer »
// (référentiel FWB, 1re primaire, bloc 2.1, p. 28 : comparer des longueurs, des masses, des capacités à une référence
// (plus, moins, aussi) ; classer des personnes selon leur taille ou des objets selon leur longueur ; juxtaposer).
import { entre, choisir, melanger, sansDoublon } from '../../outils.js';
import { deuxPrenoms, prenom, il } from '../../contextes.js';
import { rubans, balance, verres, NOMS_COULEURS } from '../../dessins-mesures.js';
import { OBJETS } from '../../dessins.js';
import { estJuste, dessin, situation } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Deux rubans, une balance', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Trois rubans, ranger, les verres', emoji: '1f680' },
  { nom: 'Défi', detail: 'Rubans décalés, aussi long, qui est le plus grand ?', emoji: '1f3c6' },
];

const LETTRES = ['A', 'B', 'C'];
const le = (o) => `${OBJETS[o].f ? 'la' : /^[aeiouœé]/.test(OBJETS[o].s) ? "l'" : 'le'}${/^[aeiouœé]/.test(OBJETS[o].s) ? '' : ' '}${OBJETS[o].s}`;
// Paires d'objets dont la masse ne fait pas de doute.
const LOURDS = [['une plume', 'un livre'], ['une feuille de papier', 'un cartable rempli'], ['une souris', 'un éléphant'], ['une cerise', 'une pastèque'], ['un vélo', 'une voiture'], ['un crayon', 'une chaise'], ['une fourmi', 'un chat'], ['un ballon de baudruche', 'une boule de bowling']];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['long', 'long', 'balance', 'reel', 'probleme'], ['long', 'ranger', 'verres', 'balance', 'probleme'], ['decale', 'ranger', 'aussi', 'balance', 'verres', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisir(rnd, types);
    if (type === 'long' || type === 'decale') {
      const k = niveau === 0 ? 2 : 3, ecart = niveau === 0 ? 3 : 1;
      const l = new Set(); while (l.size < k) l.add(entre(rnd, 3, 11));
      const t = [...l];
      if (Math.max(...t) - Math.min(...t) < ecart || t.some((x, i) => t.some((y, j) => i !== j && Math.abs(x - y) < ecart))) return null;
      const court = rnd() < 0.4, bon = t.indexOf(court ? Math.min(...t) : Math.max(...t));
      // Décalés : le ruban le plus long ne finit pas le plus à droite.
      const x = type === 'decale' ? t.map((v) => (v === Math.max(...t) ? 0 : entre(rnd, 1, 4))) : t.map(() => 0);
      if (type === 'decale') { const fin = t.map((v, i) => v + x[i]); if (fin.indexOf(Math.max(...fin)) === t.indexOf(Math.max(...t))) return null; }
      return { type, t, x, court, id: `${type}-${t.join('.')}-${x.join('.')}-${court ? 'c' : 'l'}`, enonce: `Quel ruban est le plus ${court ? 'court' : 'long'} ?${type === 'decale' ? ' Attention : ils ne partent pas du même endroit.' : ''}${dessin(rubans(t.map((v, i) => ({ l: v, x: x[i] }))))}`, choix: LETTRES.slice(0, k), bonne: LETTRES[bon] };
    }
    if (type === 'aussi') {
      const a = entre(rnd, 4, 10), b = rnd() < 0.5 ? a : a + choisir(rnd, [-1, 1]), xb = entre(rnd, 0, 3);
      return { type, t: [a, b], x: [0, xb], id: `au-${a}-${b}-${xb}`, enonce: `Compare les rubans A et B.${dessin(rubans([{ l: a, x: 0 }, { l: b, x: xb }]))}`, choix: ['A est plus long', 'B est plus long', 'Ils sont aussi longs'], bonne: a === b ? 'Ils sont aussi longs' : a > b ? 'A est plus long' : 'B est plus long' };
    }
    if (type === 'ranger') {
      const l = new Set(); while (l.size < 3) l.add(entre(rnd, 3, 11));
      const t = [...l];
      if (t.some((x, i) => t.some((y, j) => i !== j && Math.abs(x - y) < 2))) return null;
      const ordre = [0, 1, 2].sort((i, j) => t[i] - t[j]).map((i) => LETTRES[i]).join(', ');
      const autres = new Set(); while (autres.size < 2) { const m = melanger(['A', 'B', 'C'], rnd).join(', '); if (m !== ordre) autres.add(m); }
      return { type, t, id: `r-${t.join('.')}`, enonce: `Range les rubans du plus court au plus long.${dessin(rubans(t.map((v) => ({ l: v }))))}`, choix: melanger([ordre, ...autres], rnd), bonne: ordre };
    }
    if (type === 'balance') {
      const [g, d] = melanger(['pomme', 'livre', 'ballon', 'cadeau', 'carotte', 'oeuf', 'champignon'], rnd).slice(0, 2);
      const p = niveau === 2 ? choisir(rnd, ['g', 'd', '=']) : choisir(rnd, ['g', 'd']);
      const leger = niveau > 0 && rnd() < 0.4;
      const choix = [le(g), le(d), ...(niveau === 2 ? ['Les deux pèsent autant'] : [])].map((x) => x[0].toUpperCase() + x.slice(1));
      const bonne = p === '=' ? 'Les deux pèsent autant' : choix[(p === 'g') !== leger ? 0 : 1];
      return { type, g, d, p, leger, id: `b-${g}-${d}-${p}-${leger}`, enonce: `Quel objet est le plus ${leger ? 'léger' : 'lourd'} ?${dessin(balance(g, d, p))}`, choix, bonne };
    }
    if (type === 'verres') {
      const k = niveau === 1 ? 2 : 3;
      const n = new Set(); while (n.size < k) n.add(entre(rnd, 2, 9));
      const t = [...n], moins = rnd() < 0.4;
      if (t.some((x, i) => t.some((y, j) => i !== j && Math.abs(x - y) < 2))) return null;
      return { type, t, moins, id: `v-${t.join('.')}-${moins}`, enonce: `Les verres sont pareils. Quel verre contient le ${moins ? 'moins' : 'plus'} d'eau ?${dessin(verres(t))}`, choix: LETTRES.slice(0, k), bonne: LETTRES[t.indexOf(moins ? Math.min(...t) : Math.max(...t))] };
    }
    if (type === 'reel') {
      const [a, b] = choisir(rnd, LOURDS), leger = rnd() < 0.4;
      const choix = melanger([a, b], rnd).map((x) => x[0].toUpperCase() + x.slice(1));
      return situation({ id: `re-${a}-${leger}`, question: `Qu'est-ce qui est le plus ${leger ? 'léger' : 'lourd'} : ${a} ou ${b} ?`, choix, bonne: (leger ? a : b)[0].toUpperCase() + (leger ? a : b).slice(1), pourquoi: `${b[0].toUpperCase() + b.slice(1)} est bien plus lourd que ${a} : ${leger ? `${a} est le plus léger` : `${b} est le plus lourd`}.` });
    }
    // Problèmes : classer des personnes selon leur taille.
    if (niveau === 0) {
      const [x, y] = deuxPrenoms(rnd);
      return situation({ id: `pb-dos-${x}-${y}`, histoire: `${x} et ${y} se mettent dos à dos. La tête de ${x} dépasse.`, question: 'Qui est le plus grand ?', choix: [x, y], bonne: x, pourquoi: `Dos à dos, on part du même endroit (le sol). La tête de ${x} dépasse : ${x} est ${il(x) === 'elle' ? 'la plus grande' : 'le plus grand'}.` });
    }
    const [x, y] = deuxPrenoms(rnd);
    let z; do { z = prenom(rnd); } while (z === x || z === y);
    const petit = niveau === 2 && rnd() < 0.5;
    return situation({ id: `pb-3-${x}-${y}-${z}-${petit}`, histoire: `${x} est plus ${il(x) === 'elle' ? 'grande' : 'grand'} que ${y}. ${y} est plus ${il(y) === 'elle' ? 'grande' : 'grand'} que ${z}.`, question: `Qui est le plus ${petit ? 'petit' : 'grand'} des trois ?`, choix: melanger([x, y, z], rnd), bonne: petit ? z : x, pourquoi: `Je range du plus grand au plus petit : ${x}, ${y}, ${z}. Le plus ${petit ? 'petit' : 'grand'}, c'est ${petit ? z : x}.` });
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'long' || q.type === 'decale' || q.type === 'aussi') {
    const align = rubans(q.t.map((v) => ({ l: v })));
    return `<p>${q.type === 'long' ? 'Les rubans partent du même endroit : je regarde celui qui dépasse.' : 'Je remets les rubans au même départ, puis je compare.'} ${q.type === 'aussi' ? `Bonne réponse : <b>${q.bonne}</b>.` : `Le ruban le plus ${q.court ? 'court' : 'long'} est <b>${q.bonne}</b> (${NOMS_COULEURS[LETTRES.indexOf(q.bonne)]}).`}</p>${dessin(align)}`;
  }
  if (q.type === 'ranger') return `<p>Le plus court d'abord, puis le suivant, puis le plus long : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'balance') return `<p>${q.p === '=' ? 'La balance est droite : les deux objets <b>pèsent autant</b>.' : `Le plateau qui descend porte l'objet le plus lourd : ${q.p === 'g' ? le(q.g) : le(q.d)}. Le plateau qui monte porte le plus léger : ${q.p === 'g' ? le(q.d) : le(q.g)}.`}</p>`;
  return `<p>Les verres sont pareils : je regarde où l'eau monte. Le verre <b>${q.bonne}</b> contient le ${q.moins ? 'moins' : 'plus'} d'eau.</p>`;
}

export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
