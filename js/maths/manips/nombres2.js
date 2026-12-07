// Manipulations « Nombres et calculs » de 2e primaire (« Je découvre ») : nombre jusqu'à 100, tableau des nombres
// (et tables qui s'allument), paquets de 2, 5, 10, paires, comparer, casser un nombre, doubles et moitiés, cadre de 10,
// sauts sur la bande jusqu'à 100, paquets pareils (×), balance des égalités, histoires (+, −, ×).
// Chaque fichier js/maths/manips/<nom>.js en réexporte une sous le nom monter(el, options).
import { barres as dessinBarres, mains, objets, cadres, bande as dessinBande } from '../dessins.js';
import { enLettres } from '../lettres.js';
import { dire } from '../voix.js';
import { tableau } from '../notions/p2/commun.js';
import { paquets as dessinPaquets } from '../notions/p2/multiplication.js';

const borne = (x, a, b) => Math.max(a, Math.min(b, x));
const hasard = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function clics(el, f) { el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && el.contains(b) && !b.disabled) f(b.dataset, b); }); }
const btn = (attrs, txt, label = '') => `<button type="button" class="btn-l" ${attrs}${label ? ` aria-label="${label}"` : ''}>${txt}</button>`;
const choixBtns = (cle, liste, actuel) => liste.map(([v, t]) => btn(`data-${cle}="${v}" aria-pressed="${String(v) === String(actuel)}"`, t)).join('');
const reglage = (cle, etiquette, pas = 1) => `<span class="m-reglage">${btn(`data-c="${cle}" data-d="-${pas}"`, `−${pas > 1 ? ` ${pas}` : ''}`, `${etiquette} : moins`)}${btn(`data-c="${cle}" data-d="${pas}"`, `+${pas > 1 ? ` ${pas}` : ''}`, `${etiquette} : plus`)}</span>`;
const parler = (t) => { try { if (localStorage.getItem('missionmaths.voixAuto') !== '0') dire(t); } catch { /* pas de voix */ } };

// ------------------------------------------------------------ 1. un nombre jusqu'à 100 : nom, chiffres, barres
export function nombre100(el, { depart = 47 } = {}) {
  let n = depart;
  const afficher = () => {
    const d = Math.floor(n / 10), u = n % 10;
    el.innerHTML = `<div class="m-ligne">${btn('data-c="n" data-d="-10"', '◀◀', '10 de moins')}${btn('data-c="n" data-d="-1"', '◀', '1 de moins')}
<p class="m-nb" aria-live="polite">${n}<small>${enLettres(n)}</small></p>${btn('data-c="n" data-d="1"', '▶', '1 de plus')}${btn('data-c="n" data-d="10"', '▶▶', '10 de plus')}</div>
<div class="m-centre">${n < 100 ? dessinBarres(d, u) : dessinBarres(10, 0)}</div>
<p class="bulle">${n === 100 ? 'Cent : 10 dizaines.' : `${d} dizaine${d > 1 ? 's' : ''} et ${u} unité${u > 1 ? 's' : ''}.`}${n >= 70 && n < 100 ? ' En Belgique : septante, quatre-vingts, nonante.' : ''}</p>
<div class="actions">${btn('data-a="dire"', '🔊 Écouter')}</div>`;
  };
  clics(el, (x) => { if (x.c) { n = borne(n + Number(x.d), 1, 100); afficher(); parler(enLettres(n)); } if (x.a === 'dire') parler(enLettres(n)); });
  afficher();
}

// ------------------------------------------------------------ 2. barres et cubes : 10 cubes se regroupent tout seuls
export function barres100(el) {
  let d = 3, u = 8, msg = '';
  const afficher = () => {
    el.innerHTML = `<div class="m-centre">${dessinBarres(d, u)}</div>
<p class="m-nb" aria-live="polite">${d} dizaine${d > 1 ? 's' : ''} et ${u} unité${u > 1 ? 's' : ''} = ${10 * d + u}</p>
<div class="actions"><span>Cubes : ${reglage('u', 'Cubes')}</span><span>Barres : ${reglage('d', 'Barres')}</span></div>
<p class="bulle">${msg || (u === 0 ? `Aucun cube seul : on écrit un 0 aux unités (${10 * d}).` : 'Ajoute des cubes jusqu\'à 10…')}</p>`;
  };
  clics(el, (x) => {
    msg = '';
    if (x.c === 'u') { const t = 10 * d + u + Number(x.d); if (t >= 0 && t <= 100) { d = Math.floor(t / 10); u = t % 10; if (Number(x.d) > 0 && u === 0) msg = '10 cubes se sont regroupés en une barre de 10 !'; if (Number(x.d) < 0 && u === 9) msg = 'Une barre s\'est cassée en 10 cubes, et on en a retiré un.'; } }
    if (x.c === 'd') d = borne(d + Number(x.d), 0, u ? 9 : 10);
    afficher(); parler(String(10 * d + u));
  });
  afficher();
}

