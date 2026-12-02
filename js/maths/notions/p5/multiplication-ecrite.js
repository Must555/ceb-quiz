// P5 · Nombres et calculs · « Multiplication écrite (multiplicateur de 2 chiffres) »
// (référentiel FWB, 5e primaire, bloc 3.2, p. 89-90 : algorithme écrit de la multiplication de nombres naturels dont le
// multiplicateur a deux chiffres au maximum ; estimer l'ordre de grandeur ; vocabulaire facteurs, produit).
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, choisirType } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { essais } from './division-ecrite.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: '2 chiffres × 2 chiffres', emoji: '1f331' },
  { nom: 'Entrainement', detail: '3 chiffres × 2 chiffres, les lignes', emoji: '1f680' },
  { nom: 'Défi', detail: 'Zéros, trouver l\'erreur, estimer', emoji: '1f3c6' },
];
// Multiplication posée : a × b, ligne des unités, ligne des dizaines (avec le zéro), produit. lignes : valeurs (ou « … »).
export function poseMul(a, b, { l1 = a * (b % 10), l2 = a * Math.floor(b / 10) * 10, total = l1 + l2, cache = null } = {}) {
  const L = [String(a), String(b), String(l1), String(l2), String(total)], W = Math.max(...L.map((x) => x.length)) + 2;
  const d = (t, s = ' ') => s + String(t).padStart(W - 1, ' ');
  const v = (k, x) => (cache === k ? '…'.padStart(String(x).length, ' ') : x);
  return `<pre class="pose">${d(a)}\n${d(b, '×')}\n${'─'.repeat(W)}\n${d(v('l1', l1))}\n${d(v('l2', l2), '+')}\n${'─'.repeat(W)}\n${d(v('total', total))}</pre>`;
}
function tirer(niveau, rnd) {
  if (niveau === 0) return [entre(rnd, 12, 98), entre(rnd, 12, 49)];
  let a = entre(rnd, 102, 989), b = entre(rnd, 12, 98);
  if (niveau === 2 && rnd() < 0.5) a = choisir(rnd, [Math.floor(a / 100) * 100 + entre(rnd, 1, 9), Math.floor(a / 10) * 10]); // 205 × 34, 340 × 27
  if (niveau === 2 && rnd() < 0.3) b = entre(rnd, 1, 9) * 10 + entre(rnd, 1, 9);
  return b % 10 ? [a, b] : null;
}
// Arrondi comme dans la leçon : à la dizaine (346 → 350 ; 27 → 30), jamais un nombre qui finit par 5.
const arrondi = (x) => Math.round(x / 10) * 10;

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['calcul', 'calcul', 'ligne', 'probleme'], ['calcul', 'ligne', 'erreur', 'estimer', 'trou', 'probleme'], ['calcul', 'erreur', 'estimer', 'ligne', 'trou', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), ab = tirer(niveau, rnd);
    if (!ab) return null;
    const [a, b] = ab, u = b % 10, dz = Math.floor(b / 10), l1 = a * u, l2 = a * dz * 10;
    if (type === 'calcul') return { type, a, b, id: `c-${a}-${b}`, enonce: `Pose et calcule :${grand(`${a} × ${b}`)}`, saisie: true, bonne: espacer(a * b) };
    if (type === 'ligne') {
      const cache = choisir(rnd, ['l1', 'l2', 'total']), val = { l1, l2, total: a * b }[cache];
      return { type, a, b, cache, id: `l-${a}-${b}-${cache}`, enonce: `Quel nombre manque dans cette multiplication posée ?<span class="dessin">${poseMul(a, b, { cache })}</span>`, saisie: true, bonne: espacer(val) };
    }
    if (type === 'trou') { // multiplication à trou : le grand facteur (division posée) ou le petit (estimer, vérifier)
      const g = entre(rnd, 102, niveau === 1 ? 499 : 999), k = entre(rnd, 3, 9), p = g * k, sorte = rnd() < 0.5 ? 'grand' : 'petit';
      if (g % 100 < 2) return null;
      const ecrit = sorte === 'grand' ? `… × ${k} = ${espacer(p)}` : `${g} × … = ${espacer(p)}`;
      return { type, sorte, g, k, p, id: `t-${sorte}-${g}-${k}`, enonce: `Quel nombre manque ?${grand(ecrit)}`, saisie: true, bonne: sorte === 'grand' ? String(g) : String(k) };
    }
    if (type === 'erreur') {
      const e = choisir(rnd, ['zero', 'l1', 'add']);
      const f = { l1, l2, total: a * b };
      if (e === 'zero') { f.l2 = a * dz; f.total = l1 + f.l2; }
      if (e === 'l1') { f.l1 = l1 + choisir(rnd, [10, -10, 100]); f.total = f.l1 + l2; }
      if (e === 'add') f.total = a * b + choisir(rnd, [100, -100, 1000]);
      if (f.l1 <= 0 || f.total <= 0) return null;
      const choix = ['la 1re ligne (× les unités)', 'la 2e ligne (× les dizaines)', 'l\'addition des deux lignes'];
      return { type, a, b, e, f, id: `e-${a}-${b}-${e}`, enonce: `Cette multiplication est fausse. Où est l'erreur ?<span class="dessin">${poseMul(a, b, f)}</span>`, choix, bonne: choix[['l1', 'zero', 'add'].indexOf(e)] };
    }
    if (type === 'estimer') {
      if (a % 10 === 5 || b % 10 === 5) return null;
      const est = arrondi(a) * arrondi(b), choix = melanger([est / 10, est, est * 10].map((x) => espacer(x)), rnd);
      return { type, a, b, est, id: `s-${a}-${b}`, enonce: `Sans calculer exactement, quel est l'ordre de grandeur de ${grand(`${a} × ${b} ?`)}`, choix, bonne: espacer(est) };
    }
    // Contextes vraisemblables : petits nombres (sièges, pommes, km) ou grands (crayons par carton, prix d'un vélo).
    const qui = prenom(rnd), sorte = choisir(rnd, a <= 60 ? ['salle', 'caisses', 'bus'] : ['cartons', 'velos']);
    if (sorte === 'bus' && (a < 12 || a > 80 || b > 40)) return null;
    if (sorte === 'velos' && (a < 150 || a > 600 || b > 30)) return null;
    const [h, q, ph] = { salle: [`La salle de spectacle a ${b} rangées de ${a} sièges.`, 'Combien de sièges y a-t-il ?', 'sièges'], caisses: [`${qui} range des pommes : ${b} caisses de ${a} pommes.`, `Combien de pommes range-t-${il(qui)} ?`, 'pommes'], bus: [`Un bus fait ${b} trajets par semaine. À chaque trajet, il roule ${a} km.`, 'Combien de kilomètres roule-t-il par semaine ?', 'km'], cartons: [`L'école reçoit ${b} cartons de ${a} crayons.`, 'Combien de crayons l\'école reçoit-elle ?', 'crayons'], velos: [`Le club de cyclisme achète ${b} vélos à ${a} € chacun.`, 'Combien le club paie-t-il, en euros ?', '€'] }[sorte];
    return probleme({ id: `pb-${sorte}-${a}-${b}`, histoire: h, question: q, calcul: `${a} × ${b}`, bonne: espacer(a * b), cherche: `${b} fois ${a} : une multiplication posée.`, etapes: [`${a} × ${u} = ${espacer(l1)}`, `${a} × ${dz * 10} = ${espacer(l2)}`, `${espacer(l1)} + ${espacer(l2)} = ${espacer(a * b)}`], phrase: `${espacer(a * b)} ${ph}.` });
  });
}

