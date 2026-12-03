// P2 · Nombres et calculs · « Dizaines et unités ; le zéro »
// (référentiel FWB, 2e primaire, bloc 3.1, p. 43-44 : noms des rangs unité, dizaine ; représenter les nombres de 20 à
// 100 en dizaines et unités ; expliquer le rôle du zéro dans l'écriture des dizaines et de 100).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { barres } from '../../dessins.js';
import { estJuste, propositions, dessin, situation, DU } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Des barres de 10 et des cubes', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Le chiffre des dizaines, des unités', emoji: '1f680' },
  { nom: 'Défi', detail: 'Dans le désordre, le zéro, regrouper', emoji: '1f3c6' },
];
const ZERO = [
  ['Pourquoi écrit-on un 0 dans 40 ?', ['Il n\'y a aucune unité en plus des 4 dizaines.', 'Le 0 ne sert à rien.', 'Il y a 0 dizaine.'], 'Il n\'y a aucune unité en plus des 4 dizaines.', '40 = 4 dizaines et 0 unité. Sans le 0, on lirait 4.'],
  ['Combien de dizaines y a-t-il dans 100 ?', ['10', '1', '100'], '10', '100, c\'est 10 barres de 10 : 10 dizaines. On l\'appelle aussi une centaine.'],
  ['Que veut dire le 0 de 70 ?', ['Il n\'y a pas d\'unité seule.', 'Il n\'y a pas de dizaine.', 'Il faut enlever 7.'], 'Il n\'y a pas d\'unité seule.', '70 = 7 dizaines et 0 unité : aucun cube en plus des 7 barres.'],
  ['9 dizaines et 0 unité, c\'est…', ['90', '9', '19'], '90', '9 dizaines, c\'est 90 ; le 0 dit qu\'il n\'y a pas d\'unité.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['barres', 'du', 'composer', 'probleme'], ['du', 'composer', 'chiffre', 'barres', 'probleme'], ['inverse', 'zero', 'grouper', 'chiffre', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), n = entre(rnd, 21, 99), d = Math.floor(n / 10), u = n % 10;
    if (type === 'barres') return { type, n, id: `b-${n}`, enonce: `Combien de cubes ? (Une barre vaut 10.)${dessin(barres(d, u))}`, saisie: true, bonne: String(n) };
    if (type === 'du') { const quoi = choisir(rnd, ['d', 'u']); return { type, n, quoi, id: `du-${n}-${quoi}`, enonce: `Quel nombre manque ?${grand(quoi === 'd' ? `${n} = … dizaines et ${u} unité${u > 1 ? 's' : ''}` : `${n} = ${DU(d, 0).replace(' et 0 unité', '')} et … unités`)}`, saisie: true, bonne: String(quoi === 'd' ? d : u) }; }
    if (type === 'composer') return { type, n, id: `c-${n}`, enonce: `Écris le nombre :${grand(`${DU(d, u)} = …`)}`, saisie: true, bonne: String(n) };
    if (type === 'chiffre') { const quoi = choisir(rnd, ['d', 'u']); if (d === u) return null; return { type, n, quoi, id: `h-${n}-${quoi}`, enonce: `Dans <b>${n}</b>, quel est le chiffre des ${quoi === 'd' ? 'dizaines' : 'unités'} ?`, choix: [...new Set([d, u, d + u <= 9 ? d + u : Math.abs(d - u)])].map(String).sort(), bonne: String(quoi === 'd' ? d : u) }; }
    if (type === 'inverse') { if (!u || u === d) return null; return { type, n, id: `i-${n}`, enonce: `Attention à l'ordre ! Écris le nombre :${grand(`${u} unité${u > 1 ? 's' : ''} et ${d} dizaines = …`)}`, choix: propositions(rnd, n, [Number(`${u}${d}`), d + u, n + 10]), bonne: String(n) }; }
    if (type === 'zero') { const [question, choix, bonne, pourquoi] = choisir(rnd, ZERO); return situation({ id: `z-${question}`, question, choix, bonne, pourquoi }); }
    if (type === 'grouper') { // plus de 9 cubes : on refait une barre
      const dd = entre(rnd, 2, 7), uu = entre(rnd, 11, 16), t = dd * 10 + uu;
      return { type, dd, uu, n: t, id: `g-${dd}-${uu}`, enonce: `${dd} barres de 10 et ${uu} cubes. Quel nombre est-ce ?${dessin(barres(dd, uu))}`, choix: propositions(rnd, t, [Number(`${dd}${uu}`), dd * 10 + uu - 10, t + 10, dd + uu], { max: 999 }), bonne: String(t) };
    }
    // Problèmes : boites de 10 œufs, paquets de 10 crayons.
    const qui = prenom(rnd);
    if (!u) return null;
    if (rnd() < 0.5) return probleme({ id: `pb-o-${n}`, histoire: `À la ferme, on range les œufs par boites de 10. Il y a ${d} boites pleines et ${u} œuf${u > 1 ? 's' : ''} à côté.`, question: 'Combien d\'œufs y a-t-il ?', calcul: `${d} × 10 + ${u}`, implicites: [10], bonne: String(n), cherche: 'le nombre d\'œufs en tout.', etapes: [`${d} boites de 10 : ${d} dizaines.`, `${DU(d, u)} = ${n}`], phrase: `Il y a ${n} œufs.`, n });
    return probleme({ id: `pb-c-${n}`, histoire: `${qui} a ${d} paquets de 10 crayons. On lui donne encore ${u} crayon${u > 1 ? 's' : ''}.`, question: `Combien de crayons ${qui} a-t-${il(qui)} maintenant ?`, calcul: `${d} × 10 + ${u}`, implicites: [10], bonne: String(n), cherche: 'le nombre de crayons en tout.', etapes: [`${d} paquets de 10 : ${d} dizaines.`, `${DU(d, u)} = ${n}`], phrase: `${qui} a ${n} crayons.`, n });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'grouper') { const r = q.uu - 10, c = `${r} cube${r > 1 ? 's' : ''}`; return `<p>${q.uu} cubes = 1 barre de 10 et ${c}. Cela fait ${q.dd + 1} barres et ${c} : <b>${q.n}</b>.</p>${dessin(barres(q.dd + 1, r))}`; }
  const n = q.n, d = Math.floor(n / 10), u = n % 10;
  const base = `<p>${n} = <b>${DU(d, u)}</b> : ${d} barres de 10${u ? ` et ${u} cube${u > 1 ? 's' : ''}` : ''}.</p>${dessin(barres(d, u))}`;
  if (q.type === 'chiffre' || q.type === 'du') return `<p>Dans ${n}, le chiffre de gauche (${d}) compte les dizaines ; le chiffre de droite (${u}) compte les unités.</p>${base}`;
  if (q.type === 'inverse') return `<p>Les dizaines s'écrivent toujours à gauche, même si on les dit en dernier : <b>${n}</b>.</p>${base}`;
  return base;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
