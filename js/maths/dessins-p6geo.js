// Dessins de la géométrie et des données de 6e primaire : polygones réguliers, prismes et pyramides à base de 3 à 8
// côtés, constructions pas à pas (latte, équerre, compas), vues d'un assemblage de cubes, arbre à plusieurs branches,
// diagramme en bâtonnets, diagramme circulaire en parts quelconques.
const r1 = (x) => Math.round(x * 10) / 10;
const rad = (d) => (d * Math.PI) / 180;

// ------------------------------------------------------------ polygones
export const NOMS_POLY = { 3: 'triangle', 4: 'quadrilatère', 5: 'pentagone', 6: 'hexagone', 7: 'heptagone', 8: 'octogone', 9: 'ennéagone', 10: 'décagone' };
// Sommets d'un polygone régulier de n côtés (un côté horizontal en bas), étiré horizontalement si etire ≠ 1.
export function sommetsPoly(n, { R = 58, etire = 1, cx = 0, cy = 0 } = {}) {
  const d = 90 + 180 / n;
  return Array.from({ length: n }, (_, i) => [r1(cx + etire * R * Math.cos(rad(d + (360 * i) / n))), r1(cy + R * Math.sin(rad(d + (360 * i) / n)))]);
}
// Polygone (régulier, ou étiré : côtés et angles plus tous égaux) ; axes : dessiner les axes de symétrie (régulier seulement).
export function polyReg(n, { R = 58, etire = 1, axes = false, taille = 150, couleur = '' } = {}) {
  const pts = sommetsPoly(n, { R, etire }), h = Math.max(...pts.map((p) => Math.abs(p[1]))) + 14, w = Math.max(...pts.map((p) => Math.abs(p[0]))) + 14;
  let s = `<path d="M${pts.map((p) => p.join(' ')).join(' L')} Z" class="g4-fig"${couleur ? ` style="fill:${couleur}"` : ''}/>`;
  if (axes) for (let k = 0; k < n; k++) { const a = rad(-90 + (180 * k) / n), L = R + 12; s += `<line x1="${r1(-L * Math.cos(a))}" y1="${r1(-L * Math.sin(a))}" x2="${r1(L * Math.cos(a))}" y2="${r1(L * Math.sin(a))}" class="g4-axe p6-axe"/>`; }
  const W = r1(2 * w), H = r1(2 * h), large = r1((taille * W) / Math.max(W, H));
  return `<svg class="g4" viewBox="${-r1(w)} ${-r1(h)} ${W} ${H}" width="${large}" role="img" aria-label="Un polygone de ${n} côtés">${s}</svg>`;
}

