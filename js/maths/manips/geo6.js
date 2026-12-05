// Manipulations de 6e primaire, géométrie et données (une par leçon ; chaque fichier enveloppe en exporte une).
import { plan, LIEUX, patron, plier, MOTIFS, tourner, retourner, grilleMotifs } from '../dessins-geo4.js';
import { cubes, rosace, bandesVerticales, venn3 } from '../dessins-p5.js';
import { tableau2 } from '../dessins-geo.js';
import { NOMS_POLY, polyReg, solideN, CONSTRUCTIONS, construction, vue, vueFace, vueDessus, vueDroite, arbre6 as dessinArbre, batonnets6, circulaire6 } from '../dessins-p6geo.js';
import { compatibles } from '../notions/p6/enigmes-logiques.js';

const borne = (x, a, b) => Math.max(a, Math.min(b, x));
function clics(el, f) { el.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b && el.contains(b) && !b.disabled) f(b.dataset, b); }); }
const btn = (attrs, txt, label = '') => `<button type="button" class="btn-l" ${attrs}${label ? ` aria-label="${label}"` : ''}>${txt}</button>`;
const choixBtns = (cle, liste, actuel) => liste.map(([v, t]) => btn(`data-${cle}="${v}" aria-pressed="${String(v) === String(actuel)}"`, t)).join('');
const reglage = (cle, etiquette) => `<span class="m-reglage">${btn(`data-c="${cle}" data-d="-1"`, '−', `${etiquette} : moins`)}${btn(`data-c="${cle}" data-d="1"`, '+', `${etiquette} : plus`)}</span>`;
const r1 = (x) => Math.round(x * 10) / 10;

