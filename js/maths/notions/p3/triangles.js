// P3 · Géométrie · « Les triangles : rectangle, isocèle, équilatéral »
// (référentiel FWB, 3e primaire, bloc 1.2, p. 49-51 : identifier les triangles rectangles, isocèles et équilatéraux, leurs
// côtés, sommets, angles droits, côtés de même longueur ; angle droit (pliage, équerre) ; comparer deux triangles ;
// tracer sur papier tramé — sauf l'équilatéral — et tracer un triangle dans un carré ou un rectangle).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { polygone4, forme } from '../../dessins-geo4.js';
import { dessin, situation, estJuste } from '../p4/geo.js';
import { papierPointe } from '../../dessins-p2.js';

export { estJuste };
export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Reconnaitre les trois triangles', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Avec les mesures des côtés', emoji: '1f680' },
  { nom: 'Défi', detail: 'Vrai ou faux, l\'intrus', emoji: '1f3c6' },
];
// Propositions qui s'excluent (un équilatéral est aussi isocèle : on classe d'après le nombre de côtés égaux).
const MES = ['3 côtés égaux : équilatéral', '2 côtés égaux seulement : isocèle', 'aucun côté égal'];
const NOMS = { rectangle: 'un triangle rectangle', isocele: 'un triangle isocèle', equilateral: 'un triangle équilatéral', aucun: 'aucun de ces noms' };
// Dessin : sorte → points et codage (angle droit, petits traits des côtés égaux), tourné de rot degrés.
function triangle(sorte, rnd) {
  const a = entre(rnd, 4, 6), b = entre(rnd, 2, 4) + (sorte === 'rectangle' && 0);
  const f = sorte === 'rectangle' ? forme('triangle-rectangle', { a, b: b === a ? b + 1 : b }) : sorte === 'isocele' ? forme('isocele', { a, b: a + 1 }) : sorte === 'equilateral' ? forme('equilateral', { a }) : forme('triangle', { a, b });
  return { pts: f.pts, ticks: f.ticks, droits: f.droits, rot: choisir(rnd, [0, 0, 30, 90, 150, 200, 270]) };
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['nom', 'nom', 'angle', 'dansRect'], ['mesures', 'nom', 'pointe', 'dansRect', 'mesures'], ['vrai', 'intrus', 'pointe', 'mesures', 'nom']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'nom') {
      const sorte = choisir(rnd, ['rectangle', 'isocele', 'equilateral', ...(niveau ? ['aucun'] : [])]), t = triangle(sorte, rnd);
      // Un équilatéral est aussi isocèle : jamais les deux noms dans les propositions.
      const choix = (sorte === 'equilateral' ? ['rectangle', 'equilateral', 'aucun'] : sorte === 'aucun' || niveau ? ['rectangle', 'isocele', 'aucun'] : ['rectangle', 'isocele', 'equilateral']).map((k) => NOMS[k]);
      return { type, sorte, id: `no-${sorte}-${t.pts.flat().join('.')}-${t.rot}`, enonce: `Quel est le nom de ce triangle ?${dessin(polygone4(t.pts, { ticks: t.ticks, droits: t.droits, rot: t.rot }))}`, choix, bonne: NOMS[sorte] };
    }
    if (type === 'pointe') { // tracer sur papier pointé : quel point donne un triangle rectangle (ou isocèle) ?
      const sorte = choisir(rnd, ['rectangle', 'isocele']), L = sorte === 'isocele' ? choisir(rnd, [2, 4]) : entre(rnd, 2, 4), x0 = entre(rnd, 0, 5 - L), y0 = 4;
      const A = [x0, y0], B = [x0 + L, y0], pts = [];
      for (let i = 0; i < 6; i++) for (let j = 0; j < y0; j++) pts.push([i, j]);
      const bons = pts.filter(([i, j]) => (sorte === 'rectangle' ? i === x0 || i === x0 + L : i === x0 + L / 2));
      const faux = pts.filter((P) => { const c = classer(A, B, P); return !c.rectangle && !c.isocele; });
      if (!bons.length || faux.length < 2) return null;
      // Points proposés bien séparés (au moins 2 intervalles entre eux) pour qu'on lise sans hésiter.
      const loin = (P, Q) => Math.max(Math.abs(P[0] - Q[0]), Math.abs(P[1] - Q[1])) >= 2, b = choisir(rnd, bons), f = [];
      for (const P of melanger(faux, rnd)) if (f.length < 2 && loin(P, b) && f.every((Q) => loin(P, Q))) f.push(P);
      if (f.length < 2) return null;
      const ordre = melanger([b, ...f], rnd), lettres = ['A', 'B', 'C'];
      const cand = Object.fromEntries(ordre.map((P, k) => [lettres[k], P])), bonne = lettres[ordre.indexOf(b)];
      return { type, sorte, b, A, B, id: `po-${sorte}-${A}-${B}-${ordre.flat().join('')}`, enonce: `On trace ${NOMS[sorte]} sur du papier pointé. Deux sommets sont déjà reliés. <b>Quel point peut être le 3e sommet ?</b>${dessin(papierPointe(6, 5, [A, B], cand))}`, choix: lettres, bonne };
    }
    if (type === 'dansRect') { // un triangle tracé dans un rectangle : sa base est un côté, son 3e sommet est sur le côté d'en face
      const L = entre(rnd, 3, 6), h = entre(rnd, 2, 3), x = L % 2 === 0 && rnd() < 0.4 ? L / 2 : entre(rnd, 0, L), c = classer([0, h], [L, h], [x, 0]);
      const sorte = c.rectangle && c.isocele ? null : c.rectangle ? 'rectangle' : c.isocele ? 'isocele' : 'aucun';
      // Isocèle seulement avec le sommet au-dessus du milieu (l'explication le dit) ; Découverte : rectangle ou isocèle.
      if (!sorte || (sorte === 'rectangle' && x !== 0 && x !== L) || (sorte === 'isocele' && 2 * x !== L) || (sorte === 'aucun' && (niveau === 0 || rnd() < 0.5))) return null;
      return { type, sorte, L, h, x, id: `dr-${L}-${h}-${x}`, enonce: `Ce triangle est tracé dans un rectangle : un côté du triangle est un côté du rectangle, et son 3e sommet est sur le côté d'en face. <b>Quel est son nom ?</b>${dessin(dansRect(L, h, x))}`, choix: ['rectangle', 'isocele', 'aucun'].map((k) => NOMS[k]), bonne: NOMS[sorte] };
    }
    if (type === 'mesures') {
      const sorte = choisir(rnd, ['isocele', 'equilateral', 'aucun']), c = entre(rnd, 3, 9);
      const cotes = sorte === 'equilateral' ? [c, c, c] : sorte === 'isocele' ? melanger([c, c, c + choisir(rnd, [-2, -1, 1, 2])], rnd) : [c, c + 1, c + 3];
      if (cotes.some((x) => x < 2) || 2 * Math.max(...cotes) >= cotes.reduce((x, y) => x + y, 0)) return null;
      return { type, sorte, cotes, id: `me-${cotes.join('-')}`, enonce: `Un triangle a des côtés de <b>${cotes.join(' cm, ')} cm</b>. <b>Que peux-tu dire de ses côtés ?</b>`, choix: MES, bonne: MES[{ equilateral: 0, isocele: 1, aucun: 2 }[sorte]] };
    }
    if (type === 'angle') {
      const [q, r, pq] = choisir(rnd, [['Combien d\'angles droits a un triangle rectangle ?', '1', 'Un triangle rectangle a un seul angle droit.'], ['Combien de côtés égaux a un triangle équilatéral ?', '3', 'Équilatéral : les trois côtés ont la même longueur.'], ['Combien de côtés égaux a un triangle isocèle (qui n\'est pas équilatéral) ?', '2', 'Isocèle : deux côtés de même longueur.'], ['Combien de sommets a un triangle ?', '3', 'Un triangle a 3 sommets et 3 côtés.'], ['Avec quel instrument vérifie-t-on un angle droit ?', 'l\'équerre', 'Le coin de l\'équerre est un angle droit.']]);
      return situation({ id: `an-${q}`, question: q, choix: r === 'l\'équerre' ? ['l\'équerre', 'la latte', 'le compas'] : ['1', '2', '3'], bonne: r, pourquoi: pq });
    }
    if (type === 'vrai') {
      const [q, r, pq] = choisir(rnd, [['Un triangle peut-il avoir deux angles droits ?', 'Non', 'Avec deux angles droits, les deux côtés ne se rejoindraient jamais : impossible.'], ['Un triangle équilatéral est-il aussi isocèle ?', 'Oui', 'Il a trois côtés égaux, donc il a bien (au moins) deux côtés égaux.'], ['Un triangle rectangle peut-il aussi être isocèle ?', 'Oui', 'Oui : un angle droit et deux côtés égaux, comme la moitié d\'un carré coupé par sa diagonale.'], ['Si je tourne un triangle rectangle, reste-t-il rectangle ?', 'Oui', 'L\'angle droit ne change pas quand on tourne la figure.']]);
      return situation({ id: `vr-${q}`, question: q, choix: ['Oui', 'Non'], bonne: r, pourquoi: pq });
    }
    // L'intrus : trois triangles d'une sorte, un d'une autre.
    const sorte = choisir(rnd, ['rectangle', 'equilateral']), autre = sorte === 'rectangle' ? 'isocele' : 'aucun', pos = entre(rnd, 0, 3);
    const figs = [0, 1, 2, 3].map((i) => triangle(i === pos ? autre : sorte, rnd));
    return { type, sorte, pos, id: `in-${sorte}-${pos}-${figs.map((t) => t.rot).join('')}`, enonce: `Quel triangle n'est pas ${NOMS[sorte].replace('un triangle ', '')} ?${dessin(`<span class="ex-cote">${figs.map((t, i) => `<span class="ex-lot"><b>${'ABCD'[i]}</b>${polygone4(t.pts, { ticks: t.ticks, droits: t.droits, rot: t.rot, L: 110, Hm: 90 })}</span>`).join('')}</span>`)}`, choix: ['A', 'B', 'C', 'D'], bonne: 'ABCD'[pos] };
  });
}

