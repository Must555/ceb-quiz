// Manipulations « Géométrie » et « Données » de 4e primaire : plan codé, quadrilatère articulé, angle, droites,
// diagonales / médianes / axes, développement du cube, glisser / retourner / pivoter, agrandir, frises, sondage,
// arbre à trois questions, énigme à 16 cases. Chaque fichier manips/<nom>.js en réexporte une.
import { plan as dessinPlan, nomCase, LIEUX, polygone4, forme, angle as dessinAngle, droites as dessinDroites, patron as dessinPatron, plier, MOTIFS, tourner, retourner, deplacer, grilleMotifs, agrandir as agr, batonnets, diagramme, arbre as dessinArbre } from '../dessins-geo4.js';
import { jeton, tableau2 } from '../dessins-geo.js';

const borne = (x, a, b) => Math.max(a, Math.min(b, x));
function clics(el, f) {
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !el.contains(b) || b.disabled) return;
    f(b.dataset, b, e);
  });
}
const btn = (attrs, txt, label = '') => `<button type="button" class="btn-l" ${attrs}${label ? ` aria-label="${label}"` : ''}>${txt}</button>`;
const choixBtns = (cle, liste, actuel) => liste.map(([v, t]) => btn(`data-${cle}="${v}" aria-pressed="${v === actuel}"`, t)).join('');

