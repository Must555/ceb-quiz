// P2 · Nombres et calculs · « Doubles et moitiés »
// (référentiel FWB, 2e primaire, bloc 3.2, p. 45 : connaitre de mémoire les doubles des nombres jusqu'à 20 (1 + 1 …
// 10 + 10) et les moitiés des nombres pairs jusqu'à 20).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { objets } from '../../dessins.js';
import { estJuste, propositions, dessin } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Le double, la moitié', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Presque un double : 7 + 8', emoji: '1f680' },
  { nom: 'Défi', detail: 'Retrouver le nombre de départ', emoji: '1f3c6' },
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['double', 'moitie', 'double', 'probleme'], ['double', 'moitie', 'presque', 'choix', 'probleme'], ['moitie', 'presque', 'inverse', 'choix', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), n = entre(rnd, niveau ? 2 : 1, 10);
    if (type === 'double') { const dessine = niveau === 0; return { type, n, id: `d-${n}`, enonce: `Quel est le double de <b>${n}</b> ?${grand(`${n} + ${n} = …`)}${dessine ? dessin(objets(n, 'pomme'), objets(n, 'pomme')) : ''}`, saisie: true, bonne: String(2 * n) }; }
    if (type === 'moitie') return { type, n, id: `m-${n}`, enonce: `Quelle est la moitié de <b>${2 * n}</b> ? (Deux parts pareilles.)${niveau === 0 ? dessin(objets(2 * n, 'etoile', { disposition: 'paires' })) : ''}`, saisie: true, bonne: String(n) };
    if (type === 'presque') { if (n > 9) return null; const plus = rnd() < 0.6, a = plus ? n : n + 1; return { type, n, plus, a, id: `p-${a}-${plus}`, enonce: `Calcule (pense aux doubles) :${grand(plus ? `${n} + ${n + 1} = …` : `${n + 1} + ${n} = …`)}`, saisie: true, bonne: String(2 * n + 1) }; }
    if (type === 'choix') { const moitie = rnd() < 0.5, x = moitie ? 2 * n : n, r = moitie ? n : 2 * n; return { type, moitie, x, id: `c-${moitie}-${x}`, enonce: `${moitie ? 'La moitié' : 'Le double'} de <b>${x}</b>, c'est…`, choix: propositions(rnd, r, [moitie ? 2 * x : x / 2, x + 2, x - 2, moitie ? x - 1 : x + 1].filter(Number.isInteger), { min: 1 }), bonne: String(r) }; }
    if (type === 'inverse') { const sorte = choisir(rnd, ['double', 'moitie']); return { type, sorte, n, id: `i-${sorte}-${n}`, enonce: sorte === 'double' ? `Le double d'un nombre est <b>${2 * n}</b>. Quel est ce nombre ?` : `La moitié d'un nombre est <b>${n}</b>. Quel est ce nombre ?`, saisie: true, bonne: String(sorte === 'double' ? n : 2 * n) }; }
    // Problèmes
    const qui = prenom(rnd), sorte = choisir(rnd, ['partage', 'deux', 'moitie']);
    if (n < 2) return null;
    if (sorte === 'partage') return probleme({ id: `pb-p-${n}`, histoire: `${qui} partage ${2 * n} bonbons en deux parts pareilles avec son frère.`, question: 'Combien de bonbons reçoit chacun ?', calcul: `${2 * n} : 2`, implicites: [2], bonne: String(n), cherche: `la moitié de ${2 * n}.`, etapes: [`Deux parts pareilles : c'est la moitié.`, `${n} + ${n} = ${2 * n}, donc la moitié de ${2 * n} est ${n}.`], phrase: `Chacun reçoit ${n} bonbons.` });
    if (sorte === 'deux') return probleme({ id: `pb-d-${n}`, histoire: `Lundi, ${qui} lit ${n} pages. Mardi, ${il(qui)} en lit deux fois plus.`, question: 'Combien de pages lit-' + il(qui) + ' mardi ?', calcul: `${n} + ${n}`, bonne: String(2 * n), cherche: `le double de ${n}.`, etapes: [`Deux fois plus, c'est le double.`, `${n} + ${n} = ${2 * n}`], phrase: `Mardi, ${qui} lit ${2 * n} pages.` });
    if (n < 6) return null;
  return probleme({ id: `pb-m-${n}`, histoire: `Il y a ${2 * n} élèves dans la classe. La moitié va à la piscine.`, question: 'Combien d\'élèves vont à la piscine ?', calcul: `${2 * n} : 2`, implicites: [2], bonne: String(n), cherche: `la moitié de ${2 * n}.`, etapes: [`${n} + ${n} = ${2 * n}`, `La moitié de ${2 * n} est ${n}.`], phrase: `${n} élèves vont à la piscine.` });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'double') return `<p>Le double de ${q.n}, c'est ${q.n} + ${q.n} = <b>${2 * q.n}</b>.</p>`;
  if (q.type === 'moitie') return `<p>Je partage ${2 * q.n} en deux parts pareilles : ${q.n} + ${q.n} = ${2 * q.n}. La moitié de ${2 * q.n} est <b>${q.n}</b>.</p>`;
  if (q.type === 'presque') return `<p>${q.plus ? `${q.n} + ${q.n + 1}` : `${q.n + 1} + ${q.n}`}, c'est ${q.n} + ${q.n} et encore 1 : le double de ${q.n} (${2 * q.n}), plus 1 = <b>${2 * q.n + 1}</b>.</p>`;
  if (q.type === 'choix') return q.moitie ? `<p>La moitié de ${q.x} : ${q.x / 2} + ${q.x / 2} = ${q.x}. C'est <b>${q.bonne}</b>.</p>` : `<p>Le double de ${q.x} : ${q.x} + ${q.x} = <b>${q.bonne}</b>.</p>`;
  return q.sorte === 'double' ? `<p>${q.n} + ${q.n} = ${2 * q.n} : le nombre est <b>${q.n}</b> (c'est la moitié de ${2 * q.n}).</p>` : `<p>${q.n} + ${q.n} = <b>${2 * q.n}</b> : ${q.n} est la moitié de ${2 * q.n}.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
