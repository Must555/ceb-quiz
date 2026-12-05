// Manipulations « Grandeurs et mesures » de 5e primaire : carré de 100 (aires, pourcentages, trois écritures),
// parallélogramme découpé, constructions en cm³, abaque avec préfixes, l'eau (dm³, l, kg), horloge et durée,
// chronomètre au centième, barres de fractions au-delà de 1, caisse avec remises, graphe fléché et vitesse, plan à
// l'échelle. Chaque fichier manips/<nom>.js en réexporte une.
import { UNITES5, mesure5, nombreEn5, euros, hm } from '../notions/p5/grandeurs5.js';
import { carre100 as dessinCarre100, parallelogramme as dessinPara, grapheFleche, chronometre } from '../dessins-p5.js';
import { cubes as dessinCubes, horloge as dessinHorloge, barreFraction } from '../dessins-p4.js';
import { espacer } from '../lettres.js';

const borne = (x, a, b) => Math.max(a, Math.min(b, x));
const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);
function clics(el, f) { el.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b && el.contains(b) && !b.disabled) f(b.dataset, b); }); }
const btn = (attrs, txt, label = '') => `<button type="button" class="btn-l" ${attrs}${label ? ` aria-label="${label}"` : ''}>${txt}</button>`;
const reglage = (cle, etiquette) => `<span class="m-reglage">${btn(`data-c="${cle}" data-d="-1"`, '−', `${etiquette} : moins`)}${btn(`data-c="${cle}" data-d="1"`, '+', `${etiquette} : plus`)}</span>`;
const dec2 = (p) => (p === 100 ? '1' : `0,${String(p).padStart(2, '0')}`.replace(/0$/, '').replace(/,$/, '')); // 75 → 0,75 ; 50 → 0,5

// ------------------------------------------------------------ 1. carré de 100 (aires, %, trois écritures)
export function carre100(el, { mode = 'aire' } = {}) {
  const pris = new Set(Array.from({ length: mode === 'aire' ? 30 : 25 }, (_, i) => i));
  const afficher = () => {
    const k = pris.size, g = pgcd(k, 100) || 1;
    const texte = mode === 'aire' ? `${k} cm² colorié${k > 1 ? 's' : ''} sur 100 cm² (1 dm²)` : mode === 'pourcent' ? `${k} cases sur 100 : <b>${k} %</b>` : `${k}/100${g > 1 && k && k < 100 ? ` = ${k / g}/${100 / g}` : ''} = ${k ? dec2(k) : '0'} = ${k} %`;
    el.innerHTML = `<div class="m-centre m-c100">${dessinCarre100(0, { taille: 24, cases: [...pris] })}</div>
<p class="m-nb" aria-live="polite">${texte}</p>
<div class="actions">${[10, 25, 50, 100].map((x) => btn(`data-k="${x}"`, mode === 'aire' ? `${x} cm²` : `${x} %`)).join('')}${btn('data-k="0"', 'Effacer')}</div>
<p class="bulle">${mode === 'aire' ? '1 dm² = 10 rangées de 10 cm² = 100 cm². Touche les cases pour les colorier.' : 'Touche les cases pour les colorier. 50 % = la moitié ; 25 % = le quart ; 10 % = le dixième.'}</p>`;
    el.querySelector('svg').addEventListener('click', (e) => { const i = e.target.dataset?.i; if (i === undefined) return; const n = Number(i); if (pris.has(n)) pris.delete(n); else pris.add(n); afficher(); });
  };
  clics(el, (d) => { if (d.k !== undefined) { pris.clear(); for (let i = 0; i < Number(d.k); i++) pris.add(i); afficher(); } });
  afficher();
}

