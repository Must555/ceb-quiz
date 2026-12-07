// P2 · Géométrie · « Tracer à la latte ; axes de symétrie »
// (référentiel FWB, 2e primaire, bloc 1.2, p. 37-38 : tracer une ligne droite passant par un ou deux points ; tracer
// un carré, un rectangle sur papier pointé ; reconnaitre une figure symétrique ; trouver un axe de symétrie par pliage).
import { choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { formeAxe, papierPointe, AXE_OK, SYMETRIQUES, NON_SYM } from '../../dessins-p2.js';
import { estJuste, dessin, choixDessin, situation } from './commun.js';

export { estJuste };
export const SANS_PROBLEME = true; // des situations de pliage et de tracé à la place
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Tracer droit, figures symétriques', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Est-ce un axe de symétrie ?', emoji: '1f680' },
  { nom: 'Défi', detail: 'Le 4e sommet sur papier pointé, les pièges', emoji: '1f3c6' },
];
const COUL = ['#7fb8f0', '#f6c445', '#9bd88f', '#f3a3a3'];
const NOMF = { rectangle: 'ce rectangle', carre: 'ce carré', triangle: 'ce triangle', disque: 'ce disque', maison: 'cette maison', coeur: 'ce cœur', drapeau: 'ce drapeau', fleche: 'cette flèche' };
const LATTE = [
  ['Pour tracer un trait qui passe par deux points, je pose la latte…', 'contre les deux points', ['contre un seul point', 'n\'importe où'], 'Je pose la latte contre les deux points, je la tiens bien, et je trace.'],
  ['Ma latte a glissé pendant que je traçais. Mon trait est…', 'pas droit', ['bien droit', 'plus long'], 'Si la latte bouge, le trait n\'est pas droit : je la tiens bien avec l\'autre main.'],
  ['Par deux points, combien de traits bien droits différents puis-je tracer ?', '1', ['2', 'beaucoup'], 'Par deux points, il ne passe qu\'une seule droite.'],
  ['Par un seul point, combien de traits bien droits puis-je tracer ?', 'beaucoup', ['1', '2'], 'Par un seul point, je peux faire passer des traits dans toutes les directions.'],
  ['Pour tracer un carré sur du papier pointé, combien de sommets est-ce que je relie ?', '4', ['3', '6'], 'Le carré a 4 sommets : je les relie avec la latte.'],
  ['Deux moitiés qui « se superposent », c\'est-à-dire…', 'elles tombent exactement l\'une sur l\'autre', ['elles ont la même couleur', 'elles sont l\'une à côté de l\'autre'], 'Se superposer, c\'est tomber exactement l\'une sur l\'autre quand on plie.'],
  ['Je plie une feuille en deux et je découpe une forme sur le pli. Ouverte, la forme est…', 'symétrique', ['coupée en morceaux', 'toujours un carré'], 'Le pli devient l\'axe de symétrie : les deux moitiés sont pareilles.'],
];
// Rectangles (et carrés) sur papier pointé : 3 sommets donnés dans l'ordre, le 4e à trouver parmi A, B, C.
const RECTS = [[[1, 1], [4, 1], [4, 3], [1, 3]], [[0, 0], [3, 0], [3, 3], [0, 3]], [[1, 0], [5, 0], [5, 2], [1, 2]], [[0, 1], [2, 1], [2, 3], [0, 3]], [[2, 0], [5, 0], [5, 3], [2, 3]], [[0, 0], [5, 0], [5, 2], [0, 2]]];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['latte', 'sym', 'sym', 'latte'], ['axe', 'axe', 'sym', 'latte'], ['sommet', 'axe', 'piege', 'sommet']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), couleur = choisir(rnd, COUL);
    if (type === 'latte') { const [question, bonne, autres, pourquoi] = choisir(rnd, LATTE); return situation({ id: `l-${question}`, question, choix: melanger([bonne, ...autres], rnd), bonne, pourquoi }); }
    if (type === 'sym') {
      const s = choisir(rnd, SYMETRIQUES), autres = melanger([...NON_SYM], rnd).slice(0, 2);
      const choix = melanger([choixDessin(s, formeAxe(s, null, couleur)), ...autres.map((n) => choixDessin(n, formeAxe(n, null, couleur)))], rnd);
      return { type, s, id: `s-${s}-${autres.join('.')}-${choix.map((c) => c.v).join('')}`, enonce: 'Touche la figure <b>symétrique</b> : si on la plie en deux, les deux moitiés se superposent.', choix, bonne: s, bonneTexte: NOMF[s].replace(/^ce(tte)? /, (m) => (m === 'cette ' ? 'la ' : 'le ')) };
    }
    if (type === 'axe' || type === 'piege') {
      // piege : un trait qui coupe en deux parts de même taille sans être un axe (diagonale du rectangle) ou un vrai axe du carré.
      const f = type === 'piege' ? choisir(rnd, ['rectangle', 'carre', 'disque']) : choisir(rnd, Object.keys(AXE_OK));
      const axes = type === 'piege' ? ['d'] : { rectangle: 'vhxd', carre: 'vhxd', triangle: 'vhx', disque: 'vhxd', maison: 'vhx', coeur: 'vhx', drapeau: 'hv', fleche: 'hv' }[f].split('');
      const a = choisir(rnd, axes), ok = AXE_OK[f].includes(a);
      return { type: 'axe', f, a, ok, piege: type === 'piege', id: `a-${f}-${a}`, enonce: `Le trait rouge est-il un axe de symétrie de ${NOMF[f]} ?${dessin(formeAxe(f, a, couleur))}`, choix: ['Oui', 'Non'], bonne: ok ? 'Oui' : 'Non' };
    }
    // sommet : le 4e sommet du rectangle
    const r = choisir(rnd, RECTS), k = choisir(rnd, [0, 1, 2, 3]), vrai = r[k], donnes = [1, 2, 3].map((d) => r[(k + d) % 4]);
    // Leurres : d'autres points du papier, hors du rectangle, bien séparés (au moins 2 pas) les uns des autres.
    const dist = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);
    const surBord = ([i, j]) => donnes.some((p, m) => m < 2 && ((p[0] === donnes[m + 1][0] && i === p[0] && j >= Math.min(p[1], donnes[m + 1][1]) && j <= Math.max(p[1], donnes[m + 1][1])) || (p[1] === donnes[m + 1][1] && j === p[1] && i >= Math.min(p[0], donnes[m + 1][0]) && i <= Math.max(p[0], donnes[m + 1][0]))));
    const faux = [];
    for (const p of melanger(Array.from({ length: 24 }, (_, n) => [n % 6, Math.floor(n / 6)]), rnd)) if (!surBord(p) && dist(p, vrai) >= 2 && faux.every((f) => dist(f, p) >= 2) && dist(p, vrai) <= 4) faux.push(p);
    if (faux.length < 2) return null;
    const pts = melanger([vrai, ...faux.slice(0, 2)], rnd), lettres = ['A', 'B', 'C'], cand = Object.fromEntries(pts.map((p, i) => [lettres[i], p]));
    const bonne = lettres[pts.indexOf(vrai)], carre = Math.abs(r[1][0] - r[0][0]) === Math.abs(r[2][1] - r[1][1]);
    return { type: 'sommet', r, k, carre, id: `p-${r.flat().join('')}-${k}-${pts.flat().join('')}`, enonce: `On trace ${carre ? 'un carré' : 'un rectangle'} sur du papier pointé. 3 sommets sont déjà reliés. Quel point est le 4e sommet ?${dessin(papierPointe(6, 4, donnes, cand))}`, choix: lettres, bonne };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'sym') return `<p>Si je plie ${q.bonneTexte} par le milieu, les deux moitiés se superposent : la figure est <b>symétrique</b>. Les autres figures ont deux moitiés différentes.</p>`;
  if (q.type === 'axe') {
    if (q.ok) return `<p>Si je plie ${NOMF[q.f]} le long du trait, les deux moitiés tombent exactement l'une sur l'autre : <b>oui</b>, c'est un axe de symétrie.</p>`;
    return `<p>Si je plie le long du trait, les deux parts ne tombent pas l'une sur l'autre${q.a === 'd' ? ' (même si elles ont la même taille)' : ''} : <b>non</b>, ce n'est pas un axe de symétrie.</p>`;
  }
  return `<p>${q.carre ? 'Le carré' : 'Le rectangle'} a 4 angles droits : le 4e sommet est en face, sur la même ligne qu'un sommet et la même colonne que l'autre. C'est le point <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