// Triangle ABP sur un quadrillage : angle droit (produit scalaire nul) ? deux côtés de même longueur ?
function classer(A, B, P) {
  const v = (U, V) => [V[0] - U[0], V[1] - U[1]], d = (u, w) => u[0] * w[0] + u[1] * w[1], l = (U, V) => d(v(U, V), v(U, V));
  if ((B[0] - A[0]) * (P[1] - A[1]) === (B[1] - A[1]) * (P[0] - A[0])) return { plat: true, rectangle: true, isocele: true }; // alignés : écarté
  const rectangle = d(v(A, B), v(A, P)) === 0 || d(v(B, A), v(B, P)) === 0 || d(v(P, A), v(P, B)) === 0;
  const [a, b, c] = [l(A, B), l(B, P), l(A, P)];
  return { rectangle, isocele: a === b || b === c || a === c };
}
function dansRect(L, h, x) {
  const P = 34, X = (i) => 16 + i * P, Y = (j) => 16 + j * P;
  let s = '';
  for (let i = 0; i <= L; i++) for (let j = 0; j <= h; j++) s += `<circle cx="${X(i)}" cy="${Y(j)}" r="2.5" class="pp"/>`;
  s += `<rect x="${X(0)}" y="${Y(0)}" width="${L * P}" height="${h * P}" class="pp-g" stroke-width="2.5"/>`;
  s += `<path d="M${X(0)} ${Y(h)} L${X(L)} ${Y(h)} L${X(x)} ${Y(0)} Z" fill="rgba(47,111,224,.18)" class="pp-t" stroke-linejoin="round"/>`;
  return `<svg class="papier-p" viewBox="0 0 ${32 + L * P} ${32 + h * P}" width="${32 + L * P}" role="img" aria-label="Un triangle dans un rectangle">${s}</svg>`;
}