// ------------------------------------------------------------ 3. le tableau des nombres (et 12. les tables qui s'allument)
export function tableau100(el, { tables = false } = {}) {
  let v = 34, t = 2;
  const afficher = () => {
    const marque = tables ? Array.from({ length: 10 }, (_, i) => t * (i + 1)) : [v];
    el.innerHTML = `${tables ? `<div class="actions" role="group" aria-label="Table">${choixBtns('t', [[2, 'Table de 2'], [5, 'Table de 5'], [10, 'Table de 10']], t)}</div>` : ''}
<div class="m-centre m-tab100">${tableau(0, 9, 0, 9, { marque })}</div>
${tables ? `<p class="bulle" aria-live="polite">${{ 2: 'Table de 2 : de 2 à 20, une case sur deux. Ce sont des nombres pairs : ils finissent par 0, 2, 4, 6 ou 8.', 5: 'Table de 5 : de 5 à 50, dans la colonne du 5 et celle du 10. Ils finissent par 5 ou par 0.', 10: 'Table de 10 : de 10 à 100, la dernière colonne. Ils finissent tous par 0.' }[t]}</p>`
    : `<p class="m-nb" aria-live="polite">${v}</p><div class="actions">${btn(`data-m="-10"${v <= 10 ? ' disabled' : ''}`, '↑ − 10')}${btn(`data-m="-1"${v <= 1 ? ' disabled' : ''}`, '← − 1')}${btn(`data-m="1"${v >= 100 ? ' disabled' : ''}`, '→ + 1')}${btn(`data-m="10"${v > 90 ? ' disabled' : ''}`, '↓ + 10')}</div><p class="bulle">À droite : + 1 (les unités changent). En dessous : + 10 (les dizaines changent).</p>`}`;
  };
  clics(el, (d) => { if (d.t) t = Number(d.t); if (d.m) v += Number(d.m); afficher(); if (d.m) parler(String(v)); });
  afficher();
}

// ------------------------------------------------------------ 4. compter par paquets de 2, 5, 10
export function paquets(el) {
  let sorte = 2, n = 1;
  const afficher = () => {
    const pas = sorte, total = pas * n, d = sorte === 2 ? objets(total, 'pomme', { disposition: 'paires' }) : sorte === 5 ? mains(total) : dessinBarres(n, 0);
    el.innerHTML = `<div class="actions" role="group" aria-label="Paquets">${choixBtns('s', [[2, 'Des paires'], [5, 'Des mains'], [10, 'Des barres de 10']], sorte)}</div>
<div class="m-centre">${d}</div><p class="m-nb" aria-live="polite">${Array.from({ length: n }, (_, i) => pas * (i + 1)).join(', ')}</p>
<div class="actions">${btn(`data-a="plus"${total + pas > { 2: 20, 5: 50, 10: 100 }[sorte] ? ' disabled' : ''}`, 'Encore un paquet')}</div>`;
  };
  clics(el, (d) => { if (d.s) { sorte = Number(d.s); n = 1; } if (d.a === 'plus') { n++; parler(String(sorte * n)); } afficher(); });
  afficher();
}

