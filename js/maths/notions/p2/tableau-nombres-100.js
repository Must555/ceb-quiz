// P2 · Nombres et calculs · « Le tableau des nombres jusqu'à 100 »
// (référentiel FWB, 2e primaire, bloc 3.1, p. 44 : comparer, ordonner, placer des nombres jusqu'à 100 dans un tableau
// numérique ; compléter des portions de tableau numérique).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { estJuste, dessin, situation, tableau } from './commun.js';

export { estJuste };
export const SANS_PROBLEME = true; // les questions sont des déplacements dans le tableau
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'La case cachée, juste avant, juste après', emoji: '1f331' },
  { nom: 'Entrainement', detail: '10 de plus, 10 de moins', emoji: '1f680' },
  { nom: 'Défi', detail: 'Des déplacements, la case qui suit', emoji: '1f3c6' },
];
const REGLES = [
  ['Dans le tableau, quand je vais d\'une case vers la droite, j\'ajoute…', ['1', '10', '2'], '1', 'Vers la droite, le chiffre des unités augmente de 1 : + 1.'],
  ['Dans le tableau, quand je descends d\'une case, j\'ajoute…', ['10', '1', '100'], '10', 'Une ligne plus bas, le chiffre des dizaines augmente : + 10.'],
  ['Dans la colonne de 7, tous les nombres finissent par…', ['7', '0', '1'], '7', 'Dans une colonne, tous les nombres ont le même chiffre des unités : 7, 17, 27, 37…'],
  ['Combien de cases y a-t-il dans chaque ligne du tableau ?', ['10', '9', '100'], '10', 'Chaque ligne a 10 cases : de 1 à 10, de 11 à 20…'],
  ['Quel nombre est tout en bas à droite du tableau de 1 à 100 ?', ['100', '99', '90'], '100', 'La dernière ligne va de 91 à 100 : 100 est tout en bas à droite.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['cache', 'apres', 'cache', 'regle'], ['dix', 'cache', 'apres', 'regle'], ['trajet', 'dix', 'cache', 'bord']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'cache') { // un morceau de 3 lignes et 3 colonnes ; une case cachée
      const l = entre(rnd, 0, 7), c = entre(rnd, 0, 7), dl = entre(rnd, 0, 2), dc = niveau === 0 ? 1 : entre(rnd, 0, 2), v = (l + dl) * 10 + c + dc + 1;
      const vides = niveau === 2 ? [l * 10 + c + 1, (l + 2) * 10 + c + 3].filter((x) => x !== v) : [];
      return { type, v, dl, dc, vides, id: `c-${l}-${c}-${dl}-${dc}-${niveau === 2}`, enonce: `Quel nombre est caché ?${dessin(tableau(l, l + 2, c, c + 2, { cache: [v], vides }))}`, saisie: true, bonne: String(v) };
    }
    if (type === 'apres') {
      const n = entre(rnd, 11, 99), apres = rnd() < 0.5;
      return { type, n, apres, id: `a-${n}-${apres}`, enonce: `Quel nombre vient juste ${apres ? 'après' : 'avant'} ${grand(String(n))} ?`, saisie: true, bonne: String(apres ? n + 1 : n - 1) };
    }
    if (type === 'dix') {
      const n = entre(rnd, 11, 89), plus = rnd() < 0.5, mot = plus ? 'juste en dessous de' : 'juste au-dessus de';
      if (!plus && n < 11) return null;
      return { type, n, plus, id: `x-${n}-${plus}`, enonce: `Dans le tableau des nombres, quel nombre est ${mot} <b>${n}</b> ?${dessin(tableau(Math.floor((n - 1) / 10) - (plus ? 0 : 1), Math.floor((n - 1) / 10) + (plus ? 1 : 0), (n - 1) % 10, (n - 1) % 10, { cache: [plus ? n + 10 : n - 10], marque: [n] }))}`, saisie: true, bonne: String(plus ? n + 10 : n - 10) };
    }
    if (type === 'regle') { const [question, choix, bonne, pourquoi] = choisir(rnd, REGLES); return situation({ id: `r-${question}`, question, choix, bonne, pourquoi }); }
    if (type === 'bord') { // la case qui suit, en fin de ligne
      const d = entre(rnd, 2, 8), n = d * 10 + 9 + (rnd() < 0.5 ? 1 : 0);
      return { type, n, id: `o-${n}`, enonce: `Quel nombre vient juste après ${grand(String(n))} ? (Attention : on change peut-être de ligne.)`, saisie: true, bonne: String(n + 1), apres: true };
    }
    // trajet : descendre / monter de quelques lignes, puis aller à droite / à gauche
    const n = entre(rnd, 12, 59), bas = entre(rnd, 1, 3), dr = entre(rnd, 1, 3) * (rnd() < 0.5 ? 1 : -1), c = (n - 1) % 10;
    if (c + dr < 0 || c + dr > 9) return null;
    const r = n + 10 * bas + dr;
    return { type: 'trajet', n, bas, dr, id: `t-${n}-${bas}-${dr}`, enonce: `Je pars de <b>${n}</b>. Je descends de ${bas} ligne${bas > 1 ? 's' : ''}, puis je me déplace de ${Math.abs(dr)} case${Math.abs(dr) > 1 ? 's' : ''} vers la ${dr > 0 ? 'droite' : 'gauche'}. Sur quel nombre est-ce que j'arrive ?`, saisie: true, bonne: String(r) };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'cache') { const v = q.v, voisins = [[q.dc > 0, v - 1, `À gauche, il y a ${v - 1}. Vers la droite, j'ajoute 1 : ${v - 1} + 1 = <b>${v}</b>.`], [q.dl > 0, v - 10, `Au-dessus, il y a ${v - 10}. Vers le bas, j'ajoute 10 : ${v - 10} + 10 = <b>${v}</b>.`], [q.dc < 2, v + 1, `À droite, il y a ${v + 1}. Vers la gauche, j'enlève 1 : ${v + 1} − 1 = <b>${v}</b>.`], [q.dl < 2, v + 10, `En dessous, il y a ${v + 10}. Vers le haut, j'enlève 10 : ${v + 10} − 10 = <b>${v}</b>.`]].find(([ok, n]) => ok && !(q.vides ?? []).includes(n)); return `<p>${voisins ? voisins[2] : `La case cachée est <b>${v}</b>.`}</p>`; }
  if (q.type === 'apres' || q.type === 'bord') return `<p>${q.apres ? `Juste après, c'est 1 de plus : ${q.n} + 1 = <b>${q.n + 1}</b>.${q.n % 10 === 9 ? ' On passe à la dizaine suivante.' : ''}${q.n % 10 === 0 ? ' Le nombre suivant commence une nouvelle ligne.' : ''}` : `Juste avant, c'est 1 de moins : ${q.n} − 1 = <b>${q.n - 1}</b>.`}</p>`;
  if (q.type === 'dix') return `<p>${q.plus ? `Une ligne plus bas, c'est 10 de plus : ${q.n} + 10 = <b>${q.n + 10}</b>` : `Une ligne plus haut, c'est 10 de moins : ${q.n} − 10 = <b>${q.n - 10}</b>`}. Le chiffre des unités ne change pas.</p>`;
  return `<p>Descendre de ${q.bas} ligne${q.bas > 1 ? 's' : ''} : + ${10 * q.bas} → ${q.n + 10 * q.bas}. Puis ${q.dr > 0 ? `+ ${q.dr}` : `− ${-q.dr}`} : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
