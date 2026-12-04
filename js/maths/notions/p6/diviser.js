// P6 · Nombres et calculs · « Diviser (diviseur jusqu'à 20, quotient au dixième) »
// (référentiel FWB, 6e primaire, bloc 3.2, p. 106 : diviser lorsque le diviseur est un naturel limité à 20 et que le
// quotient a au plus un chiffre après la virgule ; vérifier par l'opération réciproque). Dividende et quotient sont gardés
// en dixièmes entiers : 93 → 930, 6,2 → 62. Toutes les divisions tombent juste au dixième.
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, fmt, choisirType } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Diviseur jusqu\'à 9, quotient au dixième', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Diviseur jusqu\'à 20, dividende avec une virgule', emoji: '1f680' },
  { nom: 'Défi', detail: 'Le zéro du quotient, vérifier, problèmes', emoji: '1f3c6' },
];
const dx = (t) => fmt(t, 1).replace(/,0$/, ''); // dixièmes → « 6,2 » ou « 93 »
// Étapes de la division posée de D dixièmes par d, chiffre par chiffre (avec la virgule quand on passe aux dixièmes).
export function etapes(D, d) {
  const s = String(Math.floor(D / 10)), dixiemes = D % 10, out = [];
  let r = 0, q = '';
  for (const c of s) {
    const x = r * 10 + Number(c), k = Math.floor(x / d);
    if (q === '' && k === 0) { r = x; continue; } // pas encore assez : je prends un chiffre de plus
    out.push(`${x} : ${d} = ${k}, il reste ${x - k * d}`);
    q += k; r = x - k * d;
  }
  const x = r * 10 + dixiemes, k = Math.floor(x / d);
  out.push(`${dixiemes ? `J'abaisse le ${dixiemes} des dixièmes et je mets la virgule au quotient` : 'Je mets la virgule au quotient et j\'ajoute un 0 au reste'} : ${x} dixièmes ; ${x} : ${d} = ${k}, il reste ${x - k * d}`);
  return { lignes: out, quotient: `${q || '0'},${k}` };
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['calcul', 'calcul', 'virgule', 'verifier', 'probleme'], ['calcul', 'calcul', 'virgule', 'verifier', 'probleme', 'zero'], ['zero', 'calcul', 'verifier', 'probleme', 'calcul', 'virgule']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), d = niveau === 0 ? entre(rnd, 2, 9) : entre(rnd, 2, 20);
    if (type === 'calcul') { // quotient au dixième (le chiffre des dixièmes n'est pas 0)
      const decimal = niveau > 0 && rnd() < 0.5;
      let Q; do Q = entre(rnd, 11, niveau === 0 ? 399 : 999); while (Q % 10 === 0);
      const D = Q * d;
      if (!decimal && D % 10) return null; // dividende entier : le quotient continue après la virgule
      if (decimal && D % 10 === 0) return null;
      if (D > 99999) return null;
      return { type, D, d, Q, id: `c-${D}-${d}`, enonce: `Calcule le quotient (pose la division si tu veux) :${grand(`${dx(D)} : ${d}`)}`, saisie: true, bonne: dx(Q) };
    }
    if (type === 'virgule') { // on connait 72 : 6 = 12 ; combien fait 7,2 : 6 ?
      let Q; do Q = entre(rnd, 11, 99); while (Q % 10 === 0);
      const D = Q * d;
      if (D > 9999) return null;
      const choix = [dx(Q), espacer(Q), fmt(Q, 2)];
      return { type, D, d, Q, id: `v-${D}-${d}`, enonce: `On sait que ${grand(`${espacer(D)} : ${d} = ${espacer(Q)}`)}Combien fait ${grand(`${dx(D)} : ${d} ?`)}`, choix: melanger(choix, rnd), bonne: dx(Q) };
    }
    if (type === 'zero') { // un zéro au milieu du quotient : 61,2 : 6 = 10,2
      const dd = entre(rnd, 2, niveau === 1 ? 9 : 12), u = entre(rnd, 1, 9), Q = u * 100 + entre(rnd, 1, 9); // u0,x
      const D = Q * dd;
      if (D > 99999 || String(Math.floor(D / 10)).length > 4) return null;
      const choix = [...new Set([dx(Q), dx(u * 10 + (Q % 10)), fmt(Q * 10 - (Q % 10) * 9, 2).replace(/0$/, '')])];
      if (choix.length < 3) return null;
      return { type, D, d: dd, Q, id: `z-${D}-${dd}`, enonce: `Combien fait ${grand(`${dx(D)} : ${dd} ?`)}`, choix: melanger(choix, rnd), bonne: dx(Q) };
    }
    if (type === 'verifier') {
      let Q; do Q = entre(rnd, 11, 199); while (Q % 10 === 0);
      const D = Q * d, bon = `${dx(Q)} × ${d}`;
      if (Q + 10 * d === D) return null; // « quotient + diviseur » serait juste aussi (7,2 : 6 = 1,2 et 1,2 + 6 = 7,2)
      const choix = [bon, `${dx(D)} × ${d}`, `${dx(Q)} + ${d}`];
      return { type, D, d, Q, id: `w-${D}-${d}`, enonce: `${prenom(rnd)} a trouvé ${grand(`${dx(D)} : ${d} = ${dx(Q)}`)}Quel calcul permet de le vérifier ?`, choix: melanger(choix, rnd), bonne: bon };
    }
    return pb(rnd, niveau);
  });
}

function pb(rnd, niveau) {
  const qui = prenom(rnd), s = choisir(rnd, ['argent', 'corde', 'classe']);
  if (s === 'argent') { // partager des euros : le quotient finit en 50 c
    const n = choisir(rnd, [4, 6, 8]), e = n * entre(rnd, 3, 25) + n / 2;
    return probleme({ id: `pb-a-${e}-${n}`, histoire: `${qui} et ses amis gagnent ${e} € en vendant des gâteaux. Ils sont ${n} et partagent l'argent en parts égales.`, question: 'Combien chacun reçoit-il, en euros ?', calcul: `${e} : ${n}`, bonne: dx((e * 10) / n), cherche: 'la part de chacun : je partage en ' + n + ' parts égales.', etapes: [...etapes(e * 10, n).lignes], phrase: `Chacun reçoit ${fmt((e * 100) / n, 2)} €.` });
  }
  if (s === 'corde') {
    const n = entre(rnd, niveau ? 11 : 3, niveau ? 20 : 9), Q = entre(rnd, 11, 59);
    if (Q % 10 === 0) return null;
    const D = Q * n;
    if (D % 10) return null;
    return probleme({ id: `pb-c-${D}-${n}`, histoire: `${qui} coupe une corde de ${dx(D)} m en ${n} morceaux de même longueur.`, question: 'Quelle est la longueur de chaque morceau, en mètres ?', calcul: `${dx(D)} : ${n}`, bonne: dx(Q), cherche: 'la longueur d\'un morceau : je divise par ' + n + '.', etapes: etapes(D, n).lignes, phrase: `Chaque morceau mesure ${dx(Q)} m.` });
  }
  const n = niveau ? entre(rnd, 12, 20) : entre(rnd, 4, 9), Q = entre(rnd, 51, 189);
  if (Q % 10 === 0) return null;
  const D = Q * n;
  return probleme({ id: `pb-k-${D}-${n}`, histoire: `Une classe de ${n} élèves paie ${fmt(D * 10, 2)} € pour une sortie. Chaque élève paie la même somme.`, question: 'Combien paie chaque élève, en euros ?', calcul: `${dx(D)} : ${n}`, bonne: dx(Q), cherche: 'la part d\'un élève : je divise le prix par ' + n + '.', etapes: etapes(D, n).lignes, phrase: `Chaque élève paie ${fmt(Q * 10, 2)} €.` });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  return lireNombre(r, 1) === lireNombre(q.bonne, 1);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'verifier') return `<p>Pour vérifier une division, je multiplie le quotient par le diviseur : ${dx(q.Q)} × ${q.d} = ${dx(q.D)}. Réponse : <b>${q.bonne}</b>.</p>`;
  const e = etapes(q.D, q.d);
  const fin = q.type === 'virgule' ? `<p>${espacer(q.D)} : ${q.d} = ${espacer(q.Q)}, mais le dividende ${dx(q.D)} est 10 fois plus petit : le quotient aussi. La virgule se met quand j'abaisse les dixièmes.</p>` : '';
  return `${fin}<ol class="etapes-calc">${e.lignes.map((x) => `<li>${x}</li>`).join('')}</ol><p>Le quotient est <b>${dx(q.Q)}</b>. Je vérifie : ${dx(q.Q)} × ${q.d} = ${dx(q.D)}.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