// ------------------------------------------------------------ prismes et pyramides (perspective : la base est une ellipse aplatie)
// Contour : enveloppe convexe des sommets (arêtes du bord toujours visibles).
function enveloppe(pts) {
  const id = pts.map((p, i) => i).sort((a, b) => pts[a][0] - pts[b][0] || pts[a][1] - pts[b][1]);
  const x = (o, a, b) => (pts[a][0] - pts[o][0]) * (pts[b][1] - pts[o][1]) - (pts[a][1] - pts[o][1]) * (pts[b][0] - pts[o][0]);
  const demi = (ordre) => { const h = []; for (const k of ordre) { while (h.length >= 2 && x(h.at(-2), h.at(-1), k) <= 1e-9) h.pop(); h.push(k); } h.pop(); return h; };
  const h = [...demi(id), ...demi([...id].reverse())];
  return new Set(h.map((a, k) => [a, h[(k + 1) % h.length]].sort((u, v) => u - v).join('-')));
}
export function solideN(n, sorte = 'prisme', { w = 140 } = {}) {
  const a = 52, b = 20, cx = 70, bas = 102, haut = 32, d = 90 + 180 / n + 14;
  const t = Array.from({ length: n }, (_, i) => rad(d + (360 * i) / n));
  const pts = [...t.map((x) => [r1(cx + a * Math.cos(x)), r1(bas + b * Math.sin(x))]), ...(sorte === 'prisme' ? t.map((x) => [r1(cx + a * Math.cos(x)), r1(haut + b * Math.sin(x))]) : [[cx, 8]])];
  const devant = (i) => Math.sin(t[i]) + Math.sin(t[(i + 1) % n]) > 1e-6;
  const aretes = [], faces = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    aretes.push([i, j, devant(i)]);
    if (sorte === 'prisme') { aretes.push([n + i, n + j, true]); aretes.push([i, n + i, devant(i) || devant((i + n - 1) % n)]); if (devant(i)) faces.push([i, j, n + j, n + i]); }
    else { aretes.push([i, n, devant(i) || devant((i + n - 1) % n)]); if (devant(i)) faces.push([i, j, n]); }
  }
  const bord = enveloppe(pts), P = (k) => pts[k].join(' ');
  let fond = faces.map((f, k) => `<path d="M${f.map(P).join(' L')} Z" class="s5-f${sorte === 'pyramide' && k % 2 ? ' s5-haut' : ''}"/>`).join('');
  if (sorte === 'prisme') fond += `<path d="M${t.map((_, i) => P(n + i)).join(' L')} Z" class="s5-f s5-haut"/>`;
  let cache = '', vu = '';
  for (const [u, v, f] of aretes) {
    const ligne = (cls) => `<line x1="${pts[u][0]}" y1="${pts[u][1]}" x2="${pts[v][0]}" y2="${pts[v][1]}" class="${cls}"/>`;
    if (f || bord.has([u, v].sort((x, y) => x - y).join('-'))) vu += ligne('s5-a'); else cache += ligne('s5-c');
  }
  return `<svg class="g4 solide5" viewBox="0 0 140 126" width="${w}" role="img" aria-label="${sorte === 'prisme' ? 'Un prisme' : 'Une pyramide'} à base de ${n} côtés">${fond}${cache}${vu}</svg>`;
}

// ------------------------------------------------------------ vues d'un assemblage de cubes
// Carrés d'une vue : [[colonne, ligne]] (ligne 0 en bas).
export function vue(cases, { c = 20 } = {}) {
  const W = Math.max(...cases.map((p) => p[0])) + 1, H = Math.max(...cases.map((p) => p[1])) + 1;
  const s = cases.map(([x, y]) => `<rect x="${3 + x * c}" y="${3 + (H - 1 - y) * c}" width="${c}" height="${c}" class="pt-c"/>`).join('');
  return `<svg class="g4" viewBox="0 0 ${W * c + 6} ${H * c + 6}" width="${W * c + 6}" role="img" aria-label="Une vue de ${cases.length} carrés">${s}</svg>`;
}
// Cubes [[x, y, z]] (x vers la droite, y vers le haut, z vers le fond) → vues (sans doublon).
const uniq = (l) => [...new Map(l.map((p) => [p.join(','), p])).values()];
export const vueFace = (cubes) => uniq(cubes.map(([x, y]) => [x, y]));
// Vue de dessus : le devant (z = 0) en bas du dessin. Vue de droite : on regarde depuis la droite, le devant est à droite.
export const vueDessus = (cubes) => uniq(cubes.map(([x, , z]) => [x, z]));
export const vueDroite = (cubes) => { const zmax = Math.max(...cubes.map((p) => p[2])); return uniq(cubes.map(([, y, z]) => [zmax - z, y])); };
export const cleVue = (v) => { const x0 = Math.min(...v.map((p) => p[0])), y0 = Math.min(...v.map((p) => p[1])); return v.map(([x, y]) => `${x - x0},${y - y0}`).sort().join(';'); };

