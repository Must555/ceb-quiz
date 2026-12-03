// Manipulations « Géométrie » et « Données » de 5e primaire : robot qui tourne, quadrilatère qui change de nom,
// triangle à sommet mobile, compas, symboles, solides, mouvements (demi-tour, × 2, moitié), frises et rosaces,
// trois ensembles, énigme à 25 cases. Chaque fichier manips/<nom>.js en réexporte une.
import { plan as dessinPlan, nomCase, LIEUX, polygone4, MOTIFS, tourner, retourner, deplacer, grilleMotifs, agrandir as agr } from '../dessins-geo4.js';
import { tableau2 } from '../dessins-geo.js';
import { cercle, surCercle, solide5, NOMS_SOLIDES5, rosace, venn3 } from '../dessins-p5.js';

const borne = (x, a, b) => Math.max(a, Math.min(b, x));
function clics(el, f) { el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && el.contains(b) && !b.disabled) f(b.dataset, b); }); }
const btn = (attrs, txt, label = '') => `<button type="button" class="btn-l" ${attrs}${label ? ` aria-label="${label}"` : ''}>${txt}</button>`;
const choixBtns = (cle, liste, actuel) => liste.map(([v, t]) => btn(`data-${cle}="${v}" aria-pressed="${v === actuel}"`, t)).join('');
const reglage = (cle, etiquette) => `<span class="m-reglage">${btn(`data-c="${cle}" data-d="-1"`, '−', `${etiquette} : moins`)}${btn(`data-c="${cle}" data-d="1"`, '+', `${etiquette} : plus`)}</span>`;

