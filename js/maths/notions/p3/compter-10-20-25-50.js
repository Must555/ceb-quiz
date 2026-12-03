// P3 · Nombres et calculs · « Compter par 10, 20, 25, 50, 100, 200, 250 »
// (référentiel FWB, 3e primaire, bloc 3.1, p. 58-59 : chaines numériques par 10, 20, 25, 50, 100, 200, 250 jusqu'à
// 1 000 ; dénombrer par sauts).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { argent } from '../../dessins-mesures.js';
import { estJuste, esp, dessin, propositions, de } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Par 10, 50, 100', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Par 20, 25, 200 ; le nombre qui manque', emoji: '1f680' },
  { nom: 'Défi', detail: 'Par 250, en reculant, combien de sauts ?', emoji: '1f3c6' },
];
const PAS = [[10, 50, 100], [20, 25, 200, 50], [250, 25, 20, 200]];
// Une suite de 4 nombres (+ la suite) par pas k, qui reste entre 0 et 1 000.
function suite(rnd, k, recule) {
  const max = Math.floor(1000 / k), i0 = entre(rnd, 0, max - 5), l = Array.from({ length: 5 }, (_, i) => (i0 + i) * k);
  return recule ? l.reverse() : l;
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['suivant', 'suivant', 'manque', 'billets'], ['suivant', 'manque', 'pas', 'billets', 'sauts'], ['suivant', 'sauts', 'manque', 'pas', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), k = choisir(rnd, PAS[niveau]), recule = niveau === 2 && rnd() < 0.4;
    if (type === 'suivant') { const l = suite(rnd, k, recule); return { type, k, l, recule, id: `s-${l.join('.')}`, enonce: `Quel nombre vient ensuite ?${grand(`${l.slice(0, 4).map(esp).join(' ; ')} ; …`)}`, saisie: true, bonne: String(l[4]) }; }
    if (type === 'manque') { const l = suite(rnd, k, recule), t = entre(rnd, 1, 3); return { type, k, l, t, recule, id: `m-${l.join('.')}-${t}`, enonce: `Quel nombre manque ?${grand(l.map((x, i) => (i === t ? '…' : esp(x))).join(' ; '))}`, saisie: true, bonne: String(l[t]) }; }
    if (type === 'pas') { const l = suite(rnd, k, recule); return { type, k, l, recule, id: `p-${l.join('.')}`, enonce: `De combien en combien compte-t-on ?${grand(l.slice(0, 4).map(esp).join(' ; '))}`, choix: [k, ...melanger([10, 20, 25, 50, 100, 200, 250].filter((x) => x !== k), rnd).slice(0, 3)].sort((a, b) => a - b).map(String), bonne: String(k) }; }
    if (type === 'sauts') {
      const a = choisir(rnd, [0, 0, k * entre(rnd, 1, 3)]), m = Math.min(10, Math.floor((1000 - a) / k));
      if (m < 2) return null;
      const n = entre(rnd, 2, m), b = a + n * k;
      return { type, k, a, b, n, id: `j-${k}-${a}-${b}`, enonce: `La grenouille part de ${esp(a)} et fait des sauts de ${k}. Combien de sauts faut-il pour arriver à ${esp(b)} ?`, saisie: true, bonne: String(n) };
    }
    if (type === 'billets') {
      const v = choisir(rnd, niveau ? [20, 50, 100, 200] : [10, 50, 100]), n = entre(rnd, 3, Math.min(8, Math.floor(1000 / v))), t = n * v;
      return { type, k: v, n, id: `b-${v}-${n}`, enonce: `Combien d'euros en tout ? Compte par ${v}.${dessin(argent(Array(n).fill(v)))}`, choix: propositions(rnd, t, [t - v, t + v, n * 10, t * 2, (n + 1) * v]), bonne: esp(t) };
    }
    // probleme : des paquets de 25 ou de 250
    const qui = prenom(rnd), v = choisir(rnd, [25, 250, 50]), n = entre(rnd, 2, v === 250 ? 4 : 9), t = n * v, objet = v === 250 ? 'feuilles' : 'images';
    return probleme({ id: `pb-${v}-${n}`, histoire: `${qui} achète ${n} paquets de ${v} ${objet}.`, question: `Combien ${de(objet)} a-t-${il(qui)} en tout ?`, calcul: `${n} × ${v}`, bonne: String(t),
      cherche: `combien font ${n} sauts de ${v}.`, etapes: [`Je compte par ${v} : ${Array.from({ length: n }, (_, i) => esp((i + 1) * v)).join(', ')}`], phrase: `${qui} a ${esp(t)} ${objet}.` });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  const signe = q.recule ? '−' : '+';
  if (q.type === 'suivant' || q.type === 'manque' || q.type === 'pas') return `<p>D'un nombre au suivant, on fait ${signe} ${q.k} : ${q.l.map(esp).join(', ')}.${q.type === 'pas' ? ` On compte par <b>${q.k}</b>.` : ` Réponse : <b>${esp(Number(q.bonne))}</b>.`}</p>`;
  if (q.type === 'sauts') return `<p>Je compte par ${q.k} depuis ${esp(q.a)} : ${Array.from({ length: q.n }, (_, i) => esp(q.a + (i + 1) * q.k)).join(', ')}. Cela fait <b>${q.n} sauts</b>.</p>`;
  return `<p>Je compte par ${q.k} : ${Array.from({ length: q.n }, (_, i) => esp((i + 1) * q.k)).join(', ')}. En tout : <b>${q.bonne} €</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
