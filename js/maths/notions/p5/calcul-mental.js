// P5 · Nombres et calculs · « Calcul mental : les astuces »
// (référentiel FWB, 5e primaire, bloc 3.2, p. 89-90 : multiplications spécifiques par 0,1 ; 0,5 ; 0,25 ; 9 ; 99 ; 11 ;
// 101 ; 110 ; 25 ; divisions par 50 et par 25 ; décompositions de 100 en deux termes ou deux facteurs ; utiliser une
// comparaison entre nombres : si 5 × 12 = 60, alors 0,5 × 12 et 5 × 1,2 s'en déduisent).
// Les résultats sont gardés en millièmes entiers.
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, choisirType } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { dec } from './decimaux-millieme.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: '× 9, × 11, × 0,5, × 0,1 ; × et : 10, 100 ; diviser de tête', emoji: '1f331' },
  { nom: 'Entrainement', detail: '× 99, × 101, × 25, : 25, : 50, nombres cachés', emoji: '1f680' },
  { nom: 'Défi', detail: 'Toutes les astuces, déduire un calcul', emoji: '1f3c6' },
];
const e = espacer;
// Chaque astuce : [signe et nombre, tirage, résultat (en millièmes), étapes, astuce en mots]
const ASTUCES = {
  'x0,1': [(n) => `${e(n)} × 0,1`, (rnd) => entre(rnd, 12, 990), (n) => n * 100, (n) => [`× 0,1, c'est diviser par 10`, `${e(n)} : 10 = ${dec(n * 100)}`], 'je divise par 10'],
  'x0,5': [(n) => `${e(n)} × 0,5`, (rnd, niv) => (niv === 0 ? 2 * entre(rnd, 6, 99) : entre(rnd, 11, 199)), (n) => n * 500, (n) => [`× 0,5, c'est prendre la moitié`, `la moitié de ${e(n)} = ${dec(n * 500)}`], 'je prends la moitié'],
  'x0,25': [(n) => `${e(n)} × 0,25`, (rnd, niv) => (niv < 2 ? 4 * entre(rnd, 3, 50) : 2 * entre(rnd, 6, 99)), (n) => n * 250, (n) => [`× 0,25, c'est prendre le quart : la moitié de la moitié`, `la moitié de ${e(n)} = ${dec(n * 500)}`, `la moitié de ${dec(n * 500)} = ${dec(n * 250)}`], 'je prends la moitié de la moitié'],
  x9: [(n) => `${n} × 9`, (rnd) => entre(rnd, 12, 99), (n) => n * 9000, (n) => [`${n} × 10 = ${e(n * 10)}`, `${e(n * 10)} − ${n} = ${e(n * 9)}`], 'je multiplie par 10, puis je retire le nombre'],
  x99: [(n) => `${n} × 99`, (rnd) => entre(rnd, 12, 99), (n) => n * 99000, (n) => [`${n} × 100 = ${e(n * 100)}`, `${e(n * 100)} − ${n} = ${e(n * 99)}`], 'je multiplie par 100, puis je retire le nombre'],
  x11: [(n) => `${n} × 11`, (rnd) => entre(rnd, 12, 99), (n) => n * 11000, (n) => [`${n} × 10 = ${e(n * 10)}`, `${e(n * 10)} + ${n} = ${e(n * 11)}`], 'je multiplie par 10, puis j\'ajoute le nombre'],
  x101: [(n) => `${n} × 101`, (rnd) => entre(rnd, 12, 99), (n) => n * 101000, (n) => [`${n} × 100 = ${e(n * 100)}`, `${e(n * 100)} + ${n} = ${e(n * 101)}`], 'je multiplie par 100, puis j\'ajoute le nombre'],
  x110: [(n) => `${n} × 110`, (rnd) => entre(rnd, 12, 99), (n) => n * 110000, (n) => [`${n} × 100 = ${e(n * 100)}`, `${n} × 10 = ${e(n * 10)}`, `${e(n * 100)} + ${e(n * 10)} = ${e(n * 110)}`], 'je multiplie par 100, puis j\'ajoute le nombre multiplié par 10'],
  x25: [(n) => `${n} × 25`, (rnd, niv) => (niv < 2 ? 4 * entre(rnd, 3, 30) : entre(rnd, 12, 99)), (n) => n * 25000, (n) => [`${n} × 100 = ${e(n * 100)}`, `${e(n * 100)} : 4 = ${e(n * 25)}`], 'je multiplie par 100, puis je divise par 4'],
  d25: [(n) => `${e(n)} : 25`, (rnd) => 100 * entre(rnd, 2, 30), (n) => (n / 25) * 1000, (n) => [`${e(n)} : 100 = ${dec(n * 10)}`, `${dec(n * 10)} × 4 = ${e(n / 25)}`], 'je divise par 100, puis je multiplie par 4'],
  d50: [(n) => `${e(n)} : 50`, (rnd) => 100 * entre(rnd, 2, 40), (n) => (n / 50) * 1000, (n) => [`${e(n)} : 100 = ${dec(n * 10)}`, `${dec(n * 10)} × 2 = ${e(n / 50)}`], 'je divise par 100, puis je multiplie par 2'],
};
const PAR_NIVEAU = [['x9', 'x11', 'x0,5', 'x0,1', 'x9', 'x11'], ['x99', 'x101', 'x25', 'd25', 'd50', 'x0,25', 'x110'], Object.keys(ASTUCES)];
const NOM = { 'x0,1': '× 0,1', 'x0,5': '× 0,5', 'x0,25': '× 0,25', x9: '× 9', x99: '× 99', x11: '× 11', x101: '× 101', x110: '× 110', x25: '× 25', d25: ': 25', d50: ': 50' };

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['calcul', 'calcul', 'astuce', 'cent', 'x10', 'div-tete'], ['calcul', 'calcul', 'astuce', 'cent', 'probleme', 'x10', 'trou', 'div-tete'], ['calcul', 'deduire', 'astuce', 'probleme', 'calcul', 'x10', 'trou', 'div-tete']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'calcul') {
      const a = choisir(rnd, PAR_NIVEAU[niveau]), [ecr, tirer, res, etapes] = ASTUCES[a], n = tirer(rnd, niveau);
      return { type, a, n, etapes: etapes(n), id: `c-${a}-${n}`, enonce: `Calcule avec l'astuce :${grand(`${ecr(n)} = …`)}`, saisie: true, bonne: dec(res(n)) };
    }
    if (type === 'astuce') {
      const a = choisir(rnd, PAR_NIVEAU[niveau]), bon = ASTUCES[a][4], autres = melanger(Object.values(ASTUCES).map((x) => x[4]).filter((x) => x !== bon), rnd).slice(0, 2);
      return { type, a, id: `a-${a}-${[...autres].sort().join('')}`, enonce: `Pour calculer <b>« ${NOM[a]} »</b> de tête, quelle est l'astuce ?`, choix: melanger([bon, ...autres], rnd), bonne: bon };
    }
    if (type === 'cent') {
      if (rnd() < 0.5) { const a = entre(rnd, niveau ? 11 : 10, 89); if (niveau === 0 && a % 5) return null; return { type, add: true, a, id: `h-a-${a}`, enonce: `Complète :${grand(`100 = ${a} + …`)}`, saisie: true, bonne: String(100 - a) }; }
      const [x, y] = choisir(rnd, [[2, 50], [4, 25], [5, 20], [10, 10], [20, 5], [25, 4], [50, 2]]);
      return { type, add: false, x, y, id: `h-m-${x}`, enonce: `Complète :${grand(`100 = ${x} × …`)}`, saisie: true, bonne: String(y) };
    }
    if (type === 'x10') { // × ou : 10, 100, 1 000 (nombres en millièmes)
      const f = niveau === 0 ? choisir(rnd, [10, 100]) : choisir(rnd, [10, 100, 1000]), fois = rnd() < 0.5;
      const v = fois ? (niveau === 0 ? entre(rnd, 11, 999) * 10 : entre(rnd, 101, 9999)) : entre(rnd, 11, niveau === 0 ? 999 : 9999) * (f === 1000 ? 1000 : 100);
      const r = fois ? v * f : v / f;
      if (v % 10 === 0 && fois && niveau > 0 && rnd() < 0.5) return null;
      return { type, v, f, fois, id: `x-${v}-${f}-${fois}`, enonce: `Calcule :${grand(`${dec(v)} ${fois ? '×' : ':'} ${e(f)} = …`)}`, saisie: true, bonne: dec(r) };
    }
    if (type === 'trou') { // multiplication ou division à trou, avec les tables
      const a = entre(rnd, 3, 9), b = entre(rnd, 3, 9), k = choisir(rnd, [10, 100]), sorte = choisir(rnd, ['x1', 'x2', 'd1', 'd2']);
      const B = b * k, P = a * B; // a × B = P
      const ecrit = { x1: `… × ${a} = ${e(P)}`, x2: `${a} × … = ${e(P)}`, d1: `… : ${a} = ${e(B)}`, d2: `${e(P)} : … = ${e(B)}` }[sorte];
      const bonne = { x1: B, x2: B, d1: P, d2: a }[sorte];
      return { type, a, b, k, sorte, id: `t-${sorte}-${a}-${B}`, enonce: `Quel nombre manque ?${grand(ecrit)}`, saisie: true, bonne: e(bonne) };
    }
    if (type === 'div-tete') { // diviser de tête : avec les tables, en décomposant, ou : 4 = deux fois la moitié
      const sorte = niveau === 0 ? 'table' : choisir(rnd, niveau === 1 ? ['table', 'decompose', 'decompose'] : ['decompose', 'moitie', 'table']);
      if (sorte === 'table') { const d = entre(rnd, 3, 9), q = entre(rnd, 2, 9) * choisir(rnd, [10, 100]); return { type, sorte, n: d * q, d, id: `dt-${d * q}-${d}`, enonce: `Calcule de tête :${grand(`${e(d * q)} : ${d} = …`)}`, saisie: true, bonne: e(q) }; }
      if (sorte === 'moitie') { const q = entre(rnd, 13, 99); if (q % 10 === 0) return null; return { type, sorte, n: 4 * q, d: 4, id: `dt-${4 * q}-4`, enonce: `Calcule de tête :${grand(`${e(4 * q)} : 4 = …`)}`, saisie: true, bonne: e(q) }; }
      const d = entre(rnd, 2, niveau === 1 ? 6 : 9), q = entre(rnd, 12, niveau === 1 ? 49 : 99), dz = Math.floor(q / 10) * 10;
      if (q % 10 === 0 || dz * d % 100 === 0) return null;
      return { type, sorte, n: d * q, d, q, dz, id: `dt-${d * q}-${d}`, enonce: `Calcule de tête :${grand(`${e(d * q)} : ${d} = …`)}`, saisie: true, bonne: e(q) };
    }
    if (type === 'deduire') { // si 5 × 12 = 60, alors 0,5 × 12 = 6
      const a = entre(rnd, 2, 9), b = entre(rnd, 11, 25), v = choisir(rnd, ['a', 'b', 'a10']);
      const calc = v === 'a' ? `${dec(a * 100)} × ${b}` : v === 'b' ? `${a} × ${dec(b * 100)}` : `${a * 10} × ${b}`, r = v === 'a10' ? a * b * 10 * 1000 : a * b * 100;
      return { type, a, b, v, id: `d-${a}-${b}-${v}`, enonce: `Je sais que <b>${a} × ${b} = ${a * b}</b>. Sans poser le calcul, combien font ${grand(`${calc} ?`)}`, saisie: true, bonne: dec(r) };
    }
    // Problèmes avec une astuce.
    const qui = prenom(rnd), sorte = choisir(rnd, ['x25', 'x9', 'd25', 'x99']);
    if (sorte === 'x25') { const n = 4 * entre(rnd, 3, 12); return probleme({ id: `pb-25-${n}`, histoire: `Le ticket d'entrée au parc coute 25 €. L'école achète ${n} tickets.`, question: 'Combien l\'école paie-t-elle, en euros ?', calcul: `${n} × 25`, bonne: e(n * 25), cherche: '25 € multiplié par le nombre de tickets. Multiplier par 25, c\'est multiplier par 100, puis diviser par 4.', etapes: [`${n} × 100 = ${e(n * 100)}`, `${e(n * 100)} : 4 = ${e(n * 25)}`], phrase: `L'école paie ${e(n * 25)} €.` }); }
    if (sorte === 'x9') { const n = entre(rnd, 12, 30); return probleme({ id: `pb-9-${n}`, histoire: `Un pot de peinture coute 9 €. Pour repeindre l'école, ${qui} en achète ${n}.`, question: `Combien ${qui} paie-t-${il(qui)}, en euros ?`, calcul: `${n} × 9`, bonne: e(n * 9), cherche: '9 € multiplié par le nombre de pots. Multiplier par 9, c\'est multiplier par 10, puis retirer le nombre.', etapes: [`${n} × 10 = ${e(n * 10)}`, `${e(n * 10)} − ${n} = ${e(n * 9)}`], phrase: `${qui} paie ${e(n * 9)} €.` }); }
    if (sorte === 'x99') { const n = entre(rnd, 12, 40); return probleme({ id: `pb-99-${n}`, histoire: `Un vélo coute 99 €. Le club en achète ${n}.`, question: 'Combien le club paie-t-il, en euros ?', calcul: `${n} × 99`, bonne: e(n * 99), cherche: '99 € multiplié par le nombre de vélos. Multiplier par 99, c\'est multiplier par 100, puis retirer le nombre.', etapes: [`${n} × 100 = ${e(n * 100)}`, `${e(n * 100)} − ${n} = ${e(n * 99)}`], phrase: `Le club paie ${e(n * 99)} €.` }); }
    const n = 100 * entre(rnd, 3, 12);
    return probleme({ id: `pb-d25-${n}`, histoire: `${qui} range ${e(n)} billes dans des sachets de 25 billes.`, question: `Combien de sachets remplit-${il(qui)} ?`, calcul: `${n} : 25`, bonne: String(n / 25), cherche: 'combien de fois 25 dans le nombre de billes. Diviser par 25, c\'est diviser par 100, puis multiplier par 4.', etapes: [`${e(n)} : 100 = ${n / 100}`, `${n / 100} × 4 = ${n / 25}`], phrase: `${n / 25} sachets.` });
  });
}