// ------------------------------------------------------------ constructions pas à pas (1 cm = 20 px)
// Chaque étape ajoute des éléments : ['seg', A, B] · ['droite', A, B] (prolongée) · ['cercle', O, r] · ['arc', O, r, deg1, deg2]
// · ['pt', P, nom] · ['droit', P, deg] (angle droit codé en P, tourné de deg).
const U = 20;
const pol = (O, r, deg) => [r1(O[0] + r * Math.cos(rad(deg))), r1(O[1] - r * Math.sin(rad(deg)))];
function hexagone() {
  const O = [130, 92], r = 3 * U, P = Array.from({ length: 6 }, (_, i) => pol(O, r, 180 - 60 * i));
  const arcs = P.slice(0, 5).map((p, i) => ['arc', p, r, 60 - 60 * i - 14, 60 - 60 * i + 14]);
  return [
    ['Je trace un cercle de centre O. Ici, son rayon mesure 3 cm.', [['cercle', O, r], ['pt', O, 'O']]],
    ['Sans changer l\'ouverture, je pique sur un point du cercle. Je trace un petit arc qui coupe le cercle : c\'est le point suivant.', [['pt', P[0], '1'], arcs[0], ['pt', P[1], '2']]],
    ['Je pique sur ce nouveau point, et je recommence, jusqu\'à avoir 6 points.', [...arcs.slice(1), ...P.slice(2).map((p, i) => ['pt', p, String(i + 3)])]],
    ['Je relie les 6 points à la latte. Chaque côté mesure 3 cm, comme le rayon.', P.map((p, i) => ['seg', p, P[(i + 1) % 6]])],
  ];
}
function carre() {
  const A = [70, 150], B = [150, 150], C = [150, 70], D = [70, 70];
  return [
    ['Je trace le segment [AB] de 4 cm.', [['seg', A, B], ['pt', A, 'A'], ['pt', B, 'B']]],
    ['Avec l\'équerre, je trace une perpendiculaire en A, et une autre en B.', [['droite', A, [70, 50]], ['droite', B, [150, 50]], ['droit', A, 0], ['droit', B, 90]]],
    ['Je mesure 4 cm sur chaque perpendiculaire : j\'obtiens D et C.', [['pt', D, 'D'], ['pt', C, 'C']]],
    ['Je relie D et C : le carré ABCD est fini.', [['seg', D, C], ['seg', A, D], ['seg', B, C]]],
  ];
}
function parallele() {
  const d1 = [30, 140], d2 = [230, 140], H = [90, 140], K = [90, 70];
  return [
    ['Voici la droite d. Je veux une parallèle à d.', [['droite', d1, d2, 'd']]],
    ['D\'abord, avec l\'équerre, je trace une droite p perpendiculaire à d.', [['droite', H, [90, 40], 'p'], ['droit', H, 0]]],
    ['Ensuite, je trace une droite perpendiculaire à p.', [['droite', K, [230, 70]], ['droit', K, 270]]],
    ['Cette nouvelle droite est parallèle à d : elle garde toujours le même écart.', [['ecart', [180, 70], [180, 140]]]],
  ];
}
function losange() {
  const O = [130, 100], A = [60, 100], C = [200, 100], B = [130, 60], D = [130, 140];
  return [
    ['Je trace un segment [AC] et je marque son milieu O.', [['seg', A, C], ['pt', A, 'A'], ['pt', C, 'C'], ['pt', O, 'O']]],
    ['Avec l\'équerre, je trace en O un segment [BD] perpendiculaire à [AC]. O est aussi son milieu.', [['seg', B, D], ['pt', B, 'B'], ['pt', D, 'D'], ['droit', O, 0]]],
    ['Je relie les 4 bouts à la latte : A, B, C, D. C\'est un losange.', [['seg', A, B], ['seg', B, C], ['seg', C, D], ['seg', D, A]]],
  ];
}
function equilateral() {
  const A = [70, 150], B = [170, 150], C = [120, r1(150 - 100 * Math.sin(Math.PI / 3))];
  return [
    ['Je trace le segment [AB].', [['seg', A, B], ['pt', A, 'A'], ['pt', B, 'B']]],
    ['J\'ouvre le compas de la longueur AB. Je pique en A, et je trace un arc.', [['arc', A, 100, 45, 75]]],
    ['Je garde la même ouverture. Je pique en B, et je trace un arc.', [['arc', B, 100, 105, 135]]],
    ['Les deux arcs se croisent en C. Je relie C à A et à B.', [['pt', C, 'C'], ['seg', A, C], ['seg', B, C]]],
  ];
}
export const CONSTRUCTIONS = {
  hexagone: ['Un hexagone régulier dans un cercle', hexagone()],
  carre: ['Un carré de 4 cm de côté', carre()],
  parallele: ['Une parallèle à la droite d', parallele()],
  losange: ['Un losange', losange()],
  equilateral: ['Un triangle équilatéral', equilateral()],
};
export function construction(fig, k, { w = 260 } = {}) {
  const etapes = CONSTRUCTIONS[fig][1];
  let s = '';
  etapes.slice(0, k + 1).forEach(([, el], i) => {
    const neuf = i === k ? ' p6-neuf' : '';
    for (const e of el) {
      if (e[0] === 'seg') s += `<line x1="${e[1][0]}" y1="${e[1][1]}" x2="${e[2][0]}" y2="${e[2][1]}" class="p6-seg${neuf}"/>`;
      if (e[0] === 'droite') {
        const [a, b] = [e[1], e[2]], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n;
        const p = [r1(a[0] - ux * 20), r1(a[1] - uy * 20)], q = [r1(b[0] + ux * 20), r1(b[1] + uy * 20)];
        s += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" class="p6-droite${neuf}"/>`;
        if (e[3]) s += `<text x="${b[0] + 8}" y="${b[1] - 6}" class="c5-nom">${e[3]}</text>`;
      }
      if (e[0] === 'cercle') s += `<circle cx="${e[1][0]}" cy="${e[1][1]}" r="${e[2]}" class="p6-seg${neuf}" fill="none"/>`;
      if (e[0] === 'arc') { const [O, r, d1, d2] = e.slice(1), p = pol(O, r, d1), q = pol(O, r, d2); s += `<path d="M${p.join(' ')} A${r} ${r} 0 0 0 ${q.join(' ')}" class="g4-arc"/>`; }
      if (e[0] === 'pt') s += `<circle cx="${e[1][0]}" cy="${e[1][1]}" r="3.5" class="c5-pt"/><text x="${e[1][0] + 7}" y="${e[1][1] - 7}" class="g4-lettre">${e[2]}</text>`;
      if (e[0] === 'droit') s += `<path d="M0 -12 H12 V0" class="g4-droit" transform="translate(${e[1][0]} ${e[1][1]}) rotate(${-e[2]})"/>`;
      if (e[0] === 'ecart') s += `<line x1="${e[1][0]}" y1="${e[1][1]}" x2="${e[2][0]}" y2="${e[2][1]}" class="g4-gris"/>`;
    }
  });
  return `<svg class="g4" viewBox="20 20 230 160" width="${w}" role="img" aria-label="${CONSTRUCTIONS[fig][0]}, étape ${k + 1}">${s}</svg>`;
}

