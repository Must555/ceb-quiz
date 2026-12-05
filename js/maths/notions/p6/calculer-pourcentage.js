// P6 · Grandeurs et mesures · « Calculer un pourcentage »
// (référentiel FWB, 6e primaire, blocs 2.2 et 2.4, p. 99-101 : une fraction de dénominateur 100 exprime un pourcentage ;
// écrire une mesure fractionnée en pourcentage et en nombre décimal ; calculer le pourcentage d'une quantité ; achats avec
// remise jusqu'à 70 %). Montants entiers en euros ou en centimes.
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, choisirType, fmt } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { frac, lireFraction } from './grandeurs6.js';
import { espacer } from '../../lettres.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: '% → fraction → décimal ; 10 %, 50 %, 25 %', emoji: '1f331' },
  { nom: 'Entrainement', detail: '15 %, 30 %, 35 %, 70 % d\'une quantité', emoji: '1f680' },
  { nom: 'Défi', detail: 'Prix après une remise, problèmes', emoji: '1f3c6' },
];
const eur = (c) => fmt(c, 2).replace(/,00$/, ''); // centimes → « 12 » ou « 12,50 »
// p % de n (n en euros) en centimes, avec les étapes « par 10 % et 5 % » ou « par 1 % ».
function etapes(p, n) {
  const fr = { 25: `${n} : 4`, 50: `${n} : 2`, 75: `(${n} : 4) × 3` }[p]; // 25 % = 1/4, 50 % = 1/2, 75 % = 3/4
  if (fr) return [`${p} % = ${{ 25: '1/4', 50: '1/2', 75: '3/4' }[p]}`, `${fr} = ${eur(p * n)}`];
  const dix = n * 10, out = [`10 % de ${n} = ${n} : 10 = ${eur(dix)}`]; // centimes
  const k = Math.floor(p / 10), r = p % 10;
  if (k > 1) out.push(`${k * 10} % = ${k} × ${eur(dix)} = ${eur(k * dix)}`);
  if (r === 5) out.push(`5 % = la moitié de 10 % = ${eur(dix / 2)}`);
  else if (r) out.push(`1 % = ${n} : 100 = ${eur(n)} ; ${r} % = ${eur(r * n)}`);
  if (r && k) out.push(`${p} % = ${eur(k * dix)} + ${eur(r === 5 ? dix / 2 : r * n)} = ${eur(p * n)}`);
  return out;
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['ecrire', 'quantite', 'decimal', 'quantite'], ['quantite', 'quantite', 'ecrire', 'remise', 'probleme'], ['remise', 'quantite', 'payer', 'probleme', 'decimal']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'ecrire') { // 35 % = 35/100 ; une fraction de dénominateur 100
      const p = entre(rnd, 2, 99), sens = rnd() < 0.5;
      if (sens) return { type, p, sens, id: `e-${p}-1`, enonce: `Écris en fraction de dénominateur 100 :${grand(`${p} % = …`)}(Écris par exemple 7/100.)`, saisie: true, bonne: `${p}/100` };
      return { type, p, sens, id: `e-${p}-0`, enonce: `Écris en pourcentage :${grand(frac(p, 100))}`, saisie: true, bonne: `${p} %` };
    }
    if (type === 'decimal') { // 35 % = 0,35
      const p = choisir(rnd, [entre(rnd, 11, 99), entre(rnd, 1, 9), 10 * entre(rnd, 1, 9)]), t = (x) => x.replace(/,?0+$/, ''), choix = [...new Set([t(fmt(p, 2)), t(fmt(p, 1)), t(fmt(p, 3))])];
      if (new Set(choix).size < 3) return null;
      return { type, p, id: `d-${p}`, enonce: `Quel nombre décimal est égal à ${grand(`${p} % ?`)}`, choix: melanger(choix, rnd), bonne: t(fmt(p, 2)) };
    }
    if (type === 'quantite') {
      const p = niveau === 0 ? choisir(rnd, [10, 50, 25, 20]) : choisir(rnd, [15, 30, 35, 70, 40, 5, 45, 60, 75, 12]), n = niveau === 0 ? 4 * entre(rnd, 3, 50) : 20 * entre(rnd, 1, 20);
      if ((p * n) % 100) return null;
      return { type, p, n, id: `q-${p}-${n}`, enonce: `Calcule :${grand(`${p} % de ${n} €`)}`, saisie: true, bonne: eur(p * n) };
    }
    if (type === 'remise' || type === 'payer') { // la remise ou le prix à payer
      const [art, pmin, pmax] = choisir(rnd, [['un jeu', 2, 6], ['un ballon', 2, 4], ['une veste', 4, 12], ['un livre', 1, 3], ['un sac à dos', 2, 6]]); /* prix vraisemblable, en dizaines d'euros */
      const p = choisir(rnd, [10, 20, 25, 30, 40, 50, 70, 15]), n = 10 * entre(rnd, pmin, pmax), r = (p * n) / 100;
      if (!Number.isInteger(r * 100) || (p * n) % 10) return null;
      if (type === 'remise') return { type, p, n, art, id: `r-${p}-${n}`, enonce: `${art[0].toUpperCase() + art.slice(1)} coute <b>${n} €</b>. Le magasin fait <b>${p} % de remise</b>. <b>De combien d'euros le prix baisse-t-il ?</b>`, saisie: true, bonne: eur(p * n) };
      return { type, p, n, art, id: `y-${p}-${n}`, enonce: `${art[0].toUpperCase() + art.slice(1)} coute <b>${n} €</b>. Le magasin fait <b>${p} % de remise</b>. <b>Combien faut-il payer ?</b>`, choix: melanger([n * 100 - p * n, p * n, n * 100 - p * 100, n * 100 + p * n].filter((x) => x > 0).map(eur).filter((x, i, t) => t.indexOf(x) === i).slice(0, 3), rnd), bonne: eur(n * 100 - p * n) };
    }
    return pb(rnd);
  });
}

