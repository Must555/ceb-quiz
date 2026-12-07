// P2 · Nombres et calculs · « Additionner et soustraire jusqu'à 100 »
// (référentiel FWB, 2e primaire, bloc 3.2, p. 45-46 : égalité « résultat » pour + et − jusqu'à 100 ; utiliser la
// décomposition pour additionner ou soustraire ; résultats qui ne dépassent pas 100).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { estJuste } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Des dizaines ; 34 + 25 sans passer la dizaine', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Passer la dizaine en ajoutant : 38 + 5', emoji: '1f680' },
  { nom: 'Défi', detail: 'Passer la dizaine en enlevant : 52 − 7 ; le nombre caché', emoji: '1f3c6' },
];
// Calculs : [a, op, b] ; « passe » = on change de dizaine dans les unités.
function calcul(rnd, sorte) {
  if (sorte === 'dizaines') { const a = entre(rnd, 1, 9) * 10, plus = rnd() < 0.5, b = plus ? entre(rnd, 1, 10 - a / 10) * 10 : entre(rnd, 1, a / 10) * 10; return b ? [a, plus ? '+' : '−', b] : null; }
  if (sorte === 'sansPasse') { const plus = rnd() < 0.5, a = entre(rnd, 21, 89), u = a % 10; if (plus) { const b = entre(rnd, 1, 9 - Math.floor(a / 10) - (u === 9 ? 1 : 0)) * 10 + entre(rnd, 0, 9 - u); return b > 0 && a + b <= 99 ? [a, '+', b] : null; } const b = entre(rnd, 1, Math.floor(a / 10) - 1) * 10 + entre(rnd, 0, u); return b > 0 ? [a, '−', b] : null; }
  if (sorte === 'passePlus') { const a = entre(rnd, 12, 88), u = a % 10, b = choisir(rnd, [entre(rnd, 10 - u, 9), entre(rnd, 1, 4) * 10 + entre(rnd, 10 - u, 9)]); return u && a + b <= 100 && u + (b % 10) > 10 ? [a, '+', b] : null; }
  if (sorte === 'passeMoins') { const a = entre(rnd, 21, 98), u = a % 10, bu = entre(rnd, u + 1, 9), b = choisir(rnd, [bu, entre(rnd, 1, Math.floor(a / 10) - 1) * 10 + bu]); return b < a ? [a, '−', b] : null; }
  return null;
}
const val = ([a, op, b]) => (op === '+' ? a + b : a - b);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['dizaines', 'sansPasse', 'dizaines', 'sansPasse', 'probleme'], ['sansPasse', 'passePlus', 'passePlus', 'probleme'], ['passePlus', 'passeMoins', 'trou', 'passeMoins', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'trou') { const c = calcul(rnd, choisir(rnd, ['passePlus', 'sansPasse'])); if (!c || c[1] !== '+') return null; const [a, , b] = c; return { type, a, b, id: `h-${a}-${b}`, enonce: `Quel nombre manque ?${grand(`${a} + … = ${a + b}`)}`, saisie: true, bonne: String(b) }; }
    if (type !== 'probleme') { const c = calcul(rnd, type); if (!c) return null; return { type, c, id: `${type}-${c.join('')}`, enonce: `Calcule :${grand(`${c[0]} ${c[1]} ${c[2]} = …`)}`, saisie: true, bonne: String(val(c)) }; }
    // Problèmes : ajouter, retirer.
    const qui = prenom(rnd), c = calcul(rnd, niveau === 0 ? 'sansPasse' : niveau === 1 ? 'passePlus' : choisir(rnd, ['passePlus', 'passeMoins']));
    if (!c) return null;
    const [a, op, b] = c, r = val(c);
    const k = entre(rnd, 0, 2);
    if (op === '+') {
      const h = [[`${qui} a ${a} images dans son album. Pour son anniversaire, ${il(qui)} en reçoit ${b}.`, `Combien d'images ${qui} a-t-${il(qui)} maintenant ?`, `${qui} a ${r} images.`],
        [`Dans la cour, il y a ${a} enfants. À la récréation, ${b} enfants arrivent.`, 'Combien d\'enfants y a-t-il maintenant dans la cour ?', `Il y a ${r} enfants dans la cour.`],
        [`${qui} a ${a} € dans sa tirelire. Sa grand-mère lui donne ${b} €.`, `Combien d'euros ${qui} a-t-${il(qui)} maintenant ?`, `${qui} a ${r} €.`]][k];
      return probleme({ id: `pb-p-${a}-${b}-${k}`, histoire: h[0], question: h[1], calcul: `${a} + ${b}`, bonne: String(r), cherche: 'combien il y en a après : on ajoute.', etapes: etapes(c), phrase: h[2] });
    }
    const h = [[`Dans la bibliothèque de la classe, il y a ${a} livres. Les élèves en empruntent ${b}.`, 'Combien de livres reste-t-il dans la bibliothèque ?', `Il reste ${r} livres.`],
      [`Le boulanger a fait ${a} croissants. Il en vend ${b}.`, 'Combien de croissants lui reste-t-il ?', `Il lui reste ${r} croissants.`],
      [`${qui} a ${a} € dans sa tirelire. ${il(qui) === 'elle' ? 'Elle' : 'Il'} achète un livre à ${b} €.`, `Combien d'euros reste-t-il à ${qui} ?`, `Il reste ${r} € à ${qui}.`]][k];
    return probleme({ id: `pb-m-${a}-${b}-${k}`, histoire: h[0], question: h[1], calcul: `${a} − ${b}`, bonne: String(r), cherche: 'ce qui reste : on enlève.', etapes: etapes(c), phrase: h[2] });
  });
}
// Étapes : les dizaines, puis les unités (en passant par la dizaine ronde si besoin).
function etapes([a, op, b]) {
  const f = (x, y) => (op === '+' ? x + y : x - y), bd = Math.floor(b / 10) * 10, bu = b % 10, l = [];
  let x = a;
  if (bd) { l.push(`${a} ${op} ${bd} = ${f(a, bd)}`); x = f(a, bd); }
  if (bu) {
    const rond = op === '+' ? Math.ceil(x / 10) * 10 : Math.floor(x / 10) * 10, pas = Math.abs(rond - x);
    if (x % 10 && pas < bu) l.push(`${x} ${op} ${pas} = ${rond}`, `${rond} ${op} ${bu - pas} = ${f(x, bu)}`);
    else if (op === '−' && x % 10 === 0) l.push(`10 − ${bu} = ${10 - bu}, donc ${x} − ${bu} = ${f(x, bu)}`);
    else l.push(`${x} ${op} ${bu} = ${f(x, bu)}`);
  }
  return l;
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'trou') {
    const { a, b } = q, c = a + b, r = Math.ceil(a / 10) * 10, l = [];
    if (r > a && r <= c) l.push(`De ${a} à ${r} : ${r - a}.`);
    const dep = r > a && r <= c ? r : a, diz = Math.floor((c - dep) / 10) * 10;
    if (diz) l.push(`De ${dep} à ${dep + diz} : ${diz}.`);
    if (c - dep - diz) l.push(`De ${dep + diz} à ${c} : ${c - dep - diz}.`);
    return `<p>J'avance de ${a} jusqu'à ${c} :</p><ol class="etapes-calc">${l.map((x) => `<li>${x}</li>`).join('')}</ol><p>J'ai avancé de <b>${b}</b>. Je vérifie : ${a} + ${b} = ${c}.</p>`;
  }
  const [a, op, b] = q.c;
  if (q.type === 'dizaines') return `<p>Je calcule avec les dizaines : ${a / 10} ${op} ${b / 10} = ${val([a / 10, op, b / 10])}, donc ${a} ${op} ${b} = <b>${q.bonne}</b>.</p>`;
  const e = etapes(q.c);
  return `<p>${b >= 10 ? 'D\'abord les dizaines, puis les unités' : (q.c[1] === '+' ? 'Je vais d\'abord jusqu\'à la dizaine, puis je continue' : 'Je descends d\'abord jusqu\'à la dizaine, puis je continue')} :</p><ol class="etapes-calc">${e.map((x) => `<li>${x}</li>`).join('')}</ol><p>Réponse : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
