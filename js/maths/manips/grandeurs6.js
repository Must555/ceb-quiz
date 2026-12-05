// Manipulations « Grandeurs et mesures » de 6e primaire (« Je découvre ») : le terrain qui grandit (are, hectare) ;
// le cube de 1 dm³ rempli de cm³ ; l'abaque des longueurs, aires et volumes ; l'horaire d'une excursion ; le triangle
// (moitié du rectangle, sommet qui glisse) ; le losange et le trapèze ; le pavé en cubes ; la ficelle de 24 cm ; le carré
// de 100 et les pourcentages ; les barres de fractions ; les pizzas (1/2 + 1/4) ; la carte et son échelle ; la recette.
// Chaque fichier js/maths/manips/<nom>.js en réexporte une sous le nom monter(el, options).
import { U6, nombreEn6, hm, duree, euros, pgcd } from '../notions/p6/grandeurs6.js';
import { triangle as dessinTriangle } from '../notions/p6/aire-triangle.js';
import { carre100 as dessinCarre100, cubes as dessinCubes } from '../dessins-p5.js';
import { barreFraction, disqueFraction } from '../dessins-p4.js';
import { espacer } from '../lettres.js';
import { fmt } from '../outils.js';

const borne = (x, a, b) => Math.max(a, Math.min(b, x));
function clics(el, f) { el.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b && el.contains(b) && !b.disabled) f(b.dataset, b); }); }
const btn = (attrs, txt, label = '') => `<button type="button" class="btn-l" ${attrs}${label ? ` aria-label="${label}"` : ''}>${txt}</button>`;
const reglage = (cle, etiquette) => `<span class="m-reglage">${btn(`data-c="${cle}" data-d="-1"`, '−', `${etiquette} : moins`)}${btn(`data-c="${cle}" data-d="1"`, '+', `${etiquette} : plus`)}</span>`;
const choixBtns = (cle, liste, actuel) => liste.map(([v, t]) => btn(`data-${cle}="${v}" aria-pressed="${String(v) === String(actuel)}"`, t)).join('');
const e = (n) => espacer(n);
const svg = (W, H, s, label) => `<svg class="g4" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="${label}">${s}</svg>`;

// ------------------------------------------------------------ 1. le terrain : are et hectare
export function terrain6(el) {
  let c = 10; // côté en m (10 à 100)
  const afficher = () => {
    const n = c / 10, k = 220 / 100, cote = c * k; // 100 m = 220 px
    let s = `<rect x="20" y="10" width="${cote}" height="${cote}" class="g4-fig"/>`;
    for (let i = 1; i < n; i++) s += `<line x1="${20 + i * 10 * k}" y1="10" x2="${20 + i * 10 * k}" y2="${10 + cote}" class="g4-gris"/><line x1="20" y1="${10 + i * 10 * k}" x2="${20 + cote}" y2="${10 + i * 10 * k}" class="g4-gris"/>`;
    s += `<rect x="20" y="10" width="${10 * k}" height="${10 * k}" class="m-orange"/><text x="${20 + cote / 2}" y="${cote + 30}" class="g4-lettre" text-anchor="middle">${c} m</text>`;
    const m2 = c * c, a = m2 / 100;
    el.innerHTML = `<div class="m-centre">${svg(Math.max(120, cote + 40), cote + 40, s, `Un terrain carré de ${c} m de côté`)}</div>
<p class="m-nb" aria-live="polite">${c} m × ${c} m = ${e(m2)} m² = ${e(a)} a${c === 100 ? ' = <b>1 ha</b>' : ''}</p>
<div class="actions"><span>Côté : ${btn('data-c="-1"', '− 10 m')}${btn('data-c="1"', '+ 10 m')}</span>${btn('data-c="0"', '100 m d\'un coup')}</div>
<p class="bulle">Le petit carré orange de 10 m sur 10 m, c'est <b>1 are</b> (100 m²). ${c === 100 ? 'Le grand carré de 100 m de côté contient 100 ares : c\'est <b>1 hectare</b> (10 000 m²).' : `Ici, il y a ${n} × ${n} = ${a} petit${a > 1 ? 's' : ''} carré${a > 1 ? 's' : ''} : ${a} are${a > 1 ? 's' : ''}. Continue jusqu'à 100 m de côté.`} Et 1 centiare = 1 m².</p>`;
  };
  clics(el, (d) => { if (d.c !== undefined) { c = d.c === '0' ? 100 : borne(c + 10 * Number(d.c), 10, 100); afficher(); } });
  afficher();
}

