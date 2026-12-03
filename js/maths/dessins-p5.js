// Dessins de la 5e primaire (grandeurs) : parallélogramme coté (base, hauteur, côté penché), carré de 100 cases,
// graphe fléché, échelle linéaire d'une carte, plan à l'échelle, chronomètre.

// Parallélogramme : base b, hauteur h, décalage d (en unités) ; les côtés écrits ; la hauteur en pointillés.
export function parallelogramme(b, h, d, { cote = null, u = 'cm', montrerHauteur = true, etiquettes = null } = {}) {
  const e = Math.min(22, 230 / (b + d), 120 / h), X = 30, Y = 14 + h * e;
  const A = [X, Y], B = [X + b * e, Y], C = [X + (b + d) * e, Y - h * e], D = [X + d * e, Y - h * e];
  const [eb, eh, ec] = etiquettes ?? [`${b} ${u}`, `${h} ${u}`, cote ? `${cote} ${u}` : ''];
  let s = `<path d="M${A} L${B} L${C} L${D} Z" class="poly"/>`;
  if (montrerHauteur) s += `<line x1="${D[0]}" y1="${D[1]}" x2="${D[0]}" y2="${Y}" class="pa-h"/><path d="M${D[0]} ${Y - 9} h9 v9" class="pa-d"/><text x="${D[0] + 6}" y="${(D[1] + Y) / 2 + 5}" class="cote">${eh}</text>`;
  s += `<text x="${(A[0] + B[0]) / 2}" y="${Y + 20}" class="cote" text-anchor="middle">${eb}</text>`;
  if (ec) s += `<text x="${(A[0] + D[0]) / 2 - 8}" y="${(A[1] + D[1]) / 2 + 5}" class="cote" text-anchor="end">${ec}</text>`;
  const w = C[0] + 20, H = Y + 30;
  return `<svg class="poly-s" viewBox="${-ec.length * 8} 0 ${w + ec.length * 8} ${H}" width="${Math.round(w + ec.length * 8)}" role="img" aria-label="Un parallélogramme">${s}</svg>`;
}

// Carré de 100 cases (10 × 10), les k premières coloriées (ligne par ligne), ou une liste de cases.
export function carre100(k, { taille = 18, cases = null } = {}) {
  let s = '';
  for (let i = 0; i < 100; i++) {
    const x = (i % 10) * taille, y = Math.floor(i / 10) * taille, on = cases ? cases.includes(i) : i < k;
    s += `<rect x="${x + 1}" y="${y + 1}" width="${taille}" height="${taille}" class="c100${on ? ' on' : ''}" data-i="${i}"/>`;
  }
  return `<svg class="carre100" viewBox="0 0 ${10 * taille + 2} ${10 * taille + 2}" width="${10 * taille + 2}" role="img" aria-label="Un carré de 100 cases, ${cases ? cases.length : k} coloriées">${s}</svg>`;
}

// Graphe fléché : paires [a, b] reliées par une flèche portant l'étiquette (« × 6 »). « … » pour une case vide.
export function grapheFleche(paires, etiquette, { gauche = '', droite = '' } = {}) {
  const lignes = paires.map(([a, b]) => `<div class="gf-l"><span class="gf-c">${a}</span><span class="gf-f" aria-hidden="true">${etiquette} ⟶</span><span class="gf-c">${b}</span></div>`).join('');
  return `<div class="graphe-f" role="img" aria-label="Un graphe fléché : ${etiquette}">${gauche || droite ? `<div class="gf-l gf-t"><span>${gauche}</span><span></span><span>${droite}</span></div>` : ''}${lignes}</div>`;
}

