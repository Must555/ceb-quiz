// P4 · Grandeurs et mesures · « Le périmètre d'un polygone »
// (référentiel FWB, 4e primaire, bloc 2.3, p. 70 : périmètre = longueur du contour ; périmètre d'un polygone ;
// contour déplié ; calculer à partir de longueurs données ; problèmes de périmètre).
import { entre, choisir, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { polygone, rectangleQuadrille } from '../../dessins-p4.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Additionner les côtés', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Carrés, rectangles, côté qui manque', emoji: '1f680' },
  { nom: 'Défi', detail: 'Unités mélangées, problèmes', emoji: '1f3c6' },
];
const dessin = (h) => `<span class="dessin">${h}</span>`;
// Un polygone existe si son plus grand côté est plus court que la somme des autres.
const existe = (c) => Math.max(...c) <= c.reduce((a, b) => a + b, 0) - Math.max(...c) - 2; // marge : pas de figure toute plate
const NOMS = { 3: 'ce triangle', 4: 'ce quadrilatère', 5: 'ce pentagone', 6: 'cet hexagone' };

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['somme', 'somme', 'somme', 'probleme'], ['somme', 'carre', 'rectangle', 'manque', 'probleme'], ['unites', 'manque', 'rectangle', 'probleme', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'somme') {
      const n = niveau === 0 ? choisir(rnd, [3, 4]) : entre(rnd, 3, 6), c = Array.from({ length: n }, () => entre(rnd, 2, niveau === 0 ? 9 : 25));
      if (!existe(c)) return null;
      return { type, c, id: `s-${c.join('.')}`, enonce: `Quel est le périmètre de ${NOMS[n]} (en cm) ?${dessin(polygone(c.map((x) => `${x} cm`), c))}`, saisie: true, bonne: String(c.reduce((a, b) => a + b, 0)), u: 'cm' };
    }
    if (type === 'carre' || type === 'rectangle') {
      const L = entre(rnd, 3, niveau === 2 ? 40 : 12), l = type === 'carre' ? L : entre(rnd, 2, L - 1);
      if (type === 'rectangle' && l >= L) return null;
      const u = niveau === 2 ? 'm' : 'cm';
      return { type, L, l, u, id: `${type}-${L}-${l}-${u}`, enonce: `Quel est le périmètre de ce ${type === 'carre' ? 'carré' : 'rectangle'} (en ${u}) ?${dessin(rectangleQuadrille(L, l, { grille: false, u, etiquettes: [`${L} ${u}`, `${l} ${u}`] }))}`, consigneVoix: `Quel est le périmètre d'un ${type === 'carre' ? `carré de ${L} ${u} de côté` : `rectangle de ${L} ${u} sur ${l} ${u}`} ?`, saisie: true, bonne: String(2 * L + 2 * l) };
    }
    if (type === 'manque') {
      const n = choisir(rnd, [3, 4]), c = Array.from({ length: n }, () => entre(rnd, 3, 20)), p = c.reduce((a, b) => a + b, 0), k = entre(rnd, 0, n - 1);
      if (!existe(c)) return null;
      return { type, c, k, p, id: `m-${c.join('.')}-${k}`, enonce: `Le périmètre de ${NOMS[n]} est de ${p} cm. Combien mesure le côté marqué « ? » (en cm) ?${dessin(polygone(c.map((x, i) => (i === k ? '?' : `${x} cm`)), c))}`, saisie: true, bonne: String(c[k]) };
    }
    if (type === 'unites') {
      const a = 1, b = entre(rnd, 10, 60), c2 = entre(rnd, 60, 99), d = entre(rnd, 50, 99);
      const cm = [a * 100 + b, c2, d];
      if (!existe(cm)) return null;
      return { type, cm, id: `u-${cm.join('.')}`, enonce: `Quel est le périmètre de ce triangle, en cm ?${dessin(polygone([`${a} m ${b} cm`, `${c2} cm`, `${d} cm`], cm))}`, saisie: true, bonne: String(cm.reduce((x, y) => x + y, 0)) };
    }
    // Problèmes : clôture d'un jardin rectangulaire, ruban autour d'un cadre carré.
    const qui = prenom(rnd);
    if (rnd() < 0.5) {
      const L = entre(rnd, 8, 30), l = entre(rnd, 4, L - 1);
      return probleme({ id: `pb-j-${L}-${l}`, histoire: `Le jardin de ${qui} est un rectangle de ${L} m sur ${l} m. On veut mettre une clôture tout autour.`, question: 'Combien de mètres de clôture faut-il ?', calcul: `${L} + ${l} + ${L} + ${l}`, bonne: String(2 * L + 2 * l), cherche: 'le périmètre du rectangle : la longueur de tout le tour.', etapes: [`${L} + ${l} + ${L} + ${l} = ${2 * L + 2 * l}`], phrase: `Il faut ${2 * L + 2 * l} m de clôture.` });
    }
    const c = entre(rnd, 10, 45);
    return probleme({ id: `pb-c-${c}`, histoire: `${qui} colle un ruban tout autour d'un cadre carré de ${c} cm de côté.`, question: `Quelle longueur de ruban lui faut-il (en cm) ?`, calcul: `4 × ${c}`, bonne: String(4 * c), cherche: 'le périmètre du carré : 4 côtés pareils.', etapes: [`4 × ${c} = ${4 * c}`], phrase: `Il lui faut ${4 * c} cm de ruban.`, implicites: [4] });
  });
}

export function estJuste(q, r) { return lireNombre(r) === Number(q.bonne); }

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'somme') return `<p>J'additionne tous les côtés : ${q.c.join(' + ')} = <b>${q.bonne} cm</b>.</p>`;
  if (q.type === 'carre') return `<p>Un carré a 4 côtés pareils : 4 × ${q.L} = <b>${q.bonne} ${q.u}</b>.</p>`;
  if (q.type === 'rectangle') return `<p>Un rectangle a 2 longueurs et 2 largeurs : ${q.L} + ${q.l} + ${q.L} + ${q.l} = <b>${q.bonne} ${q.u}</b>.</p>`;
  if (q.type === 'manque') return `<p>Les côtés connus : ${q.c.filter((_, i) => i !== q.k).join(' + ')} = ${q.p - q.c[q.k]}. Il manque ${q.p} − ${q.p - q.c[q.k]} = <b>${q.c[q.k]} cm</b>.</p>`;
  return `<p>Je mets tout en cm : ${Math.floor(q.cm[0] / 100)} m ${q.cm[0] % 100} cm = ${q.cm[0]} cm. Puis ${q.cm.join(' + ')} = <b>${q.bonne} cm</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'manque' ? `Le côté mesure ${q.bonne} cm.` : `Le périmètre est ${q.bonne} ${q.u ?? 'cm'}.`);
