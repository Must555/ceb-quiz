// P6 · Grandeurs et mesures · « L'aire du losange et du trapèze »
// (référentiel FWB, 6e primaire, bloc 2.3, p. 100 : énoncer les formules d'aire des quadrilatères ; déterminer l'aire du
// losange et du trapèze en lien avec celle du rectangle ; calculer ces aires). Mesures entières ; calculs avec parenthèses.
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { prenom, probleme, explicationProbleme } from '../../contextes.js';
import { situation } from '../p4/geo.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Le losange avec ses diagonales', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Le trapèze : deux bases et la hauteur', emoji: '1f680' },
  { nom: 'Défi', detail: 'Quelle formule ? Les mesures pièges, problèmes', emoji: '1f3c6' },
];
const ecr = (v) => String(v).replace('.', ',').replace(/^(\d+)(?=\d{3}(,|$))/, '$1 ');
// Losange de diagonales D (horizontale) et d (verticale), dans son rectangle en gris ; côté noté (piège) si demandé.
export function losange(D, d, u, cote = null) {
  const k = 160 / Math.max(D, d), W = D * k, H = d * k, x0 = 40, y0 = 20, cx = x0 + W / 2, cy = y0 + H / 2;
  let s = `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" class="g4-fig vide" stroke-dasharray="4 4" opacity=".5"/>`;
  s += `<path d="M${x0} ${cy} L${cx} ${y0} L${x0 + W} ${cy} L${cx} ${y0 + H} Z" class="g4-fig"/>`;
  s += `<line x1="${x0}" y1="${cy}" x2="${x0 + W}" y2="${cy}" class="g4-pointille"/><line x1="${cx}" y1="${y0}" x2="${cx}" y2="${y0 + H}" class="g4-pointille"/>`;
  s += `<text x="${cx + W / 4}" y="${cy + 18}" class="g4-lettre" text-anchor="middle">${D} ${u}</text><text x="${cx + 6}" y="${y0 + H / 4 + 4}" class="g4-lettre">${d} ${u}</text>`;
  if (cote) s += `<text x="${x0 + W / 4 - 8}" y="${y0 + H / 4 - 2}" class="g4-lettre" text-anchor="end">${cote} ${u}</text>`;
  return `<svg class="g4" viewBox="0 0 ${x0 + W + 40} ${y0 + H + 20}" width="${x0 + W + 40}" role="img" aria-label="Un losange de diagonales ${D} ${u} et ${d} ${u}">${s}</svg>`;
}
// Trapèze : grande base B en bas, petite base b en haut (décalée de x), hauteur h en pointillés.
export function trapeze(B, b, h, x, u, cote = null) {
  const k = 200 / Math.max(B, h * 1.4), x0 = 20, y0 = 26, Y = y0 + h * k;
  const P = [[x0, Y], [x0 + B * k, Y], [x0 + (x + b) * k, y0], [x0 + x * k, y0]];
  let s = `<path d="M${P.join(' L')} Z" class="g4-fig"/>`;
  const hx = x0 + (x + b / 2) * k;
  s += `<line x1="${hx}" y1="${y0}" x2="${hx}" y2="${Y}" class="g4-pointille"/><path d="M${hx + 9} ${Y} v-9 h-9" class="g4-droit"/>`;
  s += `<text x="${x0 + (B * k) / 2}" y="${Y + 18}" class="g4-lettre" text-anchor="middle">${B} ${u}</text><text x="${x0 + (x + b / 2) * k}" y="${y0 - 8}" class="g4-lettre" text-anchor="middle">${b} ${u}</text><text x="${hx + 6}" y="${(y0 + Y) / 2}" class="g4-lettre">${h} ${u}</text>`;
  if (cote) s += `<text x="${x0 + (x * k) / 2 - 6}" y="${(y0 + Y) / 2}" class="g4-lettre" text-anchor="end">${cote} ${u}</text>`;
  return `<svg class="g4" viewBox="-30 0 ${x0 + B * k + 60} ${Y + 28}" width="${x0 + B * k + 60}" role="img" aria-label="Un trapèze de bases ${B} ${u} et ${b} ${u}, de hauteur ${h} ${u}">${s}</svg>`;
}
const dessin = (svg) => `<span class="dessin">${svg}</span>`;

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['losange', 'losange', 'rectangle', 'losange', 'probleme'], ['trapeze', 'trapeze', 'losange', 'formule', 'probleme'], ['trapeze', 'piege', 'formule', 'probleme', 'losange']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), u = choisir(rnd, ['cm', 'm', 'dm']);
    if (type === 'losange' || type === 'rectangle') {
      const D = entre(rnd, 4, 16), d = entre(rnd, 3, D - 1);
      if (niveau === 0 && (D * d) % 2) return null;
      const aire = (D * d) / 2;
      if (type === 'rectangle') return { type, D, d, u, aire, id: `r-${D}-${d}-${u}`, enonce: `Ce losange est dans un rectangle de <b>${D} ${u}</b> sur <b>${d} ${u}</b>. <b>Quelle est l'aire du losange, en ${u}² ?</b>${dessin(losange(D, d, u))}`, saisie: true, bonne: ecr(aire) };
      return { type, D, d, u, aire, id: `l-${D}-${d}-${u}`, enonce: `Quelle est l'aire de ce losange, en ${u}² ?${dessin(losange(D, d, u))}`, saisie: true, bonne: ecr(aire) };
    }
    if (type === 'trapeze' || type === 'piege') {
      const B = entre(rnd, 6, 16), b = entre(rnd, 2, B - 2), h = entre(rnd, 3, 10), x = choisir(rnd, [0, Math.floor((B - b) / 2), B - b - 1, 1]);
      if (x + b > B) return null;
      const aire = ((B + b) * h) / 2;
      if (niveau === 1 && ((B + b) * h) % 2) return null;
      if (type === 'piege') { // le côté penché n'est pas la hauteur
        const c = Math.round(Math.hypot(x, h)), faux = ((B + b) * c) / 2; /* la vraie longueur du côté penché, arrondie */
        if (x === 0 || c <= h || new Set([aire, faux, B * h]).size < 3) return null;
        return { type, B, b, h, u, aire, c, id: `p-${B}-${b}-${h}-${x}`, enonce: `Quelle est l'aire de ce trapèze, en ${u}² ? (Attention aux mesures !)${dessin(trapeze(B, b, h, x, u, c))}`, choix: melanger([ecr(aire), ecr(faux), ecr(B * h)], rnd), bonne: ecr(aire) };
      }
      return { type, B, b, h, u, aire, id: `t-${B}-${b}-${h}-${x}-${u}`, enonce: `Quelle est l'aire de ce trapèze, en ${u}² ?${dessin(trapeze(B, b, h, x, u))}`, saisie: true, bonne: ecr(aire) };
    }
    if (type === 'formule') {
      const f = choisir(rnd, ['losange', 'trapèze', 'triangle', 'rectangle']);
      const F = { losange: '(grande diagonale × petite diagonale) : 2', 'trapèze': '((grande base + petite base) × hauteur) : 2', triangle: '(base × hauteur) : 2', rectangle: 'longueur × largeur' };
      return situation({ id: `f-${f}`, question: `Quelle formule donne l'aire ${f === 'trapèze' ? 'du trapèze' : `du ${f}`} ?`, choix: melanger(melanger(Object.values(F).filter((x) => x !== F[f]), rnd).slice(0, 2).concat(F[f]), rnd), bonne: F[f], pourquoi: `Aire ${f === 'trapèze' ? 'du trapèze' : `du ${f}`} = ${F[f]}.${f === 'losange' ? ' Le losange remplit la moitié du rectangle qui l\'entoure.' : f === 'trapèze' ? ' Deux trapèzes pareils forment un parallélogramme de base grande base + petite base.' : ''}` });
    }
    return pb(rnd, niveau);
  });
}