export function explication(q) {
  if (q.type === 'pointe') return `<p>${q.sorte === 'rectangle' ? `Le bon point est juste au-dessus d'un sommet déjà tracé : le nouveau côté monte tout droit et fait un <b>angle droit</b> avec le côté tracé (comme le coin d'une feuille). C'est le point <b>${q.bonne}</b>.` : `Le bon point est juste au-dessus du <b>milieu</b> du côté tracé : les deux nouveaux côtés ont la même longueur. C'est le point <b>${q.bonne}</b>.`} Avec les autres points, il n'y a ${q.sorte === 'rectangle' ? 'pas d\'angle droit' : 'pas deux côtés égaux'}.</p>`;
  if (q.type === 'dansRect') return `<p>${q.sorte === 'rectangle' ? 'Le 3e sommet est dans un coin du rectangle : le triangle garde ce coin, un <b>angle droit</b>. C\'est un <b>triangle rectangle</b>.' : q.sorte === 'isocele' ? 'Le 3e sommet est juste au-dessus du milieu de la base : les deux autres côtés ont la même longueur. C\'est un <b>triangle isocèle</b>.' : 'Le 3e sommet n\'est ni dans un coin ni au milieu : pas d\'angle droit, pas deux côtés égaux. Ce n\'est <b>aucun des trois</b>.'}</p>`;
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'nom') return `<p>${{ rectangle: 'Le petit carré marque un angle droit : c\'est un <b>triangle rectangle</b>.', isocele: 'Deux côtés portent le même petit trait : ils sont égaux. C\'est un <b>triangle isocèle</b>.', equilateral: 'Les trois côtés portent le même petit trait : ils sont égaux. C\'est un <b>triangle équilatéral</b>.', aucun: 'Pas d\'angle droit, pas de côtés égaux : <b>aucun des trois</b>.' }[q.sorte]}</p>`;
  if (q.type === 'mesures') return `<p>${q.cotes.join(' cm, ')} cm : ${q.sorte === 'equilateral' ? 'les trois côtés sont égaux → <b>équilatéral</b>' : q.sorte === 'isocele' ? 'deux côtés sont égaux, pas le troisième → <b>isocèle</b>' : '<b>aucun côté égal</b> à un autre'}.</p>`;
  return `<p>Le triangle <b>${q.bonne}</b> n'a pas ${q.sorte === 'rectangle' ? 'd\'angle droit' : 'trois côtés égaux'} : c'est l'intrus.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
