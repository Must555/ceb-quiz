// P3 · Nombres et calculs · « Comparer, ranger, encadrer »
// (référentiel FWB, 3e primaire, bloc 3.1, p. 59 : <, >, = ; ordonner ; encadrer et approximer ; avant, après, entre).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { deuxPrenoms, il } from '../../contextes.js';
import { estJuste, esp, situation } from './commun.js';

export { estJuste };
export const SANS_PROBLEME = true; // des situations de comparaison à la place
export const NIVEAUX = [
  { nom: 'Découverte', detail: '<, > ou = ; le plus grand', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Ranger ; encadrer entre deux dizaines', emoji: '1f680' },
  { nom: 'Défi', detail: 'Entre deux centaines, la centaine la plus proche', emoji: '1f3c6' },
];
const signe = (a, b) => (a < b ? '<' : a > b ? '>' : '=');
// Deux nombres proches (même centaine souvent) pour que la comparaison demande de regarder les rangs.
function paire(niveau, rnd) {
  const a = entre(rnd, niveau ? 100 : 10, 999);
  const k = choisir(rnd, niveau ? ['meme-c', 'echange', 'chiffres', 'egal'] : ['loin', 'meme-c', 'chiffres', 'egal']);
  if (k === 'egal' && rnd() < 0.6) return null;
  const c = Math.floor(a / 100), d = Math.floor(a / 10) % 10, u = a % 10;
  const b = { loin: entre(rnd, 10, 999), 'meme-c': c * 100 + entre(rnd, 0, 99), echange: c * 100 + u * 10 + d, chiffres: Number(String(a).slice(0, -1)) || 9, egal: a }[k];
  return b >= 1 && b <= 1000 ? [a, b] : null;
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['signe', 'signe', 'extreme', 'situation'], ['signe', 'ranger', 'dizaines', 'situation', 'extreme'], ['centaines', 'proche', 'ranger', 'dizaines', 'signe']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'signe') { const p = paire(niveau, rnd); if (!p) return null; const [a, b] = melanger(p, rnd); return { type, a, b, id: `s-${a}-${b}`, enonce: `Quel signe faut-il ?${grand(`${esp(a)} … ${esp(b)}`)}`, choix: ['<', '=', '>'], bonne: signe(a, b) }; }
    if (type === 'extreme' || type === 'ranger') {
      const c = entre(rnd, 1, 8), l = [...new Set([c * 100 + entre(rnd, 0, 99), c * 100 + entre(rnd, 0, 99), (c + 1) * 100 + entre(rnd, 0, 99), niveau && rnd() < 0.5 ? entre(rnd, 10, 99) : choisir(rnd, [c * 10 + entre(rnd, 0, 9), (c - 1) * 100 + entre(rnd, 10, 99), c * 100 + entre(rnd, 0, 99)])])].filter((x) => x > 0);
      if (l.length < 4 || new Set(l.map(String)).size < 4) return null;
      const tri = [...l].sort((x, y) => x - y);
      if (type === 'extreme') { const g = rnd() < 0.5; return { type, l, g, id: `x-${l.join('.')}-${g}`, enonce: `Quel est le plus ${g ? 'grand' : 'petit'} nombre ?`, choix: l.map(esp), bonne: esp(g ? tri[3] : tri[0]) }; }
      const bonne = tri.map(esp).join(' < '), f1 = [tri[1], tri[0], tri[2], tri[3]].map(esp).join(' < '), f2 = [tri[0], tri[2], tri[1], tri[3]].map(esp).join(' < '), f3 = [...tri].reverse().map(esp).join(' < ');
      return { type, l, tri, id: `r-${l.join('.')}`, enonce: `Range ces nombres du plus petit au plus grand : ${l.map(esp).join(' ; ')}. Quel rangement est juste ?`, choix: melanger([...new Set([bonne, f1, f2, f3])], rnd), bonne };
    }
    if (type === 'dizaines' || type === 'centaines') {
      const n = entre(rnd, 101, 989), k = type === 'dizaines' ? 10 : 100;
      if (n % k === 0) return null;
      const bas = Math.floor(n / k) * k, haut = bas + k, quel = rnd() < 0.5;
      return { type, n, k, bas, haut, quel, id: `e-${n}-${k}-${quel}`, enonce: `Encadre ${esp(n)} entre deux ${type} qui se suivent :${grand(quel ? `… < ${esp(n)} < ${esp(haut)}` : `${esp(bas)} < ${esp(n)} < …`)}`, saisie: true, bonne: String(quel ? bas : haut) };
    }
    if (type === 'proche') {
      const n = entre(rnd, 101, 989);
      if (n % 100 === 50 || n % 100 === 0) return null;
      const bas = Math.floor(n / 100) * 100, r = n % 100 < 50 ? bas : bas + 100;
      return { type, n, bas, id: `a-${n}`, enonce: `Quelle est la centaine la plus proche de ${esp(n)} ?`, choix: [...new Set([bas, bas + 100, Math.floor(n / 10) * 10, n % 100 < 10 ? (bas >= 100 ? bas - 100 : bas + 200) : bas + 100])].map(esp), bonne: esp(r) };
    }
    // situation : qui en a le plus / le moins ?
    const [p1, p2] = deuxPrenoms(rnd), p = paire(1, rnd);
    if (!p || p[0] === p[1]) return null;
    const [a, b] = p, plus = rnd() < 0.5, qui = (a > b) === plus ? p1 : p2;
    return situation({ id: `v-${a}-${b}-${plus}`, histoire: `Au jeu, ${p1} a ${esp(a)} points et ${p2} a ${esp(b)} points.`, question: `Qui a le ${plus ? 'plus' : 'moins'} de points ?`, choix: [p1, p2], bonne: qui, pourquoi: `${String(a).length !== String(b).length ? `${esp(Math.max(a, b))} a ${String(Math.max(a, b)).length} chiffres, ${esp(Math.min(a, b))} n'en a que ${String(Math.min(a, b)).length} : le plus grand est ${esp(Math.max(a, b))}.` : `Je compare d'abord les centaines, puis les dizaines, puis les unités : ${esp(Math.max(a, b))} > ${esp(Math.min(a, b))}.`} ${qui} a le ${plus ? 'plus' : 'moins'} de points.`, a, b, il: il(qui) });
  });
}

