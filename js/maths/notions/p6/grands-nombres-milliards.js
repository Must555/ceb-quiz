// P6 · Nombres et calculs · « Les grands nombres jusqu'aux milliards ; le rôle du zéro »
// (référentiel FWB, 6e primaire, bloc 3.1, p. 103 : nommer et écrire des nombres jusqu'aux milliards avec les noms des
// rangs et des classes ; expliquer la présence du zéro, aussi dans un nombre décimal ; décomposer et recomposer).
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, choisirType } from '../../outils.js';
import { enLettres, espacer, chiffre, RANGS } from '../../lettres.js';
import { probleme, explicationProbleme } from '../../contextes.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Les millions : lire, écrire, la valeur d\'un chiffre', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Les milliards, décomposer, le zéro', emoji: '1f680' },
  { nom: 'Défi', detail: 'Comparer, les zéros pièges, problèmes', emoji: '1f3c6' },
];
const e = espacer;
const CLASSES = ['unités', 'mille', 'millions', 'milliards'];
// Un grand nombre « lisible » : quelques chiffres significatifs suivis de zéros, parfois un zéro au milieu.
export function tirer(rnd, niveau) {
  const max = niveau === 0 ? 8 : 11; // rang le plus haut : centaines de million (8) ou de milliard (11)
  const haut = entre(rnd, niveau === 0 ? 6 : 9, max), k = entre(rnd, 2, 4);
  let n = 0;
  for (let i = 0; i < k; i++) n += entre(rnd, i ? 0 : 1, 9) * 10 ** (haut - i);
  if (rnd() < 0.4) n += entre(rnd, 1, 9) * 10 ** entre(rnd, 3, haut - k); // un chiffre isolé plus bas : des zéros au milieu
  return n;
}
const nbChiffres = (n) => String(n).length;

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['chiffres', 'lettres', 'valeur', 'rang', 'chiffres'], ['chiffres', 'lettres', 'valeur', 'decomposer', 'zero', 'rang'], ['comparer', 'zeros', 'decomposer', 'probleme', 'lettres', 'zero', 'valeur']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), n = tirer(rnd, niveau);
    if (type === 'chiffres') // lettres → chiffres
      return { type, n, id: `c-${n}`, enonce: `Écris ce nombre en chiffres :${grand(enLettres(n))}`, saisie: true, bonne: e(n) };
    if (type === 'lettres') { // chiffres → lettres : les erreurs classiques (une classe de trop ou de moins)
      const autres = [n * 1000, Math.floor(n / 1000)].filter((x) => x >= 1000 && x <= 999999999999 && x !== n);
      if (autres.length < 2) return null;
      return { type, n, id: `l-${n}`, enonce: `Comment se lit ce nombre ?${grand(e(n))}`, choix: melanger([n, ...autres].map(enLettres), rnd), bonne: enLettres(n) };
    }
    if (type === 'valeur' || type === 'rang') {
      const s = String(n), i = entre(rnd, 0, s.length - 1), c = s[i], r = s.length - 1 - i;
      if (c === '0' || s.split('').filter((x) => x === c).length > 1) return null; // le chiffre n'apparait qu'une fois
      if (type === 'rang') return { type, n, r, id: `r-${n}-${r}`, enonce: `Dans ${grand(`${e(n)},`)}quel est le chiffre des <b>${RANGS[r]}</b> ?`, saisie: true, bonne: c };
      return { type, n, r, c, id: `v-${n}-${r}`, enonce: `Dans ${grand(`${e(n)},`)}que vaut le chiffre <b>${c}</b> ?`, saisie: true, bonne: e(Number(c) * 10 ** r) };
    }
    if (type === 'decomposer') { // « 4 milliards + 30 millions + 500 000 »
      const parts = [3, 2, 1, 0].map((k) => [k, Math.floor(n / 1000 ** k) % 1000]).filter(([, v]) => v);
      if (parts.length < 2) return null;
      const ecr = parts.map(([k, v]) => (k >= 2 ? `${v} ${CLASSES[k]}` : e(v * 1000 ** k))).join(' + ');
      return { type, n, id: `d-${n}`, enonce: `Écris ce nombre en chiffres :${grand(ecr.replace(/^1 (millions|milliards)/, (m, x) => `1 ${x.slice(0, -1)}`).replace(/\+ 1 (millions|milliards)/g, (m, x) => `+ 1 ${x.slice(0, -1)}`))}`, saisie: true, bonne: e(n) };
    }
    if (type === 'zeros') { // combien de zéros ? (trois millions → 6 zéros)
      const [mot, z] = choisir(rnd, [['un million', 6], ['un milliard', 9], ['dix millions', 7], ['cent-mille', 5], ['cent millions', 8], ['dix milliards', 10]]);
      return { type, mot, z, id: `z-${mot}`, enonce: `Combien de zéros faut-il pour écrire <b>${mot}</b> en chiffres ?`, saisie: true, bonne: String(z) };
    }
    if (type === 'zero') { // le zéro dans un nombre décimal : 4,05 ≠ 4,5 ; 2,50 = 2,5
      const a = entre(rnd, 1, 99), b = entre(rnd, 1, 9), sorte = choisir(rnd, ['egal', 'dixiemes']);
      if (sorte === 'egal') return { type, sorte, a, b, id: `ze-${a}-${b}`, enonce: `Quel nombre est égal à ${grand(`${a},${b}0 ?`)}`, choix: melanger([`${a},${b}`, `${a},0${b}`, e(a * 100 + b * 10)], rnd), bonne: `${a},${b}` };
      const cent = rnd() < 0.4; // parfois le chiffre des centièmes : la réponse n'est pas toujours 0
      return { type, sorte, a, b, cent, id: `zd-${a}-${b}-${cent}`, enonce: `Quel est le <b>chiffre des ${cent ? 'centièmes' : 'dixièmes'}</b> dans ${grand(`${a},0${b} ?`)}`, saisie: true, bonne: cent ? String(b) : '0' };
    }
    if (type === 'comparer') { // le plus grand : même nombre de chiffres, ou une classe de plus
      const autres = [n + 10 ** entre(rnd, 3, nbChiffres(n) - 2) * choisir(rnd, [1, -1]), Math.floor(n / 1000) * 10 + entre(rnd, 1, 9)].filter((x) => x > 0 && x !== n);
      const tous = [...new Set([n, ...autres])];
      if (tous.length < 3) return null;
      const plus = rnd() < 0.5, bonne = e(plus ? Math.max(...tous) : Math.min(...tous));
      return { type, n, plus, id: `co-${tous.join('-')}-${plus}`, enonce: `Quel est le nombre <b>le plus ${plus ? 'grand' : 'petit'}</b> ?`, choix: melanger(tous.map((x) => e(x)), rnd), bonne };
    }
    return pb(rnd);
  });
}