// ------------------------------------------------------------ 5. pair ou impair : des paires
export function paires(el) {
  let n = 7;
  const afficher = () => {
    el.innerHTML = `<div class="m-ligne"><span>Jetons : ${reglage('n', 'Jetons')}</span></div><div class="m-centre">${objets(n, 'etoile', { disposition: 'paires' })}</div>
<p class="m-nb" aria-live="polite">${n} : ${n % 2 ? 'impair' : 'pair'}</p><p class="bulle">${n % 2 ? `${(n - 1) / 2} paire${n > 3 ? 's' : ''} et 1 jeton tout seul : ${n} est impair.` : `${n / 2} paire${n > 2 ? 's' : ''}, aucun jeton seul : ${n} est pair.`}</p>`;
  };
  clics(el, (d) => { if (d.c) n = borne(n + Number(d.d), 1, 20); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 6. comparer deux nombres
export function crocodile(el) {
  let a = 47, b = 52;
  const afficher = () => {
    const s = a < b ? '<' : a > b ? '>' : '=', lo = Math.max(0, Math.min(a, b) - 2), hi = Math.min(100, Math.max(a, b) + 2);
    el.innerHTML = `<p class="m-nb m-compare" aria-live="polite">${a} <b class="signe">${s === '<' ? '&lt;' : s === '>' ? '&gt;' : '='}</b> ${b}</p>
<div class="actions"><span>Premier nombre : ${reglage('a', 'Premier nombre')}${reglage('a', 'Premier nombre', 10)}</span><span>Second nombre : ${reglage('b', 'Second nombre')}${reglage('b', 'Second nombre', 10)}</span></div>
${hi - lo <= 24 ? `<div class="m-defile">${dessinBande(lo, hi, { marque: [a, b] })}</div>` : ''}
<p class="bulle">${s === '=' ? 'Les deux nombres sont égaux.' : `${Math.min(a, b)} est plus petit que ${Math.max(a, b)} : la pointe du signe montre le plus petit. ${Math.floor(a / 10) !== Math.floor(b / 10) ? 'Je regarde d\'abord les dizaines.' : 'Mêmes dizaines : je regarde les unités.'}`}</p>`;
  };
  clics(el, (d) => { if (d.c === 'a') a = borne(a + Number(d.d), 0, 100); if (d.c === 'b') b = borne(b + Number(d.d), 0, 100); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 7. casser un nombre en deux tas
export function casser100(el) {
  let n = 76, k = 70;
  const afficher = () => {
    const a = k, b = n - k;
    el.innerHTML = `<div class="actions">${choixBtns('n', [[76, '76'], [58, '58'], [100, '100']], n)}</div>
<div class="m-deux-tas"><div class="m-centre m-tas"><b>Tas 1 : ${a}</b>${dessinBarres(Math.floor(a / 10), a % 10)}</div><div class="m-centre m-tas"><b>Tas 2 : ${b}</b>${dessinBarres(Math.floor(b / 10), b % 10)}</div></div>
<p class="m-nb" aria-live="polite">${n} = ${a} + ${b}</p>
<div class="actions"><span>Une barre : ${btn(`data-k="10"${b < 10 ? ' disabled' : ''}`, '← vers le tas 1')}${btn(`data-k="-10"${a < 10 ? ' disabled' : ''}`, 'vers le tas 2 →')}</span><span>Un cube : ${btn(`data-k="1"${b === 0 ? ' disabled' : ''}`, '← vers le tas 1')}${btn(`data-k="-1"${a === 0 ? ' disabled' : ''}`, 'vers le tas 2 →')}</span></div>
<p class="bulle">${n === 100 && a === 50 ? '100 = 50 + 50 : deux paquets pareils, 100 = 2 × 50 !' : `Toutes ces façons font ${n}.`}</p>`;
  };
  clics(el, (d) => { if (d.n) { n = Number(d.n); k = Math.floor(n / 10) * 10 === n ? n - 20 : Math.floor(n / 10) * 10; } if (d.k) { const w = k + Number(d.k); if (w >= 0 && w <= n) k = w; } afficher(); });
  afficher();
}

// ------------------------------------------------------------ 8. doubles et moitiés
export function doubles(el) {
  let mode = 'double', n = 6;
  const afficher = () => {
    el.innerHTML = `<div class="actions" role="group" aria-label="Mode">${choixBtns('m', [['double', 'Doubler'], ['moitie', 'Partager en deux']], mode)}</div>
<div class="m-deux-tas"><div class="m-centre m-tas"><b>Tas 1</b>${objets(mode === 'double' ? n : n / 2, 'pomme')}</div><div class="m-centre m-tas"><b>Tas 2</b>${objets(mode === 'double' ? n : n / 2, 'pomme')}</div></div>
<p class="m-nb" aria-live="polite">${mode === 'double' ? `Le double de ${n} : ${n} + ${n} = ${2 * n}` : `La moitié de ${n} : ${n / 2} (${n / 2} + ${n / 2} = ${n})`}</p>
<div class="actions"><span>${mode === 'double' ? 'Pommes dans le premier tas' : 'Pommes à partager'} : ${reglage('n', 'Pommes', mode === 'double' ? 1 : 2)}</span></div>`;
  };
  clics(el, (d) => { if (d.m) { mode = d.m; n = mode === 'double' ? 6 : 12; } if (d.c) n = borne(n + Number(d.d), mode === 'double' ? 1 : 2, mode === 'double' ? 10 : 20); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 9. cadre de 10 : rouges et bleus, on échange
export function cadre10(el) {
  let a = 7, b = 3;
  const afficher = () => {
    el.innerHTML = `<div class="m-centre">${cadres(a, b, { nb: a + b > 10 ? 2 : 1 })}</div>
<p class="m-nb" aria-live="polite">${a} + ${b} = ${a + b}</p>
<div class="actions"><span>Rouges : ${reglage('a', 'Jetons rouges')}</span><span>Bleus : ${reglage('b', 'Jetons bleus')}</span>${btn('data-a="echange"', '⇄ Échanger')}</div>
<p class="bulle">${a + b === 10 ? `${a} et ${b} sont des amis de 10 !` : a + b > 10 ? `Je remplis d'abord le cadre de 10, puis je continue : ${a + b}.` : 'Échange les couleurs : le total ne change pas.'}</p>`;
  };
  clics(el, (d) => { if (d.c === 'a') a = borne(a + Number(d.d), 0, 10); if (d.c === 'b') b = borne(b + Number(d.d), 0, 10); if (d.a) [a, b] = [b, a]; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 10. sauts de 10 et de 1 jusqu'à 100
export function sauts100(el) {
  let v = 34, trace = [34];
  const afficher = () => {
    const lo = Math.max(0, Math.floor(Math.min(...trace) / 10) * 10), hi = Math.min(100, Math.max(lo + 20, Math.ceil(Math.max(...trace) / 10) * 10));
    el.innerHTML = `<div class="m-defile">${dessinBande(lo, hi, { marque: trace, sauts: trace.slice(1).map((x, i) => [trace[i], x]) })}</div>
<p class="m-nb" aria-live="polite">${v}</p>
<div class="actions">${btn('data-s="-10"', '− 10')}${btn('data-s="-1"', '− 1')}${btn('data-s="1"', '+ 1')}${btn('data-s="10"', '+ 10')}</div>
<p class="bulle">${trace.length > 1 ? `${trace[0]} ${trace.slice(1).map((x, i) => `${x > trace[i] ? '+' : '−'} ${Math.abs(x - trace[i])}`).join(' ')} = ${v}` : 'Un grand saut, c\'est 10 ; un petit saut, c\'est 1.'}</p>`;
  };
  clics(el, (d) => { if (d.s) { const w = v + Number(d.s); if (w >= 0 && w <= 100) { v = w; trace.push(v); if (trace.length > 9) trace = [trace[trace.length - 1]]; parler(String(v)); } } afficher(); });
  afficher();
}

// ------------------------------------------------------------ 11. paquets pareils : ×
export function fois(el) {
  let a = 4, b = 3;
  const afficher = () => {
    el.innerHTML = `<div class="m-centre">${dessinPaquets(a, b, 'etoile')}</div>
<p class="m-nb" aria-live="polite">${Array(a).fill(b).join(' + ')} = ${a * b}<br>${a} × ${b} = ${a * b}</p>
<div class="actions"><span>Paquets : ${reglage('a', 'Paquets')}</span><span>Dans chaque paquet : ${reglage('b', 'Étoiles par paquet')}</span>${btn('data-a="echange"', '⇄ Échanger')}</div>
<p class="bulle">${a} paquet${a > 1 ? 's' : ''} de ${b} : ${a} × ${b} (${a} fois ${b}). ${b} × ${a} donne le même nombre.</p>`;
  };
  clics(el, (d) => { if (d.c === 'a') a = borne(a + Number(d.d), 1, 6); if (d.c === 'b') b = borne(b + Number(d.d), 1, 6); if (d.a) [a, b] = [b, a]; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 13. la balance des égalités
export function balance2(el) {
  const G = ['15 + 5', '12 + 8', '6 + 4', '9 + 9', '14 + 2'], D = ['4 × 5', '2 × 10', '2 × 5', '10 + 8', '20 − 4', '2 × 8', '25 − 5'];
  let g = 0, d = 0;
  const v = (e) => { const [x, op, y] = e.split(' '); return op === '+' ? +x + +y : op === '−' ? x - y : x * y; };
  const afficher = () => {
    const a = v(G[g]), b = v(D[d]), ang = Math.max(-12, Math.min(12, (b - a) * 1.5));
    el.innerHTML = `<svg class="balance" viewBox="0 0 400 170" role="img" aria-label="Balance"><path d="M200 60 L200 160 M150 160 H250" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
<g transform="rotate(${ang} 200 60)"><line x1="60" y1="60" x2="340" y2="60" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
<g transform="rotate(${-ang} 60 60)"><path d="M20 110 H100 Q100 122 60 122 Q20 122 20 110Z" fill="#2f6fe0"/><text x="60" y="102" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">${G[g]}</text></g>
<g transform="rotate(${-ang} 340 60)"><path d="M300 110 H380 Q380 122 340 122 Q300 122 300 110Z" fill="#e0a40f"/><text x="340" y="102" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">${D[d]}</text></g></g>
<circle cx="200" cy="60" r="9" fill="currentColor"/></svg>
<p class="m-nb" aria-live="polite">${G[g]} <b>${a === b ? '=' : '≠'}</b> ${D[d]}</p>
<div class="actions">${btn('data-g="1"', 'Changer à gauche')}${btn('data-d="1"', 'Changer à droite')}</div>
<p class="bulle">${a === b ? `Les deux côtés valent ${a} : la balance est droite, c'est égal.` : `${a} d'un côté, ${b} de l'autre : ce n'est pas égal (≠).`}</p>`;
  };
  clics(el, (x) => { if (x.g) g = (g + 1) % G.length; if (x.d) d = (d + 1) % D.length; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 14. une histoire : le dessin, puis le calcul
const HIST = [
  { op: '+', t: (a, b) => `Léa a ${a} fleurs. Elle en cueille ${b}.`, q: 'Combien de fleurs a-t-elle ?', d: (a, b) => objets(a + b, 'fleur', { plus: b }), a: [4, 9], b: [2, 5] },
  { op: '−', t: (a, b) => `Il y a ${a} ballons. ${b} ballons s'envolent.`, q: 'Combien en reste-t-il ?', d: (a, b) => objets(a, 'ballon', { barres: b }), a: [8, 14], b: [2, 5] },
  { op: '×', t: (a, b) => `Hugo a ${a} boites de ${b} œufs.`, q: 'Combien d\'œufs a-t-il ?', d: (a, b) => dessinPaquets(a, b, 'oeuf'), a: [2, 4], b: [2, 5] },
];
export function histoire2(el) {
  let h, a, b, etape, bonD;
  const nouvelle = () => { h = HIST[hasard(0, HIST.length - 1)]; a = hasard(...h.a); b = hasard(...h.b); etape = 0; bonD = hasard(0, 1); afficher(); };
  const afficher = (msg = '') => {
    const autre = HIST.find((x) => x.op !== h.op && x.op !== '×') ?? HIST[0], o = { '+': 'fleur', '−': 'ballon', '×': 'oeuf' }[h.op], dessins = [h.d(a, b), (autre.op === '−' ? objets(a, o, { barres: Math.min(b, a - 1) }) : objets(a + b, o, { plus: b }))];
    const ord = bonD ? [dessins[1], dessins[0]] : dessins;
    el.innerHTML = `<p class="m-histoire">${h.t(a, b)} <b>${h.q}</b></p>
${etape === 0 ? `<p class="m-q">Quel dessin raconte l'histoire ?</p><div class="choix-q dessins m-choix">${ord.map((x, i) => `<button type="button" data-dessin="${i === bonD ? 'bon' : 'faux'}">${x}</button>`).join('')}</div>`
    : `<div class="m-centre">${h.d(a, b)}</div><p class="m-q">Quel calcul faut-il faire ?</p><div class="choix-q gros m-choix">${['+', '−', '×'].map((o) => `<button type="button" data-op="${o}">${a} ${o} ${b}</button>`).join('')}</div>`}
<p class="bulle" aria-live="polite">${msg}</p><div class="actions">${btn('data-a="nouvelle"', '🎲 Une autre histoire')}</div>`;
  };
  clics(el, (d) => {
    if (d.a === 'nouvelle') { nouvelle(); return; }
    if (d.dessin) { if (d.dessin === 'bon') { etape = 1; afficher('Oui, c\'est ce dessin.'); } else afficher('Regarde encore : ce dessin ne raconte pas cette histoire.'); return; }
    if (d.op) { const r = h.op === '+' ? a + b : h.op === '−' ? a - b : a * b; afficher(d.op === h.op ? `Bravo ! ${a} ${h.op} ${b} = ${r}.` : `Pas tout à fait : ${h.op === '+' ? 'on ajoute' : h.op === '−' ? 'on enlève' : 'ce sont des paquets pareils'}, donc ${a} ${h.op} ${b} = ${r}.`); }
  });
  nouvelle();
}
