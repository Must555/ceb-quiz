// P5 · Nombres et calculs · « Additions et soustractions de décimaux »
// (référentiel FWB, 5e primaire, bloc 3.2, p. 89-90 : additions de trois termes maximum, limitées au millième ;
// soustractions limitées au millième, par compensation et/ou emprunt ; vérification par l'opération réciproque).
// Les nombres sont gardés en millièmes entiers ; l'opération posée montre trois chiffres après la virgule.
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, fmt, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { colonnes } from '../p4/calcul-ecrit.js';
import { dec } from './decimaux-millieme.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Dixièmes et centièmes, deux nombres', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Millièmes, trois nombres', emoji: '1f680' },
  { nom: 'Défi', detail: 'Nombres entiers, zéros, erreurs', emoji: '1f3c6' },
];
// Un décimal de 1, 2 ou 3 chiffres après la virgule (en millièmes), partie entière jusqu'à max.
function nombre(rnd, max, nd) { const d = nd === 1 ? entre(rnd, 1, 9) * 100 : nd === 2 ? entre(rnd, 1, 99) * 10 : entre(rnd, 1, 999); return entre(rnd, 0, max) * 1000 + d; }
const nd = (v) => (v % 10 ? 3 : v % 100 ? 2 : v % 1000 ? 1 : 0);
// Autant de chiffres après la virgule que le nombre qui en a le plus.
const nbDec = (x) => (dec(x).split(',')[1] ?? '').length;
const pose = (op, t, r) => colonnes(op, t, r, Math.max(1, ...t.map(nbDec)));
// Les prix s'écrivent avec deux chiffres après la virgule : 24,50 €.
const eur = (v) => fmt(v / 10, 2), poseEur = (op, t, r) => colonnes(op, t.map((x) => x / 10), r / 10, 2);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['addition', 'soustraction', 'complement', 'probleme'], ['addition', 'soustraction', 'erreur', 'complement', 'probleme', 'verifier'], ['addition', 'soustraction', 'erreur', 'verifier', 'probleme', 'soustraction']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'addition') {
      const n = niveau === 0 ? 2 : entre(rnd, 2, 3), t = Array.from({ length: n }, (_, i) => nombre(rnd, niveau === 0 ? 99 : 999, niveau === 0 ? entre(rnd, 1, 2) : entre(rnd, 1, 3)));
      if (new Set(t.map(nd)).size < 2) return null; // des longueurs différentes : il faut ajouter des zéros
      const r = t.reduce((a, b) => a + b, 0);
      return { type, t, r, id: `a-${t.join('+')}`, enonce: `Calcule (pose l'opération si tu veux) :${grand(t.map(dec).join(' + '))}`, saisie: true, bonne: dec(r) };
    }
    if (type === 'soustraction') {
      const entier = niveau === 2 && rnd() < 0.5, a = entier ? entre(rnd, 2, 99) * 1000 : nombre(rnd, niveau === 0 ? 99 : 999, niveau === 0 ? 1 : entre(rnd, 1, 3));
      const b = nombre(rnd, Math.max(0, Math.floor(a / 1000) - 1), niveau === 0 ? 2 : entre(rnd, 2, 3));
      if (b >= a || nd(a) === nd(b) && !entier) return null;
      return { type, t: [a, b], r: a - b, entier, id: `s-${a}-${b}`, enonce: `Calcule (pose l'opération si tu veux) :${grand(`${dec(a)} − ${dec(b)}`)}`, saisie: true, bonne: dec(a - b) };
    }
    if (type === 'complement') {
      const cible = niveau === 0 ? 1000 : choisir(rnd, [1000, 2000, 5000, 10000]), a = niveau === 0 ? choisir(rnd, [100, 200, 250, 300, 400, 500, 600, 700, 750, 800, 900]) : entre(rnd, 1, cible / 10 - 1) * 10;
      return { type, cible, a, id: `c-${cible}-${a}`, enonce: `Complète :${grand(`${dec(a)} + … = ${dec(cible)}`)}`, saisie: true, bonne: dec(cible - a) };
    }
    if (type === 'erreur') {
      // Calcul mal aligné : les derniers chiffres alignés au lieu des virgules.
      const a = entre(rnd, 2, 9) * 1000 + entre(rnd, 1, 9) * 100, b = entre(rnd, 1, 9) * 1000 + entre(rnd, 11, 99) * 10, faux = a / 10 + b, qui = prenom(rnd);
      if (b % 100 === 0) return null; // b doit avoir 2 décimales, sinon l'erreur d'alignement n'existe pas
      const choix = ['Il faut aligner les virgules, pas les derniers chiffres.', 'Il a oublié une retenue.', 'Il n\'y a pas d\'erreur.'];
      return { type, a, b, faux, qui, id: `e-${a}-${b}`, enonce: `${qui} a calculé ${grand(`${dec(a)} + ${dec(b)} = ${dec(faux)}`)}Où est l'erreur ?`, choix: melanger(choix.map((c) => (il(qui) === 'elle' ? c.replace('Il a oublié', 'Elle a oublié') : c)), rnd), bonne: choix[0] };
    }
    if (type === 'verifier') {
      const a = nombre(rnd, 50, 2), b = nombre(rnd, Math.floor(a / 1000) - 1 < 0 ? 0 : Math.floor(a / 1000) - 1, 2), r = a - b;
      if (r <= 0) return null;
      const bon = `${dec(r)} + ${dec(b)}`;
      return { type, a, b, r, id: `v-${a}-${b}`, enonce: `Pour vérifier ${grand(`${dec(a)} − ${dec(b)} = ${dec(r)},`)}quel calcul faut-il faire ?`, choix: melanger([bon, `${dec(r)} − ${dec(b)}`, `${dec(a)} + ${dec(b)}`], rnd), bonne: bon };
    }
    // Problèmes : courses, monnaie, longueurs.
    const qui = prenom(rnd), sorte = choisir(rnd, ['courses', 'monnaie', 'ficelle']);
    if (sorte === 'courses') {
      const p = [entre(rnd, 600, 2500), entre(rnd, 80, 450)].map((x) => x * 10), r = p[0] + p[1]; // livre 6 à 25 €, cahier 0,80 à 4,50 €
      return probleme({ id: `pb-c-${p.join('-')}`, histoire: `${qui} achète un livre à ${eur(p[0])} € et un cahier à ${eur(p[1])} €.`, question: 'Combien paie-t-' + il(qui) + ' en tout, en euros ?', calcul: `${dec(p[0])} + ${dec(p[1])}`, k: 3, bonne: eur(r), cherche: 'le total (une addition, virgule sous virgule).', etapes: [`Je pose :${poseEur('+', p, r)}`], phrase: `${maj(il(qui))} paie ${eur(r)} €.` });
    }
    if (sorte === 'monnaie') {
      const billet = choisir(rnd, [20, 50]), p = entre(rnd, billet === 20 ? 500 : 2100, billet * 100 - 50) * 10, r = billet * 1000 - p;
      return probleme({ id: `pb-m-${billet}-${p}`, histoire: `${qui} achète un jeu à ${eur(p)} €. ${maj(il(qui))} paie avec un billet de ${billet} €.`, question: 'Combien lui rend-on, en euros ?', calcul: `${billet} − ${dec(p)}`, k: 3, bonne: eur(r), cherche: `ce qui reste quand j'enlève le prix du jeu au billet de ${billet} € (${billet} = ${billet},00).`, etapes: [`Je pose :${poseEur('−', [billet * 1000, p], r)}`, `Vérification : ${eur(r)} + ${eur(p)} = ${billet},00`], phrase: `On lui rend ${eur(r)} €.` });
    }
    const L = entre(rnd, 2, 9) * 1000 + choisir(rnd, [0, 500, 250]), c = entre(rnd, 1, Math.floor(L / 1000) - 1) * 1000 + choisir(rnd, [750, 125, 600, 375]), r = L - c;
    if (r <= 0) return null;
    return probleme({ id: `pb-f-${L}-${c}`, histoire: `${qui} a une ficelle de ${dec(L)} m. ${maj(il(qui))} en coupe ${dec(c)} m pour un cerf-volant.`, question: 'Quelle longueur de ficelle reste-t-il, en mètres ?', calcul: `${dec(L)} − ${dec(c)}`, k: 3, bonne: dec(r), cherche: 'ce qui reste (une soustraction, virgule sous virgule).', etapes: [`Je pose :${pose('−', [L, c], r)}`], phrase: `Il reste ${dec(r)} m.` });
  });
}
const maj = (s) => s[0].toUpperCase() + s.slice(1);

