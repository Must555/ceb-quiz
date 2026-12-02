// P5 · Nombres et calculs · « Compter par 0,1 ; 0,2 ; 0,5 ; 0,25 ; 0,125 »
// (référentiel FWB, 5e primaire, bloc 3.1, p. 88-89 : compter par 0,1 ; 0,2 ; 0,5 ; 0,25 ; 0,125 jusqu'à 2 ;
// déterminer la régularité d'une suite et la compléter ; régularités des tables de multiplication jusqu'à 100).
// Les nombres sont gardés en millièmes entiers.
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, choisirType } from '../../outils.js';
import { prenom, probleme, explicationProbleme } from '../../contextes.js';
import { dec } from './decimaux-millieme.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Par 0,1 ; 0,2 ; 0,5', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Par 0,25, en avançant et en reculant', emoji: '1f680' },
  { nom: 'Défi', detail: 'Par 0,125, trouver la règle', emoji: '1f3c6' },
];
const PAS = [[100, 200, 500], [100, 200, 500, 250], [250, 125, 200, 500]];
const suite = (debut, pas, n, sens) => Array.from({ length: n }, (_, i) => debut + sens * i * pas);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['suite', 'suite', 'sauts', 'trou', 'table'], ['suite', 'pas', 'sauts', 'table', 'probleme', 'trou'], ['trou', 'pas', 'intrus', 'sauts', 'probleme', 'table']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), pas = choisir(rnd, PAS[niveau]), sens = rnd() < (niveau ? 0.4 : 0.3) ? -1 : 1;
    if (type === 'table') { // régularités des tables : suite de 7 en 7…
      const t = entre(rnd, 3, 9), k0 = entre(rnd, 1, 5), s = suite(t * k0, t, 5, 1), trou = entre(rnd, 1, 4), dec2 = niveau > 0 && rnd() < 0.5;
      const aff = dec2 ? [...s].reverse() : s, j = dec2 ? 4 - trou : trou;
      return { type, t, s: aff, j, id: `t-${t}-${k0}-${trou}-${dec2}`, enonce: `Complète la suite :${grand(aff.map((x, i) => (i === j ? '…' : x)).join(' ; '))}`, saisie: true, bonne: String(aff[j]), k: 0 };
    }
    if (type === 'probleme') {
      const [quoi, unite, act] = choisir(rnd, [['Un escargot avance de', 'm', 'chaque minute'], ['Une fontaine verse', 'l', 'chaque seconde'], ['Une bougie fond de', 'cm', 'chaque heure']]), n = entre(rnd, 3, 8), p = choisir(rnd, (niveau === 1 ? [100, 200, 250] : [100, 200, 250, 125]).filter((x) => x * n <= 2000)); // le pas du niveau
      const qui = prenom(rnd), apres = { m: 'minutes', l: 'secondes', cm: 'heures' }[unite];
      return probleme({ id: `pb-${quoi}-${n}-${p}`, histoire: `${quoi} ${dec(p)} ${unite} ${act}. ${qui} compte : ${[1, 2, 3].map((i) => dec(i * p)).join(' ; ')}…`, question: `Combien de ${unite === 'l' ? 'litres' : unite === 'm' ? 'mètres' : 'centimètres'} après ${n} ${apres} ?`, calcul: `${dec(p)} × ${n}`, bonne: dec(p * n), k: 3, cherche: `je compte ${n} sauts de ${dec(p)}.`, etapes: [`${Array.from({ length: n }, (_, i) => dec((i + 1) * p)).join(' ; ')}`, `${dec(p)} × ${n} = ${dec(p * n)}`], phrase: `${dec(p * n)} ${unite}.` });
    }
    if (type === 'sauts') {
      const cible = pas * entre(rnd, 2, Math.floor(2000 / pas));
      if (cible > 2000) return null;
      return { type, pas, cible, id: `s-${pas}-${cible}`, enonce: `Je compte par <b>${dec(pas)}</b> à partir de 0. Combien de sauts faut-il pour arriver à <b>${dec(cible)}</b> ?`, saisie: true, bonne: String(cible / pas), k: 0 };
    }
    // Suites dans les limites de 0 à 2.
    const n = 5, max = Math.floor((2000 - (n - 1) * pas) / pas);
    if (max < 0) return null;
    const debut = pas * entre(rnd, 0, max), s = suite(sens > 0 ? debut : debut + (n - 1) * pas, pas, n, sens);
    if (type === 'suite') return { type, pas, sens, s, id: `u-${pas}-${s[0]}-${sens}`, enonce: `Continue la suite : quel nombre vient ensuite ?${grand(`${s.slice(0, 4).map(dec).join(' ; ')} ; …`)}`, saisie: true, bonne: dec(s[4]), k: 3 };
    if (type === 'trou') { const j = entre(rnd, 1, 3); return { type, pas, sens, s, j, id: `h-${pas}-${s[0]}-${sens}-${j}`, enonce: `Quel nombre manque dans la suite ?${grand(s.map((x, i) => (i === j ? '…' : dec(x))).join(' ; '))}`, saisie: true, bonne: dec(s[j]), k: 3 }; }
    if (type === 'pas') return { type, pas, sens, s, id: `p-${pas}-${s[0]}-${sens}`, enonce: `De combien avance (ou recule) cette suite à chaque fois ?${grand(s.map(dec).join(' ; '))}`, choix: melanger(['0,1', '0,2', '0,25', '0,5', '0,125'].filter((x) => x !== dec(pas)), rnd).slice(0, 3).concat(dec(pas)).sort(), bonne: dec(pas) };
    // Intrus : un nombre qui n'est pas dans la suite qui compte par pas à partir de 0.
    const bons = melanger(suite(0, pas, Math.floor(2000 / pas) + 1, 1).filter((x) => x > 0), rnd).slice(0, 3), faux = choisir(rnd, [pas / 2, pas + 100, 3 * pas - 50].filter((x) => Number.isInteger(x) && x > 0 && x < 2000 && x % pas));
    if (faux === undefined || bons.length < 3) return null;
    return { type: 'intrus', pas, faux, id: `i-${pas}-${faux}-${bons.join('.')}`, enonce: `Je compte par <b>${dec(pas)}</b> à partir de 0. Quel nombre ne rencontrerai-je <b>jamais</b> ?`, choix: melanger([...bons, faux], rnd).map(dec), bonne: dec(faux) };
  });
}