function pb(rnd) {
  const qui = prenom(rnd), s = choisir(rnd, ['classe', 'solde', 'billes']);
  if (s === 'classe') { const n = choisir(rnd, [20, 25]), p = choisir(rnd, n === 20 ? [15, 35, 45, 60, 75] : [12, 24, 36, 40, 48]); return probleme({ id: `pb-c-${n}-${p}`, histoire: `Dans la classe de ${qui}, il y a ${n} élèves. ${p} % d'entre eux vont à l'école à vélo.`, question: 'Combien d\'élèves vont à l\'école à vélo ?', calcul: `(${n} × ${p}) : 100`, implicites: [100], bonne: String((n * p) / 100), cherche: `${p} % de ${n}.`, etapes: [`1 % de ${n} = ${n} : 100 = ${n === 20 ? '0,2' : '0,25'}`, `${p} % de ${n} = ${p} × ${n === 20 ? '0,2' : '0,25'} = ${(n * p) / 100}`], phrase: `${(n * p) / 100} élèves vont à l'école à vélo.` }); }
  if (s === 'solde') { const n = 10 * entre(rnd, 3, 12), p = choisir(rnd, [30, 40, 60, 70]); return probleme({ id: `pb-s-${n}-${p}`, histoire: `${qui} achète des baskets à ${n} €. Pendant les soldes, il y a ${p} % de remise.`, question: 'Combien paie-t-' + il(qui) + ' ?', calcul: `${n} − ((${n} × ${p}) : 100)`, implicites: [100], bonne: eur(n * 100 - p * n), cherche: 'la remise, puis le prix à payer (prix − remise).', etapes: [`${p} % de ${n} = ${eur(p * n)} €`, `${n} − ${eur(p * n)} = ${eur(n * 100 - p * n)} €`], phrase: `${qui} paie ${eur(n * 100 - p * n)} €.` }); }
  const n = choisir(rnd, [40, 60, 80, 120]), p = choisir(rnd, [15, 25, 35, 45]);
  if ((n * p) % 100) return null;
  return probleme({ id: `pb-b-${n}-${p}`, histoire: `${qui} a ${n} billes. ${p} % de ses billes sont bleues.`, question: 'Combien a-t-' + il(qui) + ' de billes bleues ?', calcul: `(${n} × ${p}) : 100`, implicites: [100], bonne: String((n * p) / 100), cherche: `${p} % de ${n}.`, etapes: etapes(p, n).map((x) => x.replace(/ €/g, '')), phrase: `${qui} a ${(n * p) / 100} billes bleues.` });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'ecrire') { if (q.sens) { const f = lireFraction(r); return !!f && f[0] === q.p && f[1] === 100; } return lireNombre(String(r ?? '').replace(/\s*(%|pour ?cent)\s*$/i, '')) === q.p; }
  return lireNombre(String(r ?? '').replace(/\s*(€|euros?|élèves|billes)\.?$/i, ''), 2) === lireNombre(q.bonne, 2);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'ecrire') return `<p>Un pourcentage est une fraction de dénominateur 100 : ${q.p} % = ${q.p}/100 (${q.p} centième${q.p > 1 ? 's' : ''}). Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'decimal') return `<p>${q.p} % = ${q.p}/100 = ${q.p} centième${q.p > 1 ? 's' : ''} = <b>${q.bonne}</b>.</p>`;
  const l = etapes(q.p, q.n).map((x) => `<li>${x}${/\d\/\d$/.test(x) ? '' : ' €'}</li>`).join(''); // « 25 % = 1/4 » sans €
  if (q.type === 'payer') return `<p>La remise : <ol class="etapes-calc">${l}</ol> Prix à payer = prix − remise = ${q.n} − ${eur(q.p * q.n)} = <b>${q.bonne} €</b>.</p>`;
  return `<ol class="etapes-calc">${l}</ol><p>Réponse : <b>${q.bonne} €</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
