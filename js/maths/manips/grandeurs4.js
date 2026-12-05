// Manipulations « Grandeurs et mesures » de 4e primaire : abaque, quadrillage, contour déplié, aire du rectangle,
// cubes, horloge, frise du temps, caisse (promotions), barre de fractions, tableau de proportionnalité.
import { UNITES, nombreEn, mesure, euros } from '../notions/p4/grandeurs.js';
import { quadrillage, rectangleQuadrille, polygone, cubes as dessinCubes, horloge as dessinHorloge, ecran, barreFraction } from '../dessins-p4.js';
import { tableau2 } from '../dessins-geo.js';
import { espacer } from '../lettres.js';

const borne = (x, a, b) => Math.max(a, Math.min(b, x));
const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);
function clics(el, f) {
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button, [data-x]');
    if (!b || !el.contains(b) || b.disabled) return;
    f(b.dataset, b, e);
  });
}
const reglage = (cle, etiquette) => `<span class="m-reglage"><button type="button" class="btn-l" data-c="${cle}" data-d="-1" aria-label="${etiquette} : moins">−</button><button type="button" class="btn-l" data-c="${cle}" data-d="1" aria-label="${etiquette} : plus">+</button></span>`;

// ------------------------------------------------------------ abaque : une mesure, toutes les unités
export function abaque(el, { grandeur = 'longueur', virgule = false } = {}) {
  let g = grandeur, v = g === 'longueur' ? 1350 : g === 'capacite' ? 250 : 2500000, u = Object.keys(UNITES[g])[g === 'longueur' ? 3 : 0];
  const afficher = () => {
    const us = Object.keys(UNITES[g]), E = UNITES[g];
    const cols = g === 'masse' ? ['kg', 'hg', 'dag', 'g', 'dg', 'cg', 'mg'] : us;
    const ex = (x) => (g === 'masse' ? 6 - cols.indexOf(x) : E[x]);
    const chiffres = cols.map((c) => { const k = ex(c); return v >= 10 ** k || k <= ex(u) ? String(Math.floor(v / 10 ** k) % 10) : ''; });
    el.innerHTML = `${grandeur !== 'longueur' ? `<div class="actions" role="group" aria-label="Grandeur">${['capacite', 'masse'].map((x) => `<button type="button" class="btn-l" data-g="${x}" aria-pressed="${x === g}">${x === 'capacite' ? 'Capacité' : 'Masse'}</button>`).join('')}</div>` : ''}
<div class="m-defile"><table class="abaque"><tr>${cols.map((c) => `<th class="${c === u ? 'vise' : ''}${us.includes(c) ? '' : ' grise'}">${c}</th>`).join('')}</tr><tr>${chiffres.map((c, i) => `<td class="${cols[i] === u ? 'vise' : ''}">${c}${cols[i] === u && virgule && ex(u) > 0 ? '<b class="virgule">,</b>' : ''}</td>`).join('')}</tr></table></div>
<p class="m-nb" aria-live="polite">${mesure(v, u)}</p>
<div class="actions"><span>Mesure : ${reglage('v', 'Mesure')}</span><span class="ab-unites">Unité : ${us.map((x) => { const t = nombreEn(v, x), ok = (t.split(',')[1] ?? '').length <= 3 && Number(t.replace(/\s/g, '').replace(',', '.')) <= 100000; return `<button type="button" class="btn-l" data-u="${x}" aria-pressed="${x === u}"${ok || x === u ? '' : ' disabled'}>${x}</button>`; }).join('')}</span></div>
<p class="bulle">${us.map((x) => nombreEn(v, x)).map((t, i) => [t, us[i]]).filter(([t]) => (t.split(',')[1] ?? '').length <= 3 && Number(t.replace(/\s/g, '').replace(',', '.')) <= 100000).map(([t, x]) => `${t} ${x}`).join(' = ')}</p>`; // seulement les écritures du programme (millièmes au plus, 100 000 au plus)
  };
  clics(el, (d) => {
    if (d.g) { g = d.g; v = g === 'capacite' ? 250 : 2500000; u = Object.keys(UNITES[g])[0]; }
    if (d.u) u = d.u;
    if (d.c) { const pas = 10 ** (g === 'masse' ? 3 : UNITES[g][u] > 0 ? UNITES[g][u] - 1 : 0); v = borne(v + Number(d.d) * pas, pas, 10 ** 7); }
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ quadrillage : colorier des carreaux
export function quadrillageManip(el) {
  const W = 12, H = 7, pris = new Set(['5,3', '6,3', '5,4']);
  const afficher = () => {
    el.innerHTML = `<div class="m-centre m-quad">${quadrillage([...pris].map((p) => p.split(',').map(Number)), [], { W, H })}</div>
<p class="m-nb" aria-live="polite">Aire : ${pris.size} cm²</p><div class="actions"><button type="button" class="btn-l" data-a="zero">Effacer</button></div>`;
    const svg = el.querySelector('svg');
    svg.style.cursor = 'pointer';
    svg.addEventListener('click', (e) => {
      const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
      const x = Math.floor(((e.clientX - r.left) / r.width * vb.width + vb.x) / 22), y = Math.floor(((e.clientY - r.top) / r.height * vb.height + vb.y) / 22);
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const k = `${x},${y}`; if (pris.has(k)) pris.delete(k); else pris.add(k);
      afficher();
    });
  };
  clics(el, (d) => { if (d.a === 'zero') { pris.clear(); afficher(); } });
  afficher();
}

// ------------------------------------------------------------ contour déplié d'un polygone
export function deplier(el) {
  const FIG = [[5, 4, 3], [6, 3, 6, 3], [4, 4, 4, 4, 4], [2, 5, 3, 4]];
  let i = 0, deplie = false;
  const afficher = () => {
    const c = FIG[i], tot = c.reduce((a, b) => a + b, 0);
    const ligne = `<svg class="poly-s" viewBox="0 0 ${tot * 14 + 20} 50" width="${tot * 14 + 20}">${c.map((x, k) => { const x0 = 10 + c.slice(0, k).reduce((a, b) => a + b, 0) * 14; return `<line x1="${x0}" y1="20" x2="${x0 + x * 14}" y2="20" stroke="${['#e0533f', '#2f6fe0', '#2e8b57', '#c77d0a', '#7a4fb3'][k]}" stroke-width="6"/><text x="${x0 + x * 7}" y="42" class="cote" text-anchor="middle">${x} cm</text>`; }).join('')}</svg>`;
    el.innerHTML = `<div class="m-centre">${deplie ? ligne : polygone(c.map((x) => `${x} cm`), c)}</div>
<p class="m-nb" aria-live="polite">${deplie ? `Périmètre : ${c.join(' + ')} = ${tot} cm` : ''}</p>
<div class="actions"><button type="button" class="btn-p" data-a="deplier">${deplie ? 'Replier' : 'Déplier'}</button><button type="button" class="btn-l" data-a="autre">🎲 Une autre figure</button></div>`;
  };
  clics(el, (d) => { if (d.a === 'deplier') deplie = !deplie; if (d.a === 'autre') { i = (i + 1) % FIG.length; deplie = false; } afficher(); });
  afficher();
}

// ------------------------------------------------------------ aire du rectangle : L × l
export function aireRectangle(el) {
  let L = 5, l = 3;
  const afficher = () => {
    const memes = []; for (let x = 1; x <= L * l; x++) if ((L * l) % x === 0 && x >= (L * l) / x) memes.push(`${x} × ${(L * l) / x}`);
    el.innerHTML = `<div class="m-centre">${rectangleQuadrille(L, l)}</div>
<p class="m-nb" aria-live="polite">${l} ${l > 1 ? "rangées" : "rangée"} de ${L} ${L > 1 ? "carreaux" : "carreau"} : ${L} × ${l} = ${L * l} cm²</p>
<div class="actions"><span>Longueur : ${reglage('L', 'Longueur')}</span><span>Largeur : ${reglage('l', 'Largeur')}</span></div>
<p class="bulle">Rectangles de ${L * l} cm² : ${memes.join(' ; ')}. Périmètre de celui-ci : ${2 * L + 2 * l} cm.</p>`;
  };
  clics(el, (d) => { if (d.c === 'L') L = borne(L + Number(d.d), 1, 12); if (d.c === 'l') l = borne(l + Number(d.d), 1, 8); afficher(); });
  afficher();
}

// ------------------------------------------------------------ cubes : remplir une boite couche par couche
export function cubesManip(el) {
  let L = 4, P = 2, H = 1;
  const afficher = () => {
    el.innerHTML = `<div class="m-centre">${dessinCubes(Array.from({ length: P }, () => Array(L).fill(H)))}</div>
<p class="m-nb" aria-live="polite">${L} × ${P} = ${L * P} cubes par couche ; ${H} couche${H > 1 ? 's' : ''} : ${L * P * H} cubes</p>
<div class="actions"><span>Longueur : ${reglage('L', 'Longueur')}</span><span>Largeur : ${reglage('P', 'Largeur')}</span><span>Couches : ${reglage('H', 'Hauteur')}</span></div>`;
  };
  clics(el, (d) => { if (d.c === 'L') L = borne(L + Number(d.d), 1, 6); if (d.c === 'P') P = borne(P + Number(d.d), 1, 4); if (d.c === 'H') H = borne(H + Number(d.d), 1, 5); afficher(); });
  afficher();
}

// ------------------------------------------------------------ horloge
export function horloge(el) {
  let t = 10 * 3600 + 15 * 60; // secondes depuis minuit
  const afficher = () => {
    const h = Math.floor(t / 3600) % 24, m = Math.floor(t / 60) % 60, s = t % 60;
    el.innerHTML = `<div class="m-centre">${dessinHorloge(h, m, s)}${ecran(h, m, s)}</div>
<p class="m-nb" aria-live="polite">${h} h ${String(m).padStart(2, '0')} min ${s} s</p>
<div class="actions">${[['+1 s', 1], ['+1 min', 60], ['+5 min', 300], ['+15 min', 900], ['−1 min', -60]].map(([n, v]) => `<button type="button" class="btn-l" data-t="${v}">${n}</button>`).join('')}</div>
<p class="bulle">1 h = 60 min ; 1 min = 60 s. Un quart d'heure = 15 min.</p>`;
  };
  clics(el, (d) => { if (d.t) { t = (t + Number(d.t) + 86400) % 86400; afficher(); } });
  afficher();
}

// ------------------------------------------------------------ frise du temps
export function frise(el) {
  const NOW = new Date().getFullYear(); // l'année en cours
  let an = 1976;
  const afficher = () => {
    const sie = Math.ceil(an / 100), dec = Math.floor(an / 10) * 10, x = (a) => ((a - 1900) / 140) * 300 + 10;
    el.innerHTML = `<svg class="poly-s" viewBox="0 0 320 70" width="320"><line x1="10" y1="35" x2="310" y2="35" class="h-h" stroke-width="3"/>${[1900, 1950, 2000].map((a) => `<line x1="${x(a)}" y1="28" x2="${x(a)}" y2="42" class="q-l"/><text x="${x(a)}" y="60" class="cote" text-anchor="middle">${a}</text>`).join('')}<line x1="${x(NOW)}" y1="28" x2="${x(NOW)}" y2="42" class="q-l"/><text x="${x(NOW)}" y="18" class="cote" text-anchor="middle">${NOW}</text><rect x="${x(dec)}" y="26" width="${(10 / 140) * 300}" height="18" fill="#f6c445" opacity=".7"/><circle cx="${x(an)}" cy="35" r="7" fill="#e0533f"/></svg>
<p class="m-nb" aria-live="polite">${an}</p>
<p class="bulle">Décennie : les années ${dec} (${dec} à ${dec + 9}). Siècle : le ${sie}<sup>e</sup> (${(sie - 1) * 100 + 1} à ${sie * 100}). ${NOW === an ? 'C\'est cette année.' : `Il y a ${NOW - an} an${NOW - an > 1 ? 's' : ''}${NOW - an >= 10 ? `, soit ${Math.floor((NOW - an) / 10)} décennie${Math.floor((NOW - an) / 10) > 1 ? 's' : ''}${(NOW - an) % 10 ? ` et ${(NOW - an) % 10} an${(NOW - an) % 10 > 1 ? 's' : ''}` : ''}` : ''}.`}</p>
<div class="actions"><span>Année : ${reglage('a', 'Année')}</span><button type="button" class="btn-l" data-a="-10">−10 ans</button><button type="button" class="btn-l" data-a="10">+10 ans</button></div>`;
  };
  clics(el, (d) => { if (d.c) an = borne(an + Number(d.d), 1901, NOW); if (d.a) an = borne(an + Number(d.a), 1901, NOW); afficher(); });
  afficher();
}

// ------------------------------------------------------------ caisse : promotions
export function caisse(el) {
  let prix = 250, promo = 'aucune';
  const payer = (n) => (promo === '1+1' ? Math.ceil(n / 2) * prix : promo === 'moitie' ? Math.floor(n / 2) * (prix + prix / 2) + (n % 2) * prix : n * prix);
  const afficher = () => {
    el.innerHTML = `<p class="m-q">Prix d'un article : <b class="m-prix">${euros(prix)}</b></p>
<div class="actions"><span>${reglage('p', 'Prix')}</span>${[['aucune', 'Sans promotion'], ['1+1', '1 + 1 gratuit'], ['moitie', '2e à moitié prix']].map(([k, n]) => `<button type="button" class="btn-l" data-pr="${k}" aria-pressed="${k === promo}">${n}</button>`).join('')}</div>
${tableau2(['Je paie'], [1, 2, 3, 4].map((n) => `${n} article${n > 1 ? 's' : ''}`), [[1, 2, 3, 4].map((n) => euros(payer(n)))])}`;
  };
  clics(el, (d) => { if (d.c) prix = borne(prix + Number(d.d) * 50, 50, 2000); if (d.pr) promo = d.pr; afficher(); });
  afficher();
}

// ------------------------------------------------------------ fractions : couper, colorier, additionner, simplifier
export function fractions(el, { mode = 'lire' } = {}) {
  let n = 4, k = 1;
  const afficher = (msg = '') => {
    const g = pgcd(k, n);
    el.innerHTML = `<div class="m-centre">${barreFraction(n, k)}</div>
<p class="m-nb" aria-live="polite">${k}/${n}${k > 0 && k % n === 0 && n > 1 ? ` = ${k / n}` : k > 0 && n > 1 && g > 1 ? ` = ${k / g}/${n / g}` : ''}</p>
<div class="actions"><span>Parts : ${reglage('n', 'Nombre de parts')}</span><span>${mode === 'somme' ? 'Ajouter des parts' : 'Colorier'} : ${reglage('k', 'Parts coloriées')}</span>${mode === 'somme' ? '<button type="button" class="btn-l" data-a="simp">Simplifier</button>' : ''}</div>
<p class="bulle">${msg || `Dénominateur ${n} : l'unité est coupée en ${n} part${n > 1 ? 's' : ''} égale${n > 1 ? 's' : ''}. Numérateur ${k} : ${k} part${k > 1 ? 's' : ''} coloriée${k > 1 ? 's' : ''}.`}</p>`;
  };
  clics(el, (d) => {
    if (d.c === 'n') { n = borne(n + Number(d.d), 1, 12); k = Math.min(k, n); }
    if (d.c === 'k') k = borne(k + Number(d.d), 0, mode === 'somme' ? 2 * n : n);
    if (d.a === 'simp') { const g = pgcd(k, n); if (k > 0 && g > 1) { const av = `${k}/${n}`; k /= g; n /= g; return afficher(n === 1 ? `${av} = ${k}, c'est ${k === 1 ? 'l\'unité entière' : `${k} unités entières`}.` : `${av} = ${k}/${n} : même grandeur, avec des parts plus grandes.`); } return afficher('On ne peut plus simplifier.'); }
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ tableau de proportionnalité
export function proportionnalite(el) {
  let u = 3;
  const ks = [1, 2, 3, 4, 5, 10];
  const afficher = () => {
    el.innerHTML = `<p class="m-q">1 kg de fruits coute <b class="m-prix">${u} €</b></p><div class="actions">${reglage('u', 'Prix du kilo')}</div>
<div class="m-defile">${tableau2(['kg', '€'], ks.map(() => ''), [ks, ks.map((k) => k * u)]).replace(/<thead>[\s\S]*?<\/thead>/, '')}</div>
<p class="bulle">On passe de la 1<sup>re</sup> ligne à la 2<sup>e</sup> en multipliant par ${u}. Et 5 kg = 2 kg + 3 kg, donc ${2 * u} + ${3 * u} = ${5 * u} €.</p>`;
  };
  clics(el, (d) => { if (d.c) { u = borne(u + Number(d.d), 1, 9); afficher(); } });
  afficher();
}
