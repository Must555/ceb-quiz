// P2 · Nombres et calculs · « Problèmes ; inventer un énoncé »
// (référentiel FWB, 2e primaire, bloc 3.2, p. 46 : traduire une situation par un dessin, puis par une opération (+, −,
// ×), calculer et communiquer le résultat avec précision ; imaginer un énoncé à partir d'un résultat donné).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { prenom, deuxPrenoms, il, elider, probleme, explicationProbleme } from '../../contextes.js';
import { estJuste } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Ajouter ou enlever ? Résoudre', emoji: '1f331' },
  { nom: 'Entrainement', detail: '+, − ou × ; la phrase réponse', emoji: '1f680' },
  { nom: 'Défi', detail: '« De plus que », combien de plus, inventer une histoire', emoji: '1f3c6' },
];
const Il = (p) => (il(p) === 'elle' ? 'Elle' : 'Il');
// Histoires : [sorte, op] → { texte, question, calcul, r, phrase, mot }.
function histoire(sorte, rnd, niveau) {
  const qui = prenom(rnd), max = niveau === 0 ? 50 : 100;
  if (sorte === 'ajout') { const a = entre(rnd, 12, max - 15), b = entre(rnd, 3, Math.min(30, max - a)); return { sorte, op: '+', a, b, r: a + b, texte: `${qui} a ${a} autocollants. ${Il(qui)} en gagne ${b}.`, question: `Combien d'autocollants ${qui} a-t-${il(qui)} maintenant ?`, phrase: `${qui} a ${a + b} autocollants.`, mot: 'gagne : j\'ajoute', cherche: 'le nombre d\'autocollants à la fin.' }; }
  if (sorte === 'retrait') { const a = entre(rnd, 20, max), b = entre(rnd, 3, a - 5); return { sorte, op: '−', a, b, r: a - b, texte: `Dans la cour, il y a ${a} enfants. ${b} enfants rentrent en classe.`, question: 'Combien d\'enfants restent dans la cour ?', phrase: `Il reste ${a - b} enfants dans la cour.`, mot: 'rentrent : j\'enlève', cherche: 'les enfants qui restent dans la cour.' }; }
  if (sorte === 'paquets') { const a = entre(rnd, 2, 6), b = choisir(rnd, [2, 5, 10, 4, 3]); return { sorte, op: '×', a, b, r: a * b, texte: `${qui} achète ${a} paquets de ${b} biscuits.`, question: `Combien de biscuits ${qui} a-t-${il(qui)} ?`, phrase: `${qui} a ${a * b} biscuits.`, mot: 'des paquets pareils : je multiplie', cherche: 'le nombre de biscuits.' }; }
  if (sorte === 'reunion') { const [p1, p2] = deuxPrenoms(rnd), a = entre(rnd, 11, 45), b = entre(rnd, 11, Math.min(45, max - a)); return { sorte, op: '+', a, b, r: a + b, texte: `${p1} a ${a} billes et ${p2} en a ${b}.`, question: `Combien de billes ont-${il(p1) === 'elle' && il(p2) === 'elle' ? 'elles' : 'ils'} ensemble ?`, phrase: `Ensemble, ${il(p1) === 'elle' && il(p2) === 'elle' ? 'elles' : 'ils'} ont ${a + b} billes.`, mot: 'ensemble : j\'ajoute', cherche: 'les billes des deux enfants ensemble.' }; }
  if (sorte === 'ecart') { const [p1, p2] = deuxPrenoms(rnd), b = entre(rnd, 12, 50), a = b + entre(rnd, 4, 30); if (a > max) return null; return { sorte, op: '−', a, b, r: a - b, texte: `${p1} a ${a} cartes. ${p2} en a ${b}.`, question: `Combien de cartes ${p1} a-t-${il(p1)} de plus que ${p2} ?`, phrase: `${p1} a ${a - b} cartes de plus que ${p2}.`, mot: `« combien de plus » : je compare, je calcule l'écart`, cherche: `combien de cartes ${p1} a en plus.` }; }
  // comparaison : « de plus que »
  const [p1, p2] = deuxPrenoms(rnd), a = entre(rnd, 12, 60), b = entre(rnd, 4, 25);
  if (a + b > max) return null;
  return { sorte, op: '+', a, b, r: a + b, texte: `${p1} a ${a} €. ${p2} a ${b} € de plus que ${p1}.`, question: `Combien d'euros ${p2} a-t-${il(p2)} ?`, phrase: `${p2} a ${a + b} €.`, mot: `« de plus que ${p1} » : ${p2} a autant que ${p1}, et encore ${b}`, cherche: `l'argent de ${p2}.` };
}
// Histoires inventées pour un calcul donné (une juste, deux leurres).
function inventions(a, op, b) {
  const plus = [`Il y a ${a} oiseaux sur le fil. ${b} autres oiseaux arrivent. Combien y en a-t-il maintenant ?`, `Léa a ${a} perles. On lui en donne ${b}. Combien en a-t-elle ?`];
  const moins = [`Il y a ${a} oiseaux sur le fil. ${b} oiseaux s'envolent. Combien en reste-t-il ?`, `Léa a ${a} perles. Elle en perd ${b}. Combien en a-t-elle encore ?`];
  const fois = [`Il y a ${a} fils avec ${b} oiseaux sur chaque fil. Combien d'oiseaux y a-t-il ?`, `Léa a ${a} colliers de ${b} perles. Combien de perles a-t-elle ?`];
  return { '+': plus, '−': moins, '×': fois }[op];
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['operation', 'resoudre', 'resoudre', 'operation'], ['operation', 'resoudre', 'phrase', 'resoudre'], ['resoudre', 'inventer', 'phrase', 'resoudre', 'operation']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), sortes = niveau === 0 ? ['ajout', 'retrait', 'reunion'] : niveau === 1 ? ['ajout', 'retrait', 'paquets', 'reunion'] : ['ajout', 'retrait', 'paquets', 'comparaison', 'ecart', 'reunion'];
    const h0 = histoire(choisir(rnd, sortes), rnd, niveau);
    if (!h0) return null;
    const h = { ...h0, texte: elider(h0.texte), question: elider(h0.question), phrase: elider(h0.phrase), mot: elider(h0.mot), cherche: elider(h0.cherche) };
    const ecr = `${h.a} ${h.op} ${h.b}`;
    if (type === 'operation') return { type, h, id: `o-${h.sorte}-${h.a}-${h.b}`, enonce: `<span class="histoire">${h.texte}</span> <b>${h.question}</b> Quel calcul faut-il faire ?`, choix: melanger(niveau === 0 ? [ecr, h.op === '+' ? `${Math.max(h.a, h.b)} − ${Math.min(h.a, h.b)}` : `${h.a} + ${h.b}`] : [`${h.a} + ${h.b}`, h.a >= h.b ? `${h.a} − ${h.b}` : `${h.b} − ${h.a}`, `${h.a} × ${h.b}`].map((x) => (x.startsWith(`${h.b} − `) && h.op === '−' ? ecr : x)).filter((x, i, l) => l.indexOf(x) === i), rnd), bonne: ecr };
    if (type === 'phrase') { const cands = [h.op === '+' ? Math.abs(h.a - h.b) : h.a + h.b, h.r + 10, h.r - 10, h.r + 1].filter((x) => x > 1 && x <= 100 && x !== h.r); const faux = [...new Set(cands)].slice(0, 2).map((x) => h.phrase.replace(String(h.r), String(x))); return { type, h, id: `p-${h.sorte}-${h.a}-${h.b}`, enonce: `<span class="histoire">${h.texte}</span> <b>${h.question}</b> Quelle est la bonne phrase réponse ?`, choix: melanger([...new Set([h.phrase, ...faux])], rnd), bonne: h.phrase }; }
    if (type === 'inventer') { const op = choisir(rnd, ['+', '−', '×']), a = op === '×' ? entre(rnd, 4, 6) : entre(rnd, 12, 40), b = op === '×' ? choisir(rnd, [2, 3]) : entre(rnd, 2, 9), k = entre(rnd, 0, 1); const toutes = ['+', '−', '×'].map((o) => (o === '×' && op !== '×' ? inventions(b, '×', Math.min(a, 10))[k] : inventions(a, o, b)[k])); return { type, op, a, b, k, id: `i-${a}${op}${b}-${k}`, enonce: `Quelle histoire va avec le calcul <b>${a} ${op} ${b}</b> ?`, choix: melanger(toutes, rnd), bonne: inventions(a, op, b)[k] }; }
    return { ...probleme({ id: `r-${h.sorte}-${h.a}-${h.b}`, histoire: h.texte, question: h.question, calcul: ecr, bonne: String(h.r), cherche: h.cherche, etapes: [`Le mot qui aide : ${h.mot}.`, `${ecr} = ${h.r}`], phrase: h.phrase }), genre: type };
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'inventer') { const o = q.k ? ['on en donne à Léa', 'Léa en perd', 'plusieurs colliers avec le même nombre de perles'] : ['des oiseaux arrivent', 'des oiseaux s\'envolent', 'plusieurs fils avec le même nombre d\'oiseaux']; return `<p>${q.op === '+' ? `Pour + : on ajoute (${o[0]}).` : q.op === '−' ? `Pour − : on enlève (${o[1]}).` : `Pour × : des paquets pareils (${o[2]}).`} La bonne histoire : « ${q.bonne} »</p>`; }
  const h = q.h;
  if (q.type === 'operation') return `<p>Le mot qui aide : ${h.mot}. Le calcul est <b>${h.a} ${h.op} ${h.b}</b> = ${h.r}.</p>`;
  return `<p>${h.a} ${h.op} ${h.b} = ${h.r}. La phrase réponse dit le bon nombre et de quoi on parle : <b>${h.phrase}</b></p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
