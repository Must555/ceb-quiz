// P6 · Nombres et calculs · « Additions et soustractions jusqu'au millième »
// (référentiel FWB, 6e primaire, bloc 3.2, p. 106 : additionner jusqu'à trois termes limités au millième ; soustraire des
// nombres limités au millième, par compensation ou emprunt ; partie entière jusqu'aux unités de mille).
// Nombres gardés en millièmes entiers ; l'opération posée montre trois chiffres après la virgule.
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, fmt, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { colonnes } from '../p4/calcul-ecrit.js';
import { dec } from '../p5/decimaux-millieme.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Deux nombres, virgule sous virgule', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Trois nombres, des zéros à ajouter, la compensation', emoji: '1f680' },
  { nom: 'Défi', detail: 'Grands nombres, erreurs, problèmes', emoji: '1f3c6' },
];
// Un décimal de nd chiffres après la virgule (en millièmes), partie entière jusqu'à max.
function nombre(rnd, max, nd) { const d = nd === 1 ? entre(rnd, 1, 9) * 100 : nd === 2 ? entre(rnd, 1, 99) * 10 : entre(rnd, 1, 999); return entre(rnd, 0, max) * 1000 + d; }
const nd = (v) => (v % 10 ? 3 : v % 100 ? 2 : v % 1000 ? 1 : 0);
const pose = (op, t, r) => colonnes(op, t, r, 3);
const eur = (v) => fmt(v / 10, 2);
// Un prix vraisemblable de a à b euros (en millièmes) : 12,50 € ; 4,99 € ; 7,95 €.
const prix = (rnd, a, b) => 10 * (100 * entre(rnd, a, b) + choisir(rnd, [0, 20, 49, 50, 75, 90, 95, 99]));
const maj = (s) => s[0].toUpperCase() + s.slice(1);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['addition', 'soustraction', 'compensation', 'addition', 'probleme'], ['addition', 'soustraction', 'compensation', 'zeros', 'probleme', 'addition'], ['addition', 'soustraction', 'erreur', 'compensation', 'probleme', 'zeros']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'addition') {
      const n = niveau === 0 ? 2 : 3, max = niveau === 2 ? 9999 : 999, t = Array.from({ length: n }, () => nombre(rnd, max, entre(rnd, 1, 3)));
      if (new Set(t.map(nd)).size < 2) return null; // des longueurs différentes : il faut ajouter des zéros
      const r = t.reduce((a, b) => a + b, 0);
      if (r >= 10000000) return null;
      return { type, t, r, id: `a-${t.join('+')}`, enonce: `Calcule (pose l'opération si tu veux) :${grand(t.map(dec).join(' + '))}`, saisie: true, bonne: dec(r) };
    }
    if (type === 'soustraction' || type === 'zeros') { // « zeros » : un nombre entier moins un décimal au millième (30 − 7,465)
      const a = type === 'zeros' ? entre(rnd, 2, niveau === 2 ? 999 : 99) * 1000 : nombre(rnd, niveau === 2 ? 9999 : 999, entre(rnd, 1, 2));
      const b = nombre(rnd, Math.max(0, Math.floor(a / 1000) - 1), 3);
      if (b >= a || (type === 'soustraction' && nd(a) === 3)) return null;
      return { type, t: [a, b], r: a - b, id: `s-${a}-${b}`, enonce: `Calcule (pose l'opération si tu veux) :${grand(`${dec(a)} − ${dec(b)}`)}`, saisie: true, bonne: dec(a - b) };
    }
    if (type === 'compensation') { // 7,25 − 1,99 = 7,26 − 2 ; on demande le nombre transformé ou le résultat
      const b0 = entre(rnd, 1, 9) * 1000, ecart = choisir(rnd, niveau === 0 ? [10, 100] : [10, 100, 1, 20]), b = b0 - ecart, a = entre(rnd, b0 / 1000 + 1, 30) * 1000 + entre(rnd, 1, 99) * 10;
      const demande = rnd() < 0.5 ? 'a' : 'r';
      return { type, a, b, b0, ecart, demande, id: `c-${a}-${b}-${demande}`, enonce: demande === 'a' ? `Calcule par compensation : j'ajoute ${dec(ecart)} aux deux nombres.${grand(`${dec(a)} − ${dec(b)} = … − ${dec(b0)}`)}` : `Calcule de tête (par compensation) :${grand(`${dec(a)} − ${dec(b)} = …`)}`, saisie: true, bonne: dec(demande === 'a' ? a + ecart : a - b) };
    }
    if (type === 'erreur') { // l'erreur classique : les derniers chiffres alignés au lieu des virgules, ou la compensation d'un seul côté
      const qui = prenom(rnd), sorte = choisir(rnd, ['aligne', 'compense']);
      if (sorte === 'aligne') {
        const a = entre(rnd, 2, 9) * 1000 + entre(rnd, 1, 9) * 100, b = entre(rnd, 1, 9) * 1000 + entre(rnd, 11, 99) * 10, faux = a / 10 + b;
        if (b % 100 === 0) return null; // 7,5 a un seul chiffre après la virgule : il n'y aurait pas d'erreur
        return { type, sorte, a, b, qui, id: `e-a-${a}-${b}`, enonce: `${qui} a posé ${dec(a)} + ${dec(b)} en mettant le dernier chiffre de ${dec(a)} sous le dernier chiffre de ${dec(b)}. ${maj(il(qui))} trouve ${dec(faux)}. <b>Quel est le bon résultat ?</b>`, choix: melanger([dec(a + b), dec(faux), dec(a + b + 1000)], rnd), bonne: dec(a + b) };
      }
      const b0 = entre(rnd, 2, 9) * 1000, b = b0 - 10, a = entre(rnd, 10, 40) * 1000 + entre(rnd, 11, 99) * 10;
      const choix = [`${dec(a + 10)} − ${dec(b0)}`, `${dec(a - 10)} − ${dec(b0)}`, `${dec(a)} − ${dec(b0)}`];
      return { type, sorte, a, b, b0, qui, id: `e-c-${a}-${b}`, enonce: `${qui} veut calculer ${grand(`${dec(a)} − ${dec(b)}`)}par compensation. Quel calcul donne le même résultat ?`, choix: melanger([...choix], rnd), bonne: choix[0] };
    }
    // Problèmes : courses, monnaie, distances.
    const qui = prenom(rnd), sorte = choisir(rnd, ['courses', 'monnaie', 'colis']);
    if (sorte === 'courses') {
      const p = [prix(rnd, 6, 24), prix(rnd, 1, 4), prix(rnd, 2, 8)], r = p[0] + p[1] + p[2]; // livre, cahier, trousse
      return probleme({ id: `pb-c-${p.join('-')}`, histoire: `${qui} achète un livre à ${eur(p[0])} €, un cahier à ${eur(p[1])} € et une trousse à ${eur(p[2])} €.`, question: `Combien paie-t-${il(qui)} en tout, en euros ?`, calcul: `${eur(p[0])} + ${eur(p[1])} + ${eur(p[2])}`, bonne: eur(r), cherche: 'le total : une addition de trois nombres, virgule sous virgule.', etapes: [`${eur(p[0])} + ${eur(p[1])} + ${eur(p[2])} = ${eur(r)} €`], phrase: `${qui} paie ${eur(r)} €.` });
    }
    if (sorte === 'monnaie') {
      const billet = choisir(rnd, [20, 50]), p = prix(rnd, billet === 20 ? 5 : 21, billet - 1), r = billet * 1000 - p;
      return probleme({ id: `pb-m-${billet}-${p}`, histoire: `${qui} achète un jeu à ${eur(p)} €. ${maj(il(qui))} paie avec un billet de ${billet} €.`, question: 'Combien lui rend-on, en euros ?', calcul: `${billet} − ${eur(p)}`, bonne: eur(r), cherche: 'ce qui reste du billet quand on enlève le prix du jeu : une soustraction.', etapes: [`${billet},00 − ${eur(p)} = ${eur(r)} €`], phrase: `On rend ${eur(r)} € à ${qui}.` });
    }
    const a = entre(rnd, 2, 9) * 1000 + entre(rnd, 1, 9) * 100, b = entre(rnd, 1, Math.floor(a / 1000) - 1 || 1) * 1000 + entre(rnd, 101, 999); // colis en kg, au gramme
    if (b >= a || b % 10 === 0) return null;
    return probleme({ id: `pb-k-${a}-${b}`, histoire: `${qui} envoie deux colis. Le premier pèse ${dec(a)} kg et le deuxième ${dec(b)} kg.`, question: 'Combien de kilogrammes le premier pèse-t-il de plus ?', calcul: `${dec(a)} − ${dec(b)}`, bonne: dec(a - b), cherche: 'l\'écart entre les deux masses : une soustraction, virgule sous virgule.', etapes: [`${fmt(a, 3)} − ${fmt(b, 3)} = ${fmt(a - b, 3)} kg`], phrase: `Le premier colis pèse ${dec(a - b)} kg de plus.` });
  });
}

