// P6 · Grandeurs et mesures · « L'aire du triangle »
// (référentiel FWB, 6e primaire, bloc 2.3, p. 100 : énoncer la formule de l'aire des triangles ; déterminer l'aire du
// triangle en lien avec celle du rectangle ; calculer l'aire de triangles). Mesures entières, aire = (base × hauteur) : 2.
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { situation } from '../p4/geo.js';
import { espacer as sp } from '../../lettres.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'La formule, des nombres simples', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'La bonne hauteur, le triangle rectangle', emoji: '1f680' },
  { nom: 'Défi', detail: 'La base ou la hauteur manquante, problèmes', emoji: '1f3c6' },
];
const U = ['cm', 'm', 'dm'];
// Triangle dessiné : base horizontale b, sommet au-dessus du point x, hauteur h (pointillés et angle droit) ;
// cote du côté penché (c) pour le piège ; dessin à l'échelle.
export function triangle(b, h, x, { u = 'cm', cote = null, montrerH = true } = {}) {
  const k = 150 / Math.max(b, h, Math.abs(x) + 1, b - x), X0 = 30 + Math.max(0, -x) * k, Y0 = 20 + h * k;
  const A = [X0, Y0], B = [X0 + b * k, Y0], S = [X0 + x * k, Y0 - h * k], H = [S[0], Y0];
  let s = `<path d="M${A} L${B} L${S} Z" class="g4-fig"/>`;
  if (x < 0 || x > b) s += `<line x1="${x < 0 ? H[0] : B[0]}" y1="${Y0}" x2="${x < 0 ? A[0] : H[0]}" y2="${Y0}" class="g4-pointille"/>`; // prolongement de la base
  if (montrerH) s += `<line x1="${S[0]}" y1="${S[1]}" x2="${H[0]}" y2="${H[1]}" class="g4-pointille"/><path d="M${H[0] + (x <= b / 2 ? 9 : -9)} ${Y0} v-9 h${x <= b / 2 ? -9 : 9}" class="g4-droit"/><text x="${H[0] + (x <= b / 2 ? 6 : -6)}" y="${(S[1] + Y0) / 2}" class="g4-lettre" text-anchor="${x <= b / 2 ? 'start' : 'end'}">${h} ${u}</text>`;
  s += `<text x="${(A[0] + B[0]) / 2}" y="${Y0 + 18}" class="g4-lettre" text-anchor="middle">${b} ${u}</text>`;
  if (cote) s += `<text x="${(B[0] + S[0]) / 2 + 8}" y="${(B[1] + S[1]) / 2}" class="g4-lettre">${cote} ${u}</text>`;
  const W = Math.max(B[0], S[0], X0) + 50, Hh = Y0 + 28;
  return `<svg class="g4" viewBox="0 0 ${W} ${Hh}" width="${W}" role="img" aria-label="Un triangle de base ${b} ${u} et de hauteur ${h} ${u}">${s}</svg>`;
}
const dessin = (svg) => `<span class="dessin">${svg}</span>`;

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['formule', 'formule', 'moitie', 'formule', 'probleme'], ['formule', 'hauteur', 'rectangle', 'formule', 'probleme'], ['manquant', 'hauteur', 'formule', 'probleme', 'rectangle']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), u = choisir(rnd, U);
    const b = entre(rnd, 3, niveau ? 14 : 10), h = entre(rnd, 2, niveau ? 12 : 8);
    if ((b * h) % 2 && niveau === 0) return null; // Découverte : aire entière
    const aire = (b * h) / 2, x = choisir(rnd, [Math.round(b / 3), Math.round(b / 2), b - 1, entre(rnd, 1, b - 1)]);
    const ecr = (v) => String(v).replace('.', ',');
    if (type === 'formule') return { type, b, h, u, aire, id: `f-${b}-${h}-${x}-${u}`, enonce: `Quelle est l'aire de ce triangle, en ${u}² ?${dessin(triangle(b, h, x, { u }))}`, saisie: true, bonne: ecr(aire) };
    if (type === 'moitie') { // le triangle, moitié du rectangle
      return { type, b, h, u, aire, id: `m-${b}-${h}-${u}`, enonce: `${b === h ? `Un carré mesure <b>${b} ${u}</b> de côté.` : `Un rectangle mesure <b>${b} ${u}</b> sur <b>${h} ${u}</b>.`} On le coupe en deux par sa diagonale. <b>Quelle est l'aire d'un des deux triangles, en ${u}² ?</b>`, saisie: true, bonne: ecr(aire) };
    }
    if (type === 'hauteur') { // la vraie hauteur : pas le côté penché
      const c = Math.round(Math.hypot(b - x, h)); /* la vraie longueur du côté penché, arrondie */
      if (c <= h || new Set([aire, (b * c) / 2, b * h]).size < 3) return null;
      return { type, b, h, u, aire, c, id: `h-${b}-${h}-${x}-${c}`, enonce: `Quelle est l'aire de ce triangle, en ${u}² ? (Attention aux mesures !)${dessin(triangle(b, h, x, { u, cote: c }))}`, choix: melanger([...new Set([ecr(aire), ecr((b * c) / 2), ecr(b * h)])], rnd), bonne: ecr(aire) };
    }
    if (type === 'rectangle') { // triangle rectangle : les côtés de l'angle droit sont la base et la hauteur
      return { type, b, h, u, aire, id: `r-${b}-${h}-${u}`, enonce: `Quelle est l'aire de ce triangle rectangle, en ${u}² ?${dessin(triangle(b, h, 0, { u, montrerH: false }))}<br>(Les côtés de l'angle droit mesurent <b>${b} ${u}</b> et <b>${h} ${u}</b>.)`, saisie: true, bonne: ecr(aire) };
    }
    if (type === 'manquant') { // l'aire et la base sont connues : la hauteur ?
      if ((b * h) % 2) return null;
      return { type, b, h, u, aire, id: `q-${b}-${h}-${u}`, enonce: `Un triangle a une aire de <b>${aire} ${u}²</b> et une base de <b>${b} ${u}</b>. <b>Quelle est sa hauteur, en ${u} ?</b>`, saisie: true, bonne: String(h) };
    }
    return pb(rnd);
  });
}

