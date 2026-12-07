// P2 · Nombres et calculs · « Les tables d'addition »
// (référentiel FWB, 2e primaire, bloc 3.2, p. 45 : +, = et ≠ ; connaitre de mémoire les tables d'addition des dix
// premiers nombres ; commutativité et associativité de l'addition).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { deuxPrenoms, prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { cadres } from '../../dessins.js';
import { estJuste, dessin } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Jusqu\'à 10, les amis de 10', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Passer 10 : 8 + 5', emoji: '1f680' },
  { nom: 'Défi', detail: 'Le nombre caché, = ou ≠', emoji: '1f3c6' },
];
const passe = (rnd) => { const a = entre(rnd, 2, 9), b = entre(rnd, 11 - a, 9); return [a, b]; };

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['table', 'amis', 'table', 'probleme'], ['passe', 'table', 'amis', 'egal', 'probleme'], ['trou', 'egal', 'commut', 'passe', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'table') { const a = entre(rnd, 1, 9), b = entre(rnd, 1, niveau ? 10 : 10 - a); if (b < 1) return null; return { type, a, b, id: `t-${a}-${b}`, enonce: `Calcule :${grand(`${a} + ${b} = …`)}${niveau === 0 ? dessin(cadres(a, b, { nb: 1 })) : ''}`, saisie: true, bonne: String(a + b) }; }
    if (type === 'amis') { const a = entre(rnd, 1, 9); return { type, a, id: `a-${a}`, enonce: `Les amis de 10 : quel nombre manque ?${grand(`${a} + … = 10`)}${niveau === 0 ? dessin(cadres(a, 10 - a, { nb: 1, bVides: true })) : ''}`, saisie: true, bonne: String(10 - a) }; }
    if (type === 'passe') { const [a, b] = passe(rnd); return { type, a, b, id: `p-${a}-${b}`, enonce: `Calcule :${grand(`${a} + ${b} = …`)}${niveau === 1 ? dessin(cadres(a, b, { nb: 2 })) : ''}`, saisie: true, bonne: String(a + b) }; }
    if (type === 'trou') { const [a, b] = passe(rnd), g = rnd() < 0.5; return { type, a, b, g, id: `h-${a}-${b}-${g}`, enonce: `Quel nombre manque ?${grand(g ? `… + ${a} = ${a + b}` : `${a} + … = ${a + b}`)}`, saisie: true, bonne: String(b) }; }
    if (type === 'egal') { // deux additions : = ou ≠ ?
      const s = entre(rnd, 6, 18), a = entre(rnd, Math.max(1, s - 10), Math.min(9, s - 1)), c = entre(rnd, Math.max(1, s - 10), Math.min(9, s - 1)), d = s - c + choisir(rnd, [0, 0, 1, -1]);
      if (a === c || d < 1 || d > 10 || s - a > 10) return null;
      return { type, a, b: s - a, c, d, id: `e-${a}-${s - a}-${c}-${d}`, enonce: `Quel signe faut-il mettre : = ou ≠ ?${grand(`${a} + ${s - a} … ${c} + ${d}`)}`, consigneVoix: `Égal ou pas égal ? ${a} plus ${s - a}, et ${c} plus ${d}.`, choix: ['=', '≠'], bonne: s === c + d ? '=' : '≠' };
    }
    if (type === 'commut') { const a = entre(rnd, 1, 4), b = entre(rnd, 6, 9); return { type, a, b, id: `c-${a}-${b}`, enonce: `L'ordre ne change pas le résultat. Quel nombre manque ?${grand(`${a} + ${b} = ${b} + …`)}`, saisie: true, bonne: String(a) }; }
    // Problèmes : réunir deux collections.
    const [p1, p2] = deuxPrenoms(rnd), [a, b] = niveau === 0 ? (() => { const x = entre(rnd, 2, 8); return [x, entre(rnd, 1, 10 - x)]; })() : passe(rnd);
    if (niveau === 2) { const qui = prenom(rnd); return probleme({ id: `pb-t-${a}-${b}`, histoire: `${qui} avait des autocollants. On lui en donne ${a}. Maintenant, ${il(qui)} en a ${a + b}.`, question: `Combien d'autocollants ${qui} avait-${il(qui)} au début ?`, calcul: `${a + b} − ${a}`, bonne: String(b), cherche: `le nombre du début : … + ${a} = ${a + b}.`, etapes: [`… + ${a} = ${a + b} : c'est comme ${a} + … = ${a + b}.`, `De ${a} à 10 : ${10 - a}. De 10 à ${a + b} : ${a + b - 10}.`, `${10 - a} + ${a + b - 10} = ${b}`], phrase: `${qui} avait ${b} autocollants.` }); }
    return probleme({ id: `pb-r-${a}-${b}`, histoire: `${p1} a ${a} bille${a > 1 ? 's' : ''}. ${p2} a ${b} bille${b > 1 ? 's' : ''}.`, question: `Combien de billes ont-${il(p1) === 'elle' && il(p2) === 'elle' ? 'elles' : 'ils'} ensemble ?`, calcul: `${a} + ${b}`, bonne: String(a + b), cherche: 'les billes des deux enfants ensemble.', etapes: [`${a} + ${b} = ${a + b}`], phrase: `Ensemble, ${il(p1) === 'elle' && il(p2) === 'elle' ? 'elles' : 'ils'} ont ${a + b} billes.` });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'table') { const g = Math.max(q.a, q.b), p = Math.min(q.a, q.b), s = q.a + q.b; if (s > 10 && g < 10) return `<p>Je pars du plus grand, ${g}, et je passe par 10 : ${g} + ${10 - g} = 10, puis 10 + ${p - (10 - g)} = <b>${s}</b>.</p>`; return `<p>Je pars du plus grand, ${g}, et j'avance de ${p} : ${Array.from({ length: p }, (_, i) => g + i + 1).join(', ')}. ${q.a} + ${q.b} = <b>${s}</b>.</p>`; }
  if (q.type === 'amis') return `<p>${q.a} et <b>${10 - q.a}</b> sont des amis de 10 : ${q.a} + ${10 - q.a} = 10.</p>`;
  if (q.type === 'passe' || q.type === 'trou') { const { a, b } = q, c = 10 - a; return `<p>Je passe par 10 : ${a} + ${c} = 10, puis 10 + ${b - c} = ${a + b}. ${q.type === 'trou' ? `Il manque ${c} + ${b - c} = <b>${b}</b>.` : `Réponse : <b>${a + b}</b>.`}</p>`; }
  if (q.type === 'egal') return `<p>${q.a} + ${q.b} = ${q.a + q.b} et ${q.c} + ${q.d} = ${q.c + q.d}. ${q.a + q.b === q.c + q.d ? 'C\'est pareil : <b>=</b>.' : 'Ce n\'est pas pareil : <b>≠</b> (n\'est pas égal à).'}</p>`;
  return `<p>${q.a} + ${q.b} et ${q.b} + ${q.a}, c'est le même total (${q.a + q.b}) : il manque <b>${q.a}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