// ------------------------------------------------------------ arbre à plusieurs branches (de gauche à droite)
// arbre6(['Combien de pattes ?', 'Vole-t-il ?'], [{ t: '2 pattes', sous: [{ t: 'oui', f: '1' }, { t: 'non', f: '2' }] }, { t: '0 patte', f: '3' }])
export function arbre6(questions, branches, { chemin = null } = {}) {
  const feuilles = [], dy = 32;
  branches.forEach((b, i) => (b.sous ? b.sous.forEach((s, j) => feuilles.push([i, j, s])) : feuilles.push([i, -1, b])));
  const l1 = Math.max(...branches.map((b) => b.t.length)), l2 = Math.max(0, ...feuilles.filter((f) => f[1] >= 0).map((f) => f[2].t.length));
  const H = feuilles.length * dy + 34, x0 = 12, x1 = 80, f1 = x1 + l1 * 7.4 + 6, x2 = f1 + 30, xf = x2 + Math.max(l2 * 7.4 + 12, 30), y = (k) => 44 + k * dy;
  const yB = branches.map((_, i) => { const ks = feuilles.map((f, k) => (f[0] === i ? k : -1)).filter((k) => k >= 0); return (y(ks[0]) + y(ks.at(-1))) / 2; });
  const actif = (i, j) => !!chemin && chemin[0] === i && (j === undefined || chemin[1] === j);
  let s = `<text x="4" y="18" class="ar-q p6-q">1. ${questions[0]}</text>${questions[1] ? `<text x="${r1(Math.min(x2, 336 - questions[1].length * 7.4))}" y="18" class="ar-q p6-q">2. ${questions[1]}</text>` : ''}`;
  const y0 = (yB[0] + yB.at(-1)) / 2;
  s += `<circle cx="${x0}" cy="${r1(y0)}" r="5" class="c5-pt"/>`;
  branches.forEach((b, i) => {
    s += `<line x1="${x0}" y1="${r1(y0)}" x2="${x1 - 4}" y2="${r1(yB[i])}" class="ar-l${actif(i) ? ' actif' : ''}"/><text x="${x1}" y="${r1(yB[i] + 5)}" class="ar-m p6-br">${b.t}</text>`;
    if (!b.sous) { s += `<text x="${r1(xf)}" y="${r1(yB[i] + 5)}" class="ar-n p6-f">${b.f}</text>`; return; }
    b.sous.forEach((c, j) => {
      const k = feuilles.findIndex((f) => f[0] === i && f[1] === j);
      s += `<line x1="${r1(f1)}" y1="${r1(yB[i])}" x2="${r1(x2 - 4)}" y2="${y(k)}" class="ar-l${actif(i, j) ? ' actif' : ''}"/><text x="${r1(x2)}" y="${y(k) + 5}" class="ar-m p6-br">${c.t}</text><text x="${r1(xf)}" y="${y(k) + 5}" class="ar-n p6-f">${c.f}</text>`;
    });
  });
  return `<svg class="g4 arbre" viewBox="0 0 340 ${H}" width="340" role="img" aria-label="Un arbre à plusieurs branches">${s}</svg>`;
}

