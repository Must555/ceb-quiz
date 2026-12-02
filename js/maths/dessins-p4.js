// Dessins de la 4e primaire (grandeurs) : quadrillage et aires, polygones cotés, rectangles quadrillés,
// constructions de cubes, horloge, barres et disques de fractions.
const C = 22; // côté d'un carreau (px)

// Quadrillage W × H avec des carreaux coloriés (cases [x, y]) et des demi-carreaux ([x, y, coin] : 0 à 3).
export function quadrillage(cases, demis = [], { W = 10, H = 6 } = {}) {
  let s = '';
  for (const [x, y] of cases) s += `<rect x="${x * C}" y="${y * C}" width="${C}" height="${C}" class="q-plein"/>`;
  for (const [x, y, c] of demis) {
    const X = x * C, Y = y * C;
    const pts = [[X, Y, X + C, Y, X, Y + C], [X, Y, X + C, Y, X + C, Y + C], [X + C, Y, X + C, Y + C, X, Y + C], [X, Y, X + C, Y + C, X, Y + C]][c];
    s += `<path d="M${pts[0]} ${pts[1]} L${pts[2]} ${pts[3]} L${pts[4]} ${pts[5]} Z" class="q-plein q-demi"/>`;
  }
  let g = '';
  for (let i = 0; i <= W; i++) g += `<line x1="${i * C}" y1="0" x2="${i * C}" y2="${H * C}" class="q-l"/>`;
  for (let j = 0; j <= H; j++) g += `<line x1="0" y1="${j * C}" x2="${W * C}" y2="${j * C}" class="q-l"/>`;
  return `<svg class="quad" viewBox="-2 -2 ${W * C + 4} ${H * C + 4}" width="${W * C + 4}" role="img" aria-label="Une figure sur un quadrillage">${s}${g}</svg>`;
}
// Figure d'un seul tenant : n carreaux tirés au hasard autour d'un premier carreau.
export function figureCarreaux(n, rnd, W = 10, H = 6) {
  const pris = new Set([`${Math.floor(W / 2)},${Math.floor(H / 2)}`]);
  while (pris.size < n) {
    const [x, y] = [...pris][Math.floor(rnd() * pris.size)].split(',').map(Number);
    const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(rnd() * 4)];
    if (x + dx >= 0 && x + dx < W && y + dy >= 0 && y + dy < H) pris.add(`${x + dx},${y + dy}`);
  }
  return [...pris].map((p) => p.split(',').map(Number));
}

// Rectangle quadrillé L × l (carreaux), avec ses côtés écrits.
export function rectangleQuadrille(L, l, { u = 'cm', grille = true, cotes = true, etiquettes = null } = {}) {
  const c = Math.min(C, Math.floor(260 / Math.max(L, l)));
  const [eL, el] = etiquettes ?? [`${L} ${u}`, `${l} ${u}`];
  const g = cotes ? 14 + el.length * 8.5 : 10; // marge à gauche, assez large pour l'étiquette de la largeur
  let s = `<rect x="${g}" y="10" width="${L * c}" height="${l * c}" class="r-fond"/>`;
  if (grille) { for (let i = 1; i < L; i++) s += `<line x1="${g + i * c}" y1="10" x2="${g + i * c}" y2="${10 + l * c}" class="q-l"/>`; for (let j = 1; j < l; j++) s += `<line x1="${g}" y1="${10 + j * c}" x2="${g + L * c}" y2="${10 + j * c}" class="q-l"/>`; }
  if (cotes) s += `<text x="${g + (L * c) / 2}" y="${l * c + 30}" class="cote" text-anchor="middle">${eL}</text><text x="${g - 6}" y="${10 + (l * c) / 2 + 5}" class="cote" text-anchor="end">${el}</text>`;
  const w = Math.max(L * c + g + 10, eL.length * 8.5 + 20), h = l * c + 40;
  return `<svg class="rect-q" viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="Un rectangle de ${L} sur ${l}">${s}</svg>`;
}

// Polygone (3 à 6 côtés) avec la longueur de chaque côté écrite (le dessin n'est pas à l'échelle).
export function polygone(cotes, u = 'cm') {
  const n = cotes.length, R = 70, cx = 110, cy = 95;
  const pts = Array.from({ length: n }, (_, i) => { const a = (-90 + (360 / n) * i + (n === 4 ? 45 : 0)) * Math.PI / 180; return [cx + R * Math.cos(a) * (n === 4 ? 1.35 : 1), cy + R * Math.sin(a)]; });
  let s = `<path d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L')} Z" class="poly"/>`;
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    const dx = mx - cx, dy = my - cy, d = Math.hypot(dx, dy) || 1;
    const k = 12 + Math.abs(dx / d) * String(cotes[i]).length * 4.5 + Math.abs(dy / d) * 4; // assez loin du côté pour ne pas le toucher
    s += `<text x="${(mx + (dx / d) * k).toFixed(1)}" y="${(my + (dy / d) * k + 5).toFixed(1)}" class="cote" text-anchor="middle">${cotes[i]}</text>`;
  });
  return `<svg class="poly-s" viewBox="-30 0 280 195" width="280" role="img" aria-label="Un polygone à ${n} côtés">${s}</svg>`;
}

