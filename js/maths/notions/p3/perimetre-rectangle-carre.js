// P3 · Grandeurs et mesures · « Le périmètre du rectangle et du carré »
// (référentiel FWB, 3e primaire, bloc 2.3, p. 55 : le périmètre est la longueur du contour ; calculer le périmètre du carré
// et du rectangle ; en cm, côtés entiers ; résoudre des problèmes de périmètre de figures simples).
import { entre, choisir, sansDoublon, choisirType, lireNombre } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { rectangleQuadrille } from '../../dessins-p4.js';
import { dessin } from './commun.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Le tour du rectangle et du carré', emoji: '1f331' },
  { nom: 'Entrainement', detail: '(longueur + largeur) × 2, côté × 4', emoji: '1f680' },
  { nom: 'Défi', detail: 'Le côté caché, problèmes', emoji: '1f3c6' },
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['rectangle', 'carre', 'rectangle', 'probleme'], ['rectangle', 'carre', 'cote', 'probleme'], ['cote', 'largeur', 'rectangle', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'rectangle') {
      const L = entre(rnd, 3, niveau ? 15 : 9), l = entre(rnd, 2, L - 1), voir = niveau < 2;
      return { type, L, l, p: 2 * (L + l), id: `re-${L}-${l}`, enonce: `Quel est le périmètre de ce rectangle ?${voir ? dessin(rectangleQuadrille(L, l, { grille: false })) : `<br>Longueur : <b>${L} cm</b> ; largeur : <b>${l} cm</b>.`}`, saisie: true, bonne: String(2 * (L + l)) };
    }
    if (type === 'carre') {
      const c = entre(rnd, 2, niveau ? 12 : 8);
      return { type, c, p: 4 * c, id: `ca-${c}`, enonce: `Quel est le périmètre de ce carré ?${dessin(rectangleQuadrille(c, c, { grille: false }))}`, saisie: true, bonne: String(4 * c) };
    }
    if (type === 'cote') {
      const c = entre(rnd, 2, 25);
      return { type, c, p: 4 * c, id: `co-${c}`, enonce: `Un carré a un périmètre de <b>${4 * c} cm</b>. <b>Combien mesure un côté ?</b>`, saisie: true, bonne: String(c) };
    }
    if (type === 'largeur') {
      const L = entre(rnd, 5, 20), l = entre(rnd, 2, L - 1);
      return { type, L, l, p: 2 * (L + l), id: `la-${L}-${l}`, enonce: `Un rectangle a un périmètre de <b>${2 * (L + l)} cm</b>. Sa longueur mesure <b>${L} cm</b>. <b>Combien mesure sa largeur ?</b>`, saisie: true, bonne: String(l) };
    }
    const qui = prenom(rnd), s = choisir(rnd, niveau ? ['cadre', 'potager', 'nappe'] : ['cadre', 'carre']);
    if (s === 'carre') {
      const c = entre(rnd, 5, 25);
      return probleme({ id: `pb-c-${c}`, histoire: `${qui} colle un ruban tout autour d'un carton carré de ${c} cm de côté.`, question: 'Combien de centimètres de ruban faut-il ?', calcul: `${c} × 4`, implicites: [4], bonne: String(4 * c), cherche: 'le périmètre du carré.', etapes: [`${c} × 4 = ${4 * c}`], phrase: `Il faut ${4 * c} cm de ruban.` });
    }
    // Résultats jusqu'à 100 (× et : jusqu'à 100 en P3) : longueur + largeur ≤ 50.
    const [L, l] = s === 'potager' ? [entre(rnd, 4, 12), entre(rnd, 2, 3)] : s === 'nappe' ? [entre(rnd, 28, 32), entre(rnd, 15, 18)] : [entre(rnd, 15, 30), entre(rnd, 10, 14)];
    if (l >= L || L + l > 50) return null;
    const u = s === 'potager' ? 'm' : 'cm';
    const H = { cadre: `${qui} entoure un dessin rectangulaire de ${L} cm sur ${l} cm avec une bordure dorée.`, potager: `${qui} met une clôture autour d'un potager rectangulaire de ${L} m sur ${l} m.`, nappe: `${qui} coud un galon tout autour d'un set de table rectangulaire de ${L} cm sur ${l} cm.` }[s];
    return probleme({ id: `pb-${s}-${L}-${l}`, histoire: H, question: `Quelle longueur ${s === 'potager' ? 'de clôture' : s === 'cadre' ? 'de bordure' : 'de galon'} faut-il, en ${u} ?`, calcul: `(${L} + ${l}) × 2`, implicites: [2], bonne: String(2 * (L + l)), cherche: 'le périmètre du rectangle.', etapes: [`${L} + ${l} = ${L + l}`, `${L + l} × 2 = ${2 * (L + l)}`], phrase: `Il faut ${2 * (L + l)} ${u}.` });
  });
}

export function estJuste(q, r) {
  const s = String(r ?? '').trim(), tapee = s.match(/(km|dm|cm|mm|m)\.?$/i)?.[1]?.toLowerCase(), attendue = q.type === 'probleme' ? q.phrase.match(/\d (cm|m)\b/)?.[1] : null;
  if (tapee && attendue && tapee !== attendue) return false;
  const v = lireNombre(s.replace(/\s*(cm|m|unités)\.?$/i, ''));
  return v !== null && v === Number(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'rectangle') return `<p>Le tour : 2 longueurs et 2 largeurs. (${q.L} + ${q.l}) × 2 = ${q.L + q.l} × 2 = <b>${q.p} cm</b>. (${q.L} + ${q.l} = ${q.L + q.l} n'est que la moitié du tour.)</p>`;
  if (q.type === 'carre') return `<p>Les 4 côtés du carré sont égaux : ${q.c} × 4 = <b>${q.p} cm</b>.</p>`;
  if (q.type === 'cote') return `<p>Les 4 côtés sont égaux : je partage le périmètre en 4. ${q.c > 10 ? `Diviser par 4, c'est prendre la moitié de la moitié : ${q.p} → ${q.p / 2} → <b>${q.c}</b>. Chaque côté mesure <b>${q.c} cm</b>.` : `${q.p} : 4 = <b>${q.c} cm</b>.`}</p>`;
  return `<p>La moitié du tour, c'est une longueur + une largeur. ${q.p} : 2 = ${q.L + q.l} cm. ${q.L + q.l} − ${q.L} = <b>${q.l} cm</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
