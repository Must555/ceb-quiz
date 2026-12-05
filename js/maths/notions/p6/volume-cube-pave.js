// P6 · Grandeurs et mesures · « Le volume du cube et du pavé »
// (référentiel FWB, 6e primaire, bloc 2.3, p. 100 : énoncer et appliquer la formule du volume du parallélépipède
// rectangle et du cube ; choisir l'unité). Mesures entières ; volume = longueur × largeur × hauteur.
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { situation } from '../p4/geo.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Le pavé et le cube, des petits nombres', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Une dimension manquante, en litres', emoji: '1f680' },
  { nom: 'Défi', detail: 'Les mêmes unités d\'abord, problèmes', emoji: '1f3c6' },
];
const e = espacer;
// Pavé en perspective (cavalière), dimensions écrites.
export function pave(L, l, h, u) {
  const k = 140 / Math.max(L + l * 0.5, h + l * 0.5), a = L * k, b = h * k, p = l * k * 0.5, x0 = 20, y0 = 20 + p;
  const s = `<path d="M${x0} ${y0} h${a} v${b} h${-a} Z" class="g4-fig"/><path d="M${x0} ${y0} l${p} ${-p} h${a} l${-p} ${p} Z" class="g4-fig" opacity=".75"/><path d="M${x0 + a} ${y0} l${p} ${-p} v${b} l${-p} ${p} Z" class="g4-fig" opacity=".6"/>`
    + `<text x="${x0 + a / 2}" y="${y0 + b + 18}" class="g4-lettre" text-anchor="middle">${L} ${u}</text><text x="${x0 + a + p + 6}" y="${y0 + b / 2 - p / 2}" class="g4-lettre">${h} ${u}</text><text x="${x0 + a + p / 2 + 6}" y="${y0 + b + 4 - p / 2}" class="g4-lettre">${l} ${u}</text>`;
  const W = x0 + a + p + 60, H = y0 + b + 26;
  return `<svg class="g4" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="Un pavé de ${L} ${u} sur ${l} ${u} sur ${h} ${u}">${s}</svg>`;
}
const dessin = (svg) => `<span class="dessin">${svg}</span>`;

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['pave', 'pave', 'cube', 'couche', 'probleme'], ['pave', 'manquant', 'litres', 'cube', 'probleme'], ['unites', 'manquant', 'pave', 'probleme', 'litres']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), u = choisir(rnd, ['cm', 'm', 'dm']);
    const L = entre(rnd, 3, niveau ? 15 : 8), l = entre(rnd, 2, niveau ? 10 : 6), h = entre(rnd, 2, niveau ? 12 : 6), V = L * l * h;
    if (l >= L && type !== 'cube') return null; // la largeur est plus petite que la longueur
    if (type === 'pave') return { type, L, l, h, u, V, id: `p-${L}-${l}-${h}-${u}`, enonce: `Quel est le volume de ce pavé, en ${u}³ ?${dessin(pave(L, l, h, u))}`, saisie: true, bonne: e(V) };
    if (type === 'cube') { const c = entre(rnd, 2, niveau ? 12 : 6); return { type, c, u, V: c ** 3, id: `c-${c}-${u}`, enonce: `Un cube a des arêtes de <b>${c} ${u}</b>. <b>Quel est son volume, en ${u}³ ?</b>`, saisie: true, bonne: e(c ** 3) }; }
    if (type === 'couche') { // le volume n'est pas une couche
      return { type, L, l, h, u, V, id: `k-${L}-${l}-${h}-${u}`, enonce: `${prenom(rnd)} veut calculer le volume ${u === 'm' ? 'd\'une pièce' : 'd\'une boite'} de ${L} ${u} sur ${l} ${u} sur ${h} ${u}. <b>Quel calcul donne le volume ?</b>`, choix: melanger([`${L} × ${l} × ${h}`, `${L} × ${l}`, `${L} + ${l} + ${h}`], rnd), bonne: `${L} × ${l} × ${h}` };
    }
    if (type === 'manquant') { // le volume et deux dimensions : la troisième ?
      return { type, L, l, h, u, V, id: `m-${L}-${l}-${h}-${u}`, enonce: `Un pavé a un volume de <b>${e(V)} ${u}³</b>. Sa longueur mesure <b>${L} ${u}</b> et sa largeur <b>${l} ${u}</b>. <b>Quelle est sa hauteur, en ${u} ?</b>`, saisie: true, bonne: String(h) };
    }
    if (type === 'litres') { // en dm : le volume en dm³ = la capacité en litres
      const a = entre(rnd, 4, 8), b = entre(rnd, 2, Math.min(5, a - 1)), c = entre(rnd, 3, 6);
      return { type, L: a, l: b, h: c, u: 'dm', V: a * b * c, id: `l-${a}-${b}-${c}`, enonce: `Un aquarium mesure <b>${a} dm</b> de long, <b>${b} dm</b> de large et <b>${c} dm</b> de haut. <b>Combien de litres d'eau peut-il contenir ?</b>`, saisie: true, bonne: String(a * b * c) };
    }
    if (type === 'unites') { // 2 m, 50 cm, 30 cm : tout en cm d'abord
      const Lm = entre(rnd, 1, 3), lc = choisir(rnd, [40, 50, 60]), hc = choisir(rnd, [20, 30, 40, 50]), Vc = Lm * 100 * lc * hc;
      return { type, Lm, lc, hc, V: Vc, id: `u-${Lm}-${lc}-${hc}`, enonce: `Une caisse mesure <b>${Lm} m</b> de long, <b>${lc} cm</b> de large et <b>${hc} cm</b> de haut. <b>Quel est son volume, en dm³ ?</b>`, saisie: true, bonne: e(Vc / 1000) };
    }
    return pb(rnd);
  });
}

