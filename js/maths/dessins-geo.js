// Dessins de géométrie et de données (1re primaire) : scènes (sur, sous, dans…), file d'animaux, figures tournées,
// figures coupées en deux, solides, empreintes, objets à trier, tableau à double entrée, grille d'énigme.
const BASE = new URL('../../assets/emoji/', import.meta.url).href;
const img = (code, x, y, t) => `<image href="${BASE}${code}.webp" x="${x}" y="${y}" width="${t}" height="${t}"/>`;

// ------------------------------------------------------------ scènes
const TABLE = '<rect x="60" y="70" width="140" height="10" class="meuble"/><rect x="70" y="80" width="8" height="60" class="meuble"/><rect x="182" y="80" width="8" height="60" class="meuble"/>';
const BOITE = '<path d="M90 90 h80 v50 h-80 z" class="boite"/><path d="M90 90 l-14 -16 M170 90 l14 -16" class="boite-b"/>';
const MUR = '<rect x="230" y="10" width="20" height="130" class="mur"/>';
const SOL = '<line x1="0" y1="140" x2="260" y2="140" class="sol"/>';
// Positions de l'objet (code d'image) selon le décor.
const POS = {
  'sur la table': [TABLE, 110, 32], 'sous la table': [TABLE, 110, 98], 'à côté de la table': [TABLE, 205, 98],
  'dans la boite': [BOITE, 108, 70], 'hors de la boite': [BOITE, 196, 98],
  'contre le mur': [MUR, 192, 98], 'loin du mur': [MUR, 20, 98],
  'entre les deux arbres': [`${img('1f333', 30, 60, 80)}${img('1f333', 150, 60, 80)}`, 110, 98], 'à côté des deux arbres': [`${img('1f333', 30, 60, 80)}${img('1f333', 100, 60, 80)}`, 196, 98],
};
export const POSITIONS = Object.keys(POS);
export const GROUPES = [['sur la table', 'sous la table', 'à côté de la table'], ['dans la boite', 'hors de la boite'], ['contre le mur', 'loin du mur'], ['entre les deux arbres', 'à côté des deux arbres']];
export function scene(position, code = '1f381') {
  const [decor, x, y] = POS[position];
  // Dans la boite : le cadeau est dessiné avant la boite (on n'en voit que le haut).
  const obj = img(code, x, y, 40);
  return `<svg class="scene" viewBox="0 0 260 150" width="260" height="150" role="img" aria-label="Une scène">${SOL}${position === 'dans la boite' ? obj + decor : decor + obj}</svg>`;
}
// Autour : des fleurs autour d'un gâteau (ou toutes d'un seul côté).
export function autour(vrai) {
  const pts = vrai ? [[40, 75], [130, 20], [220, 75], [130, 125], [70, 30], [190, 120]] : [[30, 20], [30, 60], [30, 100], [60, 40], [60, 80], [60, 120]];
  return `<svg class="scene" viewBox="0 0 260 160" width="220" height="135" role="img" aria-label="Un gâteau et des fleurs"><circle cx="130" cy="78" r="34" class="gateau"/>${pts.map(([x, y]) => img('1f338', x - 14, y - 14, 28)).join('')}</svg>`;
}

// File d'animaux qui avance vers le drapeau (à gauche) : le premier est le plus près du drapeau.
export const ANIMAUX = { lion: ['1f981', 'le lion'], panda: ['1f43c', 'le panda'], koala: ['1f428', 'le koala'], tigre: ['1f42f', 'le tigre'], cheval: ['1f434', 'le cheval'], renard: ['1f98a', 'le renard'], elephant: ['1f418', "l'éléphant"], grenouille: ['1f438', 'la grenouille'], licorne: ['1f984', 'la licorne'] };
export function file(liste) {
  const s = liste.map((a, i) => img(ANIMAUX[a][0], 60 + i * 50, 20, 44)).join('');
  const w = 70 + liste.length * 50;
  return `<svg class="file" viewBox="0 0 ${w} 76" width="${w}" role="img" aria-label="Une file d'animaux">${img('1f3c1', 4, 18, 44)}<path d="M50 70 H${w - 6}" class="sol"/><text x="52" y="14" class="et-file">← la file avance vers le drapeau</text>${s}</svg>`;
}

