// P6 · Grandeurs et mesures · « Même périmètre, aires différentes »
// (référentiel FWB, 6e primaire, bloc 2.3, p. 100 : pour des rectangles dont les dimensions varient en gardant le même
// périmètre, comparer les aires ; choisir les unités de périmètre et d'aire). Mesures entières.
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { situation } from '../p4/geo.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Périmètre et aire d\'un rectangle', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Même périmètre : quelle aire ?', emoji: '1f680' },
  { nom: 'Défi', detail: 'La plus grande aire, aire ou périmètre ?, problèmes', emoji: '1f3c6' },
];
const P = (L, l) => 2 * (L + l);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['perimetre', 'aire', 'perimetre', 'aire', 'probleme'], ['meme', 'plusGrande', 'aire', 'quoi', 'probleme'], ['plusGrande', 'meme', 'quoi', 'probleme', 'carre']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), u = choisir(rnd, ['cm', 'm']);
    const L = entre(rnd, 4, 15), l = entre(rnd, 2, L - 1);
    if (type === 'perimetre') return { type, L, l, u, id: `p-${L}-${l}-${u}`, enonce: `Un rectangle mesure <b>${L} ${u}</b> sur <b>${l} ${u}</b>. <b>Quel est son périmètre, en ${u} ?</b>`, saisie: true, bonne: String(P(L, l)) };
    if (type === 'aire') return { type, L, l, u, id: `a-${L}-${l}-${u}`, enonce: `Un rectangle mesure <b>${L} ${u}</b> sur <b>${l} ${u}</b>. <b>Quelle est son aire, en ${u}² ?</b>`, saisie: true, bonne: String(L * l) };
    if (type === 'meme') { // quel rectangle a le même périmètre ?
      const s = L + l, bon = [s - entre(rnd, 1, Math.floor(s / 2) - 1)];
      bon.push(s - bon[0]);
      if (bon[0] === L || bon[0] === l || bon[1] <= 0) return null;
      const f1 = [L + 1, l + 1], f2 = [L, l + 2], txt = ([a, b]) => `${Math.max(a, b)} ${u} sur ${Math.min(a, b)} ${u}`;
      const choix = [txt(bon), txt(f1), txt(f2)];
      if (new Set(choix).size < 3) return null;
      return { type, L, l, u, bon, id: `m-${L}-${l}-${bon.join('x')}`, enonce: `Un rectangle mesure <b>${L} ${u}</b> sur <b>${l} ${u}</b>. <b>Quel autre rectangle a le même périmètre ?</b>`, choix: melanger(choix, rnd), bonne: txt(bon) };
    }
    if (type === 'plusGrande' || type === 'carre') { // pour un périmètre donné, le rectangle qui a la plus grande aire
      const demi = 2 * entre(rnd, 4, 10), dims = melanger([1, 2, 3, demi / 2 - 1, demi / 2].filter((x, i, t) => x >= 1 && x <= demi / 2 && t.indexOf(x) === i), rnd).slice(0, 3);
      if (dims.length < 3) return null;
      const rects = dims.map((x) => [demi - x, x]), best = rects.reduce((a, b) => (a[0] * a[1] >= b[0] * b[1] ? a : b));
      const txt = ([a, b]) => `${a} ${u} sur ${b} ${u}`;
      if (type === 'carre') return situation({ id: `c-${demi}-${u}`, question: `Avec ${2 * demi} ${u} de clôture, on fait un enclos rectangulaire. Quelle forme donne la plus grande aire ?`, choix: [`un carré de ${demi / 2} ${u} de côté`, `un rectangle de ${demi - 1} ${u} sur 1 ${u}`, `un rectangle de ${demi - 2} ${u} sur 2 ${u}`], bonne: `un carré de ${demi / 2} ${u} de côté`, pourquoi: `Aires : ${demi / 2} × ${demi / 2} = ${(demi / 2) ** 2} ${u}² ; ${demi - 1} × 1 = ${demi - 1} ${u}² ; ${demi - 2} × 2 = ${2 * (demi - 2)} ${u}². Pour le même périmètre, le carré a la plus grande aire.` });
      return { type, demi, rects, u, id: `g-${demi}-${dims.join('')}-${u}`, enonce: `Ces rectangles ont tous un périmètre de <b>${2 * demi} ${u}</b>. <b>Lequel a la plus grande aire ?</b>`, choix: melanger(rects.map(txt), rnd), bonne: txt(best) };
    }
    if (type === 'quoi') { // aire ou périmètre ?
      const [q, r, pq] = choisir(rnd, [['Pour savoir combien de mètres de clôture acheter autour d\'un jardin, je calcule…', 'le périmètre', 'La clôture fait le tour : c\'est une longueur, le périmètre.'], ['Pour savoir combien de gazon semer dans un jardin, je calcule…', 'l\'aire', 'Le gazon couvre la surface : c\'est l\'aire.'], ['Pour poser une plinthe au bas des murs d\'une chambre, je calcule…', 'le périmètre', 'La plinthe fait le tour de la pièce : c\'est le périmètre.'], ['Pour acheter le carrelage du sol d\'une cuisine, je calcule…', 'l\'aire', 'Le carrelage couvre le sol : c\'est l\'aire.'], ['Pour coudre un ruban tout autour d\'une nappe, je calcule…', 'le périmètre', 'Le ruban fait le tour : c\'est le périmètre.']]);
      return situation({ id: `q-${q}`, question: q, choix: ['le périmètre', 'l\'aire'], bonne: r, pourquoi: pq });
    }
    return pb(rnd);
  });
}