// Échelle linéaire d'une carte : un segment de 1 cm (dessiné 40 px) = valeur (« 5 km »), répété n fois.
export function echelleLineaire(valeur, n = 3) {
  let s = '';
  for (let i = 0; i < n; i++) s += `<rect x="${10 + i * 40}" y="10" width="40" height="8" class="${i % 2 ? 'el-b' : 'el-n'}"/>`;
  for (let i = 0; i <= n; i++) s += `<text x="${10 + i * 40}" y="34" class="cote el-t" text-anchor="middle">${i === 0 ? '0' : i === 1 ? valeur : ''}</text>`;
  return `<svg class="poly-s" viewBox="0 0 ${n * 40 + 40} 40" width="${n * 40 + 40}" role="img" aria-label="Échelle : 1 cm pour ${valeur}">${s}</svg>`;
}

// Chronomètre : secondes et centièmes (« 12,47 »).
export const chronometre = (cs) => `<span class="ecran chrono">${String(Math.floor(cs / 100)).padStart(2, '0')},${String(cs % 100).padStart(2, '0')}<small> s</small></span>`;

// ============================================================ 5e primaire : géométrie et données
const r1 = (v) => Number(v.toFixed(1));
// Cercle de rayon 1 (coordonnées mathématiques) : traits [[A, B, classe]], points [[P, nom]] ; le centre O marqué.
export function cercle({ traits = [], points = [], R = 70, centre = true, nomCentre = 'O' } = {}) {
  const c = R + 22, T = ([x, y]) => [r1(c + x * R), r1(c - y * R)];
  let s = `<circle cx="${c}" cy="${c}" r="${R}" class="g4-fig vide c5-cercle"/>`;
  for (const [a, b, cls] of traits) { const A = T(a), B = T(b); s += `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" class="${cls}"/>`; }
  if (centre) s += `<circle cx="${c}" cy="${c}" r="3.5" class="c5-pt"/><text x="${c + 6}" y="${c + 16}" class="g4-lettre">${nomCentre}</text>`;
  for (const [p, nom] of points) { const [x, y] = T(p), n = Math.hypot(...p) || 1; s += `<circle cx="${x}" cy="${y}" r="3.5" class="c5-pt"/><text x="${r1(x + (p[0] / n) * 14)}" y="${r1(y - (p[1] / n) * 14 + 5)}" class="g4-lettre" text-anchor="middle">${nom}</text>`; }
  return `<svg class="g4" viewBox="0 0 ${2 * c} ${2 * c}" width="${2 * c}" role="img" aria-label="Un cercle">${s}</svg>`;
}
export const surCercle = (deg) => [r1(Math.cos((deg * Math.PI) / 180) * 1000) / 1000, r1(Math.sin((deg * Math.PI) / 180) * 1000) / 1000];
// Deux droites a et b : 'paralleles', 'perpendiculaires' ou 'secantes'.
export function deuxDroites(sorte, rot = 0) {
  const L = [[-1.2, -0.45], [1.2, -0.45]], M = sorte === 'paralleles' ? [[-1.2, 0.45], [1.2, 0.45]] : sorte === 'perpendiculaires' ? [[0.2, -1.1], [0.2, 1.1]] : [[-0.6, -1.1], [0.7, 1.1]];
  const a = (rot * Math.PI) / 180, R = ([x, y]) => [r1(110 + 70 * (x * Math.cos(a) - y * Math.sin(a))), r1(90 - 70 * (x * Math.sin(a) + y * Math.cos(a)))];
  const trait = ([p, q], nom) => { const A = R(p), B = R(q); return `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" class="g4-ray"/><text x="${B[0] + 6}" y="${B[1] + 4}" class="c5-nom">${nom}</text>`; };
  const droit = sorte === 'perpendiculaires' ? (() => { const k = 0.16, P = [[0.2, -0.45], [0.2 + k, -0.45], [0.2 + k, -0.45 + k], [0.2, -0.45 + k]].map(R); return `<path d="M${P[1].join(' ')} L${P[2].join(' ')} L${P[3].join(' ')}" class="g4-droit"/>`; })() : '';
  return `<svg class="g4" viewBox="-14 -14 262 212" width="248" role="img" aria-label="Deux droites a et b">${trait(L, 'a')}${trait(M, 'b')}${droit}</svg>`;
}
// Solides en perspective : arêtes visibles (traits pleins) et cachées (pointillés).
const SOLIDES5 = {
  'prisme-triangle': { pts: { A: [20, 100], B: [85, 100], C: [52, 48], D: [58, 78], E: [123, 78], F: [90, 26] }, vu: ['AB', 'BC', 'CA', 'BE', 'CF', 'EF'], cache: ['AD', 'DE', 'DF'], faces: [['A', 'B', 'C'], ['B', 'E', 'F', 'C']] },
  'pyramide-carree': { pts: { A: [15, 105], B: [90, 105], C: [120, 82], D: [45, 82], S: [66, 14] }, vu: ['AB', 'BC', 'SA', 'SB', 'SC'], cache: ['CD', 'DA', 'SD'], faces: [['A', 'B', 'S'], ['B', 'C', 'S']] },
  'pyramide-triangle': { pts: { A: [15, 105], B: [92, 105], C: [122, 76], S: [55, 14] }, vu: ['AB', 'BC', 'SA', 'SB', 'SC'], cache: ['AC'], faces: [['A', 'B', 'S'], ['B', 'C', 'S']] },
  'prisme-hexagone': { pts: { A: [22, 70], B: [38, 98], C: [70, 98], D: [86, 70], E: [70, 42], F: [38, 42], G: [56, 50], H: [72, 78], I: [104, 78], J: [120, 50], K: [104, 22], L: [72, 22] }, vu: ['AB', 'BC', 'CD', 'DE', 'EF', 'FA', 'CI', 'DJ', 'EK', 'FL', 'IJ', 'JK', 'KL'], cache: ['AG', 'BH', 'GH', 'HI', 'LG'], faces: [['A', 'B', 'C', 'D', 'E', 'F']] },
  cube: { pts: { A: [20, 105], B: [85, 105], C: [85, 40], D: [20, 40], E: [55, 18], F: [120, 18], G: [120, 83], H: [55, 83] }, vu: ['AB', 'BC', 'CD', 'DA', 'DE', 'EF', 'CF', 'FG', 'BG'], cache: ['AH', 'HE', 'HG'], faces: [['A', 'B', 'C', 'D']] },
};
export const NOMS_SOLIDES5 = { 'prisme-triangle': 'un prisme droit à base triangulaire', 'pyramide-carree': 'une pyramide à base carrée', 'pyramide-triangle': 'une pyramide à base triangulaire', 'prisme-hexagone': 'un prisme droit à base hexagonale', cube: 'un cube', cylindre: 'un cylindre', cone: 'un cône', sphere: 'une sphère' };
export function solide5(type) {
  let s;
  if (type === 'cylindre') s = '<path d="M30 30 V95 A35 11 0 0 0 100 95 V30" class="s5-f"/><path d="M30 95 A35 11 0 0 1 100 95" class="s5-c"/><ellipse cx="65" cy="30" rx="35" ry="11" class="s5-f s5-haut"/>';
  else if (type === 'cone') s = '<path d="M65 12 L28 95 A37 12 0 0 0 102 95 Z" class="s5-f"/><path d="M28 95 A37 12 0 0 1 102 95" class="s5-c"/>';
  else if (type === 'sphere') s = '<circle cx="65" cy="62" r="45" class="s5-f"/><path d="M20 62 A45 13 0 0 0 110 62" class="s5-a"/><path d="M20 62 A45 13 0 0 1 110 62" class="s5-c"/>';
  else {
    const S = SOLIDES5[type], P = (k) => S.pts[k].join(' ');
    s = S.faces.map((f, i) => `<path d="M${f.map(P).join(' L')} Z" class="s5-f${i ? ' s5-haut' : ''}"/>`).join('');
    s += S.cache.map(([a, b]) => `<line x1="${S.pts[a][0]}" y1="${S.pts[a][1]}" x2="${S.pts[b][0]}" y2="${S.pts[b][1]}" class="s5-c"/>`).join('');
    s += S.vu.map(([a, b]) => `<line x1="${S.pts[a][0]}" y1="${S.pts[a][1]}" x2="${S.pts[b][0]}" y2="${S.pts[b][1]}" class="s5-a"/>`).join('');
  }
  return `<svg class="g4 solide5" viewBox="0 0 140 120" width="130" role="img" aria-label="${NOMS_SOLIDES5[type]}">${s}</svg>`;
}
// Développement (polygones en coordonnées « carreaux ») : [[[x, y], …], …].
export function developpement(polys, { c = 16 } = {}) {
  const tous = polys.flat(), x0 = Math.min(...tous.map((p) => p[0])), y0 = Math.min(...tous.map((p) => p[1]));
  const w = (Math.max(...tous.map((p) => p[0])) - x0) * c + 8, h = (Math.max(...tous.map((p) => p[1])) - y0) * c + 8;
  const s = polys.map((p) => `<path d="M${p.map(([x, y]) => `${r1(4 + (x - x0) * c)} ${r1(4 + (y - y0) * c)}`).join(' L')} Z" class="pt-c"/>`).join('');
  return `<svg class="g4" viewBox="0 0 ${r1(w)} ${r1(h)}" width="${r1(w)}" role="img" aria-label="Un développement">${s}</svg>`;
}
// Assemblage de cubes [[x, y, z]] (y vers le haut, z vers le fond), en perspective cavalière.
export function cubes(liste, { c = 40 } = {}) {
  const k = 0.8, dx = c * k * 0.8, dy = c * k * 0.6, P = (x, y, z) => [x * c + z * dx, -y * c - z * dy];
  const ord = [...liste].sort((a, b) => b[2] - a[2] || a[0] - b[0] || a[1] - b[1]);
  const poly = (pts, cls) => `<path d="M${pts.map((p) => p.map(r1).join(' ')).join(' L')} Z" class="${cls}"/>`;
  const faces = ord.map(([x, y, z]) => poly([P(x, y, z), P(x + 1, y, z), P(x + 1, y + 1, z), P(x, y + 1, z)], 'cb-av') + poly([P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], 'cb-de') + poly([P(x + 1, y, z), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x + 1, y + 1, z)], 'cb-co'));
  const tous = liste.flatMap(([x, y, z]) => [P(x, y, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1), P(x, y + 1, z)]), xs = tous.map((p) => p[0]), ys = tous.map((p) => p[1]);
  const mx = Math.min(...xs) - 4, my = Math.min(...ys) - 4, w = r1(Math.max(...xs) - mx + 4), h = r1(Math.max(...ys) - my + 4);
  return `<svg class="g4" viewBox="${r1(mx)} ${r1(my)} ${w} ${h}" width="${w}" role="img" aria-label="Un assemblage de cubes">${faces.join('')}</svg>`;
}
// Rosace : n motifs « drapeau » tournés autour du centre ; faux = indice d'un motif retourné ; numeros : afficher 1…n.
export function rosace(n, { faux = -1, numeros = false, depart = 0 } = {}) {
  const motif = (m) => `M0 -14 L0 -62 L${22 * m} -54 L0 -46`;
  let s = '<circle cx="0" cy="0" r="4" class="c5-pt"/>';
  for (let i = 0; i < n; i++) {
    const a = depart + (360 / n) * i, m = i === faux ? -1 : 1;
    s += `<path d="${motif(m)}" transform="rotate(${r1(a)})" class="ro-m"/>`;
    if (numeros) { const t = ((a - 90) * Math.PI) / 180; s += `<text x="${r1(Math.cos(t) * 76)}" y="${r1(Math.sin(t) * 76 + 5)}" class="c5-num" text-anchor="middle">${i + 1}</text>`; }
  }
  return `<svg class="g4" viewBox="-92 -92 184 184" width="184" role="img" aria-label="Une rosace de ${n} motifs">${s}</svg>`;
}
// Trois ensembles qui se croisent ; contenu : { A, B, C, AB, AC, BC, ABC, dehors } (texte de chaque zone).
export const ZONES3 = ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC'];
const POS3 = { A: [78, 78], B: [222, 78], C: [150, 214], AB: [150, 72], AC: [104, 150], BC: [196, 150], ABC: [150, 122] };
export function venn3(titres, contenu = {}, { dehors = true } = {}) {
  let s = `<rect x="2" y="2" width="296" height="${dehors ? 300 : 272}" rx="10" class="v3-cadre"/><circle cx="115" cy="100" r="75" class="v3 v3-a"/><circle cx="185" cy="100" r="75" class="v3 v3-b"/><circle cx="150" cy="165" r="75" class="v3 v3-c"/>`;
  s += `<text x="16" y="24" class="v3-t v3-ta">${titres[0]}</text><text x="284" y="24" class="v3-t v3-tb" text-anchor="end">${titres[1]}</text><text x="150" y="262" class="v3-t v3-tc" text-anchor="middle">${titres[2]}</text>`;
  for (const z of ZONES3) if (contenu[z] !== undefined) s += `<text x="${POS3[z][0]}" y="${POS3[z][1] + 6}" class="v3-n" text-anchor="middle">${contenu[z]}</text>`;
  if (dehors && contenu.dehors !== undefined) s += `<text x="150" y="290" class="v3-n" text-anchor="middle">dehors : ${contenu.dehors}</text>`;
  return `<svg class="g4 venn3" viewBox="0 0 300 ${dehors ? 304 : 276}" width="300" role="img" aria-label="Trois ensembles qui se croisent">${s}</svg>`;
}
// Diagramme circulaire en quarts : parts [[nom, nombre de quarts]].
export function circulaire(parts) {
  const coul = ['#2f6fe0', '#e0533f', '#2e9b57', '#f6c445'];
  let s = '', a = -90;
  parts.forEach(([nom, q], i) => {
    const b = a + q * 90, R = 70, P = (d) => [r1(80 + R * Math.cos((d * Math.PI) / 180)), r1(80 + R * Math.sin((d * Math.PI) / 180))], [x1, y1] = P(a), [x2, y2] = P(b);
    s += q === 4 ? `<circle cx="80" cy="80" r="70" fill="${coul[i]}"/>` : `<path d="M80 80 L${x1} ${y1} A70 70 0 ${q > 2 ? 1 : 0} 1 ${x2} ${y2} Z" fill="${coul[i]}" class="ci-p"/>`;
    s += `<rect x="172" y="${18 + i * 30}" width="18" height="18" rx="3" fill="${coul[i]}"/><text x="198" y="${32 + i * 30}" class="dg-t">${nom}</text>`;
    a = b;
  });
  return `<svg class="g4" viewBox="0 0 300 162" width="300" role="img" aria-label="Un diagramme circulaire">${s}</svg>`;
}
// Diagramme à bandes verticales : [[étiquette, valeur]], échelle = valeur d'un carreau.
export function bandesVerticales(donnees, echelle = 1) {
  const max = Math.ceil(Math.max(...donnees.map((d) => d[1])) / echelle), u = Math.min(24, Math.floor(170 / max)), g = 34, B = 14 + max * u, W = 66;
  let s = '';
  for (let i = 0; i <= max; i++) s += `<line x1="${g}" y1="${B - i * u}" x2="${g + donnees.length * W}" y2="${B - i * u}" class="dg-l"/><text x="${g - 5}" y="${B - i * u + 4}" class="dg-n" text-anchor="end">${i * echelle}</text>`;
  donnees.forEach(([nom, v], i) => { s += `<rect x="${g + i * W + 14}" y="${r1(B - (v / echelle) * u)}" width="${W - 28}" height="${r1((v / echelle) * u)}" class="dg-b"/><text x="${g + i * W + W / 2}" y="${B + 18}" class="dg-t" text-anchor="middle">${nom}</text>`; });
  const w = g + donnees.length * W + 6;
  return `<svg class="g4 diag" viewBox="0 0 ${w} ${B + 26}" width="${w}" role="img" aria-label="Un diagramme à bandes verticales">${s}</svg>`;
}