function pb(rnd) {
  const qui = prenom(rnd), s = choisir(rnd, ['voile', 'fanion', 'jardin']);
  if (s === 'voile') { const b = entre(rnd, 2, 4), h = entre(rnd, 3, 6); return probleme({ id: `pb-v-${b}-${h}`, histoire: `La voile du bateau de ${qui} est un triangle de ${b} m de base et ${h} m de hauteur.`, question: 'Quelle est son aire, en m² ?', calcul: `(${b} × ${h}) : 2`, implicites: [2], bonne: String((b * h) / 2).replace('.', ','), cherche: 'l\'aire du triangle : (base × hauteur) : 2.', etapes: [`${b} × ${h} = ${b * h}`, `${b * h} : 2 = ${String((b * h) / 2).replace('.', ',')} m²`], phrase: `La voile mesure ${String((b * h) / 2).replace('.', ',')} m².` }); }
  if (s === 'fanion') { const b = 2 * entre(rnd, 8, 15), h = entre(rnd, 20, 30), n = entre(rnd, 4, 10); return probleme({ id: `pb-f-${b}-${h}-${n}`, histoire: `${qui} découpe ${n} fanions en tissu. Chaque fanion est un triangle de ${b} cm de base et ${h} cm de hauteur.`, question: 'Quelle aire de tissu faut-il, en cm² ?', calcul: `((${b} × ${h}) : 2) × ${n}`, implicites: [2], bonne: sp((b * h / 2) * n), cherche: 'l\'aire d\'un fanion, puis de tous les fanions.', etapes: [`(${b} × ${h}) : 2 = ${sp((b * h) / 2)} cm²`, `${sp((b * h) / 2)} × ${n} = ${sp((b * h / 2) * n)} cm²`], phrase: `Il faut ${sp((b * h / 2) * n)} cm² de tissu.` }); }
  const b = 2 * entre(rnd, 4, 15), h = entre(rnd, 5, 20), p = choisir(rnd, [2, 3, 4]);
  return probleme({ id: `pb-j-${b}-${h}-${p}`, histoire: `Un coin du jardin de ${qui} est un triangle de ${b} m de base et ${h} m de hauteur. Le gazon coute ${p} € le m².`, question: 'Combien coute le gazon pour ce coin, en euros ?', calcul: `((${b} × ${h}) : 2) × ${p}`, implicites: [2], bonne: sp((b * h / 2) * p), cherche: 'l\'aire du triangle, puis le prix.', etapes: [`(${b} × ${h}) : 2 = ${(b * h) / 2} m²`, `${(b * h) / 2} × ${p} = ${sp((b * h / 2) * p)} €`], phrase: `Le gazon coute ${sp((b * h / 2) * p)} €.` });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  return lireNombre(String(r ?? '').replace(/\s*(km|m|dm|cm|mm)\s*[²2]?\.?$|\s*[a-zé€]+\.?$/i, ''), 3) === lireNombre(q.bonne, 3);
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'manquant') return `<p>Aire = (base × hauteur) : 2, donc base × hauteur = ${q.aire} × 2 = ${q.aire * 2}. Hauteur = ${q.aire * 2} : ${q.b} = <b>${q.h} ${q.u}</b>.</p>`;
  const r = `(${q.b} × ${q.h}) : 2 = ${q.b * q.h} : 2 = <b>${q.bonne} ${q.u}²</b>`;
  if (q.type === 'hauteur') return `<p>La hauteur est la mesure <b>à angle droit</b> avec la base (en pointillés) : ${q.h} ${q.u}. Le côté penché (${q.c} ${q.u}) ne sert pas. ${r}.</p>`;
  if (q.type === 'moitie') return `<p>Le ${q.b === q.h ? 'carré' : 'rectangle'} a une aire de ${q.b} × ${q.h} = ${q.b * q.h} ${q.u}² ; la diagonale le coupe en deux triangles pareils : ${r}.</p>`;
  if (q.type === 'rectangle') return `<p>Dans un triangle rectangle, les deux côtés de l'angle droit sont la base et la hauteur. ${r}.</p>`;
  return `<p>Aire du triangle = (base × hauteur) : 2 = ${r}.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