// ------------------------------------------------------------ 1. le robot : avancer, tourner à sa droite ou à sa gauche
export function robot5(el) {
  const lieux = { B2: 'maison', E2: 'ecole', D5: 'parc', A5: 'piscine', F4: 'gare', C3: 'marche' }, DIR = ['haut', 'droite', 'bas', 'gauche'], PAS = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  let c = 1, l = 1, o = 0, chemin = ['B1'], msg = 'Le robot est en B1 et regarde vers le haut du plan.';
  const afficher = () => {
    const k = nomCase(c, l), ici = lieux[k];
    el.innerHTML = `<div class="m-centre">${dessinPlan(lieux, { robot: k, chemin: chemin.length > 1 ? chemin : null })}</div>
<p class="m-nb" aria-live="polite">${k}${ici ? ` : ${LIEUX[ici][0]}` : ''} · regarde vers ${o === 0 ? 'le haut' : o === 2 ? 'le bas' : `la ${DIR[o]}`}</p>
<div class="actions">${btn('data-a="g"', '↶ Tourne à sa gauche')}${btn('data-a="av"', 'Avance de 1')}${btn('data-a="d"', 'Tourne à sa droite ↷')}${btn('data-a="z"', 'Recommencer')}</div>
<p class="bulle">${msg}</p>`;
  };
  clics(el, (d) => {
    if (d.a === 'g') { o = (o + 3) % 4; msg = 'Le robot tourne vers <b>sa</b> gauche : s\'il regarde vers le bas du plan, sa gauche est à droite sur le plan !'; }
    if (d.a === 'd') { o = (o + 1) % 4; msg = 'Le robot tourne vers <b>sa</b> droite. Mets-toi à sa place pour savoir où il va.'; }
    if (d.a === 'av') { const nc = borne(c + PAS[o][0], 0, 5), nl = borne(l + PAS[o][1], 1, 6); if (nc === c && nl === l) msg = 'Le robot est au bord du plan : il ne peut pas avancer.'; else { c = nc; l = nl; chemin.push(nomCase(c, l)); msg = 'Le robot avance d\'une case dans la direction où il regarde.'; } }
    if (d.a === 'z') { c = 1; l = 1; o = 0; chemin = ['B1']; msg = 'Retour au départ.'; }
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ 2. un sommet bouge : le quadrilatère change de nom
export function quadri5(el) {
  const ETAPES = [
    ['un trapèze', [[0, 0], [6, 0], [5, 3], [2, 3]], { droits: [] }, 'Deux côtés parallèles (les bases) ; les deux autres ne sont pas parallèles.'],
    ['un trapèze isocèle', [[0, 0], [6, 0], [4.5, 3], [1.5, 3]], { ticks: [0, 1, 0, 1] }, 'Deux côtés parallèles, et les deux autres de même longueur : 1 axe de symétrie.'],
    ['un trapèze rectangle', [[0, 0], [6, 0], [4, 3], [0, 3]], { droits: [0, 3] }, 'Deux côtés parallèles et deux angles droits : un côté est perpendiculaire aux deux bases.'],
    ['un parallélogramme', [[0, 0], [5, 0], [6.5, 3], [1.5, 3]], { ticks: [1, 2, 1, 2] }, 'Les côtés opposés sont parallèles et de même longueur. Pas d\'axe de symétrie.'],
    ['un rectangle', [[0, 0], [5, 0], [5, 3], [0, 3]], { droits: [0, 1, 2, 3], ticks: [1, 2, 1, 2] }, '4 angles droits ; les diagonales ont la même longueur. 2 axes de symétrie : les médianes.'],
    ['un losange', [[0, 0], [4, 0], [6.4, 3.2], [2.4, 3.2]], { ticks: [1, 1, 1, 1] }, '4 côtés de même longueur ; les diagonales sont perpendiculaires. 2 axes de symétrie : les diagonales.'],
    ['un carré', [[0, 0], [3.5, 0], [3.5, 3.5], [0, 3.5]], { droits: [0, 1, 2, 3], ticks: [1, 1, 1, 1] }, '4 angles droits et 4 côtés égaux : c\'est à la fois un rectangle et un losange. 4 axes de symétrie.'],
  ];
  let i = 0;
  const afficher = () => {
    const [nom, pts, opt, txt] = ETAPES[i];
    el.innerHTML = `<div class="m-centre">${polygone4(pts, opt)}</div><p class="m-nb" aria-live="polite">C'est ${nom}.</p>
<div class="actions">${btn('data-d="-1"', '◀ Avant', 'Figure précédente')}${btn('data-d="1"', 'Changer la figure ▶', 'Figure suivante')}</div><p class="bulle">${txt}</p>`;
  };
  clics(el, (d) => { if (d.d) { i = (i + Number(d.d) + ETAPES.length) % ETAPES.length; afficher(); } });
  afficher();
}

// ------------------------------------------------------------ 3. triangle : le sommet C bouge
export function triangle5(el) {
  const YS = [1, 2, 3, 2 * Math.sqrt(3), 4, 5];
  let x = 2, iy = 3;
  const afficher = () => {
    const A = [0, 0], B = [4, 0], C = [x, YS[iy]], d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2, eg = (a, b) => Math.abs(a - b) < 0.05;
    const ab = d2(A, B), bc = d2(B, C), ca = d2(C, A), n = [eg(ab, bc), eg(bc, ca), eg(ca, ab)].filter(Boolean).length;
    const dot = (V, P, Q) => (P[0] - V[0]) * (Q[0] - V[0]) + (P[1] - V[1]) * (Q[1] - V[1]), ds = [dot(A, B, C), dot(B, C, A), dot(C, A, B)];
    const angles = ds.some((v) => Math.abs(v) < 1e-9) ? 'rectangle' : ds.some((v) => v < 0) ? 'obtusangle' : 'acutangle', cotes = n === 3 ? 'équilatéral' : n === 1 ? 'isocèle' : 'scalène';
    const ticks = n === 3 ? [1, 1, 1] : n === 1 ? (eg(ab, bc) ? [1, 1, 0] : eg(bc, ca) ? [0, 1, 1] : [1, 0, 1]) : [];
    el.innerHTML = `<div class="m-centre">${polygone4([A, B, C], { lettres: ['A', 'B', 'C'], ticks, droits: ds.map((v, k) => (Math.abs(v) < 1e-9 ? k : -1)).filter((k) => k >= 0) })}</div>
<p class="m-nb" aria-live="polite">Triangle <b>${angles}</b> et <b>${cotes}</b></p>
<div class="actions">${btn('data-m="g"', '◀', 'C vers la gauche')}${btn('data-m="h"', '▲', 'C vers le haut')}${btn('data-m="b"', '▼', 'C vers le bas')}${btn('data-m="d"', '▶', 'C vers la droite')}</div>
<p class="bulle">${angles === 'rectangle' ? 'Un angle droit (le petit carré).' : angles === 'obtusangle' ? 'Un angle est plus ouvert qu\'un angle droit : il est obtus.' : 'Les 3 angles sont aigus.'} ${cotes === 'scalène' ? 'Les 3 côtés ont des longueurs différentes.' : cotes === 'isocèle' ? '2 côtés ont la même longueur (les petits traits).' : 'Les 3 côtés ont la même longueur !'}</p>`;
  };
  clics(el, (d) => { if (d.m === 'g') x = borne(x - 1, -2, 6); if (d.m === 'd') x = borne(x + 1, -2, 6); if (d.m === 'h') iy = borne(iy + 1, 0, YS.length - 1); if (d.m === 'b') iy = borne(iy - 1, 0, YS.length - 1); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 4. compas : rayon et diamètre
export function compas(el) {
  let r = 3, a = 30;
  const afficher = () => {
    const R = 22 + r * 12;
    el.innerHTML = `<div class="m-centre">${cercle({ R, traits: [[[0, 0], surCercle(a), 'c5-r'], [surCercle(a + 110), surCercle(a + 290), 'c5-b']] })}</div>
<p class="m-nb" aria-live="polite"><span class="rouge">rayon : ${r} cm</span> · <span class="bleu">diamètre : ${2 * r} cm</span></p>
<div class="actions"><span>Ouverture du compas : ${reglage('r', 'Ouverture')}</span>${btn('data-a="t"', 'Faire tourner')}</div>
<p class="bulle">J'ouvre le compas de ${r} cm : la pointe au centre O, la mine sur le cercle. Le rayon (rouge) mesure ${r} cm ; le diamètre (bleu) passe par le centre : 2 × ${r} = ${2 * r} cm.</p>`;
  };
  clics(el, (d) => { if (d.c === 'r') r = borne(r + Number(d.d), 1, 6); if (d.a) a = (a + 45) % 360; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 5. symboles : ce qu'ils désignent s'allume
export function symboles(el) {
  const P = [[0, 0], [5, 0], [5, 3], [0, 3]], L = ['A', 'B', 'C', 'D'];
  const S = [
    ['A', 'le point A', [[P[0], P[0], 'c5-gros']]], ['[AB]', 'le segment d\'extrémités A et B', [[P[0], P[1], 'c5-r']]], ['[BD]', 'le segment d\'extrémités B et D (une diagonale)', [[P[1], P[3], 'c5-r']]],
    ['[AB] // [DC]', '[AB] est parallèle à [DC] : ils ne se croisent jamais', [[P[0], P[1], 'c5-r'], [P[3], P[2], 'c5-b']]],
    ['[AB] ⊥ [BC]', '[AB] est perpendiculaire à [BC] : ils forment un angle droit', [[P[0], P[1], 'c5-r'], [P[1], P[2], 'c5-b']]],
    ['[AD] // [BC]', '[AD] est parallèle à [BC]', [[P[0], P[3], 'c5-r'], [P[1], P[2], 'c5-b']]],
  ];
  let i = 1;
  const afficher = () => {
    const [ecr, sens, traits] = S[i];
    el.innerHTML = `<div class="actions" role="group" aria-label="Écriture">${S.map(([e], k) => btn(`data-i="${k}" aria-pressed="${k === i}"`, e)).join('')}</div>
<div class="m-centre">${polygone4(P, { lettres: L, droits: [0, 1, 2, 3], traits })}</div>
<p class="m-nb" aria-live="polite"><b>${ecr}</b> : ${sens}</p><p class="bulle">Rectangle ABCD. Une majuscule = un point ; une minuscule = une droite ; [AB] = un segment ; // = parallèle ; ⊥ = perpendiculaire.</p>`;
  };
  clics(el, (d) => { if (d.i !== undefined) { i = Number(d.i); afficher(); } });
  afficher();
}

// ------------------------------------------------------------ 6. solides : compter faces, arêtes, sommets
export function solides5(el) {
  const T = { 'prisme-triangle': [5, 9, 6], 'pyramide-carree': [5, 8, 5], 'pyramide-triangle': [4, 6, 4], 'prisme-hexagone': [8, 18, 12], cube: [6, 12, 8] };
  let t = 'prisme-triangle', vu = 0;
  const afficher = () => {
    const [f, a, s] = T[t], nom = NOMS_SOLIDES5[t];
    el.innerHTML = `<div class="actions" role="group" aria-label="Solide">${choixBtns('t', [['prisme-triangle', 'Prisme (triangle)'], ['prisme-hexagone', 'Prisme (hexagone)'], ['pyramide-carree', 'Pyramide (carré)'], ['pyramide-triangle', 'Pyramide (triangle)'], ['cube', 'Cube']], t)}</div>
<div class="m-centre">${solide5(t).replace('width="130"', 'width="190"')}</div>
<p class="m-nb" aria-live="polite">${nom[0].toUpperCase() + nom.slice(1)}${vu ? ` : ${vu >= 1 ? `${f} faces` : ''}${vu >= 2 ? `, ${a} arêtes` : ''}${vu >= 3 ? `, ${s} sommets` : ''}` : ''}</p>
<div class="actions">${btn('data-v="1"', 'Compter les faces')}${btn('data-v="2"', 'les arêtes')}${btn('data-v="3"', 'les sommets')}</div>
<p class="bulle">${t.startsWith('prisme') || t === 'cube' ? 'Prisme droit : 2 bases identiques et parallèles, les autres faces sont des rectangles.' : 'Pyramide : 1 base, les autres faces sont des triangles qui se rejoignent au sommet.'} Les pointillés sont les arêtes cachées.</p>`;
  };
  clics(el, (d) => { if (d.t) { t = d.t; vu = 0; } if (d.v) vu = Math.max(vu, Number(d.v)); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 7. mouvements : glisser, retourner, demi-tour, × 2, moitié
export function mouvements5(el) {
  const depart = MOTIFS.F;
  let m = depart, x = 1, y = 1, grand = false, msg = 'Touche un bouton et regarde le motif orange.';
  const afficher = () => {
    const forme = grand ? agr(m, 2) : m, cel = deplacer(forme, x, y);
    el.innerHTML = `<div class="m-centre">${grilleMotifs([[deplacer(depart, 1, 1), 'm-gris'], [cel, 'm-orange']], { W: 14, H: 8, c: 18, axe: 7 })}</div>
<div class="actions">${btn('data-a="g"', 'Glisser')}${btn('data-a="r"', 'Retourner (axe rouge)')}${btn('data-a="t"', 'Demi-tour')}${btn('data-a="x"', grand ? 'Réduire de moitié' : 'Agrandir × 2')}${btn('data-a="z"', 'Recommencer')}</div>
<p class="bulle" aria-live="polite">${msg}</p>`;
  };
  clics(el, (d) => {
    const larg = () => Math.max(...(grand ? agr(m, 2) : m).map((p) => p[0])) + 1;
    if (d.a === 'g') { x = x + larg() + 1 > 14 ? 1 : x + 2; msg = 'Glisser : le motif avance sans tourner ni se retourner.'; }
    if (d.a === 'r') { m = retourner(m); x = 14 - x - larg(); msg = 'Retourner : chaque case passe de l\'autre côté de l\'axe, à la même distance. Le motif est vu comme dans un miroir.'; }
    if (d.a === 't') { m = tourner(tourner(m)); msg = 'Demi-tour : le motif tourne jusqu\'à avoir la tête en bas. Ce n\'est pas un miroir !'; }
    if (d.a === 'x') { grand = !grand; msg = grand ? 'Agrandi × 2 : chaque longueur est multipliée par 2 (1 carreau devient 2 carreaux).' : 'Réduit de moitié : chaque longueur est divisée par 2.'; }
    if (d.a === 'z') { m = depart; x = 1; y = 1; grand = false; msg = 'Retour au départ.'; }
    x = borne(x, 0, 14 - larg()); y = grand ? 0 : 1;
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ 8. frise ou rosace
export function rosaces(el) {
  let sorte = 'rosace', n = 4, k = 'glisser';
  const afficher = () => {
    let fig;
    if (sorte === 'rosace') fig = rosace(n);
    else { let x = 1; const g = []; for (let i = 0; i < 5; i++) { const mm = i % 2 === 0 || k === 'glisser' ? MOTIFS.P : k === 'retourner' ? retourner(MOTIFS.P) : tourner(tourner(MOTIFS.P)); g.push([deplacer(mm, x, 1), 'm-bleu']); x += 3; } fig = grilleMotifs(g, { W: x, H: 5, c: 16 }); }
    el.innerHTML = `<div class="actions" role="group" aria-label="Production">${choixBtns('s', [['frise', 'Frise'], ['rosace', 'Rosace']], sorte)}</div>
<div class="m-centre">${fig}</div>
<div class="actions">${sorte === 'rosace' ? choixBtns('n', [3, 4, 6, 8].map((v) => [String(v), `${v} motifs`]), String(n)) : choixBtns('k', [['glisser', 'Glisser'], ['retourner', 'Retourner'], ['demitour', 'Demi-tour']], k)}</div>
<p class="bulle" aria-live="polite">${sorte === 'rosace' ? `Le motif tourne autour du centre, toujours du même angle : ${n} motifs font un tour complet${n === 4 ? ' (un quart de tour chacun)' : ''}.` : `La frise répète le motif sur une bande, ${k === 'glisser' ? 'par glissement' : k === 'retourner' ? 'en le retournant une fois sur deux' : 'en lui faisant faire un demi-tour une fois sur deux'}.`}</p>`;
  };
  clics(el, (d) => { if (d.s) sorte = d.s; if (d.n) n = Number(d.n); if (d.k) k = d.k; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 9. trois ensembles : ranger des enfants
export function ensembles3(el) {
  const E = [['Léa', 'AB', 'fait du sport et de la musique, mais ne lit pas'], ['Hugo', 'A', 'fait seulement du sport'], ['Zoé', 'ABC', 'fait du sport, de la musique et aime lire'], ['Lucie', 'C', 'aime lire, et c\'est tout'], ['Tom', 'BC', 'fait de la musique et aime lire, mais pas de sport'], ['Margaux', 'dehors', 'ne fait rien de tout cela'], ['Noé', 'AC', 'fait du sport et aime lire, mais pas de musique'], ['Paul', 'B', 'fait seulement de la musique']];
  let n = 0;
  const afficher = () => {
    const c = {}; for (const [nom, z] of E.slice(0, n)) c[z] = c[z] ? `${c[z]}, ${nom}` : nom;
    el.innerHTML = `<div class="m-centre">${venn3(['sport', 'musique', 'lecture'], { ...c, dehors: c.dehors ?? '' })}</div>
<p class="m-nb" aria-live="polite">${n < E.length ? `${E[n][0]} ${E[n][2]}.` : 'Tous les enfants sont rangés !'}</p>
<div class="actions">${btn(`data-a="p"${n >= E.length ? ' disabled' : ''}`, n < E.length ? `Ranger ${E[n][0]}` : 'Fini')}${btn('data-a="z"', 'Recommencer')}</div>
<p class="bulle">7 zones à l'intérieur des cercles, plus le dehors. ${n ? `${E[n - 1][0]} va ${E[n - 1][1] === 'dehors' ? 'dehors' : E[n - 1][1] === 'ABC' ? 'au centre, dans les trois' : E[n - 1][1].length === 2 ? 'là où deux ensembles se croisent' : 'dans un seul ensemble'}.` : ''}</p>`;
  };
  clics(el, (d) => { if (d.a === 'p') n = Math.min(n + 1, E.length); if (d.a === 'z') n = 0; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 10. énigme à 25 cases (✓ remplit sa ligne et sa colonne de ✗)
export function enigme5(el) {
  const enfants = ['Léa', 'Hugo', 'Zoé', 'Louis', 'Lucie'], inst = ['piano', 'guitare', 'violon', 'flute', 'batterie'], sol = [1, 3, 0, 4, 2];
  const etat = enfants.map(() => inst.map(() => '')); // ce que l'enfant a mis ; les ✗ automatiques sont recalculés
  const vue = () => etat.map((l, i) => l.map((v, j) => v || (etat[i].some((x, k) => k !== j && x === '✓') || etat.some((r, k) => k !== i && r[j] === '✓') ? '✗' : '')));
  const indices = ['Léa joue de la guitare.', 'Hugo ne joue pas de piano.', 'Hugo ne joue pas de violon.', 'Hugo ne joue pas de batterie.', 'Zoé ne joue pas de batterie.', 'Zoé ne joue pas de violon.', 'Louis ne joue pas de violon.', 'Louis ne joue pas de piano.', 'Lucie ne joue pas de piano.'];
  const afficher = (msg = '') => {
    el.innerHTML = `<ul class="indices">${indices.map((t) => `<li>${t}</li>`).join('')}</ul>
${tableau2(enfants, inst, vue().map((l, i) => l.map((v, j) => `<button type="button" class="m-case" data-i="${i * 5 + j}" aria-label="${enfants[i]}, ${inst[j]}">${v || '&nbsp;'}</button>`)))}
<p class="bulle" aria-live="polite">${msg || 'Touche une case : ✓, puis ✗, puis vide. Un ✓ met des ✗ dans le reste de sa ligne et de sa colonne.'}</p>`;
  };
  clics(el, (d) => {
    if (d.i === undefined) return;
    const i = Math.floor(d.i / 5), j = d.i % 5;
    const v = vue()[i][j];
    etat[i][j] = v === '' ? '✓' : v === '✓' ? '✗' : '';
    const ok = vue().every((l, a) => l.every((v, b) => v === (sol[a] === b ? '✓' : '✗')));
    afficher(ok ? 'Bravo ! Léa : guitare, Hugo : flute, Zoé : piano, Louis : batterie, Lucie : violon.' : '');
  });
  afficher();
}
