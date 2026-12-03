// Manipulations « Géométrie » et « Données » de 2e primaire (« Je découvre ») : la scène (à gauche, à droite, pour moi
// et pour l'enfant qui se retourne), le jeton dans le quadrillage, les parties d'une figure, le cube et la boite qui
// tournent, le pliage (axe de symétrie), le tri (ensemble puis tableau). L'énigme réutilise celle de 1re (enigme.js).
// Chaque fichier js/maths/manips/<nom>.js en réexporte une sous le nom monter(el, options).
import { enfant } from '../dessins-geo4.js';
import { jeton, tableau2 } from '../dessins-geo.js';
import { OBJETS2, grilleNC, FORMES_S, AXES_S, AXE_OK } from '../dessins-p2.js';

const borne = (x, a, b) => Math.max(a, Math.min(b, x));
function clics(el, f) { el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && el.contains(b) && !b.disabled) f(b.dataset, b); }); }
const btn = (attrs, txt, label = '') => `<button type="button" class="btn-l" ${attrs}${label ? ` aria-label="${label}"` : ''}>${txt}</button>`;
const choixBtns = (cle, liste, actuel) => liste.map(([v, t]) => btn(`data-${cle}="${v}" aria-pressed="${String(v) === String(actuel)}"`, t)).join('');
const BASE = new URL('../../../assets/emoji/', import.meta.url).href;
const img = (n, t = 44) => `<img src="${BASE}${OBJETS2[n][0]}.webp" alt="${OBJETS2[n][1]}" width="${t}" height="${t}">`;
const rang = (k) => (k === 1 ? '1re' : `${k}e`);

