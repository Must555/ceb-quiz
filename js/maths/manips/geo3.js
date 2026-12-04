// Manipulations « Géométrie » et « Données » de 3e primaire (« Je découvre ») : le triangle qu'on déforme ; diagonales et
// médianes du carré et du rectangle ; les solides qui tournent et le cube qui se déplie ; compléter par symétrie ;
// les jetons dans deux ensembles qui se croisent.
// Chaque fichier js/maths/manips/<nom>.js en réexporte une sous le nom monter(el, options).
import { polygone4, forme, patron, venn } from '../dessins-geo4.js';
import { solide } from '../dessins-geo.js';
import { solide5 } from '../dessins-p5.js';
import { cone } from '../dessins-p3.js';

const borne = (x, a, b) => Math.max(a, Math.min(b, x));
function clics(el, f) { el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && el.contains(b) && !b.disabled) f(b.dataset, b); }); }
const btn = (attrs, txt, label = '') => `<button type="button" class="btn-l" ${attrs}${label ? ` aria-label="${label}"` : ''}>${txt}</button>`;
const choixBtns = (cle, liste, actuel) => liste.map(([v, t]) => btn(`data-${cle}="${v}" aria-pressed="${String(v) === String(actuel)}"`, t)).join('');

// ------------------------------------------------------------ 12. le triangle qu'on déforme
export function triangle3(el) {
  const YS = [2, 2 * Math.sqrt(3), 3, 4, 5];
  let x = 2, iy = 1;
  const afficher = () => {
    const A = [0, 0], B = [4, 0], C = [x, YS[iy]], d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2, eg = (a, b) => Math.abs(a - b) < 0.05;
    const ab = d2(A, B), bc = d2(B, C), ca = d2(C, A), n = [eg(ab, bc), eg(bc, ca), eg(ca, ab)].filter(Boolean).length;
    const dot = (V, P, Q) => (P[0] - V[0]) * (Q[0] - V[0]) + (P[1] - V[1]) * (Q[1] - V[1]), ds = [dot(A, B, C), dot(B, C, A), dot(C, A, B)];
    const droit = ds.findIndex((v) => Math.abs(v) < 1e-9);
    const ticks = n === 3 ? [1, 1, 1] : n === 1 ? (eg(ab, bc) ? [1, 1, 0] : eg(bc, ca) ? [0, 1, 1] : [1, 0, 1]) : [];
    const noms = [droit >= 0 ? 'rectangle' : '', n === 3 ? 'équilatéral' : n === 1 ? 'isocèle' : ''].filter(Boolean);
    el.innerHTML = `<div class="m-centre">${polygone4([A, B, C], { lettres: ['A', 'B', 'C'], ticks, droits: droit >= 0 ? [droit] : [] })}</div>
<p class="m-nb" aria-live="polite">${noms.length ? `Triangle ${noms.join(' et ')}` : 'Ni rectangle, ni isocèle, ni équilatéral'}</p>
<div class="actions">${btn('data-m="g"', '◀', 'C vers la gauche')}${btn('data-m="h"', '▲', 'C vers le haut')}${btn('data-m="b"', '▼', 'C vers le bas')}${btn('data-m="d"', '▶', 'C vers la droite')}</div>
<p class="bulle">${droit >= 0 ? 'Le petit carré : l\'équerre colle, il y a un angle droit. ' : ''}${n === 3 ? 'Les 3 côtés ont le même petit trait : ils sont égaux.' : n === 1 ? 'Deux côtés ont le même petit trait : ils sont égaux.' : 'Déplace le sommet C pour trouver un angle droit ou des côtés égaux.'}</p>`;
  };
  clics(el, (d) => { if (!d.m) return; if (d.m === 'g') x = borne(x - 1, 0, 4); if (d.m === 'd') x = borne(x + 1, 0, 4); if (d.m === 'h') iy = borne(iy + 1, 0, YS.length - 1); if (d.m === 'b') iy = borne(iy - 1, 0, YS.length - 1); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 13. diagonales et médianes du carré et du rectangle
export function diag3(el) {
  let f = 'rectangle', voir = 'diagonales';
  const mil = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const afficher = () => {
    const fig = forme(f, { a: f === 'carre' ? 4 : 6, b: 3 }), P = fig.pts, O = mil(P[0], P[2]);
    const traits = voir === 'diagonales' ? [[P[0], P[2], 'g4-rouge'], [P[1], P[3], 'g4-rouge']] : [[mil(P[0], P[1]), mil(P[2], P[3]), 'g4-rouge'], [mil(P[1], P[2]), mil(P[3], P[0]), 'g4-rouge']];
    const droit = voir === 'medianes' || f === 'carre';
    const marque = droit ? [[O, voir === 'medianes' ? mil(P[1], P[2]) : P[2], voir === 'medianes' ? mil(P[2], P[3]) : P[3]]] : [];
    el.innerHTML = `<div class="actions" role="group" aria-label="Figure">${choixBtns('f', [['carre', 'Carré'], ['rectangle', 'Rectangle']], f)}</div>
<div class="m-centre">${polygone4(P, { ticks: fig.ticks, droits: fig.droits, traits, marques: marque })}</div>
<div class="actions" role="group" aria-label="Montrer">${choixBtns('v', [['diagonales', 'Les diagonales'], ['medianes', 'Les médianes']], voir)}</div>
<p class="bulle" aria-live="polite">${voir === 'diagonales' ? 'Les diagonales relient deux coins opposés.' : 'Les médianes relient les milieux de deux côtés opposés.'} ${droit ? 'Elles se coupent à angle droit : l\'équerre colle.' : 'Dans le rectangle, les diagonales ne se coupent pas à angle droit.'}</p>`;
  };
  clics(el, (d) => { if (d.f) f = d.f; if (d.v) voir = d.v; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 14. les solides qui tournent ; le cube qui se déplie
export function solides3(el) {
  const S = { cone: ['Le cône', cone, 'Une base en disque et une pointe. Il peut rouler.'], pyramide: ['La pyramide', () => solide5('pyramide-carree'), 'Une base carrée et 4 faces en triangles : 5 faces, 8 arêtes, 5 sommets. Elle ne roule pas.'], cube: ['Le cube', () => solide5('cube'), '6 faces carrées pareilles, 12 arêtes, 8 sommets.'], cylindre: ['Le cylindre', () => solide('cylindre'), 'Deux disques et une surface arrondie. Couché, il roule.'] };
  let t = 'cone', deplie = false;
  const afficher = () => {
    el.innerHTML = `<div class="actions" role="group" aria-label="Solide">${choixBtns('t', Object.entries(S).map(([k, v]) => [k, v[0]]), t)}</div>
<div class="m-centre">${t === 'cube' && deplie ? patron([[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]]) : S[t][1]()}</div>
<p class="m-nb" aria-live="polite">${S[t][0]}</p>
${t === 'cube' ? `<div class="actions">${btn('data-a="d"', deplie ? 'Replier le cube' : 'Déplier le cube')}</div>` : ''}
<p class="bulle">${t === 'cube' && deplie ? 'Le développement du cube : 6 carrés. En pliant, 4 font le tour, 2 ferment le dessus et le dessous.' : S[t][2]}</p>`;
  };
  clics(el, (d) => { if (d.t) { t = d.t; deplie = false; } if (d.a) deplie = !deplie; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 16. compléter un dessin par symétrie
export function symetrie3(el) {
  const W = 8, H = 5, AXE = 4, MOD = [[[3, 0], [2, 1], [3, 1], [1, 2], [2, 2], [3, 2], [3, 3]], [[3, 0], [3, 1], [2, 1], [1, 1], [3, 2], [3, 3], [2, 3]], [[1, 0], [2, 0], [3, 1], [3, 2], [2, 3], [1, 3], [3, 4]]];
  let m = 0, msg = '';
  const pris = new Set();
  const afficher = () => {
    const gauche = new Set(MOD[m].map((p) => p.join(','))), voulu = new Set(MOD[m].map(([a, b]) => `${2 * AXE - a - 1},${b}`));
    let rows = '';
    for (let y = 0; y < H; y++) {
      rows += '<tr>';
      for (let x = 0; x < W; x++) {
        const k = `${x},${y}`, bord = x === AXE - 1 ? ' class="sy-axe"' : '';
        rows += x < AXE ? `<td${bord}><span class="sy-c${gauche.has(k) ? ' sy-bleu' : ''}"></span></td>` : `<td><button type="button" class="sy-c sy-b${pris.has(k) ? ' sy-orange' : ''}" data-k="${k}" aria-label="Case ${x - AXE + 1} à droite de l'axe, ligne ${y + 1}" aria-pressed="${pris.has(k)}"></button></td>`;
      }
      rows += '</tr>';
    }
    el.innerHTML = `<div class="m-centre"><table class="sy-grille" role="grid">${rows}</table></div>
<div class="actions">${btn('data-a="v"', 'Plier pour vérifier')}${btn('data-a="m"', 'Un autre dessin')}</div>
<p class="bulle" aria-live="polite">${msg || 'Colorie à droite de l\'axe rouge les cases symétriques : même ligne, même distance de l\'axe.'}</p>`;
  };
  clics(el, (d) => {
    if (d.k) { if (pris.has(d.k)) pris.delete(d.k); else pris.add(d.k); msg = ''; }
    if (d.a === 'm') { m = (m + 1) % MOD.length; pris.clear(); msg = ''; }
    if (d.a === 'v') {
      const voulu = new Set(MOD[m].map(([a, b]) => `${2 * AXE - a - 1},${b}`)), manque = [...voulu].filter((k) => !pris.has(k)).length, trop = [...pris].filter((k) => !voulu.has(k)).length;
      msg = !manque && !trop ? 'Bravo ! En pliant, chaque case orange tombe sur une case bleue : le dessin est symétrique.' : `Pas encore : ${manque ? `il manque ${manque} case${manque > 1 ? 's' : ''}` : ''}${manque && trop ? ' et ' : ''}${trop ? `${trop} case${trop > 1 ? 's sont' : ' est'} en trop` : ''}. Compte les carreaux depuis l'axe.`;
    }
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ 17. les jetons dans deux ensembles qui se croisent
export function croise3(el) {
  const J = [{ forme: 'disque', couleur: 'rouge' }, { forme: 'carre', couleur: 'rouge' }, { forme: 'disque', couleur: 'bleu' }, { forme: 'triangle', couleur: 'jaune' }, { forme: 'disque', couleur: 'jaune' }, { forme: 'triangle', couleur: 'rouge' }, { forme: 'carre', couleur: 'bleu' }];
  const zone = (j) => (j.couleur === 'rouge' ? (j.forme === 'disque' ? 'AB' : 'A') : j.forme === 'disque' ? 'B' : 'dehors');
  const NF = { disque: 'rond', carre: 'carré', triangle: 'triangulaire' }, OU = { A: 'dans « rouge » seulement', B: 'dans « rond » seulement', AB: 'au milieu : rouge ET rond', dehors: 'dehors : ni rouge ni rond' };
  let n = 0;
  const afficher = () => {
    const places = J.slice(0, n).map((j) => ({ ...j, grand: true, zone: zone(j) })), der = J[n - 1];
    el.innerHTML = `<div class="m-centre">${venn('rouge', 'rond', places)}</div>
<div class="actions">${btn(`data-a="p" ${n >= J.length ? 'disabled' : ''}`, n < J.length ? `Placer le jeton ${J[n].couleur} ${NF[J[n].forme]}` : 'Tous les jetons sont placés')}</div>
<p class="bulle" aria-live="polite">${der ? `Le jeton ${der.couleur} ${NF[der.forme]} va ${OU[zone(der)]}.` : 'Deux questions : « Est-il rouge ? » et « Est-il rond ? ». Place les jetons un par un.'}</p>`;
  };
  clics(el, (d) => { if (d.a === 'p') n = Math.min(n + 1, J.length); afficher(); });
  afficher();
}