export function estJuste(q, r) { return q.choix ? r === q.bonne : lireNombre(r, q.k ?? 3) === lireNombre(q.bonne, q.k ?? 3); }

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'table') return `<p>L'écart entre deux nombres est toujours ${q.t} : c'est la table de ${q.t}. Le nombre qui manque est <b>${q.bonne}</b>.</p>`;
  if (q.type === 'sauts') { const n = q.cible / q.pas; return `<p>${n <= 10 ? `Je compte les sauts : ${Array.from({ length: n }, (_, i) => dec((i + 1) * q.pas)).join(' ; ')}.` : `Il faut ${Math.round(1000 / q.pas)} sauts pour faire 1 ; ${dec(q.cible)} = ${n} × ${dec(q.pas)}.`} Il faut <b>${q.bonne}</b> sauts.</p>`; }
  if (q.type === 'intrus') return `<p>En comptant par ${dec(q.pas)}, je dis : ${Array.from({ length: Math.min(Math.floor(2000 / q.pas), 16) }, (_, i) => dec((i + 1) * q.pas)).join(' ; ')}${2000 / q.pas > 16 ? '…' : ''}. <b>${q.bonne}</b> n'en fait pas partie.</p>`;
  const avance = q.sens > 0 ? 'avance' : 'recule';
  return `<p>Entre deux nombres qui se suivent, l'écart est toujours ${dec(q.pas)} : la suite ${avance} de ${dec(q.pas)}. ${q.type === 'pas' ? '' : `Réponse : <b>${q.bonne}</b>.`}</p>${q.s ? `<p class="suite-l">${q.s.map(dec).join(' ; ')}</p>` : ''}`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
