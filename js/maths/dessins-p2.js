// Dessins de 2e primaire (grandeurs, géométrie, données) : latte graduée, scènes, quadrillage non codé,
// figures avec leurs sommets, papier pointé. SVG, sans rien télécharger ailleurs.
const r1 = (v) => Number(v.toFixed(1));

// Latte graduée en cm de 0 à max ; un crayon (ou ruban) de a à b au-dessus.
export function latte(a, b, { max = 15, objet = 'crayon' } = {}) {
  const U = 22, g = 16, W = g * 2 + max * U;
  let s = `<rect x="${g - 8}" y="46" width="${max * U + 16}" height="40" rx="5" class="lt-bois"/>`;
  for (let i = 0; i <= max; i++) { const x = g + i * U; s += `<line x1="${x}" y1="46" x2="${x}" y2="${i % 5 ? 58 : 64}" class="lt-trait"/><text x="${x}" y="80" class="lt-n" text-anchor="middle">${i}</text>`; for (let k = 1; k < 10 && i < max; k++) { const xm = x + (k * U) / 10; s += `<line x1="${r1(xm)}" y1="46" x2="${r1(xm)}" y2="${k === 5 ? 54 : 51}" class="lt-mm"/>`; } }
  const x1 = g + a * U, x2 = g + b * U;
  s += objet === 'crayon' ? `<path d="M${x1} 18 h${x2 - x1 - 16} l16 9 l-16 9 h-${x2 - x1 - 16} z" class="lt-crayon"/><path d="M${x2 - 5} 25 l5 2 l-5 2 z" class="lt-mine"/>` : `<rect x="${x1}" y="18" width="${x2 - x1}" height="18" rx="4" class="lt-ruban"/>`;
  s += `<line x1="${x1}" y1="10" x2="${x1}" y2="46" class="lt-repere"/><line x1="${x2}" y1="10" x2="${x2}" y2="46" class="lt-repere"/>`;
  return `<svg class="latte" viewBox="0 0 ${W} 90" width="${W}" role="img" aria-label="Une latte graduée en centimètres">${s}</svg>`;
}

// Balance à plateaux : à gauche un sac (étiquette), à droite n poids de 1 kg ; penche : 'g', 'd' ou '='.
export function balanceKg(n, penche, { etiquette = 'sac' } = {}) {
  const a = penche === 'g' ? -10 : penche === 'd' ? 10 : 0, rad = (a * Math.PI) / 180, Lb = 100, cx = 140, cy = 40;
  const gx = cx - Lb * Math.cos(rad), gy = cy - Lb * Math.sin(rad), dx = cx + Lb * Math.cos(rad), dy = cy + Lb * Math.sin(rad);
  const plateau = (x, y) => `<line x1="${r1(x)}" y1="${r1(y)}" x2="${r1(x)}" y2="${r1(y + 34)}" class="bal-f"/><path d="M${r1(x - 44)} ${r1(y + 34)} h88 l-8 10 h-72 z" class="bal-p"/>`;
  let s = `<path d="M${cx - 30} 160 h60 l-20 -16 h-20 z" class="bal-p"/><line x1="${cx}" y1="144" x2="${cx}" y2="${cy}" class="bal-f"/><line x1="${r1(gx)}" y1="${r1(gy)}" x2="${r1(dx)}" y2="${r1(dy)}" class="bal-b"/><circle cx="${cx}" cy="${cy}" r="5" class="bal-p"/>${plateau(gx, gy)}${plateau(dx, dy)}`;
  s += `<path d="M${r1(gx - 22)} ${r1(gy + 34)} q-4 -26 10 -32 h24 q14 6 10 32 z" class="kg-sac"/><text x="${r1(gx)}" y="${r1(gy + 24)}" class="kg-t" text-anchor="middle">${etiquette}</text>`;
  const par = Math.min(n, 4);
  for (let i = 0; i < n; i++) { const col = i % par, lig = Math.floor(i / par), w = 20, x = dx - (par * (w + 2)) / 2 + col * (w + 2), y = dy + 34 - (lig + 1) * 18; s += `<rect x="${r1(x)}" y="${r1(y)}" width="${w}" height="17" rx="3" class="kg-poids"/><text x="${r1(x + w / 2)}" y="${r1(y + 12)}" class="kg-p" text-anchor="middle">1 kg</text>`; }
  return `<svg class="balance" viewBox="0 0 280 165" width="280" role="img" aria-label="Une balance : le ${etiquette} et ${n} poids de 1 kg">${s}</svg>`;
}
// n bouteilles de 1 litre.
export function bouteilles(n) {
  let s = '';
  for (let i = 0; i < n; i++) { const x = 8 + i * 34; s += `<path d="M${x + 9} 6 h10 v10 q10 6 10 18 v50 q0 6 -6 6 h-18 q-6 0 -6 -6 v-50 q0 -12 10 -18 z" class="bt"/><rect x="${x + 4}" y="44" width="20" height="16" rx="2" class="bt-et"/><text x="${x + 14}" y="56" class="kg-p" text-anchor="middle">1 l</text>`; }
  const w = 16 + n * 34;
  return `<svg class="bouteilles" viewBox="0 0 ${w} 92" width="${w}" role="img" aria-label="${n} bouteille${n > 1 ? 's' : ''} de 1 litre">${s}</svg>`;
}