// ------------------------------------------------------------ 1. quadrillage codé et itinéraire de Hugo
const LET = 'ABCDEF';
export function itineraire6(el) {
  const lieux = { A2: 'gare', C1: 'ecole', E2: 'mairie', C4: 'bibliotheque', D6: 'marche', F5: 'parc' };
  const route = ['A2', 'B2', 'C2', 'D2', 'D3', 'D4', 'D5', 'E5', 'F5'];
  const etapes = [
    [0, 'Hugo part de la gare, en A2. Il regarde vers la droite du plan.'],
    [2, 'Il avance tout droit, et passe devant l\'école (C1).'],
    [3, 'Devant la mairie (E2), il tourne à sa gauche : sur le plan, il monte.'],
    [5, 'Il passe devant la bibliothèque (C4).'],
    [6, 'Devant le marché (D6), il tourne à sa droite : sur le plan, il repart vers la droite.'],
    [8, 'Il arrive au parc, en F5. 4 repères : l\'école, la mairie, la bibliothèque, le marché.'],
  ];
  let k = 0, touche = null;
  const afficher = () => {
    const [i, msg] = etapes[k], svg = plan(lieux, { robot: route[i], chemin: route.slice(0, i + 1), legende: false, pion: '1f466' });
    const grille = Array.from({ length: 36 }, (_, n) => { const c = n % 6, l = 6 - Math.floor(n / 6), code = `${LET[c]}${l}`; return `<button type="button" class="p6-case" data-k="${code}" aria-label="Case ${code}"></button>`; }).join('');
    const ici = touche && lieux[touche] ? ` : ${LIEUX[lieux[touche]][0]}` : '';
    el.innerHTML = `<div class="m-centre"><div class="p6-plan">${svg}<div class="p6-grille">${grille}</div></div></div>
<p class="legende">${Object.values(lieux).map((n) => `<span><img src="/assets/emoji/${LIEUX[n][1]}.webp" alt="" width="22" height="22"> ${LIEUX[n][0]}</span>`).join('')}</p>
<p class="m-nb p6-nb" aria-live="polite">${touche ? `Case ${touche}${ici}` : 'Touche une case du plan.'}</p>
<p class="bulle">${touche ? `<b>${touche}</b> : colonne ${touche[0]}, ligne ${touche[1]}. D'abord la lettre, puis le chiffre.` : ''}</p>
<div class="actions">${btn('data-e="-1"', '◀ Étape d\'avant')}${btn('data-e="1"', 'Étape suivante ▶')}</div>
<p class="bulle" aria-live="polite">Étape ${k + 1} sur ${etapes.length}. ${msg}</p>`;
  };
  clics(el, (d) => { if (d.k) touche = d.k; if (d.e) k = borne(k + Number(d.e), 0, etapes.length - 1); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 2. polygones réguliers de 3 à 10 côtés
export function polygones6(el) {
  let n = 5, axes = false;
  const nom = (k) => (k === 3 ? 'triangle équilatéral' : k === 4 ? 'carré' : `${NOMS_POLY[k]} régulier`);
  const afficher = () => {
    el.innerHTML = `<div class="actions">${reglage('n', 'Nombre de côtés')}${btn(`data-a="1" aria-pressed="${axes}"`, axes ? 'Cacher les axes' : 'Montrer les axes')}</div>
<div class="m-centre">${polyReg(n, { axes, taille: 190 })}</div>
<p class="m-nb p6-nb" aria-live="polite">${n} côtés : ${nom(n)}</p>
<p class="bulle">${n} côtés de même longueur, ${n} angles égaux${axes ? `, et <b>${n} axes de symétrie</b> : autant que de côtés` : ''}.</p>`;
  };
  clics(el, (d) => { if (d.c) n = borne(n + Number(d.d), 3, 10); if (d.a) axes = !axes; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 3. prismes et pyramides : compter
const BASE6 = { 3: 'triangle', 4: 'carré', 5: 'pentagone', 6: 'hexagone', 7: 'heptagone', 8: 'octogone' };
export function solides6(el) {
  let n = 5, sorte = 'prisme';
  const afficher = () => {
    const p = sorte === 'prisme', f = p ? n + 2 : n + 1, a = p ? 3 * n : 2 * n, s = p ? 2 * n : n + 1;
    el.innerHTML = `<div class="actions">${choixBtns('s', [['prisme', 'Prisme droit'], ['pyramide', 'Pyramide']], sorte)}${reglage('n', 'Côtés de la base')}</div>
<div class="m-centre">${solideN(n, sorte, { w: 190 })}</div>
<p class="m-nb p6-nb" aria-live="polite">Base : un ${BASE6[n]} (${n} côtés)</p>
<p class="bulle">${p ? `<b>${f} faces</b> : ${n} rectangles et 2 bases. <b>${a} arêtes</b> : ${n} en haut, ${n} en bas, ${n} debout. <b>${s} sommets</b> : ${n} en haut et ${n} en bas.` : `<b>${f} faces</b> : ${n} triangles et 1 base. <b>${a} arêtes</b> : ${n} autour de la base, ${n} qui montent. <b>${s} sommets</b> : ${n} autour de la base et la pointe.`}</p>`;
  };
  clics(el, (d) => { if (d.s) sorte = d.s; if (d.c) n = borne(n + Number(d.d), 3, 8); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 4. constructions pas à pas
export function construction6(el) {
  let fig = 'carre', k = 0;
  const afficher = () => {
    const et = CONSTRUCTIONS[fig][1];
    el.innerHTML = `<div class="actions" role="group" aria-label="Figure">${choixBtns('f', [['carre', 'Carré'], ['parallele', 'Parallèle'], ['losange', 'Losange'], ['equilateral', 'Triangle équilatéral'], ['hexagone', 'Hexagone']], fig)}</div>
<div class="m-centre">${construction(fig, k, { w: 300 })}</div>
<div class="actions">${btn(`data-e="-1"${k === 0 ? ' disabled' : ''}`, '◀ Étape d\'avant')}${btn(`data-e="1"${k === et.length - 1 ? ' disabled' : ''}`, 'Étape suivante ▶')}</div>
<p class="bulle" aria-live="polite"><b>${CONSTRUCTIONS[fig][0]}</b> — étape ${k + 1} sur ${et.length} : ${et[k][0]}</p>`;
  };
  clics(el, (d) => { if (d.f) { fig = d.f; k = 0; } if (d.e) k = borne(k + Number(d.e), 0, CONSTRUCTIONS[fig][1].length - 1); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 5. plier un développement ; vues d'un assemblage
const PATRONS = {
  A: [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]],
  B: [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 2]],
  C: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [3, 1]],
  D: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [1, 0]],
};
const COUL_OPP = { B: '#f6a5a0', T: '#f6a5a0', N: '#9cc3f5', S: '#9cc3f5', E: '#9ed9b0', W: '#9ed9b0' };
const ASS = [[[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [2, 0, 1]], [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 0, 1]], [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 1, 0], [1, 0, 1]]];
export function cube6(el) {
  let p = 'A', plie = false, a = 0, v = 'face';
  const afficher = () => {
    const f = plier(PATRONS[p]), couleurs = {};
    if (plie && f) for (const [k, face] of Object.entries(f)) couleurs[k] = COUL_OPP[face];
    const msg = !plie ? 'Choisis un dessin, puis plie-le.' : f ? 'Il se ferme en cube. Les faces de même couleur sont opposées : elles ne se touchent pas.' : 'Deux carrés arrivent au même endroit : ce n\'est pas un développement du cube.';
    const l = ASS[a], vues = { face: vueFace(l), dessus: vueDessus(l), droite: vueDroite(l) };
    el.innerHTML = `<div class="actions" role="group" aria-label="Dessin">${choixBtns('p', Object.keys(PATRONS).map((x) => [x, `Dessin ${x}`]), p)}${btn('data-plier="1"', 'Plier')}</div>
<div class="m-centre">${patron(PATRONS[p], { couleurs })}</div>
<p class="bulle" aria-live="polite">${msg}</p>
<hr class="m-sep">
<div class="actions" role="group" aria-label="Assemblage">${choixBtns('a', ASS.map((_, i) => [i, `Assemblage ${i + 1}`]), a)}</div>
<div class="actions" role="group" aria-label="Vue">${choixBtns('v', [['face', 'De face'], ['dessus', 'De dessus'], ['droite', 'De droite']], v)}</div>
<div class="m-centre p6-cote">${cubes(l, { c: 40 })}<span>→</span>${vue(vues[v], { c: 26 })}</div>
<p class="bulle">${l.length} cubes. Vu ${v === 'face' ? 'de face' : v === 'dessus' ? 'de dessus (le devant en bas)' : 'de droite (le devant à gauche)'}, on voit ${vues[v].length} carrés.</p>`;
  };
  clics(el, (d) => { if (d.p) { p = d.p; plie = false; } if (d.plier) plie = true; if (d.a !== undefined) a = Number(d.a); if (d.v) v = d.v; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 6. mouvements, symétrie, agrandir
const deplacer = (c, dx, dy) => c.map(([x, y]) => [x + dx, y + dy]);
export function mouvements6(el) {
  let m = 'glisser', image = false, k = 1;
  const ass = [[1, 1], [2, 1], [3, 1], [3, 2], [2, 3], [4, 3]];
  const afficher = () => {
    const F = MOTIFS.F, im = m === 'glisser' ? F : m === 'retourner' ? retourner(F) : tourner(F);
    const sym = ass.map(([x, y]) => [9 - x, y]);
    const [a, b] = [4 * k, 2 * k];
    el.innerHTML = `<p class="m-titre">1. Le motif</p><div class="actions">${choixBtns('m', [['glisser', 'Glisser'], ['retourner', 'Retourner'], ['pivoter', 'Pivoter d\'un quart de tour']], m)}</div>
<div class="m-centre">${grilleMotifs([[deplacer(F, 1, 1), 'm-bleu'], [deplacer(im, 6, 1), 'm-orange']], { W: 10, H: 5, c: 24 })}</div>
<p class="bulle">${m === 'glisser' ? 'Il se déplace sans tourner.' : m === 'retourner' ? 'On le voit comme dans un miroir.' : 'Il tourne d\'un quart de tour.'}</p>
<p class="m-titre">2. L'image par la symétrie</p><div class="actions">${btn(`data-i="1" aria-pressed="${image}"`, image ? 'Cacher l\'image' : 'Construire l\'image')}</div>
<div class="m-centre">${grilleMotifs([[ass, 'm-bleu'], ...(image ? [[sym, 'm-orange']] : [])], { W: 10, H: 5, c: 24, axe: 5 })}</div>
<p class="bulle">Chaque case a son image à la même distance de l'axe rouge, de l'autre côté.</p>
<p class="m-titre">3. Agrandir, réduire</p><div class="actions">${choixBtns('k', [[0.5, ': 2'], [1, 'Départ'], [2, '× 2']], k)}</div>
<div class="m-centre">${grilleMotifs([[Array.from({ length: a * b }, (_, i) => [i % a, Math.floor(i / a)]), 'm-bleu']], { W: Math.max(a, 4), H: Math.max(b, 2), c: k === 2 ? 18 : 24 })}</div>
<p class="bulle" aria-live="polite">${a} carreaux sur ${b} : l'aire vaut ${a * b} carreaux.${k === 2 ? ' Les côtés ont doublé, et l\'aire est 4 fois plus grande : 4 × 8 = 32.' : k === 0.5 ? ' Les côtés sont 2 fois plus petits, et l\'aire est 4 fois plus petite : 8 : 4 = 2.' : ''}</p>`;
  };
  clics(el, (d) => { if (d.m) m = d.m; if (d.i) image = !image; if (d.k) k = Number(d.k); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 7. frises, pavages, rosaces
function pavage(n, avecCarres = false) {
  let s = '';
  const poly = (pts, cls) => `<path d="M${pts.map((p) => p.map(r1).join(' ')).join(' L')} Z" class="${cls}"/>`;
  if (n === 4) for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) s += `<rect x="${10 + i * 36}" y="${10 + j * 36}" width="36" height="36" class="p6-tuile"/>`;
  if (n === 3) { const a = 40, h = a * Math.sqrt(3) / 2; for (let j = 0; j < 4; j++) for (let i = -1; i < 13; i++) { const x = 10 + i * a / 2, y = 10 + j * h, haut = (i + j) % 2 === 0; s += poly(haut ? [[x, y + h], [x + a / 2, y], [x + a, y + h]] : [[x, y], [x + a, y], [x + a / 2, y + h]], 'p6-tuile'); } }
  if (n === 6) { const R = 22; for (let c = 0; c < 9; c++) for (let l = 0; l < 4; l++) { const cx = 20 + c * 1.5 * R, cy = 22 + Math.sqrt(3) * R * (l + (c % 2) / 2); s += poly(Array.from({ length: 6 }, (_, k) => [cx + R * Math.cos((k * Math.PI) / 3), cy + R * Math.sin((k * Math.PI) / 3)]), 'p6-tuile'); } }
  if (n === 8) {
    const c = 24, w = c * (1 + Math.SQRT2), R = c / (2 * Math.sin(Math.PI / 8));
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const cx = 10 + w / 2 + i * w, cy = 10 + w / 2 + j * w; s += poly(Array.from({ length: 8 }, (_, k) => [cx + R * Math.cos(Math.PI / 8 + (k * Math.PI) / 4), cy + R * Math.sin(Math.PI / 8 + (k * Math.PI) / 4)]), 'p6-tuile'); if (i < 4 && j < 2) { const x = 10 + (i + 1) * w, y = 10 + (j + 1) * w, d = c / Math.SQRT2; s += poly([[x, y - d], [x + d, y], [x, y + d], [x - d, y]], avecCarres ? 'p6-tuile p6-carre' : 'p6-trou'); } }
  }
  if (n === 5) {
    const O = [130, 85], a = 50;
    for (let k = 0; k < 3; k++) { let p = [...O], d = (108 * k * Math.PI) / 180; const pts = [p]; for (let i = 0; i < 4; i++) { p = [p[0] + a * Math.cos(d), p[1] - a * Math.sin(d)]; pts.push(p); d += (72 * Math.PI) / 180; } s += poly(pts, 'p6-tuile'); }
    const d1 = (324 * Math.PI) / 180, d2 = 2 * Math.PI; s += poly([O, [O[0] + 60 * Math.cos(d1), O[1] - 60 * Math.sin(d1)], [O[0] + 60 * Math.cos(d2), O[1] - 60 * Math.sin(d2)]], 'p6-trou');
  }
  return `<svg class="g4" viewBox="0 0 270 170" width="270" role="img" aria-label="Un essai de pavage">${s}</svg>`;
}
export function frises6(el) {
  let m = 'glisser', n = 4, carres = false, r = 6;
  const FR = { 2: 'un demi-tour', 3: 'un tiers de tour', 4: 'un quart de tour', 5: 'un cinquième de tour', 6: 'un sixième de tour', 8: 'un huitième de tour' };
  const afficher = () => {
    const F = MOTIFS.F, liste = Array.from({ length: 5 }, (_, i) => (m === 'glisser' || i % 2 === 0 ? F : m === 'retourner' ? retourner(F) : tourner(tourner(F))));
    const paves = n === 3 || n === 4 || n === 6 || (n === 8 && carres);
    el.innerHTML = `<p class="m-titre">1. La frise</p><div class="actions">${choixBtns('m', [['glisser', 'Glisser'], ['retourner', 'Retourner'], ['demitour', 'Demi-tour']], m)}</div>