function pb(rnd) {
  const qui = prenom(rnd);
  if (rnd() < 0.5) { const c = 4 * entre(rnd, 5, 15); return probleme({ id: `pb-c-${c}`, histoire: `${qui} a ${c} m de grillage pour faire un enclos carré pour ses lapins.`, question: 'Quelle sera l\'aire de l\'enclos, en m² ?', calcul: `(${c} : 4) × (${c} : 4)`, implicites: [4], bonne: String((c / 4) ** 2), cherche: 'le côté du carré (périmètre : 4), puis l\'aire (côté × côté).', etapes: [`${c} : 4 = ${c / 4} m`, `${c / 4} × ${c / 4} = ${(c / 4) ** 2} m²`], phrase: `L'enclos aura une aire de ${(c / 4) ** 2} m².` }); }
  const L = entre(rnd, 8, 25), l = entre(rnd, 4, L - 1), p = choisir(rnd, [3, 4, 5]);
  return probleme({ id: `pb-r-${L}-${l}-${p}`, histoire: `Le jardin rectangulaire de ${qui} mesure ${L} m sur ${l} m. La clôture coute ${p} € le mètre.`, question: 'Combien coute la clôture tout autour, en euros ?', calcul: `((${L} + ${l}) × 2) × ${p}`, implicites: [2], bonne: String(P(L, l) * p), cherche: 'le périmètre du jardin, puis le prix de la clôture.', etapes: [`(${L} + ${l}) × 2 = ${P(L, l)} m`, `${P(L, l)} × ${p} = ${P(L, l) * p} €`], phrase: `La clôture coute ${P(L, l) * p} €.` });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  return lireNombre(String(r ?? '').replace(/\s*(km|m|dm|cm|mm)\s*[²2]?\.?$|\s*[a-zé€]+\.?$/i, '')) === lireNombre(q.bonne);
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'perimetre') return `<p>Périmètre = (longueur + largeur) × 2 = (${q.L} + ${q.l}) × 2 = <b>${q.bonne} ${q.u}</b> (une longueur).</p>`;
  if (q.type === 'aire') return `<p>Aire = longueur × largeur = ${q.L} × ${q.l} = <b>${q.bonne} ${q.u}²</b>.</p>`;
  if (q.type === 'meme') return `<p>Même périmètre : la longueur + la largeur doit faire ${q.L + q.l} ${q.u}, comme ${q.L} + ${q.l}. ${q.bon[0]} + ${q.bon[1]} = ${q.L + q.l} : <b>${q.bonne}</b>. Mais l'aire change : ${q.L * q.l} ${q.u}² et ${q.bon[0] * q.bon[1]} ${q.u}².</p>`;
  return `<p>Je calcule les aires : ${q.rects.map(([a, b]) => `${a} × ${b} = ${a * b} ${q.u}²`).join(' ; ')}. La plus grande : <b>${q.bonne}</b> (le plus proche d'un carré).</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