export function estJuste(q, r) { return q.choix ? r === q.bonne : lireNombre(r, 3) === lireNombre(q.bonne, 3); }

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'addition') return `<p>Virgule sous virgule ; j'ajoute des zéros pour avoir le même nombre de chiffres après la virgule, puis je calcule de droite à gauche :</p>${pose('+', q.t, q.r)}<p>Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'soustraction') return `<p>Virgule sous virgule${q.entier ? ` (${dec(q.t[0])} = ${dec(q.t[0])},${'0'.repeat(Math.max(1, nbDec(q.t[1])))})` : ''} ; j'ajoute des zéros, puis je calcule de droite à gauche avec les emprunts :</p>${pose('−', q.t, q.r)}<p>Je vérifie : ${q.bonne} + ${dec(q.t[1])} = ${dec(q.t[0])}. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'complement') return `<p>${dec(q.cible)} − ${dec(q.a)} = <b>${q.bonne}</b> (je vérifie : ${dec(q.a)} + ${q.bonne} = ${dec(q.cible)}).</p>`;
  if (q.type === 'erreur') return `<p>${q.qui} a mis le dernier chiffre de ${dec(q.a)} sous celui de ${dec(q.b)} : ${dec(q.a)} est devenu ${dec(q.a / 10)}. Virgule sous virgule, on trouve ${dec(q.a)} + ${dec(q.b)} = <b>${dec(q.a + q.b)}</b>.</p>`;
  return `<p>Pour vérifier une soustraction, j'additionne la différence et le nombre enlevé : ${dec(q.r)} + ${dec(q.b)} = ${dec(q.a)}. Réponse : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