<div class="m-centre">${grilleMotifs(liste.map((c, i) => [deplacer(c, 1 + i * 4, 1), i % 2 ? 'm-orange' : 'm-bleu']), { W: 21, H: 5, c: 15 })}</div>
<p class="m-titre">2. Le pavage</p><div class="actions">${choixBtns('n', [[3, 'Triangles'], [4, 'Carrés'], [5, 'Pentagones'], [6, 'Hexagones'], [8, 'Octogones']], n)}${n === 8 ? btn(`data-carres="1" aria-pressed="${carres}"`, carres ? 'Retirer les carrés' : 'Ajouter des carrés') : ''}</div>
<div class="m-centre">${pavage(n, carres)}</div>
<p class="bulle" aria-live="polite">${paves ? `Pas de trou, pas de chevauchement : ${n === 8 ? 'les octogones et les carrés pavent ensemble.' : 'ces polygones réguliers pavent tout seuls.'}` : 'Il reste des trous (en rouge) : ces polygones ne pavent pas tout seuls.'}</p>
<p class="m-titre">3. La rosace</p><div class="actions">${choixBtns('r', [3, 4, 5, 6, 8].map((x) => [x, `${x} motifs`]), r)}</div>
<div class="m-centre">${rosace(r, { numeros: true })}</div>
<p class="bulle">${r} motifs font un tour complet : chaque motif pivote d'<b>${FR[r]}</b>.</p>`;
  };
  clics(el, (d) => { if (d.m) m = d.m; if (d.n) { n = Number(d.n); carres = false; } if (d.carres) carres = !carres; if (d.r) r = Number(d.r); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 8. l'arbre des animaux, puis trois ensembles
const BETES = [['le serpent', 0, false], ['le pigeon', 2, true], ['l\'autruche', 2, false], ['le chat', 4, false], ['le chien', 4, false], ['l\'abeille', 6, true], ['la fourmi', 6, false], ['l\'araignée', 8, false]];
export function arbre6(el) {
  let a = null, vue3 = false;
  const ns = [0, 2, 4, 6, 8];
  const branches = ns.map((n) => {
    const ici = BETES.filter((b) => b[1] === n), v = ici.filter((b) => b[2]).map((b) => b[0].replace(/^(le |la |l')/, '')), nv = ici.filter((b) => !b[2]).map((b) => b[0].replace(/^(le |la |l')/, ''));
    return v.length && nv.length ? { t: `${n} pattes`, sous: [{ t: 'oui', f: v.join(', ') }, { t: 'non', f: nv.join(', ') }] } : { t: `${n} patte${n > 1 ? 's' : ''}`, f: [...v, ...nv].join(', ') };
  });
  const afficher = () => {
    const b = a === null ? null : BETES[a], i = b ? ns.indexOf(b[1]) : -1, j = b && branches[i].sous ? (b[2] ? 0 : 1) : undefined;
    const msg = b ? `${b[0][0].toUpperCase()}${b[0].slice(1)} ${b[1] === 0 ? 'n\'a pas de pattes' : `a ${b[1]} patte${b[1] > 1 ? 's' : ''}`} : branche « ${branches[i].t} ».${branches[i].sous ? ` Cet animal vole-t-il ? ${b[2] ? 'Oui' : 'Non'} : branche « ${b[2] ? 'oui' : 'non'} ».` : ' Cette branche ne se sépare pas.'}` : 'Touche un animal pour suivre son chemin dans l\'arbre.';
    el.innerHTML = `<div class="actions" role="group" aria-label="Animaux">${choixBtns('a', BETES.map((x, k) => [k, x[0].replace(/^(le |la |l')/, '')]), a)}</div>
<div class="m-centre">${dessinArbre(['Combien de pattes ?', 'Vole-t-il ?'], branches, { chemin: b ? [i, j] : null })}</div>
<p class="bulle" aria-live="polite">${msg}</p>
<div class="actions">${btn(`data-v="1" aria-pressed="${vue3}"`, vue3 ? 'Cacher les trois ensembles' : 'Les mêmes, dans trois ensembles')}</div>
${vue3 ? `<div class="m-centre">${venn3(['Vole', 'A des plumes', 'A 2 pattes'], { ABC: 'pigeon', BC: 'autruche', A: 'abeille', AB: '', AC: '', B: '', C: '', dehors: 'serpent, chat, chien, fourmi, araignée' })}</div><p class="bulle">Au centre, le pigeon a les trois propriétés : il vole, il a des plumes et 2 pattes.</p>` : ''}`;
  };
  clics(el, (d) => { if (d.a !== undefined) a = Number(d.a); if (d.v) vue3 = !vue3; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 9. une enquête, quatre dessins
export function sondage6(el) {
  const data = [['foot', 12], ['danse', 6], ['judo', 3], ['natation', 3]], total = 24;
  let s = null;
  const marque = (svg, cls, i) => { let k = -1; return svg.replace(new RegExp(`class="${cls}`, 'g'), (m) => (++k === i ? `${m} p6-sel` : m)); };
  const afficher = () => {
    const part = s === null ? '' : { 12: 'la moitié', 6: 'un quart', 3: 'un huitième' }[data[s][1]];
    const tab = tableau2(['Élèves'], data.map((d) => d[0]), [data.map((d, i) => (i === s ? `<b>${d[1]}</b>` : String(d[1])))]);
    el.innerHTML = `<div class="actions" role="group" aria-label="Sport">${choixBtns('s', data.map((d, i) => [i, d[0]]), s)}</div>
<div class="m-centre">${tab}</div>
<div class="m-centre p6-cote">${marque(bandesVerticales(data), 'dg-b', s ?? -1)}${marque(batonnets6(data), 'p6-baton', s ?? -1)}</div>
<div class="m-centre">${marque(circulaire6(data.map(([n, v]) => [n, v / total])), 'ci-p', s ?? -1)}</div>
<p class="bulle" aria-live="polite">${s === null ? `${total} élèves ont dit leur sport préféré. Touche un sport.` : `${data[s][0][0].toUpperCase()}${data[s][0].slice(1)} : ${data[s][1]} élèves sur ${total}, c'est ${part} du disque.`}</p>`;
  };
  clics(el, (d) => { if (d.s !== undefined) s = Number(d.s); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 10. énigme de 25 cases avec « ni… ni… » et « plus âgé que »
export const ENIGME6 = {
  enfants: ['Léa', 'Hugo', 'Zoé', 'Paul', 'Clara'], sports: ['foot', 'natation', 'danse', 'judo', 'tennis'], sol: [2, 3, 4, 0, 1],
  indices: [
    ['Léa ne fait ni foot ni judo.', [[0, 0, false], [0, 3, false]]],
    ['Ni Hugo ni Clara ne font de danse.', [[1, 2, false], [4, 2, false]]],
    ['L\'enfant qui fait du tennis est plus âgé que Paul.', [[3, 4, false]]],
    ['Zoé ne fait ni natation ni judo.', [[2, 1, false], [2, 3, false]]],
    ['Paul ne fait ni natation ni judo.', [[3, 1, false], [3, 3, false]]],
    ['Hugo ne fait ni natation ni tennis.', [[1, 1, false], [1, 4, false]]],
    ['L\'enfant qui fait du foot est plus âgé que Clara.', [[4, 0, false]]],
    ['Léa ne fait ni natation ni tennis.', [[0, 1, false], [0, 4, false]]],
    ['Zoé ne fait pas de foot.', [[2, 0, false]]],
  ],
};
export function enigme6(el) {
  const { enfants, sports, sol, indices } = ENIGME6;
  const etat = enfants.map(() => sports.map(() => ''));
  const vueAuto = () => etat.map((l, i) => l.map((v, j) => v || (etat[i].some((x, k) => k !== j && x === '✓') || etat.some((r, k) => k !== i && r[j] === '✓') ? '✗' : '')));
  const afficher = (msg = '') => {
    el.innerHTML = `<ul class="indices">${indices.map((t) => `<li>${t[0]}</li>`).join('')}</ul>
${tableau2(enfants, sports, vueAuto().map((l, i) => l.map((v, j) => `<button type="button" class="m-case" data-i="${i * 5 + j}" aria-label="${enfants[i]}, ${sports[j]}">${v || '&nbsp;'}</button>`)))}
<p class="bulle" aria-live="polite">${msg || 'Touche une case : ✗, puis ✓, puis vide. Un ✓ met des ✗ dans le reste de sa ligne et de sa colonne.'}</p>`;
  };
  clics(el, (d) => {
    if (d.i === undefined) return;
    const i = Math.floor(d.i / 5), j = d.i % 5, v = vueAuto()[i][j];
    etat[i][j] = v === '' ? '✗' : v === '✗' ? '✓' : '';
    const ok = vueAuto().every((l, a) => l.every((x, b) => x === (sol[a] === b ? '✓' : '✗')));
    afficher(ok ? `Bravo ! ${enfants.map((e, k) => `${e} : ${sports[sol[k]]}`).join(', ')}. Relis chaque indice pour vérifier.` : '');
  });
  afficher();
}
export const verifierEnigme6 = () => compatibles(5, ENIGME6.indices.map(([, cases]) => ({ cases })));
