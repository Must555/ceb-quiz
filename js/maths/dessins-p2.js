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
