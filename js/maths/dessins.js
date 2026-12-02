// Dessins des petites classes (P1, P2) : objets à compter, cadres de 10, dés, mains, barres de dizaines,
// bande numérique. Tout est en SVG ou en images du site (assets/emoji) : rien n'est téléchargé ailleurs.
// Chaque dessin renvoie du HTML (chaine) : utilisable dans un énoncé, une explication ou une manipulation.

const BASE = new URL('../../assets/emoji/', import.meta.url).href;

// Objets des histoires et des collections : image du site + noms (singulier, pluriel) + genre.
export const OBJETS = {
  pomme: { code: '1f34e', s: 'pomme', p: 'pommes', f: true },
  ballon: { code: '1f388', s: 'ballon', p: 'ballons' },
  etoile: { code: '2b50', s: 'étoile', p: 'étoiles', f: true },
  fleur: { code: '1f338', s: 'fleur', p: 'fleurs', f: true },
  oeuf: { code: '1f95a', s: 'œuf', p: 'œufs' },
  carotte: { code: '1f955', s: 'carotte', p: 'carottes', f: true },
  cadeau: { code: '1f381', s: 'cadeau', p: 'cadeaux' },
  champignon: { code: '1f344', s: 'champignon', p: 'champignons' },
  papillon: { code: '1f98b', s: 'papillon', p: 'papillons' },
  grenouille: { code: '1f438', s: 'grenouille', p: 'grenouilles', f: true },
  livre: { code: '1f4d8', s: 'livre', p: 'livres' },
  diamant: { code: '1f48e', s: 'diamant', p: 'diamants' },
};
export const nomObjet = (o, n) => (n === 1 ? OBJETS[o].s : OBJETS[o].p);

export const image = (o, cls = '') => `<img class="obj${cls ? ` ${cls}` : ''}" src="${BASE}${OBJETS[o].code}.webp" alt="" width="36" height="36">`;

// n objets. disposition : 'rangs' (rangées de 5 : facile à compter), 'vrac' (cases d'une grille tirées au hasard),
// 'paires' (groupés par 2), 'paquets5'. barres : nombre d'objets barrés (à la fin), pour « enlever ».
export function objets(n, o, { disposition = 'rangs', rnd = Math.random, barres = 0, plus = 0 } = {}) {
  const un = (i) => (i >= n - barres ? `<span class="obj-b">${image(o, 'barre')}</span>` : image(o, i >= n - plus ? 'plus' : ''));
  const lab = `aria-label="Des ${OBJETS[o].p}"`;
  if (disposition === 'paires' || disposition === 'paquets5') {
    const t = disposition === 'paires' ? 2 : 5;
    const g = [];
    for (let i = 0; i < n; i += t) g.push(`<span class="groupe">${Array.from({ length: Math.min(t, n - i) }, (_, k) => un(i + k)).join('')}</span>`);
    return `<span class="objets groupes" role="img" ${lab}>${g.join('')}</span>`;
  }
  if (disposition === 'vrac') {
    const cols = n > 12 ? 7 : 5, lignes = Math.ceil((n * 1.5) / cols);
    const cases = Array.from({ length: cols * lignes }, (_, i) => i);
    for (let i = cases.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [cases[i], cases[k]] = [cases[k], cases[i]]; }
    const pris = new Set(cases.slice(0, n));
    let k = 0;
    return `<span class="objets vrac" style="--cols:${cols}" role="img" ${lab}>${Array.from({ length: cols * lignes }, (_, i) => (pris.has(i) ? `<span>${un(k++)}</span>` : '<span></span>')).join('')}</span>`;
  }
  const r = [];
  for (let i = 0; i < n; i += 5) r.push(`<span class="rangee">${Array.from({ length: Math.min(5, n - i) }, (_, k) => un(i + k)).join('')}</span>`);
  return `<span class="objets en-rangs" role="img" ${lab}>${r.join('')}</span>`;
}

// Cadre de 10 (2 rangées de 5) : a jetons rouges puis b jetons bleus. Plusieurs cadres si a + b > 10.
export function cadres(a, b = 0, { nb, bVides = false } = {}) {
  const total = a + b, k = nb ?? Math.max(1, Math.ceil(total / 10));
  const C = 26, out = [];
  for (let c = 0; c < k; c++) {
    let cases = '';
    for (let i = 0; i < 10; i++) {
      const g = c * 10 + i, x = 4 + (i % 5) * C, y = 4 + Math.floor(i / 5) * C;
      cases += `<rect x="${x}" y="${y}" width="${C}" height="${C}" class="case-c"/>`;
      if (g < total) cases += `<circle cx="${x + C / 2}" cy="${y + C / 2}" r="9" class="${g < a ? 'j-a' : bVides ? 'j-v' : 'j-b'}"/>`;
    }
    out.push(`<svg class="cadre" viewBox="0 0 ${5 * C + 8} ${2 * C + 8}" width="${5 * C + 8}" height="${2 * C + 8}" aria-hidden="true">${cases}</svg>`);
  }
  return `<span class="cadres" role="img" aria-label="Cadre de 10">${out.join('')}</span>`;
}

