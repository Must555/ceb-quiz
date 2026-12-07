// P3 · Nombres et calculs · « Additions et soustractions écrites (avec emprunt) »
// (référentiel FWB, 3e primaire, bloc 3.2, p. 61 : égalité en résultat pour + et − jusqu'à 1 000 ; soustractions avec
// emprunt ; vérifier par l'opération réciproque).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { colonnes } from '../p4/calcul-ecrit.js';
import { estJuste, esp } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Additions avec retenue', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Soustractions avec emprunt', emoji: '1f680' },
  { nom: 'Défi', detail: 'Le chiffre caché, 700 − 245, vérifier', emoji: '1f3c6' },
];
const ch = (n, r) => Math.floor(n / 10 ** r) % 10;
const RANG = ['unités', 'dizaines', 'centaines'];
// Une addition avec au moins une retenue, résultat ≤ 1 000.
function add(rnd) { const a = entre(rnd, 105, 689), b = entre(rnd, 105, 999 - a); return (a % 10) + (b % 10) >= 10 || ch(a, 1) + ch(b, 1) >= 10 ? [a, b] : null; }
// Une soustraction avec au moins un emprunt ; au Défi, parfois un zéro en haut (700 − 245, 503 − 168).
function sous(niveau, rnd) {
  const a = niveau === 2 && rnd() < 0.5 ? choisir(rnd, [entre(rnd, 2, 9) * 100, entre(rnd, 2, 9) * 100 + entre(rnd, 1, 9)]) : entre(rnd, 210, 999), b = entre(rnd, 101, a - 11);
  return ch(a, 0) < ch(b, 0) || ch(a, 1) < ch(b, 1) ? [a, b] : null;
}
const retenueDizaines = (a, b) => ((a % 10) + (b % 10) >= 10 ? 1 : 0);
// Étapes d'une soustraction posée (3 chiffres), comme dans la leçon : quand il faut emprunter à une colonne vide (0),
// je casse d'abord la centaine : 700 = 6 centaines, 9 dizaines et 10 unités.
// Étapes d'une addition posée (3 chiffres), colonne par colonne, avec les retenues.
export function etapesAdd(a, b) {
  const et = []; let r = 0;
  for (let i = 0; i < 3; i++) {
    const x = ch(a, i), y = ch(b, i), s = x + y + r, nom = ['Unités', 'Dizaines', 'Centaines'][i];
    et.push(`${nom} : ${x} + ${y}${r ? ' + 1 (la retenue)' : ''} = ${s}${s >= 10 && i < 2 ? `, j'écris ${s % 10} et je retiens 1` : ''}`);
    r = s >= 10 ? 1 : 0;
  }
  return et;
}
export function etapes3(a, b) {
  const h = [a % 10, Math.floor(a / 10) % 10, Math.floor(a / 100)], bas = [b % 10, Math.floor(b / 10) % 10, Math.floor(b / 100)], et = [];
  if (h[0] < bas[0] && h[1] === 0) { et.push(`Pas assez d'unités et pas de dizaine : je casse 1 centaine. ${a} = ${h[2] - 1} centaine${h[2] - 1 > 1 ? 's' : ''}, 9 dizaines et ${h[0] + 10} unités`); h[2] -= 1; h[1] = 9; h[0] += 10; }
  else if (h[0] < bas[0]) { et.push(`Unités : ${h[0]} − ${bas[0]}, trop petit : j'emprunte 1 dizaine (il reste ${h[1] - 1} dizaine${h[1] - 1 > 1 ? 's' : ''})`); h[1] -= 1; h[0] += 10; }
  et.push(`Unités : ${h[0]} − ${bas[0]} = ${h[0] - bas[0]}`);
  if (h[1] < bas[1]) { et.push(`Dizaines : ${h[1]} − ${bas[1]}, trop petit : j'emprunte 1 centaine (il reste ${h[2] - 1} centaine${h[2] - 1 > 1 ? 's' : ''})`); h[2] -= 1; h[1] += 10; }
  et.push(`Dizaines : ${h[1]} − ${bas[1]} = ${h[1] - bas[1]}`);
  et.push(`Centaines : ${h[2]} − ${bas[2]} = ${h[2] - bas[2]}`);
  return et;
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['add', 'add', 'retenue', 'probleme'], ['sous', 'sous', 'add', 'probleme'], ['cache', 'sous', 'verifier', 'add', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'add') { const p = add(rnd); if (!p) return null; const [a, b] = p; return { type, a, b, id: `a-${a}-${b}`, enonce: `Pose et calcule :${pose('+', a, b)}`, saisie: true, bonne: String(a + b) }; }
    if (type === 'sous') { const p = sous(niveau, rnd); if (!p) return null; const [a, b] = p; return { type, a, b, id: `s-${a}-${b}`, enonce: `Pose et calcule :${pose('−', a, b)}`, saisie: true, bonne: String(a - b) }; }
    if (type === 'retenue') { const p = add(rnd); if (!p || !retenueDizaines(...p) || (p[0] % 10) + (p[1] % 10) === 11) return null; const [a, b] = p; return { type, a, b, id: `r-${a}-${b}`, enonce: `Dans ${a} + ${b}, je calcule les unités : ${ch(a, 0)} + ${ch(b, 0)} = ${ch(a, 0) + ch(b, 0)}. Quel chiffre est-ce que j'écris dans la colonne des unités, et quelle retenue part dans la colonne des dizaines ?`, choix: melanger([`j'écris ${(ch(a, 0) + ch(b, 0)) % 10}, je retiens 1`, `j'écris ${ch(a, 0) + ch(b, 0)}, je ne retiens rien`, `j'écris 1, je retiens ${(ch(a, 0) + ch(b, 0)) % 10}`], rnd), bonne: `j'écris ${(ch(a, 0) + ch(b, 0)) % 10}, je retiens 1` }; }
    if (type === 'cache') {
      const plus = rnd() < 0.5, p = plus ? add(rnd) : sous(1, rnd);
      if (!p) return null;
      const [a, b] = p, r = plus ? a + b : a - b, k = entre(rnd, 0, String(b).length - 1), vue = String(b).split('').reverse().map((c, i) => (i === k ? '?' : c)).reverse().join('');
      return { type, plus, a, b, r, k, id: `h-${plus}-${a}-${b}-${k}`, enonce: `Quel chiffre est caché ?<pre class="pose">  ${String(a).padStart(4)}\n${plus ? '+' : '−'} ${vue.padStart(4)}\n${'─'.repeat(6)}\n  ${String(r).padStart(4)}</pre>`, saisie: true, bonne: String(ch(b, k)) };
    }
    if (type === 'verifier') {
      const p = sous(1, rnd); if (!p) return null;
      const [a, b] = p, r = a - b;
      return { type, a, b, r, id: `v-${a}-${b}`, enonce: `${a} − ${b} = ${r}. Quel calcul permet de vérifier ?`, choix: melanger([`${r} + ${b}`, `${a} + ${b}`, `${r} + ${a}`], rnd), bonne: `${r} + ${b}` };
    }
    // probleme
    const qui = prenom(rnd);
    if (niveau === 0 || rnd() < 0.5) {
      const p = add(rnd); if (!p) return null; const [a, b] = p;
      return probleme({ id: `pb-a-${a}-${b}`, histoire: `Samedi, un musée a accueilli ${a} visiteurs. Dimanche, il en a accueilli ${b}.`, question: 'Combien de visiteurs en tout pendant ces deux jours ?', calcul: `${a} + ${b}`, bonne: String(a + b),
        cherche: `${a} + ${b} (je pose l'addition).`, etapes: [...etapesAdd(a, b), `${a} + ${b} = ${esp(a + b)}`], phrase: `Le musée a accueilli ${esp(a + b)} visiteurs.` });
    }
    const p = sous(1, rnd); if (!p) return null; const [a, b] = p;
    return probleme({ id: `pb-s-${a}-${b}`, histoire: `La classe de ${qui} part en voyage scolaire. Le voyage coute ${a} €. La classe a déjà récolté ${b} €.`, question: 'Combien d\'euros manque-t-il encore ?', calcul: `${a} − ${b}`, bonne: String(a - b),
      cherche: `${a} − ${b} (je pose la soustraction).`, etapes: [...etapes3(a, b), `Je vérifie : ${a - b} + ${b} = ${a}`], phrase: `Il manque encore ${a - b} €.` });
  });
}
// Opération posée, sans le résultat.
const pose = (op, a, b) => `<pre class="pose">  ${String(a).padStart(4)}\n${op} ${String(b).padStart(4)}\n${'─'.repeat(6)}\n</pre>`;

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'retenue') return `<p>${ch(q.a, 0) + ch(q.b, 0)}, c'est 1 dizaine et ${(ch(q.a, 0) + ch(q.b, 0)) % 10} unité${(ch(q.a, 0) + ch(q.b, 0)) % 10 > 1 ? 's' : ''} : j'écris <b>${(ch(q.a, 0) + ch(q.b, 0)) % 10}</b> dans la colonne des unités et je <b>retiens 1</b> dans la colonne des dizaines.</p>${colonnes('+', [q.a, q.b], q.a + q.b, 0)}`;
  if (q.type === 'verifier') return `<p>Une soustraction se vérifie par une addition : le résultat plus ce que j'ai enlevé redonne le nombre du départ. <b>${q.r} + ${q.b}</b> = ${q.a}.</p>`;
  if (q.type === 'cache') return `<p>${q.plus ? `Le nombre caché, c'est ce qu'il faut ajouter à ${q.a} pour faire ${q.r} : ${q.r} − ${q.a} = ${q.b}` : `Le nombre caché, c'est ce qu'on a enlevé de ${q.a} pour arriver à ${q.r} : ${q.a} − ${q.r} = ${q.b} (je vérifie : ${q.r} + ${q.b} = ${q.a})`}. Le chiffre caché (rang des ${RANG[q.k]}) est <b>${q.bonne}</b>.</p>`;
  if (q.type === 'sous') return `<ol class="etapes-calc">${etapes3(q.a, q.b).map((e) => `<li>${e}</li>`).join('')}</ol><p>${q.a} − ${q.b} = <b>${esp(q.a - q.b)}</b>. Je vérifie : ${q.a - q.b} + ${q.b} = ${q.a}.</p>`;
  return `<p>Unités sous unités, de droite à gauche, avec les retenues :</p>${colonnes('+', [q.a, q.b], q.a + q.b, 0)}<p>${q.a} + ${q.b} = <b>${esp(q.a + q.b)}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
