// Manipulations « Nombres et calculs » de 5e primaire : droite à la loupe, sauts sur la droite, comparer des décimaux et
// décomposer 1, machine à astuces, opérations posées pas à pas (décimaux, multiplication, division), estimer, schéma en
// barres d'un problème en deux étapes. Chaque fichier manips/<nom>.js en réexporte une.
import { droite, dec } from '../notions/p5/decimaux-millieme.js';
import { poseMul } from '../notions/p5/multiplication-ecrite.js';
import { etapesDivision } from '../notions/p5/division-ecrite.js';
import { espacer } from '../lettres.js';

const borne = (x, a, b) => Math.max(a, Math.min(b, x));
const hasard = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function clics(el, f) { el.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b && el.contains(b) && !b.disabled) f(b.dataset, b); }); }
const btn = (attrs, txt, label = '') => `<button type="button" class="btn-l" ${attrs}${label ? ` aria-label="${label}"` : ''}>${txt}</button>`;
const choixBtns = (cle, liste, actuel) => liste.map(([v, t]) => btn(`data-${cle}="${v}" aria-pressed="${String(v) === String(actuel)}"`, t)).join('');

// ------------------------------------------------------------ 1. droite graduée à la loupe
export function loupe(el) {
  // v : la valeur montrée (millièmes), u : la valeur d'un petit trait. La droite va de a = v arrondi vers le bas à 10 u.
  let v = 3000, u = 1000;
  const NOM = { 1000: '1 unité', 100: '1 dixième (0,1)', 10: '1 centième (0,01)', 1: '1 millième (0,001)' };
  const afficher = () => {
    const a = Math.floor(v / (10 * u)) * 10 * u, t = (v - a) / u; // la flèche tombe toujours sur un trait
    el.innerHTML = `<div class="m-centre">${droite(a, u, t)}</div>
<p class="m-nb" aria-live="polite">${dec(v) || '0'}</p>
<div class="actions">${btn(`data-d="-1" ${v - u < 0 ? 'disabled' : ''}`, '◀', 'reculer d\'un trait')}${btn('data-d="1"', '▶', 'avancer d\'un trait')}${btn(`data-z="in" ${u === 1 ? 'disabled' : ''}`, '🔍 Agrandir')}${btn(`data-z="out" ${u === 1000 || v % (u * 10) ? 'disabled' : ''}`, 'Réduire')}</div>
<p class="bulle">Ici, un petit trait vaut <b>${NOM[u]}</b>. ${u > 1 ? 'Agrandis : entre deux traits, tu verras 10 petits intervalles.' : 'C\'est le plus petit : le millième.'}${u < 1000 && v % (u * 10) ? ' Pour réduire, place d\'abord la flèche sur un grand trait.' : ''}</p>`;
  };
  clics(el, (d) => {
    if (d.d) v = Math.max(0, Math.min(9999000, v + Number(d.d) * u));
    if (d.z === 'in' && u > 1) u /= 10; // même nombre, vu de plus près
    if (d.z === 'out' && u < 1000 && v % (u * 10) === 0) u *= 10; // le nombre ne change pas
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ 2. sauts sur la droite de 0 à 2
export function sauts(el) {
  let pas = 250, n = 0;
  const afficher = () => {
    const W = 320, x = (v) => 16 + (v * (W - 32)) / 2000;
    let s = `<line x1="8" y1="50" x2="${W - 8}" y2="50" class="dr-l"/>`;
    for (let v = 0; v <= 2000; v += 100) s += `<line x1="${x(v)}" y1="${v % 1000 ? 44 : 38}" x2="${x(v)}" y2="56" class="dr-t${v % 500 ? '' : ' fort'}"/>`;
    for (const v of [0, 1000, 2000]) s += `<text x="${x(v)}" y="76" class="dr-n" text-anchor="middle">${v / 1000}</text>`;
    for (let i = 0; i < n; i++) { const x1 = x(i * pas), x2 = x((i + 1) * pas); s += `<path d="M${x1} 46 Q${(x1 + x2) / 2} ${30 - Math.min(14, pas / 50)} ${x2} 46" class="saut"/>`; }
    const v = n * pas;
    el.innerHTML = `<div class="actions" role="group" aria-label="Le pas">${choixBtns('p', [[100, '0,1'], [200, '0,2'], [500, '0,5'], [250, '0,25'], [125, '0,125']], pas)}</div>
<div class="m-centre"><svg class="droite-q" viewBox="0 0 ${W} 82" width="${W}" role="img" aria-label="Droite de 0 à 2">${s}</svg></div>
<p class="m-nb" aria-live="polite">${n} saut${n > 1 ? 's' : ''} : ${dec(v) || '0'}</p>
<div class="actions">${btn(`data-a="saut" ${v + pas > 2000 ? 'disabled' : ''}`, '+ 1 saut')}</div>
<p class="bulle">${n ? Array.from({ length: n }, (_, i) => dec((i + 1) * pas)).join(' ; ') : 'Saute de ' + dec(pas) + ' en ' + dec(pas) + '.'}${v === 1000 ? ` — Il faut <b>${n} sauts</b> pour arriver à 1.` : ''}</p>`;
  };
  clics(el, (d) => { if (d.p) { pas = Number(d.p); n = 0; } if (d.a === 'saut' && (n + 1) * pas <= 2000) n++; if (d.a === 'zero') n = 0; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 3. comparer des décimaux ; décomposer 1
export function comparerDecimaux(el) {
  let x, y, coupes = 3;
  const nouveau = () => { const e = hasard(1, 20); x = e * 1000 + hasard(1, 9) * 100; y = e * 1000 + hasard(10, 99) * 10; if (Math.random() < 0.5) [x, y] = [y, x]; };
  const afficher = () => {
    // Colonnes : dizaines, unités, virgule, dixièmes, centièmes, millièmes (zéros ajoutés en gris).
    const ch = (v) => { const [e, d = ''] = dec(v).split(','); return [e.length > 1 ? e.at(-2) : '', e.at(-1), ',', ...d.padEnd(3, '·')]; };
    const cx = ch(x), cy = ch(y), diff = cx.findIndex((c, i) => i !== 2 && (c === '·' ? '0' : c) !== (cy[i] === '·' ? '0' : cy[i]));
    const ligne = (c) => c.map((d, i) => `<span class="${i === diff ? 'diff' : ''}${d === '·' ? ' ajoute' : ''}">${d === '·' ? '0' : d}</span>`).join('');
    const sg = x < y ? '&lt;' : x > y ? '&gt;' : '=';
    const barre = Array.from({ length: 10 }, (_, i) => `<button type="button" class="dx${i < coupes ? ' on' : ''}" data-c="${i + 1}" aria-label="${i + 1} dixièmes"></button>`).join('');
    el.innerHTML = `<div class="cmp5"><div class="cmp5-t"><span>D</span><span>U</span><span></span><span>d</span><span>c</span><span>m</span></div><div class="cmp5-l">${ligne(cx)}</div><div class="cmp5-l">${ligne(cy)}</div></div>
<p class="m-nb" aria-live="polite">${dec(x)} ${sg} ${dec(y)}</p>
<p class="bulle">Je compare de gauche à droite : la première colonne différente (en couleur) décide. Les zéros en gris, ajoutés à la fin, ne changent rien.</p>
<div class="actions">${btn('data-a="n"', 'Deux autres nombres')}</div>
<p class="m-q">Décomposer 1 : touche la barre pour la couper.</p><div class="barre10">${barre}</div>
<p class="m-nb">1 = ${dec(coupes * 100) || '0'} + ${dec((10 - coupes) * 100) || '0'}</p>`;
  };
  clics(el, (d) => { if (d.a === 'n') nouveau(); if (d.c) coupes = Number(d.c) === coupes ? coupes - 1 : Number(d.c); afficher(); });
  nouveau(); afficher();
}

// ------------------------------------------------------------ 4. machine à astuces
const ASTUCES = {
  'x9': ['× 9', (n) => [`${n} × 10 = ${espacer(n * 10)}`, `${espacer(n * 10)} − ${n} = ${espacer(n * 9)}`]],
  'x99': ['× 99', (n) => [`${n} × 100 = ${espacer(n * 100)}`, `${espacer(n * 100)} − ${n} = ${espacer(n * 99)}`]],
  'x11': ['× 11', (n) => [`${n} × 10 = ${espacer(n * 10)}`, `${espacer(n * 10)} + ${n} = ${espacer(n * 11)}`]],
  'x101': ['× 101', (n) => [`${n} × 100 = ${espacer(n * 100)}`, `${espacer(n * 100)} + ${n} = ${espacer(n * 101)}`]],
  'x110': ['× 110', (n) => [`${n} × 100 = ${espacer(n * 100)}`, `${n} × 10 = ${espacer(n * 10)}`, `${espacer(n * 100)} + ${espacer(n * 10)} = ${espacer(n * 110)}`]],
  'x25': ['× 25', (n) => [`${n} × 100 = ${espacer(n * 100)}`, `${espacer(n * 100)} : 4 = ${dec(n * 25000)}`]],
  'x0,5': ['× 0,5', (n) => [`la moitié de ${n} = ${dec(n * 500)}`]],
  'x0,25': ['× 0,25', (n) => [`la moitié de ${n} = ${dec(n * 500)}`, `la moitié de ${dec(n * 500)} = ${dec(n * 250)}`]],
  'x0,1': ['× 0,1', (n) => [`${n} : 10 = ${dec(n * 100)}`]],
  'd25': [': 25', (n) => [`${espacer(n * 100)} : 100 = ${n}`, `${n} × 4 = ${n * 4}`]],
  'd50': [': 50', (n) => [`${espacer(n * 100)} : 100 = ${n}`, `${n} × 2 = ${n * 2}`]],
};
export function astuces(el) {
  let a = 'x9', n = 34;
  const afficher = () => {
    const [nom, f] = ASTUCES[a], calc = a.startsWith('d') ? `${espacer(n * 100)} ${nom}` : `${n} ${nom}`;
    el.innerHTML = `<div class="actions" role="group" aria-label="Astuce">${choixBtns('a', Object.entries(ASTUCES).map(([k, v]) => [k, v[0]]), a)}</div>
<p class="m-nb" aria-live="polite">${calc}</p><ol class="etapes-calc">${f(n).map((x) => `<li>${x}</li>`).join('')}</ol>
<div class="actions">${btn('data-n="1"', '🎲 Un autre nombre')}</div>`;
  };
  clics(el, (d) => { if (d.a) a = d.a; if (d.n) n = hasard(12, 99); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 5. addition / soustraction de décimaux posée pas à pas
export function poseeDecimaux(el) {
  let op = '+', x, y, etape = 0;
  const nouveau = () => { x = hasard(10, 99) * 1000 + hasard(1, 9) * 100; y = hasard(1, 9) * 1000 + hasard(10, 999); if (op === '−' && y >= x) [x, y] = [y + 1000, x]; etape = 0; };
  // Virgule sous virgule ; avec zeros = true, on complète à 3 chiffres après la virgule.
  const aligne = (zeros, r = null) => {
    const ecr = (v) => { const [e, d] = dec(v).split(','); return [e, zeros ? (d ?? '').padEnd(3, '0') : d ?? '']; };
    const L = [ecr(x), ecr(y), ...(r !== null ? [ecr(r)] : [])], we = Math.max(...L.map((l) => l[0].length)) + 1;
    const ligne = ([e, d], signe = ' ') => `${signe}${e.padStart(we)},${d.padEnd(3)}`;
    return `<pre class="pose">${ligne(L[0])}\n${ligne(L[1], op)}${r !== null ? `\n${'─'.repeat(we + 5)}\n${ligne(L[2])}` : ''}</pre>`;
  };
  const afficher = () => {
    const r = op === '+' ? x + y : x - y;
    const vue = etape === 0 ? `<p class="m-nb">${dec(x)} ${op} ${dec(y)}</p>` : aligne(etape >= 2, etape === 3 ? r : null);
    const msg = ['Voici le calcul. Comment placer les nombres ?', 'Virgule sous virgule : les unités sous les unités, les dixièmes sous les dixièmes…', 'J\'ajoute des zéros pour avoir 3 chiffres après chaque virgule.', `Je calcule de droite à gauche, et je remets la virgule : ${dec(x)} ${op} ${dec(y)} = ${dec(r)}.`][etape];
    el.innerHTML = `<div class="actions" role="group" aria-label="Opération">${choixBtns('o', [['+', 'Addition'], ['−', 'Soustraction']], op)}</div>
<div class="m-centre">${vue}</div><p class="bulle" aria-live="polite">${msg}</p>
<div class="actions">${btn(`data-a="suite" ${etape === 3 ? 'disabled' : ''}`, 'Étape suivante')}${btn('data-a="n"', 'Autres nombres')}</div>`;
  };
  clics(el, (d) => { if (d.o) { op = d.o; nouveau(); } if (d.a === 'suite') etape = Math.min(3, etape + 1); if (d.a === 'n') nouveau(); afficher(); });
  nouveau(); afficher();
}

// ------------------------------------------------------------ 6. multiplication posée pas à pas
export function multiplicationPosee(el) {
  let a = 346, b = 27, etape = 0;
  const afficher = () => {
    const u = b % 10, dz = Math.floor(b / 10), l1 = a * u, l2 = a * dz * 10;
    const cache = etape === 0 ? 'tout' : etape === 1 ? 'l2' : etape === 2 ? 'total' : null;
    let vue = poseMul(a, b, { cache: cache === 'tout' ? 'l1' : cache });
    if (cache === 'tout') vue = vue.replace(/\n[^\n]*\n[^\n]*\n─+\n[^\n]*<\/pre>$/s, '</pre>');
    if (cache === 'l2') vue = poseMul(a, b, { cache: 'l2' }).replace(/\n─+\n[^\n]*<\/pre>$/s, '</pre>');
    const msg = [`Je vais multiplier ${a} par ${b} : d'abord par les unités (${u}), puis par les dizaines (${dz}).`, `× les unités : ${a} × ${u} = ${espacer(l1)}.`, `× les dizaines : j'écris d'abord un zéro, puis ${a} × ${dz} → ${espacer(l2)}.`, `J'additionne les deux lignes : ${espacer(l1)} + ${espacer(l2)} = ${espacer(a * b)}.`][etape];
    el.innerHTML = `<div class="m-centre">${vue}</div><p class="bulle" aria-live="polite">${msg}</p>
<div class="actions">${btn(`data-a="suite" ${etape === 3 ? 'disabled' : ''}`, 'Étape suivante')}${btn('data-a="n"', 'Une autre multiplication')}</div>`;
  };
  clics(el, (d) => { if (d.a === 'suite') etape = Math.min(3, etape + 1); if (d.a === 'n') { a = hasard(102, 989); b = hasard(12, 98); if (b % 10 === 0) b++; etape = 0; } afficher(); });
  afficher();
}

// ------------------------------------------------------------ 7. division posée pas à pas
export function divisionPosee(el) {
  let n = 857, d = 6, etape = 0;
  const afficher = () => {
    const E = etapesDivision(n, d), vues = E.slice(0, etape).map((e, k) => `<li>${k ? `J'abaisse le ${String(e.cur).slice(-1)} → ${e.cur}. ` : ''}${e.cur} : ${d} → <b>${e.q}</b> ; ${e.q} × ${d} = ${e.q * d} ; ${e.cur} − ${e.q * d} = ${e.r}</li>`).join('');
    const q = E.slice(0, etape).map((e) => e.q).join('').replace(/^0+(?=\d)/, ''), fini = etape === E.length;
    el.innerHTML = `<p class="m-nb">${espacer(n)} : ${d}</p><ol class="etapes-calc">${vues}</ol>
<p class="bulle" aria-live="polite">${etape === 0 ? 'Combien de fois ? Je multiplie, je soustrais, j\'abaisse.' : fini ? `Quotient <b>${espacer(Math.floor(n / d))}</b>, reste <b>${n % d}</b>. Vérification : ${espacer(Math.floor(n / d))} × ${d} + ${n % d} = ${espacer(n)}.` : `Quotient pour l'instant : ${q}…`}</p>
<div class="actions">${btn(`data-a="suite" ${fini ? 'disabled' : ''}`, 'Étape suivante')}${btn('data-a="n"', 'Une autre division')}</div>`;
  };
  clics(el, (x) => { if (x.a === 'suite') etape++; if (x.a === 'n') { d = hasard(2, 9); n = hasard(100, 9999); etape = 0; } afficher(); });
  afficher();
}

// ------------------------------------------------------------ 8. estimer, puis vérifier à la calculatrice
export function estimer(el) {
  let a, b, op, etape, faux;
  // Comme dans les exercices : à la dizaine sous 1 000, à la centaine au-delà, et jamais un 5 à arrondir.
  const arr = (x) => (x < 1000 ? Math.round(x / 10) * 10 : Math.round(x / 100) * 100);
  const sans5 = (x) => (x < 1000 ? x % 10 !== 5 : Math.floor((x % 100) / 10) !== 5);
  const nouveau = () => {
    op = Math.random() < 0.5 ? '+' : '×';
    do { a = op === '+' ? hasard(1100, 8900) : hasard(12, 99); b = op === '+' ? hasard(1100, 8900) : hasard(12, 99); } while (!sans5(a) || !sans5(b));
    faux = Math.random() < 0.4; etape = 0;
  };
  const afficher = () => {
    const est = op === '+' ? arr(a) + arr(b) : arr(a) * arr(b), exact = op === '+' ? a + b : a * b, aff = faux ? exact * 10 : exact;
    const fin = faux ? `La calculatrice affiche ${espacer(aff)}. C'est très loin de ${espacer(est)} : ce résultat ne peut pas être juste. Une touche a été mal tapée.` : `La calculatrice affiche ${espacer(aff)}. C'est proche de ${espacer(est)} : le résultat est sans doute juste.`;
    const msg = [`Combien environ ? Arrondis d'abord les nombres.`, `J'arrondis : ${espacer(arr(a))} ${op} ${espacer(arr(b))} = ${espacer(est)}.`, fin][etape];
    el.innerHTML = `<p class="m-nb">${espacer(a)} ${op} ${espacer(b)}</p><p class="bulle" aria-live="polite">${msg}</p>
<div class="actions">${btn(`data-a="suite" ${etape === 2 ? 'disabled' : ''}`, etape === 0 ? 'Estimer' : 'Calculatrice')}${btn('data-a="n"', 'Un autre calcul')}</div>`;
  };
  clics(el, (d) => { if (d.a === 'suite') etape++; if (d.a === 'n') nouveau(); afficher(); });
  nouveau(); afficher();
}

// ------------------------------------------------------------ 9. un problème en deux étapes, en barres
export function problemeBarres(el) {
  let etape = 0;
  const afficher = () => {
    const W = 300, k = (W - 20) / 124, bar = (x, w, cls, t) => `<rect x="${10 + x * k}" y="0" width="${w * k}" height="34" class="${cls}"/><text x="${10 + (x + w / 2) * k}" y="23" text-anchor="middle" class="pb-t">${t}</text>`;
    let s = bar(0, 124, 'pb-tout', '124 élèves');
    if (etape >= 1) s = bar(0, 38, 'pb-a', '38') + bar(38, 86, 'pb-b', etape >= 2 ? '86 élèves' : '?');
    if (etape >= 3) { s = bar(0, 38, 'pb-a', '38'); for (let i = 0; i < 14; i++) s += `<rect x="${10 + (38 + i * 6) * k}" y="0" width="${6 * k}" height="34" class="pb-eq"/>`; s += `<rect x="${10 + 122 * k}" y="0" width="${2 * k}" height="34" class="pb-reste"/>`; }
    const msg = ['L\'école a 124 élèves. 38 vont à la piscine, les autres font des équipes de 6 dans la cour. Combien d\'équipes ?', 'D\'abord : combien d\'élèves dans la cour ?', '124 − 38 = 86 élèves dans la cour.', 'Ensuite : 86 : 6 = 14 équipes, et il reste 2 élèves.'][etape];
    el.innerHTML = `<div class="m-centre"><svg class="g4" viewBox="0 0 ${W} 36" width="${W}" role="img" aria-label="Schéma en barres">${s}</svg></div><p class="bulle" aria-live="polite">${msg}</p>
<div class="actions">${btn(`data-a="suite" ${etape === 3 ? 'disabled' : ''}`, 'Étape suivante')}</div>`;
  };
  clics(el, (d) => { if (d.a === 'suite') etape = Math.min(3, etape + 1); if (d.a === 'z') etape = 0; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 7 bis. division par paquets (soustractions successives)
// Le trésor des pirates : on donne à chacun des paquets faciles (100, 10, 5, 2, 1), on enlève ce qu'on a donné,
// jusqu'à ce qu'il ne reste plus assez pour tout le monde. En dessous, la même division en potence.
export function divisionPaquets(el) {
  let n = 857, d = 6, reste = n, lignes = [];
  const PAQUETS = [100, 10, 5, 2, 1];
  const afficher = () => {
    const recu = lignes.reduce((s, l) => s + l.p, 0), fini = reste < d;
    const bulle = lignes.length === 0
      ? `${d} pirates partagent ${espacer(n)} pièces d'or. Ma boite à outils : ${d} × 100 = ${espacer(d * 100)}, ${d} × 10 = ${d * 10}, ${d} × 5 = ${d * 5}, ${d} × 2 = ${d * 2}. Choisis un paquet.`
      : fini ? `Il reste ${reste} pièce${reste > 1 ? 's' : ''} : pas assez pour ${d} pirates. Chacun reçoit ${lignes.map((l) => l.p).join(' + ')} = <b>${espacer(recu)}</b> pièces. ${espacer(n)} : ${d} = ${espacer(recu)}, reste ${reste}.`
      : `Chaque pirate a déjà ${espacer(recu)} pièces. Il reste ${espacer(reste)} pièces dans le coffre : donne encore un paquet.`;
    el.innerHTML = `<p class="m-nb">Dans le coffre : <b>${espacer(reste)}</b> pièces · Pour chaque pirate : <b>${espacer(recu)}</b></p>
<ol class="etapes-calc">${lignes.map((l) => `<li>Je donne ${l.p} à chacun : ${d} × ${l.p} = ${espacer(d * l.p)}. Il reste ${espacer(l.avant)} − ${espacer(d * l.p)} = ${espacer(l.avant - d * l.p)}.</li>`).join('')}</ol>
<p class="bulle" aria-live="polite">${bulle}</p>
<div class="actions">${PAQUETS.map((p) => btn(`data-p="${p}" ${d * p > reste ? 'disabled' : ''}`, `Donner ${p}`, `Donner ${p} pièce${p > 1 ? 's' : ''} à chaque pirate`)).join('')}${btn('data-a="n"', 'Un autre trésor')}</div>
<div class="m-potence"><p class="m-q">La même division, en potence :</p><div class="m-sous"></div></div>`;
    divisionPoseeDe(el.querySelector('.m-sous'), n, d);
  };
  clics(el, (x) => {
    if (x.p) { const p = Number(x.p); if (d * p <= reste) { lignes.push({ p, avant: reste }); reste -= d * p; } }
    if (x.a === 'n') { d = hasard(3, 9); n = hasard(100, 999); reste = n; lignes = []; }
    if (x.p || x.a === 'n') afficher();
  });
  afficher();
}
// La potence pas à pas, pour un dividende et un diviseur donnés (sans bouton « une autre division »).
function divisionPoseeDe(el, n, d) {
  let etape = 0;
  const afficher = () => {
    const E = etapesDivision(n, d), vues = E.slice(0, etape).map((e, k) => `<li>${k ? `J'abaisse le ${String(e.cur).slice(-1)} → ${e.cur}. ` : ''}${e.cur} : ${d} → <b>${e.q}</b> ; ${e.q} × ${d} = ${e.q * d} ; ${e.cur} − ${e.q * d} = ${e.r}</li>`).join('');
    const fini = etape === E.length;
    el.innerHTML = `<p class="m-nb">${espacer(n)} : ${d}</p><ol class="etapes-calc">${vues}</ol><p class="bulle">${etape === 0 ? 'Combien de fois ? Je multiplie, je soustrais, j\'abaisse.' : fini ? `Quotient <b>${espacer(Math.floor(n / d))}</b>, reste <b>${n % d}</b> : le même résultat qu'avec les paquets.` : 'Étape suivante ?'}</p>
<div class="actions">${btn(`data-a="pot" ${fini ? 'disabled' : ''}`, 'Étape suivante')}</div>`;
  };
  el.addEventListener('click', (ev) => { const b = ev.target.closest('button[data-a="pot"]'); if (b && !b.disabled) { ev.stopPropagation(); etape++; afficher(); } });
  afficher();
}