// Problèmes de grands nombres (contextes inventés, nombres ronds).
function pb(rnd) {
  const s = choisir(rnd, ['usine', 'site', 'livres']);
  if (s === 'usine') {
    const p = entre(rnd, 12, 95) * 100000, m = entre(rnd, 3, 12);
    return probleme({ id: `pb-u-${p}-${m}`, histoire: `Une usine fabrique ${e(p)} bouchons par mois.`, question: `Combien de bouchons fabrique-t-elle en ${m} mois ?`, calcul: `${e(p)} × ${m}`, bonne: e(p * m), cherche: 'le nombre de bouchons pour tous les mois.', etapes: [`${e(p)} × ${m} = ${e(p * m)}`], phrase: `L'usine fabrique ${e(p * m)} bouchons (${enLettres(p * m)}).` });
  }
  if (s === 'site') {
    const a = entre(rnd, 11, 99) * 1000000 + entre(rnd, 1, 9) * 100000, b = entre(rnd, 11, 99) * 1000000 + entre(rnd, 1, 9) * 100000;
    if (a === b) return null;
    const [g, p] = a > b ? [a, b] : [b, a];
    return probleme({ id: `pb-s-${a}-${b}`, histoire: `Une vidéo a été vue ${e(a)} fois en janvier et ${e(b)} fois en février.`, question: `Combien de fois a-t-elle été vue de plus ${a > b ? 'en janvier' : 'en février'} ?`, calcul: `${e(g)} − ${e(p)}`, bonne: e(g - p), cherche: 'l\'écart entre les deux mois.', etapes: [`${e(g)} − ${e(p)} = ${e(g - p)}`], phrase: `Elle a été vue ${e(g - p)} fois de plus ${a > b ? 'en janvier' : 'en février'}.` });
  }
  const a = entre(rnd, 2, 9) * 1000000, b = entre(rnd, 2, 9) * 100000 + entre(rnd, 1, 9) * 10000;
  return probleme({ id: `pb-l-${a}-${b}`, histoire: `Une maison d'édition a vendu ${e(a)} livres l'an dernier et ${e(b)} livres de plus cette année.`, question: 'Combien de livres a-t-elle vendus cette année ?', calcul: `${e(a)} + ${e(b)}`, bonne: e(a + b), cherche: 'le nombre de livres de cette année : celui de l\'an dernier, plus ceux en plus.', etapes: [`${e(a)} + ${e(b)} = ${e(a + b)}`], phrase: `Elle a vendu ${e(a + b)} livres cette année.` });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  return lireNombre(r) === lireNombre(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'chiffres') return `<p>Je lis classe par classe et j'écris 3 chiffres par classe (avec des zéros s'il le faut) : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'lettres') return `<p>Je coupe en classes : ${espacer(q.n, ' | ')}. Je lis chaque classe et j'ajoute son nom : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'rang') return `<p>De droite à gauche : unités, dizaines, centaines (classe des unités), puis la même chose pour les mille, les millions, les milliards. Le chiffre des ${RANGS[q.r]} est <b>${q.bonne}</b>.</p>`;
  if (q.type === 'valeur') return `<p>Le ${q.c} est le chiffre des <b>${RANGS[q.r]}</b> : il vaut ${q.c} suivi de ${q.r} zéro${q.r > 1 ? 's' : ''}, soit <b>${q.bonne}</b>.</p>`;
  if (q.type === 'decomposer') return `<p>J'écris chaque classe avec 3 chiffres, et 000 pour une classe vide : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'zeros') return `<p>Mille = 1 000 (3 zéros) ; un million = mille fois mille = 1 000 000 (6 zéros) ; un milliard = mille millions = 1 000 000 000 (9 zéros). <b>${q.mot[0].toUpperCase() + q.mot.slice(1)}</b> : <b>${q.z} zéros</b>.</p>`;
  if (q.type === 'zero') return q.sorte === 'egal' ? `<p>Un zéro <b>à la fin</b> de la partie décimale ne change rien : ${q.a},${q.b}0 = <b>${q.bonne}</b>. Mais ${q.a},0${q.b} a un zéro aux dixièmes (il est plus petit), et ${e(q.a * 100 + q.b * 10)} n'a pas de virgule.</p>`
    : `<p>Dans ${q.a},0${q.b}, le premier chiffre après la virgule est celui des dixièmes : c'est un <b>0</b>. Le deuxième, ${q.b}, est celui des centièmes. Le chiffre des ${q.cent ? 'centièmes' : 'dixièmes'} est <b>${q.bonne}</b>.</p>`;
  if (q.type === 'comparer') return `<p>Le nombre qui a <b>le plus de chiffres</b> est le plus grand. S'ils en ont autant, je compare chiffre par chiffre en partant de la gauche. Réponse : <b>${q.bonne}</b>.</p>`;
  return '';
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