// Construction de cubes : hauteurs[y][x] (y = profondeur, 0 = devant). Vue en perspective cavalière.
export function cubes(hauteurs) {
  const a = 22, dx = 11, dy = 9; // arête, fuyante
  const P = hauteurs.length, L = Math.max(...hauteurs.map((r) => r.length)), Hm = Math.max(...hauteurs.flat());
  const ox = 10, oy = 10 + P * dy + Hm * a;
  let s = '';
  // Du fond vers le devant, de bas en haut, de gauche à droite.
  for (let y = P - 1; y >= 0; y--) for (let z = 0; z < Hm; z++) for (let x = 0; x < L; x++) {
    if ((hauteurs[y][x] ?? 0) <= z) continue;
    const X = ox + x * a + y * dx, Y = oy - z * a - y * dy;
    s += `<path d="M${X} ${Y} h${a} v${-a} h${-a} z" class="cu-f"/><path d="M${X} ${Y - a} l${dx} ${-dy} h${a} l${-dx} ${dy} z" class="cu-h"/><path d="M${X + a} ${Y} l${dx} ${-dy} v${-a} l${-dx} ${dy} z" class="cu-c"/>`;
  }
  const w = ox * 2 + L * a + P * dx, h = oy + 10;
  return `<svg class="cubes" viewBox="0 0 ${w} ${h}" width="${Math.min(w * 1.3, 300)}" role="img" aria-label="Une construction de cubes">${s}</svg>`;
}

// Horloge à aiguilles : h (0-23), m, s (facultatif).
export function horloge(h, m, s = null) {
  const R = 60, c = 70;
  let g = `<circle cx="${c}" cy="${c}" r="${R}" class="h-cadran"/>`;
  for (let i = 1; i <= 12; i++) { const a = (i * 30 - 90) * Math.PI / 180; g += `<text x="${(c + 47 * Math.cos(a)).toFixed(1)}" y="${(c + 47 * Math.sin(a) + 5).toFixed(1)}" class="h-n" text-anchor="middle">${i}</text>`; }
  for (let i = 0; i < 60; i++) { const a = (i * 6 - 90) * Math.PI / 180, r1 = i % 5 ? 56 : 52; g += `<line x1="${(c + r1 * Math.cos(a)).toFixed(1)}" y1="${(c + r1 * Math.sin(a)).toFixed(1)}" x2="${(c + 59 * Math.cos(a)).toFixed(1)}" y2="${(c + 59 * Math.sin(a)).toFixed(1)}" class="h-t"/>`; }
  const aig = (deg, l, cls) => { const a = (deg - 90) * Math.PI / 180; return `<line x1="${c}" y1="${c}" x2="${(c + l * Math.cos(a)).toFixed(1)}" y2="${(c + l * Math.sin(a)).toFixed(1)}" class="${cls}"/>`; };
  g += aig(((h % 12) + m / 60) * 30, 30, 'h-h') + aig((m + (s ?? 0) / 60) * 6, 46, 'h-m') + (s !== null ? aig(s * 6, 50, 'h-s') : '') + `<circle cx="${c}" cy="${c}" r="4" class="h-c"/>`;
  return `<svg class="horloge" viewBox="0 0 140 140" width="140" height="140" role="img" aria-label="Une horloge">${g}</svg>`;
}
export const ecran = (h, m, s = null) => `<span class="ecran">${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}${s !== null ? `:${String(s).padStart(2, '0')}` : ''}</span>`;

// Barre partagée en n parts égales, k coloriées (k peut dépasser n : plusieurs barres).
export function barreFraction(n, k, { larg = 240 } = {}) {
  const nb = Math.max(1, Math.ceil(k / n)), l = larg / n;
  let s = '';
  for (let b = 0; b < nb; b++) for (let i = 0; i < n; i++) s += `<rect x="${2 + i * l}" y="${2 + b * 40}" width="${l}" height="30" class="fr-p${b * n + i < k ? ' on' : ''}"/>`;
  return `<svg class="barre-f" viewBox="0 0 ${larg + 4} ${nb * 40}" width="${larg + 4}" role="img" aria-label="Une barre partagée en ${n} parts">${s}</svg>`;
}
export function disqueFraction(n, k) {
  const R = 50, c = 55;
  if (n === 1) return `<svg class="barre-f" viewBox="0 0 110 110" width="100"><circle cx="${c}" cy="${c}" r="${R}" class="fr-p${k ? ' on' : ''}"/></svg>`;
  let s = '';
  for (let i = 0; i < n; i++) {
    const a1 = (i / n) * 2 * Math.PI - Math.PI / 2, a2 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
    s += `<path d="M${c} ${c} L${(c + R * Math.cos(a1)).toFixed(2)} ${(c + R * Math.sin(a1)).toFixed(2)} A${R} ${R} 0 ${n === 1 ? 1 : 0} 1 ${(c + R * Math.cos(a2)).toFixed(2)} ${(c + R * Math.sin(a2)).toFixed(2)} Z" class="fr-p${i < k ? ' on' : ''}"/>`;
  }
  return `<svg class="barre-f" viewBox="0 0 110 110" width="100" role="img" aria-label="Un disque partagé en ${n} parts">${s}</svg>`;
}