// ------------------------------------------------------------ 10. la scène : à gauche, à droite, pour qui ?
export function scene2(el) {
  const OBJ = ['chat', 'ballon', 'boite'], PLACES = ['g', 'd'];
  const CONSIGNES = [['chat', 'g'], ['ballon', 'd'], ['boite', 'g'], ['chat', 'd'], ['ballon', 'g'], ['boite', 'd']];
  let place = {}, actif = 'chat', dos = false, c = 0;
  const pourLui = (p) => (dos ? p : p === 'g' ? 'd' : 'g'); // face à moi : sa droite est à ma gauche
  const mot = (p) => (p === 'g' ? 'à gauche' : 'à droite');
  const afficher = () => {
    const cote = (p) => OBJ.filter((o) => place[o] === p).map((o) => img(o)).join('') || '&nbsp;';
    const [co, cp] = CONSIGNES[c], fait = place[co] === cp;
    el.innerHTML = `<p class="m-q">Consigne : place <b>${OBJETS2[co][1]}</b> <b>${mot(cp)}</b> de l'enfant (pour toi).${fait ? ' ✓' : ''}</p>
<div class="m-centre sc2"><span class="sc2-c">${cote('g')}</span>${enfant(dos ? 'dos' : 'face')}<span class="sc2-c">${cote('d')}</span></div>
<div class="actions">${choixBtns('o', OBJ.map((o) => [o, OBJETS2[o][1]]), actif)}</div>
<div class="actions">${btn('data-p="g"', '← Poser à gauche')}${btn('data-p="d"', 'Poser à droite →')}${btn('data-a="tourner"', '🔄 L\'enfant se retourne')}${btn('data-a="suite"', 'Consigne suivante')}</div>
<p class="m-msg" aria-live="polite">${place[actif] ? `Pour toi, ${OBJETS2[actif][1]} est ${mot(place[actif])}. Pour l'enfant ${dos ? 'qui te tourne le dos' : 'qui te fait face'}, ${OBJETS2[actif][1].startsWith('la ') ? 'elle' : 'il'} est à sa ${pourLui(place[actif]) === 'g' ? 'gauche' : 'droite'}.` : 'Choisis un objet, puis pose-le.'}</p>
<p class="bulle">Quand l'enfant te fait face, sa droite est à ta gauche. Quand il te tourne le dos, il regarde comme toi : sa droite est à ta droite.</p>`;
  };
  clics(el, (d) => {
    if (d.o) actif = d.o;
    if (d.p && PLACES.includes(d.p)) place[actif] = d.p;
    if (d.a === 'tourner') dos = !dos;
    if (d.a === 'suite') { c = (c + 1) % CONSIGNES.length; place = {}; }
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ 11. le jeton dans le quadrillage
export function jeton2(el) {
  const W = 5, H = 4;
  let col = 2, lig = 1;
  const afficher = () => {
    const ligne = Array.from({ length: W }, (_, i) => [i + 1, lig]), colonne = Array.from({ length: H }, (_, j) => [col, j + 1]);
    el.innerHTML = `<div class="m-centre">${grilleNC(W, H, [[col, lig, 'ballon']], { marque: [...ligne, ...colonne] })}</div>
<p class="m-msg" aria-live="polite">${rang(col)} colonne (depuis la gauche), ${rang(lig)} ligne (depuis le bas)</p>
<div class="actions">${btn('data-x="-1"', '←', 'Vers la gauche')}${btn('data-y="1"', '↑', 'Vers le haut')}${btn('data-y="-1"', '↓', 'Vers le bas')}${btn('data-x="1"', '→', 'Vers la droite')}</div>
<p class="bulle">Une <b>ligne</b> va de gauche à droite. Une <b>colonne</b> monte de bas en haut. La case du jeton est à leur croisement.</p>`;
  };
  clics(el, (d) => { if (d.x) col = borne(col + Number(d.x), 1, W); if (d.y) lig = borne(lig + Number(d.y), 1, H); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 12. les parties d'une figure
export function figures2(el) {
  const FIG = { carre: ['Le carré', [[30, 20], [130, 20], [130, 120], [30, 120]], [0, 1, 2, 3]], rectangle: ['Le rectangle', [[10, 35], [150, 35], [150, 105], [10, 105]], [0, 1, 2, 3]], triangle: ['Le triangle', [[80, 15], [145, 120], [15, 120]], []] };
  let f = 'carre', vue = 'cotes';
  const afficher = () => {
    const [nom, P, droits] = FIG[f], n = P.length;
    let s = `<path d="M${P.map((p) => p.join(' ')).join(' L')} Z" class="f2-f"/>`;
    if (vue === 'cotes') s += P.map((p, i) => `<line x1="${p[0]}" y1="${p[1]}" x2="${P[(i + 1) % n][0]}" y2="${P[(i + 1) % n][1]}" class="f2-on"/>`).join('');
    if (vue === 'sommets') s += P.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="8" class="f2-pt"/>`).join('');
    if (vue === 'droits') s += droits.map((i) => { const [x, y] = P[i], a = P[(i + 1) % n], b = P[(i + n - 1) % n], u = (q) => [Math.sign(q[0] - x) * 14, Math.sign(q[1] - y) * 14]; const [ax, ay] = u(a), [bx, by] = u(b); return `<path d="M${x + ax} ${y + ay} L${x + ax + bx} ${y + ay + by} L${x + bx} ${y + by}" class="f2-dr"/>`; }).join('');
    const nb = { cotes: [n, 'côté'], sommets: [n, 'sommet'], droits: [droits.length, 'angle droit'] }[vue];
    el.innerHTML = `<div class="actions">${choixBtns('f', Object.entries(FIG).map(([k, v]) => [k, v[0]]), f)}</div>
<div class="m-centre"><svg class="figure-g" viewBox="0 0 160 140" width="160" role="img" aria-label="${nom}">${s}</svg></div>
<div class="actions">${choixBtns('v', [['cotes', 'Les côtés'], ['sommets', 'Les sommets'], ['droits', 'Les angles droits']], vue)}</div>
<p class="m-msg" aria-live="polite">${nb[0] ? `${nom} a ${nb[0]} ${nb[1]}${nb[0] > 1 ? 's' : ''}` : `${nom} n'a aucun ${nb[1]}`}.</p>
<p class="bulle">Un <b>côté</b> est un trait droit du bord. Un <b>sommet</b> est un coin. Un <b>angle droit</b> est un coin bien carré, comme le coin d'une feuille.</p>`;
  };
  clics(el, (d) => { if (d.f) f = d.f; if (d.v) vue = d.v; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 13. le cube et la boite qui tournent
export function solides2(el) {
  const DIM = { cube: ['Le cube', 2, 2, 2], pave: ['La boite (le pavé)', 3, 1.4, 2] };
  let s = 'cube', angle = 30, vue = 'faces';
  const afficher = () => {
    const [nom, L, h, l] = DIM[s], a = (angle * Math.PI) / 180, t = (22 * Math.PI) / 180, k = 34;
    const V = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) V.push([(x * L) / 2, (y * h) / 2, (z * l) / 2]);
    const rot = ([x, y, z]) => { const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = -x * Math.sin(a) + z * Math.cos(a); return [x1, y * Math.cos(t) - z1 * Math.sin(t), y * Math.sin(t) + z1 * Math.cos(t)]; };
    const R = V.map(rot), P = R.map(([x, y]) => [100 + x * k, 85 - y * k]);
    const idx = (x, y, z) => ((x + 1) / 2) * 4 + ((y + 1) / 2) * 2 + (z + 1) / 2;
    // Faces : [sommets dans l'ordre, normale]
    const F = [[[-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1], [-1, 0, 0]], [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1], [1, 0, 0]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], [0, -1, 0]], [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1], [0, 1, 0]], [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [0, 0, -1]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], [0, 0, 1]]];
    const vis = F.map((f) => rot(f[4])[2] > 0.01);
    const sommetVu = V.map((_, i) => F.some((f, j) => vis[j] && f.slice(0, 4).some((p) => idx(...p) === i)));
    const A = [];
    for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const d = V[i].map((v, c) => v !== V[j][c]).filter(Boolean).length; if (d === 1) A.push([i, j]); }
    const g = F.map((f, j) => (vis[j] ? `<path d="M${f.slice(0, 4).map((p) => P[idx(...p)].map((v) => v.toFixed(1)).join(' ')).join(' L')} Z" class="so-f${vue === 'faces' ? ' on' : ''}"/>` : '')).join('')
      + A.map(([i, j]) => { const vu = F.some((f, m) => vis[m] && [i, j].every((q) => f.slice(0, 4).some((p) => idx(...p) === q))); return `<line x1="${P[i][0].toFixed(1)}" y1="${P[i][1].toFixed(1)}" x2="${P[j][0].toFixed(1)}" y2="${P[j][1].toFixed(1)}" class="so-a${vu ? '' : ' cache'}${vue === 'aretes' ? ' on' : ''}"/>`; }).join('')
      + (vue === 'sommets' ? P.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="6" class="so-s${sommetVu[i] ? '' : ' cache'}"/>`).join('') : '');
    const vus = { faces: vis.filter(Boolean).length, aretes: A.filter(([i, j]) => F.some((f, m) => vis[m] && [i, j].every((q) => f.slice(0, 4).some((p) => idx(...p) === q)))).length, sommets: sommetVu.filter(Boolean).length }[vue];
    const tot = { faces: [6, 'faces'], aretes: [12, 'arêtes'], sommets: [8, 'sommets'] }[vue];
    el.innerHTML = `<div class="actions">${choixBtns('s', [['cube', 'Le cube'], ['pave', 'La boite']], s)}</div>
<div class="m-centre"><svg class="solide2" viewBox="0 0 200 170" width="200" role="img" aria-label="${nom}">${g}</svg></div>
<div class="actions">${btn('data-r="-30"', '↶ Tourner')}${btn('data-r="30"', 'Tourner ↷')}</div>
<div class="actions">${choixBtns('v', [['faces', 'Les faces'], ['aretes', 'Les arêtes'], ['sommets', 'Les sommets']], vue)}</div>
<p class="m-msg" aria-live="polite">On en voit ${vus}. ${nom} a ${tot[0]} ${tot[1]} en tout${vue === 'faces' ? ' : les autres sont cachées' : ''}.</p>
<p class="bulle">Une <b>face</b> est une surface plate, une <b>arête</b> est un bord où deux faces se touchent, un <b>sommet</b> est une pointe. Les traits pointillés sont cachés derrière.</p>`;
  };
  clics(el, (d) => { if (d.s) s = d.s; if (d.v) vue = d.v; if (d.r) angle = (angle + Number(d.r) + 360) % 360; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 14. le pliage : axe de symétrie
export function pliage(el) {
  const CAS = [['coeur', 'v'], ['rectangle', 'v'], ['rectangle', 'x'], ['triangle', 'v'], ['triangle', 'h'], ['maison', 'v'], ['carre', 'h'], ['fleche', 'h'], ['drapeau', 'v']];
  let i = 0, plie = false;
  const afficher = () => {
    const [f, a] = CAS[i], d = AXES_S[f][a], vert = a === 'v' || a === 'x', m = d.match(/M(\d+) (\d+)/), pos = Number(vert ? m[1] : m[2]);
    const ok = AXE_OK[f].includes(a);
    // La moitié droite (ou du bas) se replie sur l'autre : symétrie par rapport au trait.
    const garde = vert ? `<rect x="-40" y="-10" width="${pos + 40}" height="160"/>` : `<rect x="-40" y="-10" width="240" height="${pos + 10}"/>`;
    const replie = vert ? `<rect x="${pos}" y="-10" width="${200 - pos}" height="160"/>` : `<rect x="-40" y="${pos}" width="240" height="${150 - pos}"/>`;
    const miroir = vert ? `translate(${2 * pos} 0) scale(-1 1)` : `translate(0 ${2 * pos}) scale(1 -1)`;
    const s = plie
      ? `<clipPath id="pl-g">${garde}</clipPath><clipPath id="pl-r">${replie}</clipPath><g clip-path="url(#pl-g)" class="pl-f">${FORMES_S[f]}</g><g transform="${miroir}"><g clip-path="url(#pl-r)" class="pl-r">${FORMES_S[f]}</g></g><path d="${d}" class="axe-s"/>`
      : `<g class="pl-f">${FORMES_S[f]}</g><path d="${d}" class="axe-s"/>`;
    el.innerHTML = `<div class="m-centre"><svg class="figure-g" viewBox="-40 -10 240 160" width="240" role="img" aria-label="Une figure et un trait de pliage">${s}</svg></div>
<p class="m-msg" aria-live="polite">${!plie ? 'Plie la figure le long du trait rouge.' : ok ? 'Les deux moitiés se superposent exactement : le trait est un axe de symétrie.' : 'Les deux moitiés ne se superposent pas : ce trait n\'est pas un axe de symétrie.'}</p>
<div class="actions">${btn('data-a="plier"', plie ? 'Déplier' : 'Plier')}${btn('data-a="autre"', '🎲 Une autre figure')}</div>
<p class="bulle">La partie pliée (en rouge) tombe sur l'autre moitié. Si elle la recouvre exactement, sans dépasser, c'est un <b>axe de symétrie</b>.</p>`;
  };
  clics(el, (d) => { if (d.a === 'plier') plie = !plie; if (d.a === 'autre') { i = (i + 1) % CAS.length; plie = false; } afficher(); });
  afficher();
}

// ------------------------------------------------------------ 15. trier : l'ensemble « rouge », puis le tableau
export function trier2(el) {
  const FORMES = ['carre', 'disque', 'triangle'], COUL = ['rouge', 'bleu', 'jaune'], NOMF = { carre: 'carré', disque: 'disque', triangle: 'triangle' };
  const tous = [];
  for (const forme of FORMES) for (const couleur of COUL) tous.push({ forme, couleur, grand: true });
  const liste = [tous[0], tous[4], tous[8], tous[3], tous[7], tous[2]]; // 6 jetons, 2 rouges
  let k = 0, etape = 'ensemble', msg = '';
  const dans = [], dehors = [], tab = FORMES.map(() => COUL.map(() => ''));
  const afficher = () => {
    const j = liste[k];
    const ens = `<span class="ensembles"><span class="ensemble"><b>rouge</b><span>${dans.map(jeton).join('') || '&nbsp;'}</span></span><span class="dehors2"><b>en dehors</b><span>${dehors.map(jeton).join('') || '&nbsp;'}</span></span></span>`;
    const tableau = tableau2(FORMES.map((f) => NOMF[f]), COUL, FORMES.map((f, a) => COUL.map((c, b) => (etape === 'tableau' && k < liste.length ? `<button type="button" class="m-case" data-t="${a * 3 + b}">${tab[a][b] || '&nbsp;'}</button>` : tab[a][b] || '&nbsp;'))));
    const fini = k >= liste.length;
    el.innerHTML = `${etape === 'ensemble' ? ens : tableau}
<p class="m-q">${fini ? (etape === 'ensemble' ? 'Tous les jetons sont rangés !' : 'Le tableau est rempli !') : `Range ce jeton : ${jeton(j)}`}</p>
<div class="actions">${etape === 'ensemble' && !fini ? `${btn('data-e="1"', 'Dans « rouge »')}${btn('data-e="0"', 'En dehors')}` : ''}${etape === 'ensemble' && fini ? btn('data-a="tableau"', 'Maintenant, le tableau →') : ''}${btn('data-a="recommencer"', 'Recommencer')}</div>
<p class="m-msg" aria-live="polite">${msg || (etape === 'tableau' && !fini ? 'Touche la case de sa ligne (la forme) et de sa colonne (la couleur).' : 'Le critère : « Est-il rouge ? »')}</p>`;
  };
  clics(el, (d) => {
    const j = liste[k];
    if (d.e !== undefined && j) { const rouge = j.couleur === 'rouge'; if ((d.e === '1') === rouge) { (rouge ? dans : dehors).push(j); k += 1; msg = ''; } else msg = `Regarde sa couleur : il est ${j.couleur}${rouge ? ', il va dans « rouge »' : ', il ne va pas dans « rouge »'}.`; }
    if (d.t !== undefined && j) { const a = Math.floor(d.t / 3), b = d.t % 3; if (FORMES[a] === j.forme && COUL[b] === j.couleur) { tab[a][b] = jeton(j); k += 1; msg = ''; } else msg = `Pas tout à fait : c'est un ${NOMF[j.forme]} ${j.couleur}. Ligne « ${NOMF[j.forme]} », colonne « ${j.couleur} ».`; }
    if (d.a === 'tableau') { etape = 'tableau'; k = 0; msg = ''; }
    if (d.a === 'recommencer') { etape = 'ensemble'; k = 0; msg = ''; dans.length = 0; dehors.length = 0; tab.forEach((l) => l.fill('')); }
    afficher();
  });
  afficher();
}
