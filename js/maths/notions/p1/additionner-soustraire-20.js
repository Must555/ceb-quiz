// P1 · Nombres et calculs · « Additionner et soustraire jusqu'à 20 ; le signe = et le signe ≠ »
// (référentiel FWB, 1re primaire, bloc 3.2, p. 33 : l'égalité comme résultat d'additions et de soustractions
// jusqu'à 20 ; = et ≠ ; commutativité de l'addition pour remplacer un calcul par un calcul plus simple).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, deuxPrenoms, il, probleme, explicationProbleme } from '../../contextes.js';
import { cadres } from '../../dessins.js';
import { estJuste, dessin, qte, combienDe } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Avec la dizaine : 10 + 6, 17 − 7', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Passer par 10 : 8 + 5, 13 − 5', emoji: '1f680' },
  { nom: 'Défi', detail: '= ou ≠, nombres cachés', emoji: '1f3c6' },
];

// Additions qui passent la dizaine (8 + 5) et soustractions qui la repassent (13 − 5).
const addPasse = (rnd) => { const a = entre(rnd, 2, 9), b = entre(rnd, 11 - a, 9); return [a, b]; };
const sousPasse = (rnd) => { const a = entre(rnd, 11, 18), b = entre(rnd, a - 9, 9); return a % 10 < b ? [a, b] : null; };

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['dizaine', 'dizaine', 'simple', 'probleme'], ['plus', 'plus', 'moins', 'moins', 'probleme'], ['egal', 'commut', 'trou', 'egal-calc', 'plus', 'moins', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'dizaine') {
      const u = entre(rnd, 1, 9), sorte = choisir(rnd, ['10+u', 'u+10', 'n-u', 'n-10']);
      const [a, op, b] = { '10+u': [10, '+', u], 'u+10': [u, '+', 10], 'n-u': [10 + u, '−', u], 'n-10': [10 + u, '−', 10] }[sorte];
      return { type, a, op, b, id: `d-${a}${op}${b}`, enonce: `Calcule :${grand(`${a} ${op} ${b} = …`)}`, saisie: true, bonne: String(op === '+' ? a + b : a - b) };
    }
    if (type === 'simple') {
      const plus = rnd() < 0.5, a = entre(rnd, 11, plus ? 18 : 19), u = a % 10;
      if (plus ? u > 8 : u < 2) return null;
      const b = plus ? entre(rnd, 1, 9 - u) : entre(rnd, 1, u - 1); // 12 − 2 : type « dizaine »
      return { type, a, op: plus ? '+' : '−', b, id: `s-${a}${plus ? '+' : '-'}${b}`, enonce: `Calcule :${grand(`${a} ${plus ? '+' : '−'} ${b} = …`)}`, saisie: true, bonne: String(plus ? a + b : a - b) };
    }
    if (type === 'plus') {
      const [a, b] = addPasse(rnd);
      return { type, a, op: '+', b, id: `p-${a}+${b}`, enonce: `Calcule :${grand(`${a} + ${b} = …`)}${niveau === 1 ? dessin(cadres(a, b, { nb: 2 })) : ''}`, saisie: true, bonne: String(a + b) };
    }
    if (type === 'moins') {
      const x = sousPasse(rnd);
      if (!x) return null;
      const [a, b] = x;
      return { type, a, op: '−', b, id: `m-${a}-${b}`, enonce: `Calcule :${grand(`${a} − ${b} = …`)}`, saisie: true, bonne: String(a - b) };
    }
    if (type === 'egal') {
      const plus = rnd() < 0.5;
      const x = plus ? addPasse(rnd) : sousPasse(rnd);
      if (!x) return null;
      const [a, b] = x, r = plus ? a + b : a - b, montre = r + choisir(rnd, [0, 0, 1, -1]);
      return { type, a, op: plus ? '+' : '−', b, montre, id: `e-${a}${plus ? '+' : '-'}${b}-${montre}`, enonce: `Quel signe faut-il mettre : = ou ≠ ?${grand(`${a} ${plus ? '+' : '−'} ${b} … ${montre}`)}`, consigneVoix: `Égal ou pas égal ? ${a} ${plus ? 'plus' : 'moins'} ${b}, et ${montre}.`, choix: ['=', '≠'], bonne: r === montre ? '=' : '≠' };
    }
    if (type === 'commut') {
      const a = entre(rnd, 1, 4), b = entre(rnd, 7, 9);
      return { type, a, b, id: `c-${a}-${b}`, enonce: `Je change l'ordre pour calculer plus facilement. Quel nombre manque ?${grand(`${a} + ${b} = ${b} + …`)}`, saisie: true, bonne: String(a) };
    }
    if (type === 'trou') {
      const s = entre(rnd, 11, 20), a = entre(rnd, s - 9, 9 < s ? 10 : s - 1), gauche = rnd() < 0.5;
      if (a < 1 || s - a < 1 || s - a > 10) return null;
      return { type, s, a, gauche, id: `t-${a}-${s}-${gauche ? 'g' : 'd'}`, enonce: `Quel nombre manque ?${grand(gauche ? `… + ${a} = ${s}` : `${a} + … = ${s}`)}`, saisie: true, bonne: String(s - a) };
    }
    if (type === 'egal-calc') {
      const [a, b] = addPasse(rnd);
      return { type, a, b, id: `ec-${a}-${b}`, enonce: `Quel nombre manque ?${grand(`${a} + ${b} = 10 + …`)}`, saisie: true, bonne: String(a + b - 10) };
    }
    // Problèmes jusqu'à 20 : recevoir, perdre, réunir.
    const sorte = niveau === 0 ? choisir(rnd, ['recoit', 'reunit']) : choisir(rnd, ['recoit', 'perd', 'reunit']);
    if (sorte === 'reunit') {
      const [x, y] = deuxPrenoms(rnd), [a, b] = niveau === 0 ? [10, entre(rnd, 1, 9)] : addPasse(rnd), o = choisir(rnd, ['etoile', 'diamant', 'livre']);
      const ils = il(x) === 'elle' && il(y) === 'elle' ? 'elles' : 'ils';
      return probleme({ id: `pb-r-${a}-${b}-${o}`, histoire: `${x} a ${qte(a, o)} et ${y} en a ${b}. ${ils === 'elles' ? 'Elles' : 'Ils'} mettent tout ensemble.`, question: `${combienDe(o)} ont-${ils} en tout ?`, calcul: `${a} + ${b}`, bonne: String(a + b), cherche: `les ${o === 'livre' ? 'livres' : o === 'etoile' ? 'étoiles' : 'diamants'} des deux enfants ensemble.`, etapes: [...(a + b > 10 && a < 10 ? [`${a} + ${10 - a} = 10, puis 10 + ${a + b - 10} = ${a + b}.`] : []), `${a} + ${b} = ${a + b}`], phrase: `${ils === 'elles' ? 'Elles' : 'Ils'} ont ${qte(a + b, o)} en tout.`, a, b });
    }
    const qui = prenom(rnd), o = 'carte';
    if (sorte === 'recoit') {
      const [a, b] = niveau === 0 ? [entre(rnd, 11, 15), entre(rnd, 1, 4)] : addPasse(rnd);
      return probleme({ id: `pb-g-${a}-${b}`, histoire: `${qui} a ${a} cartes à collectionner. Pour son anniversaire, ${il(qui)} en reçoit ${b}.`, question: `Combien de cartes ${qui} a-t-${il(qui)} maintenant ?`, calcul: `${a} + ${b}`, bonne: String(a + b), cherche: `${a} cartes et encore ${b}.`, etapes: [...(a < 10 ? [`${a} + ${10 - a} = 10, puis 10 + ${a + b - 10} = ${a + b}.`] : []), `${a} + ${b} = ${a + b}`], phrase: `${qui} a maintenant ${a + b} cartes.`, a, b, o });
    }
    const x = sousPasse(rnd);
    if (!x) return null;
    const [a, b] = x;
    return probleme({ id: `pb-p-${a}-${b}`, histoire: `${qui} a ${a} cartes à collectionner. ${il(qui) === 'elle' ? 'Elle' : 'Il'} en perd ${b} dans la cour.`, question: `Combien de cartes reste-t-il à ${qui} ?`, calcul: `${a} − ${b}`, bonne: String(a - b), cherche: `ce qui reste quand on enlève ${b} à ${a}.`, etapes: [`${a} − ${a - 10} = 10, puis 10 − ${b - (a - 10)} = ${a - b}.`, `${a} − ${b} = ${a - b}`], phrase: `Il reste ${a - b} cartes à ${qui}.`, a, b });
  });
}