function pb(rnd, niveau) {
  const qui = prenom(rnd);
  if (niveau === 0 || rnd() < 0.5) { const D = 2 * entre(rnd, 25, 45), d = 2 * entre(rnd, 15, 24); return probleme({ id: `pb-c-${D}-${d}`, histoire: `Le cerf-volant de ${qui} est un losange dont les diagonales mesurent ${D} cm et ${d} cm.`, question: 'Quelle aire de toile faut-il, en cm² ?', calcul: `(${D} × ${d}) : 2`, implicites: [2], bonne: ecr((D * d) / 2), cherche: 'l\'aire du losange : (grande diagonale × petite diagonale) : 2.', etapes: [`${D} × ${d} = ${ecr(D * d)}`, `${ecr(D * d)} : 2 = ${ecr((D * d) / 2)} cm²`], phrase: `Il faut ${ecr((D * d) / 2)} cm² de toile.` }); }
  const B = entre(rnd, 20, 40), b = entre(rnd, 8, B - 4), h = 2 * entre(rnd, 5, 12);
  return probleme({ id: `pb-t-${B}-${b}-${h}`, histoire: `Le potager de ${qui} a la forme d'un trapèze : ses bases mesurent ${B} m et ${b} m, et sa hauteur ${h} m.`, question: 'Quelle est son aire, en m² ?', calcul: `((${B} + ${b}) × ${h}) : 2`, implicites: [2], bonne: ecr(((B + b) * h) / 2), cherche: 'l\'aire du trapèze : j\'additionne les bases, je multiplie par la hauteur, puis je divise par 2.', etapes: [`${B} + ${b} = ${B + b}`, `${B + b} × ${h} = ${ecr((B + b) * h)}`, `${ecr((B + b) * h)} : 2 = ${ecr(((B + b) * h) / 2)} m²`], phrase: `Le potager mesure ${ecr(((B + b) * h) / 2)} m².` });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  return lireNombre(String(r ?? '').replace(/\s*(km|m|dm|cm|mm)\s*[²2]?\.?$|\s*[a-zé€]+\.?$/i, ''), 3) === lireNombre(q.bonne, 3);
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'losange' || q.type === 'rectangle') return `<p>${q.type === 'rectangle' ? `Le rectangle a une aire de ${q.D} × ${q.d} = ${q.D * q.d} ${q.u}² ; le losange en remplit la moitié. ` : ''}Aire du losange = (grande diagonale × petite diagonale) : 2 = (${q.D} × ${q.d}) : 2 = ${q.D * q.d} : 2 = <b>${q.bonne} ${q.u}²</b>.</p>`;
  return `<p>Aire du trapèze = ((grande base + petite base) × hauteur) : 2. ${q.B} + ${q.b} = ${q.B + q.b} ; ${q.B + q.b} × ${q.h} = ${(q.B + q.b) * q.h} ; ${(q.B + q.b) * q.h} : 2 = <b>${q.bonne} ${q.u}²</b>.${q.type === 'piege' ? ` La hauteur est la mesure à angle droit (${q.h} ${q.u}), pas le côté penché (${q.c} ${q.u}).` : ''}</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