const rangs = (n) => `${Math.floor(n / 100)} centaine${n >= 200 ? 's' : ''}, ${Math.floor(n / 10) % 10} dizaine${Math.floor(n / 10) % 10 > 1 ? 's' : ''}, ${n % 10} unité${n % 10 > 1 ? 's' : ''}`;
export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'signe') return `<p>${String(q.a).length !== String(q.b).length ? 'Le nombre qui a le plus de chiffres est le plus grand.' : `Je compare rang par rang : ${esp(q.a)} (${rangs(q.a)}) et ${esp(q.b)} (${rangs(q.b)}).`} Donc <b>${esp(q.a)} ${q.bonne} ${esp(q.b)}</b>.${q.bonne === '=' ? '' : ' La pointe du signe va vers le plus petit.'}</p>`;
  if (q.type === 'extreme' || q.type === 'ranger') return `<p>Je regarde d'abord les centaines, puis les dizaines, puis les unités : ${[...q.l].sort((x, y) => x - y).map(esp).join(' < ')}.${q.type === 'extreme' ? ` Réponse : <b>${q.bonne}</b>.` : ''}</p>`;
  if (q.type === 'dizaines' || q.type === 'centaines') return `<p>${esp(q.n)} est entre ${esp(q.bas)} et ${esp(q.haut)} : <b>${esp(q.bas)} < ${esp(q.n)} < ${esp(q.haut)}</b>.</p>`;
  return `<p>${esp(q.n)} est entre ${esp(q.bas)} et ${esp(q.bas + 100)}. Il est à ${q.n - q.bas} de ${esp(q.bas)} et à ${q.bas + 100 - q.n} de ${esp(q.bas + 100)} : la centaine la plus proche est <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