export function estJuste(q, r) { return q.choix ? r === q.bonne : lireNombre(r, 3) === lireNombre(q.bonne, 3); }

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'addition') return `<p>Virgule sous virgule ; j'ajoute des zéros pour avoir 3 chiffres après la virgule, puis je calcule de droite à gauche :</p>${pose('+', q.t, q.r)}<p>Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'soustraction' || q.type === 'zeros') return `<p>Virgule sous virgule ; j'ajoute des zéros${q.type === 'zeros' ? ` (${dec(q.t[0])} = ${dec(q.t[0])},000)` : ''}, puis je calcule de droite à gauche avec les emprunts :</p>${pose('−', q.t, q.r)}<p>Je vérifie : ${q.bonne} + ${dec(q.t[1])} = ${dec(q.t[0])}.</p>`;
  if (q.type === 'compensation') return `<p>J'ajoute ${dec(q.ecart)} aux <b>deux</b> nombres : l'écart ne change pas. ${dec(q.a)} − ${dec(q.b)} = ${dec(q.a + q.ecart)} − ${dec(q.b0)} = ${dec(q.a - q.b)}. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.sorte === 'aligne') return `<p>Il faut mettre la <b>virgule sous la virgule</b> : ${dec(q.a)} = ${fmt(q.a, 3)} et ${dec(q.b)} = ${fmt(q.b, 3)}. ${dec(q.a)} + ${dec(q.b)} = <b>${q.bonne}</b>.</p>`;
  return `<p>${dec(q.b)} + 0,01 = ${dec(q.b0)} : j'ajoute 0,01 au nombre enlevé, donc j'ajoute aussi 0,01 au premier nombre : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
