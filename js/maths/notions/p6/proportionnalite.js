// P6 · Grandeurs et mesures · « Proportionnalité (synthèse) »
// (référentiel FWB, 6e primaire, bloc 2.5, p. 102 : rôles du numérateur et du dénominateur d'une fraction-rapport ;
// identifier la proportionnalité directe (graphes fléchés, tableaux, énoncés) ; lien multiplicatif ou additif ;
// « nombre de… pour… » ; compléter un tableau). Montants en centimes entiers.
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType, fmt } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { espacer } from '../../lettres.js';
import { situation } from '../p4/geo.js';
import { tableau2 } from '../../dessins-geo.js';
import { grapheFleche } from '../../dessins-p5.js';
import { frac, lireFraction } from './grandeurs6.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Compléter un tableau par un multiple', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Passer par 1, additionner deux colonnes', emoji: '1f680' },
  { nom: 'Défi', detail: 'Proportionnel ou pas ? Le rapport, problèmes', emoji: '1f3c6' },
];
const eur = (c) => fmt(c, 2).replace(/,00$/, '');
const vg = (x) => espacer(Math.floor(x)) + (Number.isInteger(x) ? '' : ',' + String(x).split('.')[1]); // 62,5 ; 1 500
const de = (mot) => (/^[aeiouéèh]/i.test(mot) ? `d'${mot}` : `de ${mot}`);
const dessin = (h) => `<span class="dessin">${h}</span>`;
// Situations : [ce qu'on compte, ce qui suit, quantité pour 1 (entier ou centimes), unité, est-ce de l'argent ?]
const SIT = [['cahiers', 'Prix (€)', [150, 250, 120, 175], '€', true], ['personnes', 'Farine (g)', [50, 75, 125], 'g', false], ['heures', 'Distance (km)', [12, 15, 18], 'km', false], ['paquets', 'Biscuits', [8, 12, 15], '', false]];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['multiple', 'multiple', 'fleche', 'multiple', 'probleme'], ['parUn', 'somme', 'fleche', 'multiple', 'probleme'], ['propOuPas', 'rapport', 'parUn', 'somme', 'probleme', 'propOuPas']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), [g, d, us, u, argent] = choisir(rnd, SIT), un = choisir(rnd, us);
    const val = (n) => (argent ? eur(n * un) : espacer(n * un)), cellule = (n) => val(n);
    if (type === 'multiple') { // 2 → 7,50 ; 6 → … (× 3)
      const a = entre(rnd, 2, 4), k = entre(rnd, 2, 4), b = a * k;
      return { type, g, d, un, argent, a, b, k, id: `m-${g}-${un}-${a}-${b}`, enonce: `Complète le tableau (c'est proportionnel) :${dessin(tableau2([d], [String(a), String(b)], [[cellule(a), '…']], { coin: g[0].toUpperCase() + g.slice(1) }))}`, saisie: true, bonne: val(b) };
    }
    if (type === 'parUn') { // 4 → 10 € ; 7 → … (passer par 1)
      const a = choisir(rnd, [2, 4, 5]), b = choisir(rnd, [3, 7, 9, 11].filter((x) => x % a));
      return { type, g, d, un, argent, a, b, id: `u-${g}-${un}-${a}-${b}`, enonce: `Complète le tableau (c'est proportionnel) :${dessin(tableau2([d], ['1', String(a), String(b)], [['', cellule(a), '…']], { coin: g[0].toUpperCase() + g.slice(1) }))}(Passe par 1.)`, saisie: true, bonne: val(b) };
    }
    if (type === 'somme') { // pour 8, j'additionne les colonnes 3 et 5
      const a = entre(rnd, 2, 4), b = entre(rnd, a + 1, 7);
      return { type, g, d, un, argent, a, b, id: `s-${g}-${un}-${a}-${b}`, enonce: `Complète le tableau (c'est proportionnel) :${dessin(tableau2([d], [String(a), String(b), String(a + b)], [[cellule(a), cellule(b), '…']], { coin: g[0].toUpperCase() + g.slice(1) }))}`, saisie: true, bonne: val(a + b) };
    }
    if (type === 'fleche') { // graphe fléché : la règle
      const k = choisir(rnd, [3, 4, 5, 6, 8, 12, 15]), xs = [2, 3, 5, entre(rnd, 6, 10)];
      return { type, k, xs, id: `f-${k}-${xs[3]}`, enonce: `Quelle est la règle de ce graphe fléché ?${dessin(grapheFleche(xs.map((x) => [x, x * k]), '?', { gauche: 'entre', droite: 'sort' }))}`, choix: melanger([`× ${k}`, `+ ${xs[0] * k - xs[0]}`, `× ${k + 1}`], rnd), bonne: `× ${k}` };
    }
    if (type === 'propOuPas') {
      const [q, r, pq] = choisir(rnd, [
        ['Le prix de baguettes et le nombre de baguettes achetées (même boulangerie).', 'proportionnel', '2 fois plus de baguettes, 2 fois plus cher.'],
        ['L\'âge d\'un frère et celui de sa sœur.', 'pas proportionnel', 'L\'écart reste le même (lien additif) : quand l\'un double, l\'autre ne double pas.'],
        ['La taille d\'un enfant et son âge.', 'pas proportionnel', 'À 16 ans, on ne mesure pas 2 fois plus qu\'à 8 ans.'],
        ['La quantité de farine et le nombre de crêpes (même recette).', 'proportionnel', '2 fois plus de crêpes demandent 2 fois plus de farine.'],
        ['La distance parcourue et le temps, à vitesse constante.', 'proportionnel', 'En 2 fois plus de temps, on va 2 fois plus loin.'],
        ['Le nombre de joueurs d\'une équipe de football et la durée du match.', 'pas proportionnel', 'La durée du match ne dépend pas du nombre de joueurs.'],
      ]);
      return situation({ id: `p-${q}`, question: `Ces deux grandeurs sont-elles proportionnelles ? ${q}`, choix: ['proportionnel', 'pas proportionnel'], bonne: r, pourquoi: pq });
    }
    if (type === 'rapport') { // « 1 bille sur 4 est rouge » → 1/4
      const n = entre(rnd, 1, 3), d = entre(rnd, n + 2, 9), [lieu, nom, un, plus] = choisir(rnd, [['Dans une boite', 'bille', 'est rouge', 'sont rouges'], ['Dans la classe', 'élève', 'vient à vélo', 'viennent à vélo'], ['Dans le bouquet', 'fleur', 'est jaune', 'sont jaunes']]);
      return { type, n, d, nom, id: `r-${n}-${d}-${nom}`, enonce: `${lieu}, <b>${n} ${nom}${n > 1 ? 's' : ''} sur ${d}</b> ${n > 1 ? plus : un}. <b>Écris ce rapport en fraction.</b> (Par exemple 2/5.)`, saisie: true, bonne: `${n}/${d}` };
    }
    return pb(rnd);
  });
}