// ------------------------------------------------------------ diagrammes
// Diagramme en bâtonnets : [[valeur (nombre), effectif]], titreX sous l'axe ; echelle = valeur d'une graduation.
export function batonnets6(donnees, { titreX = '', echelle = 1 } = {}) {
  const max = Math.ceil(Math.max(...donnees.map((d) => d[1])) / echelle), u = Math.min(22, Math.floor(160 / max)), g = 34, B = 14 + max * u, W = Math.max(44, Math.max(...donnees.map((d) => String(d[0]).length)) * 8 + 10);
  let s = '';
  for (let i = 0; i <= max; i++) s += `<line x1="${g}" y1="${B - i * u}" x2="${g + donnees.length * W}" y2="${B - i * u}" class="dg-l"/><text x="${g - 5}" y="${B - i * u + 4}" class="dg-n" text-anchor="end">${i * echelle}</text>`;
  donnees.forEach(([v, n], i) => { const x = g + i * W + W / 2; s += `<line x1="${x}" y1="${B}" x2="${x}" y2="${r1(B - (n / echelle) * u)}" class="p6-baton"/><text x="${x}" y="${B + 17}" class="dg-t" text-anchor="middle">${v}</text>`; });
  const w = g + donnees.length * W + 6;
  if (titreX) s += `<text x="${r1(g + (donnees.length * W) / 2)}" y="${B + 36}" class="dg-n" text-anchor="middle">${titreX}</text>`;
  return `<svg class="g4 diag" viewBox="0 0 ${Math.max(w, 200)} ${B + (titreX ? 44 : 26)}" width="${Math.max(w, 200)}" role="img" aria-label="Un diagramme en bâtonnets">${s}</svg>`;
}
// Diagramme circulaire : [[nom, part]] (parts dont la somme vaut 1) ; pct : écrire le pourcentage dans la légende.
export function circulaire6(parts, { pct = false } = {}) {
  const coul = ['#2f6fe0', '#e0533f', '#2e9b57', '#f6c445', '#8b5cf6'];
  let s = '', a = -90;
  parts.forEach(([nom, p], i) => {
    const b = a + p * 360, R = 70, P = (d) => [r1(80 + R * Math.cos(rad(d))), r1(80 + R * Math.sin(rad(d)))], [x1, y1] = P(a), [x2, y2] = P(b);
    s += p >= 0.999 ? `<circle cx="80" cy="80" r="70" fill="${coul[i]}"/>` : `<path d="M80 80 L${x1} ${y1} A70 70 0 ${p > 0.5 ? 1 : 0} 1 ${x2} ${y2} Z" fill="${coul[i]}" class="ci-p"/>`;
    s += `<rect x="172" y="${14 + i * 28}" width="18" height="18" rx="3" fill="${coul[i]}"/><text x="198" y="${28 + i * 28}" class="dg-t">${nom}${pct ? ` (${Math.round(p * 100)} %)` : ''}</text>`;
    a = b;
  });
  return `<svg class="g4" viewBox="0 0 330 162" width="330" role="img" aria-label="Un diagramme circulaire">${s}</svg>`;
}