// Passer par 10 : 8 + 5 = 8 + 2 + 3 ; 13 − 5 = 13 − 3 − 2.
function parDix(a, op, b) {
  if (op === '+') {
    if (a >= 10 || b >= 10 || a + b <= 10) return `${a} + ${b} = <b>${a + b}</b>.`;
    const [g, p] = a >= b ? [a, b] : [b, a];
    return `Je passe par 10 : ${g} + ${p} = ${g} + ${10 - g} + ${p - (10 - g)} = 10 + ${p - (10 - g)} = <b>${a + b}</b>.`;
  }
  if (b === 10 || a - b >= 10 || a < 10) return `${a} − ${b} = <b>${a - b}</b>.`;
  return `Je recule jusqu'à 10 : ${a} − ${b} = ${a} − ${a - 10} − ${b - (a - 10)} = 10 − ${b - (a - 10)} = <b>${a - b}</b>.`;
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'dizaine' || q.type === 'simple') {
    const r = q.op === '+' ? q.a + q.b : q.a - q.b;
    const aide = q.type === 'dizaine' ? (q.op === '+' ? `1 dizaine et ${r - 10} unité${r - 10 > 1 ? 's' : ''}, c'est ${r}.` : q.b === 10 ? `J'enlève la dizaine : il reste ${r} unité${r > 1 ? 's' : ''}.` : `J'enlève ${q.b} unité${q.b > 1 ? 's' : ''} : il reste la dizaine, 10.`) : `Je change seulement les unités : ${q.a % 10} ${q.op} ${q.b} = ${r % 10}.`;
    return `<p>${aide} <b>${q.a} ${q.op} ${q.b} = ${r}</b>.</p>`;
  }
  if (q.type === 'plus') return `<p>${parDix(q.a, '+', q.b)}</p>${dessin(cadres(Math.max(q.a, q.b), Math.min(q.a, q.b), { nb: 2 }))}`;
  if (q.type === 'moins') return `<p>${parDix(q.a, '−', q.b)}</p>`;
  if (q.type === 'egal') { const r = q.op === '+' ? q.a + q.b : q.a - q.b; return `<p>${parDix(q.a, q.op, q.b)} ${r === q.montre ? `C'est bien ${q.montre} : <b>=</b>.` : `Ce n'est pas ${q.montre} : <b>≠</b> (n'est pas égal à).`}</p>`; }
  if (q.type === 'commut') return `<p>L'ordre de l'addition ne change rien : ${q.a} + ${q.b} = ${q.b} + <b>${q.a}</b>. Je pars du plus grand, ${q.b}, c'est plus facile.</p>`;
  if (q.type === 'trou') return `<p>J'ai ${q.a}, il me faut ${q.s}. ${q.a < 10 ? `${q.a} + ${10 - q.a} = 10, puis 10 + ${q.s - 10} = ${q.s}. J'ai ajouté ${10 - q.a} + ${q.s - 10} = <b>${q.s - q.a}</b>.` : `${q.a} + <b>${q.s - q.a}</b> = ${q.s}.`}</p>`;
  return `<p>${parDix(q.a, '+', q.b)} Et ${q.a + q.b} = 10 + <b>${q.a + q.b - 10}</b>.</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : ['dizaine', 'simple', 'plus', 'moins'].includes(q.type) ? `${q.a} ${q.op} ${q.b} = ${q.op === '+' ? q.a + q.b : q.a - q.b}.` : '');
