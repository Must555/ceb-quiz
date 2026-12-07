// P3 · Nombres et calculs · « Les suites de nombres »
// (référentiel FWB, 3e primaire, bloc 3.1, p. 59 : identifier une régularité dans une suite de nombres et ajouter au
// moins trois éléments).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { estJuste, esp } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Ajouter toujours le même nombre', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Des suites qui descendent ; la règle', emoji: '1f680' },
  { nom: 'Défi', detail: 'Doubler ; trouver l\'erreur ; trois nombres', emoji: '1f3c6' },
];
// Une suite : { regle: '+ 7' | '− 10' | '× 2', l: [6 nombres] } qui reste entre 0 et 1 000.
function suite(niveau, rnd) {
  const sorte = choisir(rnd, [['+'], ['+', '−'], ['+', '−', '×']][niveau]);
  if (sorte === '×') { const a = choisir(rnd, [1, 2, 3, 5, 10, 25]), l = Array.from({ length: 6 }, (_, i) => a * 2 ** i); return l[5] <= 1000 ? { regle: '× 2', op: '×', k: 2, l } : null; }
  const k = choisir(rnd, niveau ? [3, 4, 6, 7, 9, 11, 15, 25, 50, 100] : [2, 3, 4, 5, 10, 20, 100]), a = entre(rnd, sorte === '−' ? 6 * k : 0, 1000 - (sorte === '+' ? 6 * k : 0));
  const l = Array.from({ length: 6 }, (_, i) => (sorte === '+' ? a + i * k : a - i * k));
  return l.every((x) => x >= 0 && x <= 1000) ? { regle: `${sorte} ${k}`, op: sorte, k, l } : null;
}
const suivant = (s, x) => (s.op === '+' ? x + s.k : s.op === '−' ? x - s.k : x * 2);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['suivant', 'manque', 'regle', 'suivant'], ['regle', 'suivant', 'manque', 'trois'], ['trois', 'erreur', 'regle', 'manque', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'probleme') {
      const qui = prenom(rnd), a = entre(rnd, 2, 30), k = entre(rnd, 1, 5), sem = entre(rnd, 4, 8), t = a + sem * k;
      return probleme({ id: `pb-${a}-${k}-${sem}`, histoire: `${qui} a ${a} € dans sa tirelire. Chaque semaine, ${il(qui)} ajoute ${k} €.`, question: `Combien aura-t-${il(qui)} après ${sem} semaines ?`, calcul: `${a} + ${sem} × ${k}`, bonne: String(t),
        cherche: `la suite qui commence à ${a} et augmente de ${k} chaque semaine.`, etapes: [Array.from({ length: sem + 1 }, (_, i) => a + i * k).join(' ; ')], phrase: `Après ${sem} semaines, ${qui} aura ${t} €.` });
    }
    const s = suite(niveau, rnd);
    if (!s) return null;
    const l = s.l;
    if (type === 'suivant') return { type, s, id: `s-${l.join('.')}`, enonce: `Quel nombre vient ensuite ?${grand(`${l.slice(0, 4).map(esp).join(' ; ')} ; …`)}`, saisie: true, bonne: String(l[4]) };
    if (type === 'manque') { const t = entre(rnd, 1, 4); return { type, s, t, id: `m-${l.join('.')}-${t}`, enonce: `Quel nombre manque ?${grand(l.slice(0, 6).map((x, i) => (i === t ? '…' : esp(x))).join(' ; '))}`, saisie: true, bonne: String(l[t]) }; }
    if (type === 'regle') {
      const faux = s.op === '×' ? [`+ ${l[1] - l[0]}`, '× 3', `+ ${l[0]}`] : [`${s.op === '+' ? '−' : '+'} ${s.k}`, `${s.op} ${s.k + 1}`, `${s.op} ${s.k === 100 ? 50 : s.k * 10}`, '× 2'];
      return { type, s, id: `r-${l.join('.')}`, enonce: `Quelle est la règle de cette suite ?${grand(l.slice(0, 5).map(esp).join(' ; '))}`, choix: melanger([...new Set([s.regle, ...faux])].slice(0, 4), rnd), bonne: s.regle };
    }
    if (type === 'trois') {
      const suite3 = [l[3], l[4], l[5]];
      if (suivant(s, l[5]) > 1000 || suivant(s, l[5]) < 0) return null;
      return { type, s, id: `t-${l.join('.')}`, enonce: `Continue la suite avec trois nombres. Quel est le troisième nombre que tu écris ?${grand(`${l.slice(0, 3).map(esp).join(' ; ')} ; … ; … ; …`)}`, saisie: true, bonne: String(suite3[2]) };
    }
    // erreur : un nombre faux dans la suite
    const t = entre(rnd, 1, 4), faux = l[t] + choisir(rnd, [1, -1, 10, -10]);
    if (faux < 0 || faux === l[t - 1] || faux === l[t + 1]) return null;
    const vue = l.map((x, i) => (i === t ? faux : x));
    return { type: 'erreur', s, t, vue, id: `e-${vue.join('.')}`, enonce: `Un nombre est faux dans cette suite. Lequel ?${grand(vue.map(esp).join(' ; '))}`, choix: vue.slice(1, 5).map(esp), bonne: esp(faux) };
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  const s = q.s, l = s.l;
  const regle = `La règle : <b>${s.regle}</b>. ${l.slice(0, 6).map(esp).join(' → ')}.`;
  if (q.type === 'erreur') { const op = s.op === '×' ? 'on double' : s.op === '+' ? `on ajoute ${s.k}` : `on enlève ${s.k}`, paires = [0, 1, 2, 3, 4].filter((i) => i !== q.t && i + 1 !== q.t).slice(0, 2); return `<p>Je compare des nombres qui se suivent, loin du nombre douteux : ${paires.map((i) => `de ${esp(l[i])} à ${esp(l[i + 1])}`).join(', puis ')}, ${op}. La règle : <b>${s.regle}</b>. Après ${esp(l[q.t - 1])}, je dois donc trouver ${esp(l[q.t])}. On a écrit <b>${q.bonne}</b> : c'est lui, le nombre faux.</p>`; }
  if (q.type === 'trois') return `<p>${regle} Les trois nombres suivants sont ${esp(l[3])}, ${esp(l[4])} et <b>${esp(l[5])}</b>.</p>`;
  const i = q.type === 'manque' && q.t <= 1 ? 2 : 0; // deux nombres visibles, jamais le nombre caché
  return `<p>Je compare deux nombres qui se suivent : de ${esp(l[i])} à ${esp(l[i + 1])}, ${s.op === '×' ? 'on double' : s.op === '+' ? `on ajoute ${s.k}` : `on enlève ${s.k}`}. Je vérifie sur toute la suite. ${regle}</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
