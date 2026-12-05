// P4 · Grandeurs et mesures · « Tableaux de proportionnalité (prix au kg) »
// (référentiel FWB, 4e primaire, blocs 2.2 et 2.5, p. 69 et 72 : proportionnalité directe, prix au kg ; « nombre de…
// pour… » ; graphe fléché ou tableau ; lien multiplicatif ou additif ; compléter un tableau de proportionnalité).
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { tableau2 } from '../../dessins-geo.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Le prix de plusieurs kilos', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Compléter un tableau, trouver le × ', emoji: '1f680' },
  { nom: 'Défi', detail: 'Additionner des colonnes, est-ce proportionnel ?', emoji: '1f3c6' },
];
// Produits et prix du kilo vraisemblables (en €, de … à …).
const PROD = [['pommes', 2, 3], ['pommes de terre', 1, 2], ['tomates', 2, 4], ['carottes', 1, 2], ['poires', 2, 3], ['fraises', 6, 9], ['cerises', 6, 9], ['bananes', 2, 3]];
const dessin = (h) => `<span class="dessin">${h}</span>`;
const tab = (l1, l2, haut, bas) => dessin(tableau2([l1, l2], haut.map(() => ''), [haut, bas]).replace('<thead><tr><th></th>' + haut.map(() => '<th></th>').join('') + '</tr></thead>', ''));

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['prix', 'prix', 'prix', 'probleme'], ['tableau', 'multi', 'tableau', 'probleme'], ['colonnes', 'propo', 'tableau', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const [p, min, max] = choisir(rnd, PROD), u = entre(rnd, min, max), cher = u >= 6; // fruits chers : on en achète peu
    if (u < 2) return null;
    if (type === 'prix') {
      const k = entre(rnd, 2, cher ? 3 : 9);
      return { type, u, k, p, id: `p-${u}-${k}-${p}`, enonce: `1 kg de ${p} coute <b>${u}\u00a0€</b>. Combien coutent <b>${k} kg</b> (en €) ?`, saisie: true, bonne: String(u * k) };
    }
    if (type === 'tableau' || type === 'multi') {
      const ks = [1, ...melanger([2, 3, 4, 5, 6, 10], rnd).slice(0, 3).sort((a, b) => a - b)], cache = type === 'multi' ? -1 : entre(rnd, 1, 3);
      const bas = ks.map((k, i) => (i === cache ? '?' : u * k));
      if (type === 'multi') return { type, u, ks, id: `mu-${u}-${ks.join('')}`, enonce: `Par quel nombre multiplie-t-on la 1<sup>re</sup> ligne pour obtenir la 2<sup>e</sup> ?${tab(`${p} (kg)`, 'prix (€)', ks, bas)}`, consigneVoix: 'Par quel nombre multiplie-t-on la première ligne pour obtenir la deuxième ?', saisie: true, bonne: String(u) };
      return { type, u, ks, cache, id: `t-${u}-${ks.join('')}-${cache}`, enonce: `Ce tableau est proportionnel. Quel nombre remplace le « ? » ?${tab(`${p} (kg)`, 'prix (€)', ks, bas)}`, consigneVoix: 'Ce tableau est proportionnel. Quel nombre remplace le point d\'interrogation ?', saisie: true, bonne: String(u * ks[cache]) };
    }
    if (type === 'colonnes') {
      const a = entre(rnd, 2, 4), b = entre(rnd, 2, 5);
      if (a === b || (cher && a + b > 5)) return null;
      return { type, u, a, b, id: `co-${u}-${a}-${b}`, enonce: `${a} kg de ${p} coutent <b>${u * a}\u00a0€</b>. ${b} kg coutent <b>${u * b}\u00a0€</b>. Combien coutent <b>${a + b} kg</b> (en €) ?`, saisie: true, bonne: String(u * (a + b)) };
    }
    if (type === 'propo') {
      const oui = rnd() < 0.5, ks = [1, 2, 3, 4], bas = ks.map((k) => u * k);
      if (!oui) bas[entre(rnd, 1, 3)] += choisir(rnd, [-1, 1, 2]);
      return { type, u, ks, bas, id: `pr-${u}-${bas.join('.')}`, enonce: `Ce tableau est-il un tableau de proportionnalité ?${tab('quantité', 'prix (€)', ks, bas)}`, choix: ['Oui', 'Non'], bonne: oui ? 'Oui' : 'Non' };
    }
    const qui = prenom(rnd);
    if (rnd() < 0.5) {
      const o = entre(rnd, 1, 3), cr = 4 * o, k = entre(rnd, 2, 5);
      return probleme({ id: `pb-c-${o}-${k}`, histoire: `Pour faire ${cr} crêpes, il faut ${o} œuf${o > 1 ? 's' : ''}. ${qui} veut faire ${cr * k} crêpes.`, question: 'Combien d\'œufs lui faut-il ?', calcul: `${o} × ${k}`, bonne: String(o * k), cherche: `combien de fois ${cr} crêpes dans ${cr * k} crêpes. ${cr * k} : ${cr} = ${k}.`, etapes: [`${cr * k} crêpes, c'est ${k} fois plus que ${cr} crêpes.`, `${o} × ${k} = ${o * k}`], phrase: `Il lui faut ${o * k} œufs.`, implicites: [k] });
    }
    const k = entre(rnd, 2, cher ? 3 : 6);
    return probleme({ id: `pb-k-${u}-${k}`, histoire: `Au marché, les ${p} coutent ${u}\u00a0€ le kilo. ${qui} en achète ${k} kg.`, question: `Combien paie-t-${il(qui)} ?`, calcul: `${u} × ${k}`, bonne: String(u * k), cherche: `le prix de ${k} kg, à ${u}\u00a0€ le kilo.`, etapes: [`${u} × ${k} = ${u * k}`], phrase: `${qui} paie ${u * k}\u00a0€.` });
  });
}

export function estJuste(q, r) { return q.choix ? r === q.bonne : lireNombre(r) === Number(q.bonne); }

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'prix') return `<p>1 kg coute ${q.u}\u00a0€ ; ${q.k} kg coutent ${q.k} fois plus : ${q.k} × ${q.u} = <b>${q.u * q.k}\u00a0€</b>.</p>`;
  if (q.type === 'multi') return `<p>1 kg → ${q.u}\u00a0€ : on multiplie par <b>${q.u}</b>. Vérification : ${q.ks.slice(1).map((k) => `${k} × ${q.u} = ${k * q.u}`).join(' ; ')}.</p>`;
  if (q.type === 'tableau') return `<p>On multiplie toujours par ${q.u} (1 → ${q.u}) : ${q.ks[q.cache]} × ${q.u} = <b>${q.u * q.ks[q.cache]}</b>.</p>`;
  if (q.type === 'colonnes') return `<p>${q.a + q.b} kg = ${q.a} kg + ${q.b} kg, donc le prix = ${q.u * q.a} + ${q.u * q.b} = <b>${q.u * (q.a + q.b)}\u00a0€</b>.</p>`;
  return `<p>Je cherche le nombre par lequel on multiplie : 1 → ${q.bas[0]}. ${q.bonne === 'Oui' ? `Toutes les colonnes suivent (× ${q.u}) : <b>oui</b>.` : (() => { const i = q.bas.findIndex((v, j) => v !== q.u * q.ks[j]); return `${q.ks[i]} × ${q.u} = ${q.u * q.ks[i]}, et pas ${q.bas[i]} : la colonne ${q.ks[i]} ne suit pas. <b>Non</b>.`; })()}</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