// Face de dé (1 à 6).
const PIPS = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
export function de(n) {
  return `<svg class="de" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="Un dé"><rect x="3" y="3" width="58" height="58" rx="12" class="de-f"/>${PIPS[n].map(([x, y]) => `<circle cx="${16 + x * 16}" cy="${16 + y * 16}" r="6" class="de-p"/>`).join('')}</svg>`;
}

// Mains : n doigts levés (0 à 10), une main pleine d'abord. Ordre des doigts : index, majeur, annulaire, auriculaire, pouce.
function main(k) {
  const doigts = [[19, 6], [28, 3], [37, 6], [46, 12]];
  let s = '';
  doigts.forEach(([x, haut], i) => {
    const leve = i < k;
    s += `<rect x="${x}" y="${leve ? haut : 30}" width="8.5" height="${leve ? 40 - haut : 12}" rx="4.2" class="doigt${leve ? '' : ' plie'}"/>`;
  });
  const pouce = k >= 5;
  s += `<rect x="${pouce ? 2 : 10}" y="${pouce ? 24 : 34}" width="${pouce ? 18 : 10}" height="9" rx="4.5" class="doigt${pouce ? '' : ' plie'}" transform="rotate(${pouce ? -35 : 0} 16 34)"/>`;
  s += '<rect x="15" y="30" width="42" height="34" rx="12" class="paume"/>';
  return `<svg class="main" viewBox="0 0 62 68" width="62" height="68" aria-hidden="true">${s}</svg>`;
}
export function mains(n) {
  const m = [];
  let reste = n;
  do { m.push(main(Math.min(5, reste))); reste -= 5; } while (reste > 0);
  return `<span class="mains" role="img" aria-label="Des mains">${m.join('')}</span>`;
}

// Barres de dizaines et cubes des unités.
export function barres(d, u) {
  const L = 12, H = 10;
  let s = '', x = 2;
  for (let i = 0; i < d; i++) {
    for (let k = 0; k < 10; k++) s += `<rect x="${x}" y="${2 + k * H}" width="${L}" height="${H}" class="cube-d"/>`;
    x += L + 8;
  }
  x += 6;
  // Cubes isolés, par rangées de 5 à partir du bas (bien séparés : ce n'est pas une barre).
  const C = 12, E = 5;
  for (let i = 0; i < u; i++) s += `<rect x="${x + (i % 5) * (C + E)}" y="${10 * H + 2 - (Math.floor(i / 5) + 1) * (C + E) + E}" width="${C}" height="${C}" class="cube-u"/>`;
  const w = x + (u ? Math.min(u, 5) * (C + E) : 0) + 2;
  return `<svg class="barres" viewBox="0 0 ${w} ${10 * H + 4}" width="${w * 1.4}" height="${(10 * H + 4) * 1.4}" role="img" aria-label="Des barres de 10 et des cubes">${s}</svg>`;
}

// Bande numérique de « de » à « a » : cache (case « ? »), marque (case colorée), vides (cases sans nombre), sauts (arcs).
export function bande(de, a, { cache = [], marque = [], vides = [], sauts = [] } = {}) {
  const W = 34, n = a - de + 1, haut = sauts.length ? 26 : 0;
  let s = '';
  for (let i = 0; i < n; i++) {
    const v = de + i, x = 2 + i * W;
    const c = cache.includes(v), m = marque.includes(v);
    s += `<rect data-v="${v}" x="${x}" y="${haut + 2}" width="${W}" height="${W}" class="case-b${m ? ' marque' : ''}${c ? ' cache' : ''}"/>`;
    if (!vides.includes(v)) s += `<text x="${x + W / 2}" y="${haut + 2 + W / 2 + 6}" class="nb-b">${c ? '?' : v}</text>`;
  }
  for (const [x1, x2] of sauts) {
    const cx1 = 2 + (x1 - de) * W + W / 2, cx2 = 2 + (x2 - de) * W + W / 2;
    s += `<path d="M${cx1} ${haut} Q${(cx1 + cx2) / 2} ${haut - 26} ${cx2} ${haut}" class="saut"/>`;
  }
  const w = n * W + 4;
  return `<svg class="bande" viewBox="0 0 ${w} ${W + 4 + haut}" width="${w}" role="img" aria-label="Bande numérique de ${de} à ${a}">${s}</svg>`;
}

// Petite image du site (assets/emoji) dans un énoncé.
export const pictogramme = (code, taille = 48) => `<img class="picto" src="${BASE}${code}.webp" alt="" width="${taille}" height="${taille}">`;