// Réponse entière : lue comme un entier (« 1.200 » = 1 200, habitude belge) ; décimale : au millième.
export function estJuste(q, r) { if (q.choix) return r === q.bonne; const k = q.bonne.includes(',') ? 3 : 0; return lireNombre(r, k) === lireNombre(q.bonne, k); }

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'calcul') return `<p>Astuce pour « ${NOM[q.a]} » : ${ASTUCES[q.a][4]}.</p><ol class="etapes-calc">${q.etapes.map((x) => `<li>${x}</li>`).join('')}</ol><p>Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'x10') { const n = String(q.f).length - 1, rangs = `${n} rang${n > 1 ? 's' : ''}`; return `<p>${q.fois ? `Multiplier par ${e(q.f)} : chaque chiffre vaut ${e(q.f)} fois plus ; il glisse de ${rangs} vers la gauche.` : `Diviser par ${e(q.f)} : chaque chiffre vaut ${e(q.f)} fois moins ; il glisse de ${rangs} vers la droite.`} ${dec(q.v)} ${q.fois ? '×' : ':'} ${e(q.f)} = <b>${q.bonne}</b>.</p>`; }
  if (q.type === 'trou') { const B = q.b * q.k, P = q.a * B; return `<p>J'utilise la table : ${q.a} × ${q.b} = ${q.a * q.b}, donc ${q.a} × ${e(B)} = ${e(P)}. ${q.sorte === 'd1' ? `Le nombre caché est ${e(B)} × ${q.a} = ${e(P)}.` : q.sorte === 'd2' ? `${e(P)} : ${q.a} = ${e(B)}.` : ''} Réponse : <b>${q.bonne}</b>.</p>`; }
  if (q.type === 'div-tete') {
    if (q.sorte === 'table') return `<p>J'utilise la table : ${q.n / q.d / (q.n / q.d >= 100 ? 100 : 10) * q.d} : ${q.d} = ${q.n / q.d / (q.n / q.d >= 100 ? 100 : 10)}, donc ${e(q.n)} : ${q.d} = <b>${q.bonne}</b>.</p>`;
    if (q.sorte === 'moitie') return `<p>Diviser par 4, c'est prendre la moitié de la moitié : la moitié de ${e(q.n)} = ${e(q.n / 2)} ; la moitié de ${e(q.n / 2)} = <b>${q.bonne}</b>.</p>`;
    return `<p>Je décompose ${e(q.n)} en deux nombres faciles à diviser par ${q.d} : ${e(q.n)} = ${e(q.dz * q.d)} + ${q.n - q.dz * q.d}.</p><ol class="etapes-calc"><li>${e(q.dz * q.d)} : ${q.d} = ${q.dz}</li><li>${q.n - q.dz * q.d} : ${q.d} = ${q.q - q.dz}</li><li>${q.dz} + ${q.q - q.dz} = <b>${q.bonne}</b></li></ol>`;
  }
  if (q.type === 'astuce') return `<p>Pour « ${NOM[q.a]} », le résultat est <b>${q.bonne}</b>.</p>`;
  if (q.type === 'cent') return q.add ? `<p>100 − ${q.a} = <b>${q.bonne}</b>.</p>` : `<p>${q.x} × ${q.y} = 100. Réponse : <b>${q.bonne}</b>.</p>`;
  return `<p>${q.v === 'a' ? `${dec(q.a * 100)} est 10 fois plus petit que ${q.a} : le résultat est 10 fois plus petit que ${q.a * q.b}.` : q.v === 'b' ? `${dec(q.b * 100)} est 10 fois plus petit que ${q.b} : le résultat est 10 fois plus petit que ${q.a * q.b}.` : `${q.a * 10} est 10 fois plus grand que ${q.a} : le résultat est 10 fois plus grand que ${q.a * q.b}.`} Réponse : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