// ------------------------------------------------------------ 2. remplir 1 dm³ avec des cm³
export function litre6(el) {
  let r = 1; // rangées de 10 petits cubes posées (0 à 100)
  const afficher = () => {
    const couches = Math.floor(r / 10), reste = r % 10, u = 16, a = 10 * u, p = 0.5 * u, x0 = 20, y0 = 20 + 10 * p; // u : 1 cm ; profondeur oblique
    const P = (x, y, z) => [x0 + x * u + z * p, y0 + a - y * u - z * p]; // x : longueur, y : hauteur, z : profondeur
    const bloc = (h0, h1, z1, cls) => { // pavé de 10 × (h1 − h0) × z1
      const f = (pts) => `<path d="M${pts.map((q) => q.join(' ')).join(' L')} Z" class="${cls}"/>`;
      return f([P(0, h0, 0), P(10, h0, 0), P(10, h1, 0), P(0, h1, 0)]) + f([P(0, h1, 0), P(10, h1, 0), P(10, h1, z1), P(0, h1, z1)]) + f([P(10, h0, 0), P(10, h0, z1), P(10, h1, z1), P(10, h1, 0)]);
    };
    let s = '';
    if (couches) s += bloc(0, couches, 10, 'm-bleu');
    if (reste) s += bloc(couches, couches + 1, reste, 'm-orange'); // la couche entamée, posée sur les couches pleines
    s += `<path d="M${P(0, 0, 0)} L${P(10, 0, 0)} L${P(10, 0, 10)} L${P(10, 10, 10)} L${P(0, 10, 10)} L${P(0, 10, 0)} Z M${P(0, 10, 0)} L${P(10, 10, 0)} L${P(10, 0, 0)} M${P(10, 10, 0)} L${P(10, 10, 10)}" class="g4-fig vide" stroke-dasharray="5 4"/>`;
    s += `<text x="${x0 + a / 2}" y="${y0 + a + 20}" class="g4-lettre" text-anchor="middle">10 cm</text>`;
    const v = r * 10;
    el.innerHTML = `<div class="m-centre">${svg(260, 290, s, 'Un cube de 10 cm de côté qui se remplit de petits cubes')}</div>
<p class="m-nb" aria-live="polite">${e(v)} cm³${v === 1000 ? ' = <b>1 dm³ = 1 litre</b>' : `${[couches ? `${couches} couche${couches > 1 ? 's' : ''}` : '', reste ? `${reste} rangée${reste > 1 ? 's' : ''}` : ''].filter(Boolean).join(' et ').replace(/^(.)/, ' : $1')}`}</p>
<div class="actions">${btn('data-a="rangee"', '+ 1 rangée (10 cm³)')}${btn('data-a="couche"', '+ 1 couche (100 cm³)')}${btn('data-a="vider"', 'Vider')}</div>
<p class="bulle">Une rangée : 10 petits cubes de 1 cm³. Une couche : 10 rangées = 100 cm³. Le grand cube : 10 couches = <b>1 000 cm³ = 1 dm³</b>. Rempli d'eau, il contient 1 litre.</p>`;
  };
  clics(el, (d) => { if (d.a === 'rangee') r = Math.min(100, r + 1); if (d.a === 'couche') r = Math.min(100, r + 10); if (d.a === 'vider') r = 0; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 3. l'abaque : 1, 2 ou 3 colonnes par unité
export function abaque6(el) {
  const G = {
    longueur: { unites: ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'], col: 1, mesures: [[3250, 'm'], [45, 'cm'], [1200000, 'km']] },
    aire: { unites: ['hm²', 'dam²', 'm²', 'dm²', 'cm²', 'mm²'], col: 2, mesures: [[3250000, 'm²'], [250000000000, 'ha'], [70000, 'dm²']] },
    volume: { unites: ['m³', 'dm³', 'cm³', 'mm³'], col: 3, mesures: [[3250000000, 'm³'], [2500000, 'dm³'], [750000, 'cm³']] },
  };
  const AGR = { 'hm²': 'ha', 'dam²': 'a', 'm²': 'ca' };
  let g = 'aire', i = 0, u = 'm²';
  const afficher = () => {
    const { unites, col, mesures } = G[g], [v] = mesures[i], E = U6[g], k = E[u];
    let bas = k; for (let j = 0; j < k; j++) if (Math.floor(v / 10 ** j) % 10) { bas = j; break; } // plus petit rang à montrer
    const haut = Math.max(k, String(v).length - 1);
    const rangs = unites.flatMap((x) => Array.from({ length: col }, (_, j) => E[x] + col - 1 - j));
    const tete = unites.map((x) => `<th colspan="${col}" class="${x === u || AGR[x] === u ? 'vise' : ''}">${x}${g === 'aire' && AGR[x] ? `<br><small>${AGR[x]}</small>` : ''}</th>`).join('');
    const cases = rangs.map((p) => `<td class="${p >= k && p < k + col ? 'vise' : ''}">${p <= haut && p >= bas ? Math.floor(v / 10 ** p) % 10 : ''}${p === k && k > 0 ? '<b class="virgule">,</b>' : ''}</td>`).join('');
    const egal = unites.filter((x) => { const t = nombreEn6(v, x); return (t.split(',')[1] ?? '').length <= 3 && t.replace(/\D/g, '').length <= 10; }).map((x) => `${nombreEn6(v, x)} ${x}`).join(' = ');
    el.innerHTML = `<div class="actions" role="group" aria-label="Grandeur">${choixBtns('g', [['longueur', 'Longueur'], ['aire', 'Aire'], ['volume', 'Volume']], g)}</div>
<div class="m-defile"><table class="abaque${col > 1 ? ' serre' : ''}"><tr>${tete}</tr><tr>${cases}</tr></table></div>
<p class="m-nb" aria-live="polite">${nombreEn6(v, u)} ${u}</p>
<div class="actions"><span class="ab-unites">${(g === 'aire' ? [...unites, 'ha', 'a', 'ca'] : unites).map((x) => btn(`data-u="${x}" aria-pressed="${x === u}"${(nombreEn6(v, x).split(',')[1] ?? '').length > 3 ? ' disabled' : ''}`, x)).join('')}</span>${btn('data-a="autre"', 'Une autre mesure')}</div>
<p class="bulle">${{ longueur: '<b>1 colonne</b> par unité : d\'une unité à l\'autre, × 10.', aire: '<b>2 colonnes</b> par unité : d\'une unité à l\'autre, × 100. Sous hm², dam² et m², on lit aussi ha, a et ca.', volume: '<b>3 colonnes</b> par unité : d\'une unité à l\'autre, × 1 000.' }[g]} ${egal}</p>`;
  };
  clics(el, (d) => {
    if (d.g) { g = d.g; i = 0; u = G[g].mesures[0][1]; }
    if (d.u) u = d.u;
    if (d.a) { i = (i + 1) % 3; u = G[g].mesures[i][1]; }
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ 4. l'horaire d'une excursion
export function horaire6(el) {
  const ACT = [['Trajet en car', 75, 'm-bleu'], ['Visite du château', 90, 'm-orange'], ['Pique-nique', 45, 'm-bleu'], ['Jeux dans le parc', 50, 'm-orange'], ['Retour en car', 75, 'm-bleu']];
  let depart = 8 * 60 + 30; const pris = new Set([0, 1, 2, 4]);
  const afficher = () => {
    let t = depart; const lignes = [], k = 0.55, total = [...pris].reduce((a, j) => a + ACT[j][1], 0);
    let s = '', x = 10;
    ACT.forEach(([nom, d, cls], j) => { if (!pris.has(j)) return; lignes.push(`<li>${hm(t)} → ${hm(t + d)} : ${nom} (${duree(d)})</li>`); s += `<rect x="${x}" y="10" width="${d * k}" height="34" class="${cls}"/><text x="${x + (d * k) / 2}" y="32" class="g4-lettre" text-anchor="middle">${j + 1}</text>`; x += d * k; t += d; });
    s += `<text x="10" y="62" class="g4-lettre">${hm(depart)}</text><text x="${x}" y="62" class="g4-lettre" text-anchor="end">${hm(t)}</text>`;
    el.innerHTML = `<div class="m-centre m-defile">${svg(Math.max(240, x + 14), 70, s, 'La ligne du temps de la journée')}</div>
<ol>${lignes.join('')}</ol>
<p class="m-nb" aria-live="polite">${hm(depart)} + ${duree(total)} = <b>${hm(t)}</b></p>
<div class="actions" role="group" aria-label="Activités">${ACT.map(([nom], j) => btn(`data-j="${j}" aria-pressed="${pris.has(j)}"`, `${j + 1}. ${nom}`)).join('')}</div>
<div class="actions"><span>Départ : ${btn('data-t="-15"', '− 15 min')}${btn('data-t="15"', '+ 15 min')}</span></div>
<p class="bulle">Chaque activité commence quand la précédente finit. ${depart % 60 ? `Pour ajouter une durée, je passe par l'heure pile : ${hm(depart)} + ${60 - (depart % 60)} min = ${hm(depart + 60 - (depart % 60))}.` : 'Pour ajouter une durée, j\'ajoute d\'abord les heures, puis les minutes.'}</p>`;
  };
  clics(el, (d) => { if (d.j !== undefined) { const j = Number(d.j); if (pris.has(j)) pris.delete(j); else pris.add(j); } if (d.t) depart = borne(depart + Number(d.t), 7 * 60, 11 * 60); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 5. le triangle : moitié du rectangle ; sommet qui glisse
export function triangleAire6(el) {
  let mode = 'coupe', b = 6, h = 4, x = 2;
  const afficher = () => {
    let fig;
    if (mode === 'coupe') {
      const k = 26, W = b * k, H = h * k;
      let s = `<rect x="20" y="10" width="${W}" height="${H}" class="g4-fig vide"/>`;
      for (let i = 1; i < b; i++) s += `<line x1="${20 + i * k}" y1="10" x2="${20 + i * k}" y2="${10 + H}" class="g4-gris"/>`;
      for (let j = 1; j < h; j++) s += `<line x1="20" y1="${10 + j * k}" x2="${20 + W}" y2="${10 + j * k}" class="g4-gris"/>`;
      s += `<path d="M20 ${10 + H} L${20 + W} ${10 + H} L${20 + W} 10 Z" class="m-orange" opacity=".85"/><path d="M20 ${10 + H} L20 10 L${20 + W} 10 Z" class="m-bleu" opacity=".85"/>`;
      s += `<text x="${20 + W / 2}" y="${H + 30}" class="g4-lettre" text-anchor="middle">${b} cm</text><text x="${W + 26}" y="${10 + H / 2}" class="g4-lettre">${h} cm</text>`;
      fig = svg(W + 70, H + 40, s, `Un rectangle de ${b} cm sur ${h} cm coupé par sa diagonale`);
    } else fig = dessinTriangle(b, h, x);
    const A = (b * h) / 2;
    el.innerHTML = `<div class="actions" role="group" aria-label="Étape">${choixBtns('m', [['coupe', '1. Couper le rectangle'], ['glisse', '2. Déplacer le sommet']], mode)}</div>
<div class="m-centre">${fig}</div>
<p class="m-nb" aria-live="polite">${mode === 'coupe' ? `Rectangle : ${b} × ${h} = ${b * h} cm² ; chaque triangle : ${b * h} : 2 = <b>${fmt(A * 10, 1).replace(/,0$/, '')} cm²</b>` : `Base ${b} cm, hauteur ${h} cm : aire = (${b} × ${h}) : 2 = <b>${fmt(A * 10, 1).replace(/,0$/, '')} cm²</b>`}</p>
<div class="actions">${mode === 'glisse' ? `<span>Sommet : ${btn('data-x="-1"', '← gauche')}${btn('data-x="1"', 'droite →')}</span>` : ''}<span>Base : ${reglage('b', 'Base')}</span><span>Hauteur : ${reglage('h', 'Hauteur')}</span></div>
<p class="bulle">${mode === 'coupe' ? 'La diagonale coupe le rectangle en deux triangles pareils : chacun est la <b>moitié</b> du rectangle.' : 'Le sommet glisse sur une ligne parallèle à la base : la base et la hauteur ne changent pas, donc <b>l\'aire non plus</b>. La hauteur descend tout droit, à angle droit, sur la base (ou sur la base allongée en pointillés), jamais le long d\'un côté penché.'}</p>`;
  };
  clics(el, (d) => {
    if (d.m) mode = d.m;
    if (d.x) x = borne(x + Number(d.x), -2, b + 2);
    if (d.c === 'b') { b = borne(b + Number(d.d), 3, 8); x = Math.min(x, b + 2); }
    if (d.c === 'h') h = borne(h + Number(d.d), 2, 6);
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ 6. le losange dans son rectangle ; deux trapèzes
export function losangeTrapeze6(el) {
  let mode = 'losange', montrer = false; const D = 8, d = 5, B = 7, bb = 3, h = 4, dec = 2;
  const afficher = () => {
    const k = 24; let s, texte, bulle;
    if (mode === 'losange') {
      const W = D * k, H = d * k, x0 = 20, y0 = 10, cx = x0 + W / 2, cy = y0 + H / 2;
      s = `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" class="g4-fig vide"/>`;
      if (montrer) s += [[x0, y0, cx, y0, x0, cy], [cx, y0, x0 + W, y0, x0 + W, cy], [x0 + W, cy, x0 + W, y0 + H, cx, y0 + H], [cx, y0 + H, x0, y0 + H, x0, cy]].map((p) => `<path d="M${p[0]} ${p[1]} L${p[2]} ${p[3]} L${p[4]} ${p[5]} Z" class="m-gris"/>`).join('');
      s += `<path d="M${x0} ${cy} L${cx} ${y0} L${x0 + W} ${cy} L${cx} ${y0 + H} Z" class="m-orange"/><line x1="${x0}" y1="${cy}" x2="${x0 + W}" y2="${cy}" class="g4-pointille"/><line x1="${cx}" y1="${y0}" x2="${cx}" y2="${y0 + H}" class="g4-pointille"/>`;
      s += `<text x="${x0 + W / 2}" y="${y0 + H + 20}" class="g4-lettre" text-anchor="middle">${D} cm</text><text x="${x0 + W + 6}" y="${cy + 5}" class="g4-lettre">${d} cm</text>`;
      s = svg(W + 80, H + 34, s, `Un losange de diagonales ${D} cm et ${d} cm dans un rectangle`);
      texte = `Rectangle : ${D} × ${d} = ${D * d} cm² ; losange : (${D} × ${d}) : 2 = <b>${(D * d) / 2} cm²</b>`;
      bulle = montrer ? 'Les 4 triangles gris du rectangle sont pareils aux 4 triangles du losange : le losange remplit <b>la moitié</b> du rectangle.' : 'Le rectangle a pour côtés les deux diagonales du losange. Montre les coins pour comparer.';
    } else {
      const H = h * k, x0 = 20, y0 = 10, Y = y0 + H, X = (t) => x0 + t * k;
      s = `<path d="M${X(0)} ${Y} L${X(B)} ${Y} L${X(dec + bb)} ${y0} L${X(dec)} ${y0} Z" class="m-orange"/>`;
      if (montrer) s += `<path d="M${X(B)} ${Y} L${X(B + bb)} ${Y} L${X(dec + bb + B)} ${y0} L${X(dec + bb)} ${y0} Z" class="m-bleu"/><text x="${X((B + bb) / 2)}" y="${Y + 20}" class="g4-lettre" text-anchor="middle">${B} + ${bb} = ${B + bb} cm</text>`;
      else s += `<text x="${X(B / 2)}" y="${Y + 20}" class="g4-lettre" text-anchor="middle">${B} cm</text><text x="${X(dec + bb / 2)}" y="${y0 - 4 + 0}" class="g4-lettre" text-anchor="middle" dy="-2">${bb} cm</text>`;
      s += `<line x1="${X(dec + 0.5)}" y1="${y0}" x2="${X(dec + 0.5)}" y2="${Y}" class="g4-pointille"/><text x="${X(dec + 0.5) + 5}" y="${(y0 + Y) / 2 + 5}" class="g4-lettre">${h} cm</text>`;
      s = `<svg class="g4" viewBox="0 -16 ${X(B + bb + dec) + 20} ${H + 50}" width="${X(B + bb + dec) + 20}" role="img" aria-label="Un trapèze et sa copie tournée d'un demi-tour">${s}</svg>`;
      texte = montrer ? `Parallélogramme : (${B} + ${bb}) × ${h} = ${(B + bb) * h} cm² ; un trapèze : ${(B + bb) * h} : 2 = <b>${((B + bb) * h) / 2} cm²</b>` : `Trapèze : grande base ${B} cm, petite base ${bb} cm, hauteur ${h} cm`;
      bulle = montrer ? 'Deux trapèzes pareils, l\'un tourné d\'un demi-tour, forment un parallélogramme de base « grande base + petite base ». Un trapèze en est <b>la moitié</b>.' : 'Colle à droite une copie du trapèze, tournée d\'un demi-tour.';
    }
    el.innerHTML = `<div class="actions" role="group" aria-label="Figure">${choixBtns('m', [['losange', 'Le losange'], ['trapeze', 'Le trapèze']], mode)}</div>
<div class="m-centre">${s}</div><p class="m-nb" aria-live="polite">${texte}</p>
<div class="actions">${btn('data-a="montrer"', mode === 'losange' ? (montrer ? 'Cacher les coins' : 'Montrer les 4 coins') : (montrer ? 'Retirer la copie' : 'Coller la copie tournée'))}</div>
<p class="bulle">${bulle}</p>`;
  };
  clics(el, (x) => { if (x.m) { mode = x.m; montrer = false; } if (x.a) montrer = !montrer; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 7. le pavé en cubes de 1 cm³
export function pave6(el) {
  let L = 4, l = 3, h = 2;
  const afficher = () => {
    const liste = [];
    for (let y = 0; y < h; y++) for (let z = 0; z < l; z++) for (let x = 0; x < L; x++) liste.push([x, y, z]);
    el.innerHTML = `<div class="m-centre">${dessinCubes(liste, { c: 28 })}</div>
<p class="m-nb" aria-live="polite">${L} × ${l} × ${h} = <b>${L * l * h} cm³</b></p>
<div class="actions"><span>Longueur : ${reglage('L', 'Longueur')}</span><span>Largeur : ${reglage('l', 'Largeur')}</span><span>Hauteur : ${reglage('h', 'Hauteur')}</span></div>
<p class="bulle">Une couche : ${L} × ${l} = ${L * l} cubes. ${h} couche${h > 1 ? 's' : ''} : ${L * l} × ${h} = ${L * l * h} cubes de 1 cm³. Volume = longueur × largeur × hauteur.${L === l && l === h ? ` C'est un cube : ${L} × ${L} × ${L}.` : ''}</p>`;
  };
  clics(el, (d) => { if (d.c === 'L') L = borne(L + Number(d.d), 1, 6); if (d.c === 'l') l = borne(l + Number(d.d), 1, 5); if (d.c === 'h') h = borne(h + Number(d.d), 1, 5); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 8. la ficelle de 24 cm
export function ficelle6(el) {
  let L = 9;
  const afficher = () => {
    const l = 12 - L, k = 18;
    let s = `<rect x="20" y="10" width="${L * k}" height="${l * k}" class="g4-fig"/>`;
    for (let i = 1; i < L; i++) s += `<line x1="${20 + i * k}" y1="10" x2="${20 + i * k}" y2="${10 + l * k}" class="g4-gris"/>`;
    for (let j = 1; j < l; j++) s += `<line x1="20" y1="${10 + j * k}" x2="${20 + L * k}" y2="${10 + j * k}" class="g4-gris"/>`;
    s += `<rect x="20" y="10" width="${L * k}" height="${l * k}" fill="none" class="g4-rouge"/><text x="${20 + (L * k) / 2}" y="${l * k + 30}" class="g4-lettre" text-anchor="middle">${L} cm</text><text x="${L * k + 26}" y="${10 + (l * k) / 2 + 5}" class="g4-lettre">${l} cm</text>`;
    const tous = Array.from({ length: 11 }, (_, i) => [i + 1, 11 - i]).filter(([a, b]) => a >= b);
    el.innerHTML = `<div class="m-centre">${svg(260, 250, s, `Un rectangle de ${L} cm sur ${l} cm fait avec une ficelle de 24 cm`)}</div>
<p class="m-nb" aria-live="polite">Périmètre : (${L} + ${l}) × 2 = 24 cm ; aire : ${L} × ${l} = <b>${L * l} cm²</b></p>
<div class="actions"><span>Longueur : ${reglage('L', 'Longueur')}</span></div>
<p class="m-q">${tous.map(([a, b]) => `${a} × ${b} = ${a * b} cm²`).join(' ; ')}</p>
<p class="bulle">${L === 6 ? 'C\'est un <b>carré</b> : avec le même périmètre, c\'est lui qui a la plus grande aire.' : 'La ficelle fait toujours 24 cm, mais l\'aire change. Plus le rectangle est allongé, plus son aire est petite.'}</p>`;
  };
  clics(el, (d) => { if (d.c) { L = borne(L + Number(d.d), 1, 11); afficher(); } });
  afficher();
}

// ------------------------------------------------------------ 9. le carré de 100 : %, fraction, décimal ; un prix
export function pourcent6(el) {
  const pris = new Set(Array.from({ length: 25 }, (_, i) => i));
  let prix = 4000; // centimes
  const afficher = () => {
    const k = pris.size, g = pgcd(k, 100) || 1, dec = k === 100 ? '1' : k ? `0,${String(k).padStart(2, '0')}`.replace(/0$/, '') : '0';
    el.innerHTML = `<div class="m-centre m-c100">${dessinCarre100(0, { taille: 24, cases: [...pris] })}</div>
<p class="m-nb" aria-live="polite"><b>${k} %</b> = ${k}/100${g > 1 && k ? ` = ${k / g}/${100 / g}` : ''} = ${dec}</p>
<div class="actions">${[10, 20, 25, 50, 75].map((x) => btn(`data-k="${x}"`, `${x} %`)).join('')}${btn('data-k="0"', 'Effacer')}</div>
<p class="m-q">Prix : <b class="m-prix">${euros(prix)}</b> ${reglage('p', 'Prix')}</p>
<p class="m-nb">${k} % de ${euros(prix)} = ${k} × (${euros(prix).replace(/\s€$/, '')} : 100) = <b>${euros((prix * k) / 100)}</b></p>
<p class="bulle">Touche les cases pour les colorier. 10 % = 1/10 : je divise par 10. 25 % = 1/4 : je divise par 4. 50 % = 1/2 : la moitié.</p>`;
    el.querySelector('svg').addEventListener('click', (ev) => { const i = ev.target.dataset?.i; if (i === undefined) return; const n = Number(i); if (pris.has(n)) pris.delete(n); else pris.add(n); afficher(); });
  };
  clics(el, (d) => { if (d.k !== undefined) { pris.clear(); for (let i = 0; i < Number(d.k); i++) pris.add(i); } if (d.c) prix = borne(prix + Number(d.d) * 400, 400, 20000); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 10. les barres de fractions
export function barresFractions6(el) {
  const SERIES = { moitie: [[1, 2], [2, 4], [4, 8]], tiers: [[1, 3], [2, 6], [4, 12]], quarts: [[3, 4], [6, 8], [9, 12]], compare: [[2, 3], [2, 5]] };
  let s = 'moitie';
  const afficher = () => {
    const liste = SERIES[s], cmp = s === 'compare';
    el.innerHTML = `<div class="actions" role="group" aria-label="Fractions">${choixBtns('s', [['moitie', '1/2, 2/4, 4/8'], ['tiers', '1/3, 2/6, 4/12'], ['quarts', '3/4, 6/8, 9/12'], ['compare', '2/3 et 2/5']], s)}</div>
<div class="m-centre">${liste.map(([n, d]) => `<p class="m-ligne"><b>${n}/${d}</b> ${barreFraction(d, n, { larg: 240 })}</p>`).join('')}</div>
<p class="m-nb" aria-live="polite">${cmp ? '2/3 > 2/5' : liste.map(([n, d]) => `${n}/${d}`).join(' = ')}</p>
<p class="bulle">${cmp ? 'Autant de parts coloriées (2), mais les cinquièmes sont plus petits que les tiers : <b>2/3 est plus grand</b>. Même numérateur : la plus grande fraction a le plus petit dénominateur.' : `La partie coloriée a toujours la même longueur. Je multiplie le numérateur et le dénominateur par le même nombre : ${liste[0][0]}/${liste[0][1]} = (${liste[0][0]} × 2)/(${liste[0][1]} × 2) = ${liste[1][0]}/${liste[1][1]}.`}</p>`;
  };
  clics(el, (d) => { if (d.s) { s = d.s; afficher(); } });
  afficher();
}

// ------------------------------------------------------------ 11. les pizzas : 1/2 + 1/4
export function pizzaFractions6(el) {
  const SOMMES = [[[1, 2], [1, 4]], [[1, 2], [3, 8]], [[1, 4], [3, 8]], [[1, 3], [1, 6]]];
  let i = 0, coupe = false;
  const afficher = () => {
    const [[a, b], [c, d]] = SOMMES[i], m = d / b, n = a * m + c, g = pgcd(n, d);
    const premier = coupe ? disqueFraction(d, a * m) : disqueFraction(b, a);
    el.innerHTML = `<div class="actions" role="group" aria-label="Calcul">${SOMMES.map(([[p, q], [r, t]], j) => btn(`data-i="${j}" aria-pressed="${j === i}"`, `${p}/${q} + ${r}/${t}`)).join('')}</div>
<div class="m-centre m-deux"><div class="fig-ab"><b>${coupe ? `${a * m}/${d}` : `${a}/${b}`}</b>${premier}</div><span class="m-signe">+</span><div class="fig-ab"><b>${c}/${d}</b>${disqueFraction(d, c)}</div>${coupe ? `<span class="m-signe">=</span><div class="fig-ab"><b>${n}/${d}</b>${disqueFraction(d, n)}</div>` : ''}</div>
<p class="m-nb" aria-live="polite">${coupe ? `${a}/${b} + ${c}/${d} = ${a * m}/${d} + ${c}/${d} = <b>${n}/${d}</b>${g > 1 ? ` = ${n / g}/${d / g}` : ''}` : `${a}/${b} + ${c}/${d} = ?`}</p>
<div class="actions">${btn('data-a="couper"', coupe ? 'Recoller' : `✂️ Couper en ${{ 4: 'quarts', 6: 'sixièmes', 8: 'huitièmes' }[d]}`)}</div>
<p class="bulle">${coupe ? `Maintenant toutes les parts ont la même taille : je compte les ${{ 4: 'quarts', 6: 'sixièmes', 8: 'huitièmes' }[d]}. J'additionne les numérateurs, le dénominateur ne change pas.` : `Les parts n'ont pas la même taille : je ne peux pas les compter ensemble. Je coupe ${a}/${b} en parts plus petites : ${a}/${b} = ${a * m}/${d}.`}</p>`;
  };
  clics(el, (x) => { if (x.i !== undefined) { i = Number(x.i); coupe = false; } if (x.a) coupe = !coupe; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 12. la carte et la latte
export function carte6(el) {
  const VILLES = [['Montval', 30, 40], ['Pont-Rouge', 230, 40], ['Bois-le-Haut', 30, 160], ['Lac-Clair', 190, 160]]; // 1 cm = 40 px : trajets de 5, 3, 5 et 4 cm
  const TRAJETS = [[0, 1], [0, 2], [0, 3], [2, 3]];
  let t = 0, E = 100000;
  const afficher = () => {
    const [p, q] = TRAJETS[t], A = VILLES[p], B = VILLES[q], cm = Math.round(Math.hypot(B[1] - A[1], B[2] - A[2]) / 4) / 10, reel = cm * E; // mesuré au mm près, en cm
    let s = `<rect x="4" y="4" width="292" height="196" rx="8" class="m-gris"/>`;
    s += `<line x1="${A[1]}" y1="${A[2]}" x2="${B[1]}" y2="${B[2]}" class="g4-rouge"/>`;
    s += VILLES.map(([n, x, y]) => `<circle cx="${x}" cy="${y}" r="6" class="g4-pt"/><text x="${x}" y="${y + (y < 100 ? -12 : 24)}" class="g4-lettre" text-anchor="${x > 200 ? 'end' : 'start'}">${n}</text>`).join('');
    const ang = (Math.atan2(B[2] - A[2], B[1] - A[1]) * 180) / Math.PI, n = Math.ceil(cm);
    s += `<g transform="translate(${A[1]} ${A[2]}) rotate(${ang})"><rect x="-6" y="8" width="${n * 40 + 12}" height="22" rx="3" class="ech-latte"/>${Array.from({ length: n + 1 }, (_, j) => `<line x1="${j * 40}" y1="8" x2="${j * 40}" y2="16" class="ech-g"/><text x="${j * 40}" y="27" class="ech-n" text-anchor="middle">${j}</text>`).join('')}</g>`;
    const km = reel / 100000;
    el.innerHTML = `<div class="m-centre">${svg(300, 204, s, 'Une carte avec quatre villages et une latte')}</div>
<p class="m-nb" aria-live="polite">${A[0]} – ${B[0]} : ${fmt(cm * 10, 1).replace(/,0$/, '')} cm sur la carte × ${e(E)} = ${e(Math.round(reel))} cm = <b>${fmt(km * 10, 1).replace(/,0$/, '')} km</b></p>
<div class="actions" role="group" aria-label="Trajet">${TRAJETS.map(([a, b], j) => btn(`data-t="${j}" aria-pressed="${j === t}"`, `${VILLES[a][0]} – ${VILLES[b][0]}`)).join('')}</div>
<div class="actions" role="group" aria-label="Échelle">${choixBtns('e', [[100000, '1/100 000'], [200000, '1/200 000'], [250000, '1/250 000']], E)}</div>
<p class="bulle">À l'échelle 1/${e(E)}, 1 cm sur la carte représente ${e(E)} cm, soit <b>${fmt(E / 10000, 1).replace(/,0$/, '')} km</b> en vrai. Même distance sur la carte, mais une échelle différente : la distance réelle change.</p>`;
  };
  clics(el, (d) => { if (d.t !== undefined) t = Number(d.t); if (d.e) E = Number(d.e); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 13. la recette ; l'âge de deux frères
export function recette6(el) {
  let p = 4, ans = 0; // personnes ; années écoulées
  const afficher = () => {
    const ages = [[8, 12], [8 + ans, 12 + ans]];
    el.innerHTML = `<p class="m-q">Crêpes pour <b>${p} personne${p > 1 ? 's' : ''}</b> ${reglage('p', 'Nombre de personnes')}</p>
<table class="tab2"><tr><th>Personnes</th><td>4</td><td><b>${p}</b></td></tr><tr><th>Farine</th><td>200 g</td><td><b>${50 * p} g</b></td></tr><tr><th>Œufs</th><td>4</td><td><b>${p}</b></td></tr><tr><th>Lait</th><td>40 cl</td><td><b>${10 * p} cl</b></td></tr></table>
<p class="m-nb" aria-live="polite">Pour 1 personne : 50 g, 1 œuf, 10 cl. Pour ${p} : je multiplie par ${p}.</p>
<p class="m-q">Hugo a ${ages[1][0]} ans, sa sœur Lucie a ${ages[1][1]} ans. ${btn('data-a="an"', '+ 1 an')}${btn('data-a="zero"', 'Revenir')}</p>
<p class="m-nb">${ages[0][0]} → ${ages[0][1]}${ans ? ` ; ${ages[1][0]} → ${ages[1][1]}` : ''} : l'écart reste <b>4 ans</b>.</p>
<p class="bulle">La recette est <b>proportionnelle</b> : 2 fois plus de personnes, 2 fois plus de farine. L'âge du frère et de la sœur <b>ne l'est pas</b> : ils prennent 1 an chacun (lien additif). ${ans >= 8 ? `Hugo a doublé son âge (16 ans), mais Louis n'a pas 24 ans !` : 'Quand Hugo aura 16 ans (le double), Louis aura-t-il le double de 12 ?'}</p>`;
  };
  clics(el, (d) => { if (d.c) p = borne(p + Number(d.d), 1, 12); if (d.a === 'an') ans = Math.min(ans + 1, 8); /* jusqu'au double de l'âge de Hugo */ if (d.a === 'zero') ans = 0; afficher(); });
  afficher();
}
