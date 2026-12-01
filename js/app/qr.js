// Générateur de QR code (norme ISO/IEC 18004), sans dépendance : mode octets, versions 1 à 40.
// Sert au code de sauvegarde (Réglages › Code de sauvegarde › QR code) : on le scanne avec l'autre appareil.
// Algorithme d'après la description publique de la norme (blocs Reed-Solomon, motifs, masques).

const NIVEAUX = { L: 0, M: 1, Q: 2, H: 3 };
const BITS_FORMAT = [1, 0, 3, 2]; // L, M, Q, H
// Codes correcteurs par bloc et nombre de blocs, par niveau puis par version (index 0 inutilisé).
const ECC_PAR_BLOC = [
  [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
];
const NB_BLOCS = [
  [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
];

const bit = (x, i) => ((x >>> i) & 1) !== 0;

function modulesBruts(v) {
  let r = (16 * v + 128) * v + 64;
  if (v >= 2) {
    const n = Math.floor(v / 7) + 2;
    r -= (25 * n - 10) * n - 55;
    if (v >= 7) r -= 36;
  }
  return r;
}
const motsDonnees = (v, e) => Math.floor(modulesBruts(v) / 8) - ECC_PAR_BLOC[e][v] * NB_BLOCS[e][v];

// Capacité en octets (mode octets) d'une version.
export const capacite = (v, niveau = 'M') => Math.floor((motsDonnees(v, NIVEAUX[niveau]) * 8 - 4 - (v <= 9 ? 8 : 16)) / 8);

// ---- Reed-Solomon sur GF(256), polynôme 0x11D
function mul(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; }
  return z;
}
function diviseur(degre) {
  const r = new Array(degre).fill(0);
  r[degre - 1] = 1;
  let racine = 1;
  for (let i = 0; i < degre; i++) {
    for (let j = 0; j < r.length; j++) { r[j] = mul(r[j], racine); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
    racine = mul(racine, 0x02);
  }
  return r;
}
function reste(donnees, div) {
  const r = div.map(() => 0);
  for (const b of donnees) {
    const f = b ^ r.shift();
    r.push(0);
    div.forEach((c, i) => { r[i] ^= mul(c, f); });
  }
  return r;
}

function positionsAlignement(v) {
  if (v === 1) return [];
  const n = Math.floor(v / 7) + 2, taille = v * 4 + 17;
  const pas = Math.floor((v * 8 + n * 3 + 5) / (n * 4 - 4)) * 2;
  const r = [6];
  for (let p = taille - 7; r.length < n; p -= pas) r.splice(1, 0, p);
  return r;
}

const MASQUES = [
  (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

// Pénalité (règles 1, 2 et 4 de la norme ; la règle 3 n'est pas nécessaire pour un QR valide).
function penalite(m) {
  const n = m.length;
  let p = 0, noirs = 0;
  for (let y = 0; y < n; y++) {
    for (const ligne of [true, false]) {
      let suite = 1;
      for (let i = 1; i < n; i++) {
        const a = ligne ? m[y][i] : m[i][y], b = ligne ? m[y][i - 1] : m[i - 1][y];
        if (a === b) { suite++; if (suite === 5) p += 3; else if (suite > 5) p++; } else suite = 1;
      }
    }
    for (let x = 0; x < n; x++) {
      if (m[y][x]) noirs++;
      if (x < n - 1 && y < n - 1 && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
    }
  }
  return p + Math.floor(Math.abs(noirs * 20 - n * n * 10) / (n * n)) * 10;
}

// Renvoie une matrice carrée de booléens (true = module noir), sans la marge blanche.
export function qrMatrice(texte, niveau = 'M') {
  const e = NIVEAUX[niveau];
  const octets = [...new TextEncoder().encode(texte)];
  let v = 1;
  while (v <= 40 && octets.length > capacite(v, niveau)) v++;
  if (v > 40) throw new RangeError('Texte trop long pour un QR code');
  // Données : mode octets (0100), longueur, octets, terminateur, remplissage.
  const bits = [];
  const ajouter = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  ajouter(4, 4);
  ajouter(octets.length, v <= 9 ? 8 : 16);
  octets.forEach((o) => ajouter(o, 8));
  const capaBits = motsDonnees(v, e) * 8;
  ajouter(0, Math.min(4, capaBits - bits.length));
  ajouter(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < capaBits; pad ^= 0xec ^ 0x11) ajouter(pad, 8);
  const donnees = [];
  for (let i = 0; i < bits.length; i += 8) donnees.push(parseInt(bits.slice(i, i + 8).join(''), 2));

  // Blocs + codes correcteurs, puis entrelacement.
  const nb = NB_BLOCS[e][v], eccLong = ECC_PAR_BLOC[e][v], brut = Math.floor(modulesBruts(v) / 8);
  const courts = nb - (brut % nb), longCourt = Math.floor(brut / nb), div = diviseur(eccLong);
  const blocs = [];
  for (let i = 0, k = 0; i < nb; i++) {
    const d = donnees.slice(k, k + longCourt - eccLong + (i < courts ? 0 : 1));
    k += d.length;
    const ecc = reste(d, div);
    if (i < courts) d.push(0);
    blocs.push(d.concat(ecc));
  }
  const mots = [];
  for (let i = 0; i < blocs[0].length; i++) blocs.forEach((b, j) => { if (i !== longCourt - eccLong || j >= courts) mots.push(b[i]); });

  // Motifs fixes.
  const taille = v * 4 + 17;
  const m = Array.from({ length: taille }, () => new Array(taille).fill(false));
  const fixe = Array.from({ length: taille }, () => new Array(taille).fill(false));
  const poser = (x, y, noir) => { m[y][x] = noir; fixe[y][x] = true; };
  for (let i = 0; i < taille; i++) { poser(6, i, i % 2 === 0); poser(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [taille - 4, 3], [3, taille - 4]]) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy;
      if (x >= 0 && x < taille && y >= 0 && y < taille) poser(x, y, d !== 2 && d !== 4);
    }
  }
  const al = positionsAlignement(v);
  al.forEach((a, i) => al.forEach((b, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) poser(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }));
  const format = (masque) => {
    const d = (BITS_FORMAT[e] << 3) | masque;
    let r = d;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const b = ((d << 10) | r) ^ 0x5412;
    for (let i = 0; i <= 5; i++) poser(8, i, bit(b, i));
    poser(8, 7, bit(b, 6)); poser(8, 8, bit(b, 7)); poser(7, 8, bit(b, 8));
    for (let i = 9; i < 15; i++) poser(14 - i, 8, bit(b, i));
    for (let i = 0; i < 8; i++) poser(taille - 1 - i, 8, bit(b, i));
    for (let i = 8; i < 15; i++) poser(8, taille - 15 + i, bit(b, i));
    poser(8, taille - 8, true);
  };
  format(0);
  if (v >= 7) {
    let r = v;
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const b = (v << 12) | r;
    for (let i = 0; i < 18; i++) { const a = taille - 11 + (i % 3), c = Math.floor(i / 3); poser(a, c, bit(b, i)); poser(c, a, bit(b, i)); }
  }

  // Placement en zigzag des mots de code.
  let i = 0;
  for (let droite = taille - 1; droite >= 1; droite -= 2) {
    if (droite === 6) droite = 5;
    for (let vert = 0; vert < taille; vert++) for (let j = 0; j < 2; j++) {
      const x = droite - j, monte = ((droite + 1) & 2) === 0, y = monte ? taille - 1 - vert : vert;
      if (!fixe[y][x] && i < mots.length * 8) { m[y][x] = bit(mots[i >>> 3], 7 - (i & 7)); i++; }
    }
  }

  // Meilleur masque.
  let meilleur = null, score = Infinity;
  for (let k = 0; k < 8; k++) {
    const essai = m.map((ligne, y) => ligne.map((noir, x) => (fixe[y][x] ? noir : noir !== MASQUES[k](x, y))));
    const sauve = m.map((l) => l.slice());
    for (let y = 0; y < taille; y++) m[y] = essai[y];
    format(k);
    const s = penalite(m);
    if (s < score) { score = s; meilleur = m.map((l) => l.slice()); }
    for (let y = 0; y < taille; y++) m[y] = sauve[y];
  }
  return meilleur;
}

// SVG prêt à afficher (marge blanche de 4 modules, fond blanc même en mode sombre).
export function qrSvg(texte, { niveau = 'M', titre = 'QR code' } = {}) {
  const m = qrMatrice(texte, niveau), n = m.length + 8;
  let d = '';
  m.forEach((ligne, y) => ligne.forEach((noir, x) => { if (noir) d += `M${x + 4},${y + 4}h1v1h-1z`; }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="${titre}"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
