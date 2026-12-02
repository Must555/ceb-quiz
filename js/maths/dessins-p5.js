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