// ------------------------------------------------------------ 2. parallélogramme → rectangle
export function parallelogramme(el) {
  let b = 7, h = 4, coupe = false;
  const afficher = () => {
    el.innerHTML = `<div class="m-centre">${coupe ? `<svg class="poly-s" viewBox="0 0 ${b * 22 + 60} ${h * 22 + 40}" width="${b * 22 + 60}"><rect x="30" y="10" width="${b * 22}" height="${h * 22}" class="poly"/><path d="M${30 + (b - 2) * 22} ${10 + h * 22} L${30 + b * 22} ${10 + h * 22} L${30 + b * 22} 10 Z" class="pa-glisse"/><text x="${30 + (b * 22) / 2}" y="${h * 22 + 32}" class="cote" text-anchor="middle">${b} cm</text><text x="24" y="${10 + (h * 22) / 2 + 5}" class="cote" text-anchor="end">${h} cm</text></svg>` : dessinPara(b, h, 2)}</div>
<p class="m-nb" aria-live="polite">${coupe ? `Rectangle : ${b} × ${h} = ${b * h} cm²` : `Parallélogramme : base ${b} cm, hauteur ${h} cm`}</p>
<div class="actions">${btn('data-a="couper"', coupe ? 'Remettre le triangle' : '✂️ Découper et glisser le triangle')}<span>Base : ${reglage('b', 'Base')}</span><span>Hauteur : ${reglage('h', 'Hauteur')}</span></div>
<p class="bulle">${coupe ? `Le triangle découpé à gauche est venu se coller à droite : c'est un rectangle de ${b} cm sur ${h} cm. L'aire n'a pas changé : base × hauteur = ${b * h} cm².` : 'Découpe le triangle de gauche (le long de la hauteur) et fais-le glisser à droite.'}</p>`;
  };
  clics(el, (d) => { if (d.a) coupe = !coupe; if (d.c === 'b') b = borne(b + Number(d.d), 4, 10); if (d.c === 'h') h = borne(h + Number(d.d), 2, 6); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 3. construction en cm³ (deux constructions)
export function construction(el) {
  const c = [[3, 1, 2, 1], [2, 2, 2, 0]]; // c[k][colonne] : hauteur
  const afficher = () => {
    const v = c.map((r) => r.reduce((a, b) => a + b, 0));
    el.innerHTML = `<div class="m-centre m-deux">${c.map((r, k) => `<div class="fig-ab"><b>${'AB'[k]} : ${v[k]} cm³</b>${dessinCubes([r])}<div class="actions">${r.map((x, i) => `<span class="m-col">${btn(`data-k="${k}" data-i="${i}" data-d="1"`, '+', `Construction ${'AB'[k]}, colonne ${i + 1} : ajouter un cube`)}${btn(`data-k="${k}" data-i="${i}" data-d="-1"`, '−', `Construction ${'AB'[k]}, colonne ${i + 1} : retirer un cube`)}</span>`).join('')}</div></div>`).join('')}</div>
<p class="m-nb" aria-live="polite">${v[0] === v[1] && v[0] > 0 ? `Même volume : ${v[0]} cm³ chacune${c[0].join() === c[1].join() ? '' : ', avec des formes différentes !'}` : `A : ${v[0]} cm³ ; B : ${v[1]} cm³`}</p>
<p class="bulle">Chaque petit cube mesure 1 cm³. Ajoute ou retire des cubes pour que A et B aient le même volume.</p>`;
  };
  clics(el, (d) => { if (d.k !== undefined) { c[d.k][d.i] = borne(c[d.k][d.i] + Number(d.d), 0, 5); afficher(); } });
  afficher();
}

// ------------------------------------------------------------ 4. abaque avec préfixes (m, g, l)
export function abaque5(el) {
  const COLS = { longueur: ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'], masse: ['kg', 'hg', 'dag', 'g', 'dg', 'cg', 'mg'], capacite: ['hl', 'dal', 'l', 'dl', 'cl', 'ml'] };
  const DEPART = { longueur: [2500, 'm'], masse: [2500000, 'kg'], capacite: [350, 'l'] };
  let g = 'masse', [v, u] = DEPART[g];
  const afficher = () => {
    const cols = COLS[g], E = UNITES5[g];
    const chiffres = cols.map((c, i) => { const k = E[c]; return v >= 10 ** k || k <= E[u] ? String(i === 0 ? Math.floor(v / 10 ** k) : Math.floor(v / 10 ** k) % 10) : ''; });
    el.innerHTML = `<div class="actions" role="group" aria-label="Grandeur">${[['longueur', 'mètre'], ['masse', 'gramme'], ['capacite', 'litre']].map(([x, n]) => btn(`data-g="${x}" aria-pressed="${x === g}"`, n)).join('')}</div>
<div class="m-defile"><table class="abaque"><tr>${cols.map((c) => `<th class="${c === u ? 'vise' : ''}">${c}</th>`).join('')}</tr><tr>${chiffres.map((c, i) => `<td class="${cols[i] === u ? 'vise' : ''}">${c}${cols[i] === u && E[u] > 0 ? '<b class="virgule">,</b>' : ''}</td>`).join('')}</tr></table></div>
<p class="m-nb" aria-live="polite">${mesure5(v, u)}</p>
<div class="actions"><span>Mesure : ${reglage('v', 'Mesure')}</span><span class="ab-unites">${cols.map((x) => btn(`data-u="${x}" aria-pressed="${x === u}"`, x)).join('')}</span></div>
<p class="bulle">kilo = 1 000 ; hecto = 100 ; déca = 10 ; déci = un dixième ; centi = un centième ; milli = un millième. ${cols.map((x) => nombreEn5(v, x)).map((t, i) => [t, cols[i]]).filter(([t]) => (t.split(',')[1] ?? '').length <= 3 && Number(t.replace(/\s/g, '').replace(',', '.')) <= 100000).map(([t, x]) => `${t} ${x}`).join(' = ')}</p>`;
  };
  clics(el, (d) => {
    if (d.g) { g = d.g; [v, u] = DEPART[g]; }
    if (d.u) u = d.u;
    if (d.c) { const pas = 10 ** Math.max(0, UNITES5[g][u] - 1); v = borne(v + Number(d.d) * pas, pas, 10 ** 8); }
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ 5. l'eau : dm³, l, kg
export function eau(el) {
  let n = 1, plein = false;
  const afficher = () => {
    el.innerHTML = `<div class="m-centre"><svg class="poly-s" viewBox="0 0 300 130" width="300" role="img" aria-label="Des cubes de 1 dm³ et une balance">
${Array.from({ length: n }, (_, i) => `<g transform="translate(${60 + i * 36} 44)"><rect x="0" y="20" width="30" height="30" class="eau-c"/><rect x="0" y="${plein ? 22 : 50}" width="30" height="${plein ? 28 : 0}" class="eau-e"/><path d="M0 20 l8 -8 h30 l-8 8 z M30 20 l8 -8 v30 l-8 8 z" class="eau-c"/></g>`).join('')}
<g transform="translate(8 30)"><path d="M10 0 h12 v10 l8 10 v44 h-28 v-44 l8 -10 z" class="eau-c"/>${plein ? `<path d="M2 ${64 - 40} h28 v40 h-28 z" class="eau-e"/>` : ''}<text x="16" y="80" class="ech-n" text-anchor="middle" style="fill:var(--txt)">${plein ? `${n} l` : '0 l'}</text></g><rect x="40" y="94" width="${n * 36 + 40}" height="10" rx="3" class="eau-b"/><rect x="${40 + (n * 36 + 40) / 2 - 30}" y="104" width="60" height="18" rx="4" class="eau-b"/><text x="${40 + (n * 36 + 40) / 2}" y="22" class="cote" text-anchor="middle">Masse de l'eau : ${plein ? `${n} kg` : '0 kg'}</text></svg></div>
<p class="m-nb" aria-live="polite">${n} dm³ ${plein ? `= ${n} l d'eau = ${n} kg` : 'vide'}</p>
<div class="actions">${btn('data-a="remplir"', plein ? 'Vider' : '💧 Remplir d\'eau')}<span>Cubes : ${reglage('n', 'Nombre de cubes')}</span></div>
<p class="bulle">Un cube de 10 cm de côté, c'est 1 dm³. Rempli d'eau, il contient 1 litre, et cette eau pèse 1 kg. C'est vrai pour l'eau, pas pour l'huile ou le sable.</p>`;
  };
  clics(el, (d) => { if (d.a) plein = !plein; if (d.c) n = borne(n + Number(d.d), 1, 5); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 6. durée : heure de départ + durée → arrivée
export function duree(el) {
  let t = 9 * 60 + 45, d = 35;
  const afficher = () => {
    const f = t + d, m = t % 60, passe = m + d > 60, pile = m + d === 60;
    el.innerHTML = `<div class="m-centre m-deux"><div class="fig-ab"><b>Départ</b>${dessinHorloge(Math.floor(t / 60), m)}<span>${hm(t)}</span></div><div class="fig-ab"><b>Arrivée</b>${dessinHorloge(Math.floor(f / 60) % 24, f % 60)}<span>${hm(f)}</span></div></div>
<p class="m-nb" aria-live="polite">${hm(t)} + ${d} min = ${hm(f)}</p>
<div class="actions"><span>Départ : ${btn('data-t="-5"', '−5 min')}${btn('data-t="5"', '+5 min')}</span><span>Durée : ${btn('data-dd="-5"', '−5 min')}${btn('data-dd="5"', '+5 min')}</span></div>
<p class="bulle">${passe ? `Je vais jusqu'à l'heure pile : ${hm(t)} + ${60 - m} min = ${hm(t + 60 - m)}, puis encore ${d - 60 + m} min : ${hm(f)}.` : pile ? `${hm(t)} + ${d} min = ${hm(f)} : j'arrive pile à l'heure suivante.` : `${hm(t)} + ${d} min = ${hm(f)} : on reste dans la même heure.`}</p>`;
  };
  clics(el, (x) => { if (x.t) t = borne(t + Number(x.t), 7 * 60, 21 * 60); if (x.dd) d = borne(d + Number(x.dd), 5, 60); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 7. chronomètre au centième ; millénaires
export function chrono(el) {
  let cs = 0, depart = null, minuteur = null;
  const afficher = () => {
    el.innerHTML = `<div class="m-centre">${chronometre(cs)}</div>
<p class="m-nb" aria-live="polite">${depart ? 'C\'est parti…' : `${Math.floor(cs / 100)} seconde${Math.floor(cs / 100) > 1 ? 's' : ''} et ${cs % 100} centième${cs % 100 > 1 ? 's' : ''}${cs ? (Math.abs(cs - 500) <= 10 ? ' — presque pile 5 secondes !' : '') : ''}`}</p>
<div class="actions">${btn('data-a="go"', depart ? '⏹ Arrêter' : '▶ Lancer')}${btn('data-a="zero"', 'Remettre à zéro')}</div>
<p class="bulle">1 seconde = 100 centièmes de seconde. 1 millénaire = 10 siècles = 1 000 ans : nous sommes au 3<sup>e</sup> millénaire (de 2001 à 3000).</p>`;
  };
  const tic = () => { if (!el.isConnected) { clearInterval(minuteur); return; } cs = Math.min(9999, Math.round((performance.now() - depart) / 10)); const e = el.querySelector('.chrono'); if (e) e.outerHTML = chronometre(cs); };
  clics(el, (d) => {
    if (d.a === 'go') { if (depart) { clearInterval(minuteur); tic(); depart = null; } else { depart = performance.now(); cs = 0; minuteur = setInterval(tic, 37); } }
    if (d.a === 'zero') { clearInterval(minuteur); depart = null; cs = 0; }
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ 8. fractions au-delà de 1
export function fractions5(el) {
  let n = 4, k = 7;
  const afficher = () => {
    const e = Math.floor(k / n), r = k % n, g = pgcd(k, n);
    el.innerHTML = `<div class="m-centre">${barreFraction(n, k, { larg: 240 })}</div>
<p class="m-nb" aria-live="polite">${k}/${n}${k > n ? ` = ${e}${r ? ` + ${r}/${n}` : ''}` : k === n ? ' = 1' : ''}${g > 1 && k % n ? ` (= ${k / g}/${n / g})` : ''}</p>
<div class="actions"><span>Parts dans une barre : ${reglage('n', 'Nombre de parts')}</span><span>Parts coloriées : ${reglage('k', 'Parts coloriées')}</span></div>
<p class="bulle">${k < n ? 'Moins de parts que dans une barre entière : la fraction est plus petite que 1.' : k === n ? 'Une barre entière : la fraction vaut 1.' : `Plus qu'une barre entière : la fraction est plus grande que 1. ${n}/${n} = 1.`}</p>`;
  };
  clics(el, (d) => { if (d.c === 'n') { n = borne(n + Number(d.d), 2, 10); k = Math.min(k, 3 * n); } if (d.c === 'k') k = borne(k + Number(d.d), 0, 3 * n); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 9. caisse avec remises
export function caisse5(el) {
  let prix = 4000, offre = '25';
  const OFFRES = [['10', 'remise de 10 %'], ['20', 'remise de 20 %'], ['25', 'remise de 25 %'], ['50', 'remise de 50 %'], ['1+1', '1 + 1 gratuit'], ['moitie', 'le 2e à moitié prix']];
  const afficher = () => {
    const pct = Number(offre), r = pct ? (prix * pct) / 100 : 0;
    const detail = pct
      ? `Remise : ${pct} % de ${euros(prix)} = ${euros(r)}. Je paie ${euros(prix)} − ${euros(r)} = <b>${euros(prix - r)}</b>.`
      : offre === '1+1' ? `Pour 2 articles, j'en paie 1 : <b>${euros(prix)}</b>.` : `Pour 2 articles : ${euros(prix)} + ${euros(prix / 2)} = <b>${euros(prix * 1.5)}</b>.`;
    el.innerHTML = `<p class="m-q">Prix d'un article : <b class="m-prix">${euros(prix)}</b> ${reglage('p', 'Prix')}</p>
<div class="actions">${OFFRES.map(([k, t]) => btn(`data-o="${k}" aria-pressed="${k === offre}"`, t)).join('')}</div>
<p class="m-nb" aria-live="polite">${detail}</p>
<p class="bulle">« Prix à partir de… » : le prix le plus bas. « Jusqu'à 70 % » : la plus grande remise, pas celle de tous les articles.</p>`;
  };
  clics(el, (d) => { if (d.c) prix = borne(prix + Number(d.d) * 400, 400, 20000); if (d.o) offre = d.o; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 10. graphe fléché ; distance et durée
export function grapheFlecheManip(el) {
  let k = 6, v = 15;
  const afficher = () => {
    el.innerHTML = `<p class="m-q">1 paquet = <b>${k} biscuits</b> ${reglage('k', 'Biscuits par paquet')}</p>
<div class="m-centre">${grapheFleche([1, 2, 3, 5, 10].map((x) => [x, x * k]), `× ${k}`, { gauche: 'paquets', droite: 'biscuits' })}</div>
<p class="m-q">Le vélo fait <b>${v} km en 1 heure</b> ${reglage('v', 'Vitesse')}</p>
<p class="m-nb" aria-live="polite">½ h : ${String(v / 2).replace('.', ',')} km ; 1 h : ${v} km ; 2 h : ${2 * v} km ; 3 h : ${3 * v} km</p>
<p class="bulle">Proportionnel : on multiplie toujours par le même nombre. À vitesse constante, 2 fois plus de temps, c'est 2 fois plus de chemin.</p>`;
  };
  clics(el, (d) => { if (d.c === 'k') k = borne(k + Number(d.d), 2, 12); if (d.c === 'v') v = borne(v + Number(d.d), 5, 25); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 11. plan à l'échelle 1/50 : mesurer avec la latte
export function echelle(el) {
  const MEUBLES = [['le lit', 4, 2, 10, 10], ['l\'armoire', 2, 1, 160, 10], ['le bureau', 3, 1.5, 60, 100], ['le tapis', 3, 2, 150, 90]];
  let i = 0; const e = 50;
  const afficher = () => {
    const [nom, L] = MEUBLES[i], px = 40; // 1 cm du plan = 40 px (dessin réduit de moitié)
    el.innerHTML = `<div class="m-centre"><svg class="poly-s" viewBox="0 0 300 216" width="300" role="img" aria-label="Plan d'une chambre et une latte">
<rect x="10" y="10" width="280" height="150" class="ech-ch"/>${MEUBLES.map(([n, l, h, x, y], j) => `<rect x="${x}" y="${y + 10}" width="${l * px * 0.5}" height="${h * px * 0.5}" class="ech-m${j === i ? ' on' : ''}"/>`).join('')}
<line x1="14" y1="176" x2="${14 + L * px * 0.5}" y2="176" class="ech-l"/>
<rect x="6" y="184" width="${7 * 20 + 16}" height="26" rx="3" class="ech-latte"/>${Array.from({ length: 8 }, (_, k) => `<line x1="${14 + k * 20}" y1="184" x2="${14 + k * 20}" y2="${k % 1 ? 190 : 194}" class="ech-g"/><text x="${14 + k * 20}" y="206" class="ech-n" text-anchor="middle">${k}</text>`).join('')}<text x="${14 + 7 * 20 + 26}" y="204" class="cote">cm</text></svg></div>
<p class="m-nb" aria-live="polite">${nom[0].toUpperCase() + nom.slice(1)} : ${L} cm × ${e} = ${L * e} cm = ${String(L * e / 100).replace('.', ',')} m en vrai</p>
<div class="actions">${MEUBLES.map(([n], j) => btn(`data-i="${j}" aria-pressed="${j === i}"`, n)).join('')}</div>
<p class="bulle">À l'échelle 1/${e}, 1 cm sur le plan représente ${e} cm en vrai : je multiplie par ${e}.</p>`;
  };
  clics(el, (d) => { if (d.i) { i = Number(d.i); afficher(); } });
  afficher();
}