// ------------------------------------------------------------ 1. plan codé : déplacer le robot
export function planCode(el) {
  const lieux = { B2: 'maison', E2: 'ecole', D5: 'parc', A5: 'piscine', F4: 'gare', C3: 'marche' };
  let c = 0, l = 1;
  const afficher = () => {
    const k = nomCase(c, l), ici = lieux[k];
    el.innerHTML = `<div class="m-centre">${dessinPlan(lieux, { robot: k })}</div>
<p class="m-nb" aria-live="polite">${k}${ici ? ` : ${LIEUX[ici][0]}` : ''}</p>
<div class="actions">${btn('data-d="g"', '←', 'vers la gauche')}${btn('data-d="h"', '↑', 'vers le haut')}${btn('data-d="b"', '↓', 'vers le bas')}${btn('data-d="d"', '→', 'vers la droite')}</div>
<p class="bulle">Le robot est en <b>${k}</b> : colonne ${k[0]}, ligne ${k[1]}. D'abord la lettre, puis le chiffre.</p>`;
  };
  clics(el, (d) => { if (!d.d) return; c = borne(c + (d.d === 'd') - (d.d === 'g'), 0, 5); l = borne(l + (d.d === 'h') - (d.d === 'b'), 1, 6); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 2. quadrilatère articulé : pencher les côtés
export function deformer(el) {
  let f = 'rectangle', ang = 90;
  const afficher = () => {
    const a = 5, b = f === 'carre' ? 5 : 3, t = (ang * Math.PI) / 180, droit = ang === 90;
    const pts = [[0, 0], [a, 0], [a + b * Math.cos(t), b * Math.sin(t)], [b * Math.cos(t), b * Math.sin(t)]];
    const nom = droit ? (f === 'carre' ? 'un carré' : 'un rectangle') : f === 'carre' ? 'un losange' : 'un parallélogramme';
    el.innerHTML = `<div class="actions" role="group" aria-label="Figure de départ">${choixBtns('f', [['rectangle', 'Rectangle'], ['carre', 'Carré']], f)}</div>
<div class="m-centre">${polygone4(pts, { ticks: f === 'carre' ? [1, 1, 1, 1] : [1, 2, 1, 2], droits: droit ? [0, 1, 2, 3] : [] })}</div>
<p class="m-nb" aria-live="polite">C'est ${nom}.</p>
<div class="actions">${btn('data-p="-1"', '◀ pencher', 'pencher à gauche')}${btn('data-p="1"', 'pencher ▶', 'pencher à droite')}</div>
<p class="bulle">${droit ? '4 angles droits.' : 'Plus d\'angle droit : 2 angles aigus et 2 angles obtus.'} ${f === 'carre' ? 'Les 4 côtés restent de même longueur.' : 'Les côtés opposés restent parallèles et de même longueur.'}</p>`;
  };
  clics(el, (d) => { if (d.f) { f = d.f; ang = 90; } if (d.p) ang = borne(ang - 15 * Number(d.p), 45, 135); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 3. angle : ouvrir, fermer
export function angleManip(el) {
  let deg = 60;
  const afficher = () => {
    const s = deg === 90 ? 'droit' : deg < 90 ? 'aigu' : 'obtus';
    el.innerHTML = `<div class="m-centre">${dessinAngle(deg, { rot: 0, equerre: true })}</div>
<p class="m-nb" aria-live="polite">Angle ${s}</p>
<div class="actions">${btn('data-d="-1"', 'Fermer', 'fermer l\'angle')}${btn('data-d="1"', 'Ouvrir', 'ouvrir l\'angle')}</div>
<p class="bulle">${s === 'droit' ? 'Les côtés suivent exactement le coin de l\'équerre (en gris) : angle droit.' : s === 'aigu' ? 'Plus fermé que le coin de l\'équerre (en gris) : angle aigu.' : 'Plus ouvert que le coin de l\'équerre (en gris) : angle obtus.'}</p>`;
  };
  clics(el, (d) => { if (d.d) { deg = borne(deg + 15 * Number(d.d), 15, 165); afficher(); } });
  afficher();
}

// ------------------------------------------------------------ 4. deux droites : tourner la rouge
export function droitesManip(el) {
  let a = 30;
  const seg = (deg, cx, cy, L) => { const u = [Math.cos((deg * Math.PI) / 180), -Math.sin((deg * Math.PI) / 180)]; return [cx - u[0] * L, cy - u[1] * L, cx + u[0] * L, cy + u[1] * L].map(Math.round); };
  const afficher = () => {
    const r = ((a % 180) + 180) % 180, txt = r === 0 ? 'parallèles : d1 // d2' : r === 90 ? 'perpendiculaires : d1 ⊥ d2' : 'ni parallèles ni perpendiculaires';
    el.innerHTML = `<div class="m-centre">${dessinDroites(seg(0, 120, 50, 110), seg(a, 120, 100, 70))}</div>
<p class="m-nb" aria-live="polite">${txt}</p>
<div class="actions">${btn('data-d="1"', '⟲ tourner', 'tourner à gauche')}${btn('data-d="-1"', 'tourner ⟳', 'tourner à droite')}</div>
<p class="bulle">${r === 0 ? 'L\'écart reste le même partout : elles ne se croiseront jamais.' : r === 90 ? 'Elles se croiseraient en formant un angle droit.' : 'Si on les prolonge, elles se croisent, mais pas à angle droit.'}</p>`;
  };
  clics(el, (d) => { if (d.d) { a += 15 * Number(d.d); afficher(); } });
  afficher();
}

// ------------------------------------------------------------ 5. diagonales, médianes, axes
export function axes(el) {
  let f = 'rectangle', voir = 'diagonales';
  const AX = { carre: ['d', 'm'], rectangle: ['m'], losange: ['d'], parallelogramme: [] };
  const afficher = () => {
    const fig = forme(f, { a: 5, b: f === 'losange' ? 3 : 3, ang: 60 }), P = fig.pts, mil = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const diag = [[P[0], P[2]], [P[1], P[3]]], med = [[mil(P[0], P[1]), mil(P[2], P[3])], [mil(P[1], P[2]), mil(P[3], P[0])]];
    const traits = voir === 'diagonales' ? diag.map((t) => [...t, 'g4-rouge']) : voir === 'medianes' ? med.map((t) => [...t, 'g4-rouge']) : [...(AX[f].includes('d') ? diag : []), ...(AX[f].includes('m') ? med : [])].map((t) => [...t, 'g4-axe']);
    const n = AX[f].length * 2;
    el.innerHTML = `<div class="actions" role="group" aria-label="Figure">${choixBtns('f', [['carre', 'Carré'], ['rectangle', 'Rectangle'], ['losange', 'Losange'], ['parallelogramme', 'Parallélogramme']], f)}</div>
<div class="m-centre">${polygone4(P, { ticks: fig.ticks, droits: fig.droits, traits })}</div>
<div class="actions" role="group" aria-label="Montrer">${choixBtns('v', [['diagonales', 'Diagonales'], ['medianes', 'Médianes'], ['axes', 'Axes de symétrie']], voir)}</div>
<p class="bulle" aria-live="polite">${voir === 'diagonales' ? 'Les diagonales relient deux sommets qui ne se suivent pas.' : voir === 'medianes' ? 'Les médianes relient les milieux de deux côtés opposés.' : n ? `${n} axes de symétrie : ${AX[f].map((x) => (x === 'd' ? 'les diagonales' : 'les médianes')).join(' et ')}.` : 'Aucun axe de symétrie : plié, il ne se superpose jamais.'}</p>`;
  };
  clics(el, (d) => { if (d.f) f = d.f; if (d.v) voir = d.v; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 6. développement du cube : colorier 6 carrés
export function patronManip(el) {
  const W = 5, H = 4, pris = new Set(['1,1', '0,1', '2,1', '3,1', '1,0', '1,2']);
  const COUL = { B: '#f6c445', T: '#f6c445', N: '#7fd6a3', S: '#7fd6a3', E: '#f2a3a3', W: '#f2a3a3' };
  const afficher = () => {
    const cel = [...pris].map((k) => k.split(',').map(Number)), faces = cel.length === 6 ? plier(cel) : null;
    // Les 6 carrés se touchent-ils tous (par un côté) ?
    const vu = new Set(), pile = cel.length ? [cel[0].join(',')] : [];
    while (pile.length) { const k = pile.pop(); if (vu.has(k) || !pris.has(k)) continue; vu.add(k); const [x, y] = k.split(',').map(Number); pile.push(`${x + 1},${y}`, `${x - 1},${y}`, `${x},${y + 1}`, `${x},${y - 1}`); }
    const colles = vu.size === pris.size;
    let g = '';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = `${x},${y}`; g += `<button type="button" class="pt-b${pris.has(k) ? ' pris' : ''}" data-k="${k}" aria-pressed="${pris.has(k)}" aria-label="Carré ${x + 1}, ${y + 1}" ${faces && faces[k] ? `style="background:${COUL[faces[k]]}"` : ''}></button>`; }
    el.innerHTML = `<div class="pt-grille" style="grid-template-columns:repeat(${W}, 44px)">${g}</div>
<p class="m-nb" aria-live="polite">${pris.size} carré${pris.size > 1 ? 's' : ''} sur 6</p>
<p class="bulle">${pris.size !== 6 ? 'Touche les carrés pour en colorier exactement 6, collés par un côté.' : !colles ? 'Les 6 carrés doivent tous se toucher par un côté.' : faces ? 'C\'est un développement du cube ! Les carrés de même couleur seront face à face.' : 'Ce n\'est pas un développement du cube : en pliant, des carrés se chevauchent.'}</p>`;
  };
  clics(el, (d) => { if (!d.k) return; if (pris.has(d.k)) pris.delete(d.k); else pris.add(d.k); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 7. glisser, retourner, pivoter
export function mouvements(el, { pivoter = true } = {}) {
  const depart = deplacer(MOTIFS.F, 2, 1);
  let m = depart, msg = 'Touche un bouton et regarde le motif orange.';
  const cadre = (c) => { const xs = c.map((p) => p[0]), ys = c.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys)]; };
  const afficher = () => {
    el.innerHTML = `<div class="m-centre">${grilleMotifs([[depart, 'm-gris'], [m, 'm-orange']], { W: 14, H: 7, c: 20, axe: 7 })}</div>
<div class="actions">${btn('data-a="g"', 'Glisser')}${btn('data-a="r"', 'Retourner')}${pivoter ? btn('data-a="p"', 'Pivoter') : ''}</div>
<p class="bulle" aria-live="polite">${msg}</p>`;
  };
  clics(el, (d) => {
    const [x, y] = cadre(m);
    if (d.a === 'g') { const nx = x + 3 > 10 ? 1 : x + 3; m = deplacer(m, nx - x, 0); msg = 'Glisser : le motif avance sans tourner.'; }
    if (d.a === 'r') { m = m.map(([a, b]) => [13 - a, b]); msg = 'Retourner : le motif est vu dans le miroir (l\'axe rouge).'; }
    if (d.a === 'p') { const t = tourner(m.map(([a, b]) => [a - x, b - y])); m = deplacer(t, x, Math.min(y, 7 - Math.max(...t.map((p) => p[1])) - 1)); msg = 'Pivoter : le motif tourne d\'un quart de tour.'; }
    if (d.a === 'z') { m = depart; msg = 'Retour au départ.'; }
    if (m.some(([, b]) => b > 6)) m = deplacer(m, 0, -1);
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ 8. agrandir, réduire
export function agrandirManip(el) {
  // Figure de départ : 4 carreaux de large sur 6 de haut (un L). × 2, × 3 ou : 2 à partir de cette figure.
  const base = [[0, 0], [0, 1], [0, 2], [1, 2]];
  let k = 2, op = 'depart';
  const afficher = () => {
    const f = agr(base, k), w = 2 * k, h = 3 * k, c = k > 4 ? 10 : 14;
    const msg = { depart: 'La figure de départ : 4 carreaux de large sur 6 de haut.', x2: 'On multiplie toutes les longueurs par 2. 4 × 2 = 8 et 6 × 2 = 12. Même forme, plus grande.', x3: 'On multiplie toutes les longueurs par 3. 4 × 3 = 12 et 6 × 3 = 18. Même forme, plus grande.', d2: 'On divise toutes les longueurs par 2. 4 : 2 = 2 et 6 : 2 = 3. Même forme, plus petite.' }[op];
    el.innerHTML = `<div class="m-centre">${grilleMotifs([[deplacer(f, 1, 1), 'm-bleu']], { W: w + 2, H: h + 2, c })}</div>
<p class="m-nb" aria-live="polite">${w} carreaux de large, ${h} carreaux de haut</p>
<div class="actions">${btn('data-k="depart"', 'Départ')}${btn('data-k="x2"', '× 2')}${btn('data-k="x3"', '× 3')}${btn('data-k="d2"', ': 2')}</div>
<p class="bulle">${msg}</p>`;
  };
  clics(el, (d) => { if (!d.k) return; op = d.k; k = { depart: 2, x2: 4, x3: 6, d2: 1 }[op]; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 9. frises
export function frisesManip(el) {
  let nom = 'F', mv = 'glisser';
  const afficher = () => {
    const m = MOTIFS[nom], w = Math.max(...m.map((p) => p[0])) + 1, groupes = [];
    for (let i = 0, x = 1; i < 6; i++, x += w + 1) groupes.push([deplacer(mv === 'retourner' && i % 2 ? retourner(m) : m, x, 1), mv === 'retourner' && i % 2 ? 'm-orange' : 'm-bleu']);
    el.innerHTML = `<div class="actions" role="group" aria-label="Motif">${choixBtns('m', [['F', 'Motif 1'], ['L', 'Motif 2'], ['P', 'Motif 3']], nom)}</div>
<div class="m-centre m-defile">${grilleMotifs(groupes, { W: 6 * (w + 1) + 1, H: 6, c: 12 })}</div>
<div class="actions" role="group" aria-label="Mouvement">${choixBtns('v', [['glisser', 'Glisser'], ['retourner', 'Retourner']], mv)}</div>
<p class="bulle" aria-live="polite">${mv === 'glisser' ? 'Chaque motif glisse : ils sont tous tournés dans le même sens.' : 'Un motif sur deux est retourné, comme dans un miroir.'}</p>`;
  };
  clics(el, (d) => { if (d.m) nom = d.m; if (d.v) mv = d.v; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 10. sondage : un bâtonnet par réponse
export function sondage(el) {
  const fruits = ['pomme', 'banane', 'fraise', 'orange'], n = [3, 5, 2, 4];
  const afficher = () => {
    el.innerHTML = `<p class="m-q">« Quel est ton fruit préféré ? »</p>
${tableau2(fruits, ['bâtonnets', 'nombre', ''], fruits.map((_, i) => [batonnets(n[i]), String(n[i]), `${btn(`data-i="${i}" data-d="-1"`, '−', `${fruits[i]} : moins`)}${btn(`data-i="${i}" data-d="1"`, '+', `${fruits[i]} : plus`)}`]), { coin: 'fruit' })}
<div class="m-centre">${diagramme(fruits.map((f, i) => [f, n[i]]), { echelle: 1, traits: 10 })}</div>
<p class="bulle" aria-live="polite">${((t) => (t > 1 ? `${t} élèves ont répondu` : t === 1 ? '1 élève a répondu' : 'Personne n\'a encore répondu'))(n.reduce((a, b) => a + b, 0))} (un bâtonnet par réponse).</p>`;
  };
  clics(el, (d) => { if (d.i === undefined) return; n[d.i] = borne(n[d.i] + Number(d.d), 0, 10); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 11. arbre à trois questions
export function arbreManip(el) {
  const qs = ['Rouge ?', 'Grand ?', 'Rond ?'], props = [(o) => o.couleur === 'rouge', (o) => o.grand, (o) => o.forme === 'disque'];
  const nom = (o) => `${o.grand ? 'grand' : 'petit'} ${{ carre: 'carré', disque: 'disque (rond)', triangle: 'triangle' }[o.forme]} ${o.couleur}`;
  let o, rep;
  const nouveau = () => { o = { forme: ['carre', 'disque', 'triangle'][Math.floor(Math.random() * 3)], couleur: ['rouge', 'bleu', 'jaune'][Math.floor(Math.random() * 3)], grand: Math.random() < 0.5 }; rep = []; };
  const afficher = (msg = '') => {
    const fini = rep.length === 3;
    el.innerHTML = `<p class="m-q">${jeton(o)} un ${nom(o)}</p><div class="m-centre">${dessinArbre(qs, { chemin: rep.length ? [...rep, ...Array(3 - rep.length).fill(-1)] : null })}</div>
<p class="m-nb" aria-live="polite">${fini ? `Case ${rep[0] * 4 + rep[1] * 2 + rep[2] + 1}` : qs[rep.length]}</p>
<div class="actions">${fini ? btn('data-a="n"', 'Un autre jeton') : `${btn('data-r="0"', 'Oui')}${btn('data-r="1"', 'Non')}`}</div>
<p class="bulle">${msg || 'Réponds à chaque question pour descendre dans l\'arbre : oui à gauche, non à droite.'}</p>`;
  };
  clics(el, (d) => {
    if (d.a === 'n') { nouveau(); return afficher(); }
    if (d.r === undefined) return;
    const juste = props[rep.length](o) === (d.r === '0');
    if (!juste) return afficher(`Regarde bien le jeton : ${qs[rep.length]} ${props[rep.length](o) ? 'oui' : 'non'} !`);
    rep.push(Number(d.r)); afficher();
  });
  nouveau(); afficher();
}

// ------------------------------------------------------------ 12. énigme à 16 cases
export function enigme4(el) {
  const enfants = ['Léa', 'Hugo', 'Zoé', 'Louis'], sports = ['football', 'natation', 'danse', 'judo'], sol = [2, 3, 0, 1];
  const etat = enfants.map(() => sports.map(() => ''));
  const afficher = (msg = '') => {
    el.innerHTML = `<ul class="indices"><li>Léa fait de la danse.</li><li>Hugo ne fait pas de natation.</li><li>Zoé ne fait pas de natation.</li><li>Hugo ne fait pas de football.</li></ul>
${tableau2(enfants, sports, etat.map((l, i) => l.map((v, j) => `<button type="button" class="m-case" data-i="${i * 4 + j}">${v || '&nbsp;'}</button>`)))}
<p class="bulle" aria-live="polite">${msg || 'Touche une case : ✓, puis ✗, puis vide.'}</p>`;
  };
  clics(el, (d) => {
    if (d.i === undefined) return;
    const i = Math.floor(d.i / 4), j = d.i % 4;
    etat[i][j] = etat[i][j] === '' ? '✓' : etat[i][j] === '✓' ? '✗' : '';
    const ok = etat.every((l, a) => l.every((v, b) => v === (sol[a] === b ? '✓' : '✗')));
    afficher(ok ? 'Bravo ! Léa : danse, Hugo : judo, Zoé : football, Louis : natation.' : '');
  });
  afficher();
}
