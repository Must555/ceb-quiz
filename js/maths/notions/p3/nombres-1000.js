// P3 · Nombres et calculs · « Les nombres jusqu'à 1 000 : centaines, dizaines, unités »
// (référentiel FWB, 3e primaire, bloc 3.1, p. 58-59 : dire, lire, écrire jusqu'à 1 000 ; unité, dizaine, centaine ;
// valeur de position ; rôle du zéro ; représenter des nombres de trois chiffres).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { blocs } from '../../dessins-p3.js';
import { estJuste, nom, esp, dessin, CDU } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Lire, écrire, plaques et barres', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'La valeur d\'un chiffre, le zéro', emoji: '1f680' },
  { nom: 'Défi', detail: 'Combien de dizaines en tout ? Problèmes', emoji: '1f3c6' },
];
const RANG = ['unités', 'dizaines', 'centaines'];
const ch = (n, r) => Math.floor(n / 10 ** r) % 10;
function tirer(rnd, zero = false) {
  const c = entre(rnd, 1, 9), d = zero ? 0 : entre(rnd, 0, 9), u = entre(rnd, zero ? 1 : 0, 9);
  return c * 100 + d * 10 + u;
}

function probleme3(niveau, rnd) {
  const qui = prenom(rnd);
  if (rnd() < 0.5) {
    const a = entre(rnd, 1, 9), b = entre(rnd, niveau === 2 ? 10 : 1, niveau === 2 ? 15 : 9), c = entre(rnd, 1, 9), t = a * 100 + b * 10 + c;
    if (t > 1000) return null;
    return probleme({ id: `pb-b-${a}-${b}-${c}`, histoire: `${qui} a ${a} billet${a > 1 ? 's' : ''} de 100 €, ${b} billet${b > 1 ? 's' : ''} de 10 € et ${c} pièce${c > 1 ? 's' : ''} de 1 €.`, question: `Combien d'euros a-t-${il(qui)} en tout ?`, calcul: `${a} × 100 + ${b} × 10 + ${c}`, implicites: [100, 10, 1], bonne: String(t),
      cherche: 'la valeur de tous les billets et de toutes les pièces.', etapes: [`${a} × 100 = ${a * 100} ; ${b} × 10 = ${b * 10}`, `${a * 100} + ${b * 10} + ${c} = ${esp(t)}`], phrase: `${qui} a ${esp(t)} € en tout.` });
  }
  const n = entre(rnd, 120, 980);
  if (n % 10 === 0) return null;
  const boites = Math.floor(n / 10);
  return probleme({ id: `pb-c-${n}`, histoire: `Pour la fête de l'école, ${qui} a compté ${n} bonbons. ${il(qui) === 'elle' ? 'Elle' : 'Il'} les met dans des sachets de 10 bonbons.`, question: 'Combien de sachets pleins peut-on faire ?', calcul: `(${n} − ${n % 10}) : 10`, implicites: [n % 10], bonne: String(boites),
    cherche: `combien de dizaines il y a en tout dans ${n}.`, etapes: [`${n} = ${boites} dizaines et ${n % 10} unité${n % 10 > 1 ? 's' : ''}`, `${boites} sachets pleins ; il reste ${n % 10} bonbon${n % 10 > 1 ? 's' : ''}`], phrase: `On peut faire ${boites} sachets pleins.` });
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['ecrire', 'lire', 'blocs', 'zero'], ['valeur', 'chiffre', 'ecrire', 'zero', 'probleme'], ['combien', 'valeur', 'lire', 'probleme', 'zero']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'probleme') return probleme3(niveau, rnd);
    const n = tirer(rnd, type === 'zero' && rnd() < 0.7);
    if (type === 'ecrire') return { type, n, id: `e-${n}`, enonce: `Écris ce nombre en chiffres :${grand(nom(n))}`, saisie: true, bonne: String(n) };
    if (type === 'lire') {
      const c = ch(n, 2), d = ch(n, 1), u = ch(n, 0);
      const faux = [c * 100 + u * 10 + d, d * 100 + c * 10 + u, c * 10 + u, c * 100 + (d + 1) % 10 * 10 + u].filter((x) => x !== n && x > 0 && x < 1000);
      const choix = [...new Set([n, ...melanger(faux, rnd)].map(nom))].slice(0, 4);
      if (choix.length < 3) return null;
      return { type, n, id: `l-${n}`, enonce: `Comment se dit ce nombre ?${grand(esp(n))}`, choix: melanger(choix, rnd), bonne: nom(n) };
    }
    if (type === 'blocs') return { type, n, id: `b-${n}`, enonce: `Quel nombre est représenté ? (une plaque = 100, une barre = 10, un cube = 1)${dessin(blocs(ch(n, 2), ch(n, 1), ch(n, 0)))}`, saisie: true, bonne: String(n) };
    if (type === 'zero') {
      const c = ch(n, 2), d = ch(n, 1), u = ch(n, 0), parts = [`${c} centaine${c > 1 ? 's' : ''}`, d ? `${d} dizaine${d > 1 ? 's' : ''}` : null, u ? `${u} unité${u > 1 ? 's' : ''}` : null].filter(Boolean);
      return { type, n, id: `z-${n}`, enonce: `Écris le nombre :${grand(parts.length > 2 ? `${parts.slice(0, -1).join(', ')} et ${parts[parts.length - 1]}` : parts.join(' et '))}`, saisie: true, bonne: String(n) };
    }
    if (type === 'valeur') {
      const r = entre(rnd, 0, 2), c = ch(n, r);
      if (!c || new Set(String(n)).size < 3) return null; // un chiffre unique, pour que la question soit claire
      return { type, n, r, id: `v-${n}-${r}`, enonce: `Dans ${esp(n)}, que vaut le chiffre ${c} ?`, choix: melanger([c, c * 10, c * 100].map(String), rnd), bonne: String(c * 10 ** r) };
    }
    if (type === 'chiffre') { const r = entre(rnd, 0, 2); return { type, n, r, id: `c-${n}-${r}`, enonce: `Dans ${esp(n)}, quel est le chiffre des ${RANG[r]} ?`, saisie: true, bonne: String(ch(n, r)) }; }
    // combien : combien de dizaines en tout (ou de centaines)
    const r = choisir(rnd, [1, 1, 2]);
    return { type: 'combien', n, r, id: `t-${n}-${r}`, enonce: `Combien y a-t-il de <b>${RANG[r]}</b> en tout dans ${esp(n)} ?`, saisie: true, bonne: String(Math.floor(n / 10 ** r)) };
  });
}