function pb(rnd) {
  const qui = prenom(rnd), s = choisir(rnd, ['bac', 'cubes', 'piscine']);
  if (s === 'bac') { const a = entre(rnd, 4, 9), b = entre(rnd, 2, 4), c = entre(rnd, 2, 4); return probleme({ id: `pb-b-${a}-${b}-${c}`, histoire: `${qui} remplit de terre un bac à fleurs de ${a} dm de long, ${b} dm de large et ${c} dm de haut.`, question: 'Combien de litres de terre faut-il ?', calcul: `${a} × ${b} × ${c}`, bonne: String(a * b * c), cherche: 'le volume du bac en dm³ : 1 dm³ = 1 litre.', etapes: [`${a} × ${b} = ${a * b}`, `${a * b} × ${c} = ${a * b * c} dm³ = ${a * b * c} l`], phrase: `Il faut ${a * b * c} litres de terre.` }); }
  if (s === 'cubes') { const c = choisir(rnd, [2, 4, 5]), L = c * entre(rnd, 2, 5), l = c * entre(rnd, 2, 4), h = c * entre(rnd, 1, 3); return probleme({ id: `pb-c-${c}-${L}-${l}-${h}`, histoire: `${qui} range des cubes de ${c} cm d'arête dans une boite de ${L} cm sur ${l} cm sur ${h} cm.`, question: 'Combien de cubes peut-' + il(qui) + ' ranger ?', calcul: `(${L} : ${c}) × (${l} : ${c}) × (${h} : ${c})`, bonne: String((L / c) * (l / c) * (h / c)), cherche: 'combien de cubes dans la longueur, la largeur et la hauteur.', etapes: [`${L} : ${c} = ${L / c} ; ${l} : ${c} = ${l / c} ; ${h} : ${c} = ${h / c}`, `${L / c} × ${l / c} × ${h / c} = ${(L / c) * (l / c) * (h / c)}`], phrase: `${qui} peut ranger ${(L / c) * (l / c) * (h / c)} cubes.` }); }
  const L = entre(rnd, 3, 4), l = entre(rnd, 2, L - 1), h = 1;
  return probleme({ id: `pb-p-${L}-${l}`, histoire: `La piscine gonflable de ${qui} mesure ${L} m de long, ${l} m de large et ${h} m de haut.`, question: 'Combien de litres d\'eau faut-il pour la remplir ?', calcul: `(${L} × ${l} × ${h}) × 1 000`, implicites: [1000], bonne: e(L * l * h * 1000), cherche: 'le volume en m³, puis en litres (1 m³ = 1 000 l).', etapes: [`${L} × ${l} × ${h} = ${L * l * h} m³`, `${L * l * h} × 1 000 = ${e(L * l * h * 1000)} l`], phrase: `Il faut ${e(L * l * h * 1000)} litres d'eau.` });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  return lireNombre(String(r ?? '').replace(/\s*(km|m|dm|cm|mm)\s*[³3]?\.?$|\s*[a-zé]+\.?$/i, ''), 3) === lireNombre(q.bonne, 3);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'cube') return `<p>Volume du cube = côté × côté × côté = ${q.c} × ${q.c} × ${q.c} = <b>${q.bonne} ${q.u}³</b>.</p>`;
  if (q.type === 'manquant') return `<p>Volume = longueur × largeur × hauteur. Une couche : ${q.L} × ${q.l} = ${q.L * q.l} ${q.u}³ ; hauteur = ${e(q.V)} : ${q.L * q.l} = <b>${q.h} ${q.u}</b>.</p>`;
  if (q.type === 'unites') return `<p>Je mets tout dans la même unité : ${q.Lm} m = ${q.Lm * 10} dm, ${q.lc} cm = ${q.lc / 10} dm, ${q.hc} cm = ${q.hc / 10} dm. ${q.Lm * 10} × ${q.lc / 10} × ${q.hc / 10} = <b>${q.bonne} dm³</b>.</p>`;
  if (q.type === 'couche') return `<p>${q.L} × ${q.l} donne une seule couche ; il faut encore multiplier par la hauteur : volume = longueur × largeur × hauteur = <b>${q.bonne}</b>.</p>`;
  return `<p>Volume du pavé = longueur × largeur × hauteur : ${q.L} × ${q.l} = ${q.L * q.l} (une couche) ; ${q.L * q.l} × ${q.h} = <b>${q.bonne} ${q.type === 'litres' ? 'dm³ = ' + q.bonne + ' litres' : q.u + '³'}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