// ------------------------------------------------------------ figures
// type : carre, rectangle, triangle, disque ; angle (degrés) ; taille (0,6 à 1,2) ; couleur.
export function figure(type, { angle = 0, taille = 1, couleur = '#2f6fe0' } = {}) {
  const t = taille;
  const forme = {
    carre: `<rect x="${60 - 32 * t}" y="${60 - 32 * t}" width="${64 * t}" height="${64 * t}"/>`,
    rectangle: `<rect x="${60 - 46 * t}" y="${60 - 24 * t}" width="${92 * t}" height="${48 * t}"/>`,
    triangle: `<path d="M60 ${60 - 40 * Math.min(t, 1)} L${60 + 44 * Math.min(t, 1)} ${60 + 30 * Math.min(t, 1)} L${60 - 40 * Math.min(t, 1)} ${60 + 34 * Math.min(t, 1)} Z"/>`,
    disque: `<circle cx="60" cy="60" r="${38 * t}"/>`,
  }[type];
  return `<svg class="figure-g" viewBox="0 0 120 120" width="100" height="100" role="img" aria-label="Une figure"><g transform="rotate(${angle} 60 60)" fill="${couleur}" stroke="var(--txt)" stroke-width="2">${forme}</g></svg>`;
}
// Figure faite de deux morceaux : 'carre-2triangles', 'carre-2rectangles', 'rectangle-2carres'.
export function assemblage(sorte) {
  const d = {
    'carre-2triangles': '<rect x="20" y="20" width="80" height="80" class="piece"/><path d="M20 100 L100 20" class="coupe"/>',
    'carre-2rectangles': '<rect x="20" y="20" width="80" height="80" class="piece"/><path d="M60 20 V100" class="coupe"/>',
    'rectangle-2carres': '<rect x="10" y="35" width="120" height="60" class="piece"/><path d="M70 35 V95" class="coupe"/>',
    'rectangle-2rectangles': '<rect x="10" y="35" width="120" height="60" class="piece"/><path d="M10 65 H130" class="coupe"/>',
  }[sorte];
  return `<svg class="figure-g" viewBox="0 0 140 120" width="120" height="103" role="img" aria-label="Une figure en deux morceaux">${d}</svg>`;
}

// ------------------------------------------------------------ solides
export const NOMS_SOLIDES = { cube: 'le cube', pave: 'le pavé', cylindre: 'le cylindre', boule: 'la boule' };
export function solide(type) {
  const s = {
    cube: '<path d="M30 45 L70 45 L70 95 L30 95 Z" class="s1"/><path d="M30 45 L50 28 L90 28 L70 45 Z" class="s2"/><path d="M70 45 L90 28 L90 78 L70 95 Z" class="s3"/>',
    pave: '<path d="M14 55 L84 55 L84 95 L14 95 Z" class="s1"/><path d="M14 55 L32 40 L102 40 L84 55 Z" class="s2"/><path d="M84 55 L102 40 L102 80 L84 95 Z" class="s3"/>',
    cylindre: '<path d="M30 30 V90 A30 10 0 0 0 90 90 V30" class="s1"/><ellipse cx="60" cy="30" rx="30" ry="10" class="s2"/>',
    boule: '<circle cx="60" cy="62" r="38" class="s1"/><ellipse cx="46" cy="48" rx="12" ry="8" class="s-reflet"/>',
  }[type];
  return `<svg class="solide" viewBox="0 0 120 110" width="110" height="100" role="img" aria-label="${NOMS_SOLIDES[type]}">${s}</svg>`;
}
// Empreintes : 'carre', 'rectangle', 'disque', 'point' ; n empreintes côte à côte.
export function empreintes(sorte, n = 1) {
  // Le pavé : des rectangles de deux tailles (faces longues et faces plus courtes).
  if (sorte === 'rectangle') return `<span class="empreintes" role="img" aria-label="Des empreintes">${Array.from({ length: n }, (_, i) => `<svg viewBox="0 0 60 60" width="54" height="54">${i % 2 ? '<rect x="10" y="16" width="40" height="28" class="emp"/>' : '<rect x="2" y="18" width="56" height="24" class="emp"/>'}</svg>`).join('')}</span>`;
  const e = { carre: '<rect x="8" y="8" width="44" height="44" class="emp"/>', rectangle: '<rect x="2" y="16" width="56" height="28" class="emp"/>', disque: '<circle cx="30" cy="30" r="22" class="emp"/>', point: '<circle cx="30" cy="30" r="4" class="emp"/>' }[sorte];
  return `<span class="empreintes" role="img" aria-label="Des empreintes">${Array.from({ length: n }, () => `<svg viewBox="0 0 60 60" width="54" height="54">${e}</svg>`).join('')}</span>`;
}

// ------------------------------------------------------------ données
export const COULEURS_T = { rouge: '#e0533f', bleu: '#2f6fe0', jaune: '#f6c445' };
export function jeton({ forme, couleur, grand = true }) {
  const t = grand ? 1 : 0.6, c = COULEURS_T[couleur];
  const f = { carre: `<rect x="${20 - 14 * t}" y="${20 - 14 * t}" width="${28 * t}" height="${28 * t}"/>`, disque: `<circle cx="20" cy="20" r="${15 * t}"/>`, triangle: `<path d="M20 ${20 - 15 * t} L${20 + 16 * t} ${20 + 13 * t} L${20 - 16 * t} ${20 + 13 * t} Z"/>` }[forme];
  return `<svg class="jeton-t" viewBox="0 0 40 40" width="36" height="36" aria-hidden="true"><g fill="${c}" stroke="var(--txt)" stroke-width="1.5">${f}</g></svg>`;
}
// Deux ensembles (patates) avec leurs étiquettes.
export function ensembles(groupes) {
  return `<span class="ensembles">${groupes.map(([titre, objets]) => `<span class="ensemble"><b>${titre}</b><span>${objets.map(jeton).join('')}</span></span>`).join('')}</span>`;
}
// Tableau à double entrée : lignes × colonnes, cellules (texte ou HTML).
export function tableau2(lignes, colonnes, cellules, { coin = '' } = {}) {
  return `<table class="tab2"><thead><tr><th>${coin}</th>${colonnes.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${lignes.map((l, i) => `<tr><th>${l}</th>${colonnes.map((_, j) => `<td>${cellules[i][j]}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