const tab = (n) => `<span class="mini" style="grid-template-columns:repeat(3,auto)"><span class="t">C</span><span class="t">D</span><span class="t">U</span><span>${ch(n, 2)}</span><span>${ch(n, 1)}</span><span>${ch(n, 0)}</span></span>`;
export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'valeur') return `<p>Je place les chiffres dans le tableau :</p>${tab(q.n)}<p>Le ${ch(q.n, q.r)} est au rang des ${RANG[q.r]} : il vaut <b>${q.bonne}</b>.</p>`;
  if (q.type === 'chiffre') return `${tab(q.n)}<p>Le chiffre des ${RANG[q.r]} est <b>${q.bonne}</b>.</p>`;
  if (q.type === 'combien') return `<p>Pour compter les ${RANG[q.r]} <b>en tout</b>, je prends tous les chiffres à partir du rang des ${RANG[q.r]}, vers la gauche. ${q.r === 1 ? `${ch(q.n, 2)} centaine${ch(q.n, 2) > 1 ? 's' : ''} = ${ch(q.n, 2) * 10} dizaines, plus ${ch(q.n, 1)} dizaine${ch(q.n, 1) > 1 ? 's' : ''}, cela fait ` : 'Il y a '}<b>${q.bonne}</b> ${Number(q.bonne) > 1 ? RANG[q.r] : RANG[q.r].slice(0, -1)} en tout.</p>${tab(q.n)}`;
  return `${tab(q.n)}<p>${esp(q.n)} = ${CDU(q.n)} : ${[ch(q.n, 2) * 100, ch(q.n, 1) * 10, ch(q.n, 0)].filter(Boolean).join(' + ')}. Il se dit « ${nom(q.n)} ».${ch(q.n, 1) === 0 ? ' Le <b>0</b> garde la place des dizaines.' : ''}</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.n ? `${esp(q.n)} se dit « ${nom(q.n)} ».` : '');