function pb(rnd) {
  const qui = prenom(rnd), s = choisir(rnd, ['cahiers', 'recette', 'voiture']);
  if (s === 'cahiers') { const a = choisir(rnd, [4, 5]), p = choisir(rnd, [250, 150, 120, 200]), b = choisir(rnd, [3, 7, 9]); return probleme({ id: `pb-c-${a}-${p}-${b}`, histoire: `${a} cahiers coutent ${eur(a * p)} €. ${qui} veut en acheter ${b}.`, question: `Combien paiera-t-${il(qui)}, en euros ?`, calcul: `(${eur(a * p)} : ${a}) × ${b}`, bonne: eur(b * p), cherche: 'le prix d\'un cahier (je passe par 1), puis le prix de ' + b + ' cahiers.', etapes: [`${eur(a * p)} : ${a} = ${eur(p)} €`, `${eur(p)} × ${b} = ${eur(b * p)} €`], phrase: `${qui} paiera ${eur(b * p)} €.` }); }
  if (s === 'recette') { const f = choisir(rnd, [200, 250, 300]), n = choisir(rnd, [6, 8, 10, 12]); return probleme({ id: `pb-r-${f}-${n}`, histoire: `Pour 4 personnes, une recette de crêpes demande ${f} g de farine. ${qui} fait des crêpes pour ${n} personnes.`, question: 'Combien de grammes de farine faut-il ?', calcul: `(${f} : 4) × ${n}`, implicites: [4], bonne: vg((f / 4) * n), cherche: 'la farine pour 1 personne, puis pour ' + n + ' personnes.', etapes: [`${f} : 4 = ${vg(f / 4)} g pour 1 personne`, `${vg(f / 4)} × ${n} = ${vg((f / 4) * n)} g`], phrase: `Il faut ${vg((f / 4) * n)} g de farine.` }); }
  const km = choisir(rnd, [60, 80, 90]), h = choisir(rnd, [2, 3, 4]);
  return probleme({ id: `pb-v-${km}-${h}`, histoire: `La voiture des parents de ${qui} roule à vitesse constante : ${km} km en 1 heure.`, question: `Quelle distance parcourt-elle en ${h} heures ?`, calcul: `${km} × ${h}`, bonne: String(km * h), cherche: `${h} fois plus de temps, ${h} fois plus de distance.`, etapes: [`${km} × ${h} = ${km * h} km`], phrase: `Elle parcourt ${km * h} km.` });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'rapport') { const f = lireFraction(r); return !!f && f[1] > 0 && f[0] * q.d === q.n * f[1]; } // les fractions égales sont justes aussi
  return lireNombre(String(r ?? '').replace(/\s*(€|euros?|g|km|biscuits?)\.?$/i, ''), 2) === lireNombre(q.bonne, 2);
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'probleme') return explicationProbleme(q);
  const v = (n) => (q.argent ? eur(n * q.un) : espacer(n * q.un));
  if (q.type === 'multiple') return `<p>${q.b} = ${q.a} × ${q.k} : il y a ${q.k} fois plus ${de(q.g)}, donc ${q.k} fois plus ${q.argent ? 'cher' : de(q.d.replace(/ \(.*\)$/, '').toLowerCase())}. ${v(q.a)} × ${q.k} = <b>${q.bonne}</b>.</p>`;
  if (q.type === 'parUn') return `<p>Je passe par 1. Pour 1 : ${v(q.a)} : ${q.a} = ${v(1)}. Pour ${q.b} : ${v(1)} × ${q.b} = <b>${q.bonne}</b>.</p>`;
  if (q.type === 'somme') return `<p>${q.a + q.b} = ${q.a} + ${q.b} : j'additionne les deux colonnes. ${v(q.a)} + ${v(q.b)} = <b>${q.bonne}</b>.</p>`;
  if (q.type === 'fleche') return `<p>${q.xs.map((x) => `${x} → ${x * q.k}`).join(' ; ')} : chaque nombre est multiplié par ${q.k}. La règle est <b>× ${q.k}</b>. (« + » ne marche pas pour toutes les flèches.)</p>`;
  return `<p>« ${q.n} sur ${q.d} » : le numérateur (${q.n}) compte ceux dont on parle, le dénominateur (${q.d}) compte tout le groupe. Réponse : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