export function estJuste(q, r) { return q.choix ? r === q.bonne : lireNombre(r) === lireNombre(q.bonne); }

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'trou') return q.sorte === 'grand'
    ? `<p>Je cherche le nombre qui, multiplié par ${q.k}, donne ${espacer(q.p)} : je fais l'opération inverse, une division. ${espacer(q.p)} : ${q.k} = <b>${q.g}</b>. Je vérifie : ${q.g} × ${q.k} = ${espacer(q.p)}.</p>`
    : `<p>Combien de fois ${q.g} dans ${espacer(q.p)} ? ${essais(q.g, q.k, q.p)} Je vérifie : ${q.g} × ${q.k} = ${espacer(q.p)}. Réponse : <b>${q.bonne}</b>.</p>`;
  const u = q.b % 10, dz = Math.floor(q.b / 10), l1 = q.a * u, l2 = q.a * dz * 10;
  const etapes = `<ol class="etapes-calc"><li>× les unités : ${q.a} × ${u} = ${espacer(l1)}</li><li>× les dizaines : je commence par un zéro, puis ${q.a} × ${dz} → ${espacer(l2)}</li><li>J'additionne : ${espacer(l1)} + ${espacer(l2)} = ${espacer(q.a * q.b)}</li></ol>`;
  if (q.type === 'erreur') return `<p>${q.e === 'zero' ? 'Dans la 2e ligne, on multiplie par des dizaines : il fallait commencer par un zéro.' : q.e === 'l1' ? `La 1re ligne est fausse : ${q.a} × ${u} = ${espacer(l1)}.` : `L'addition est fausse : ${espacer(l1)} + ${espacer(l2)} = ${espacer(q.a * q.b)}.`}</p>${etapes}<span class="dessin">${poseMul(q.a, q.b)}</span>`;
  if (q.type === 'estimer') return `<p>J'arrondis : ${q.a} ≈ ${arrondi(q.a)} et ${q.b} ≈ ${arrondi(q.b)}. ${arrondi(q.a)} × ${arrondi(q.b)} = <b>${espacer(q.est)}</b>. (Le calcul exact donne ${espacer(q.a * q.b)}${Math.abs(q.a * q.b - q.est) <= 0.2 * q.est ? ', c\'est bien proche' : ''} : l'ordre de grandeur est le bon.)</p>`;
  return `${etapes}<span class="dessin">${poseMul(q.a, q.b)}</span><p>Réponse : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
