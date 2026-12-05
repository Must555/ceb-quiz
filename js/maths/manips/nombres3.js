// Manipulations « Nombres et calculs » de 3e primaire (« Je découvre ») : plaques, barres et cubes ; la grenouille qui
// saute ; la droite graduée et sa loupe ; comparer ; casser un nombre, 1 000 et 100 ; le tas qui double ; les jetons en
// rangées ; les tables 2-4 et 3-6 ; la suite qui se construit ; partager ou faire des paquets ; le calcul découpé ; la
// machine × 2, × 10 ; l'opération posée ; la balance des égalités ; le problème en barres.
// Chaque fichier js/maths/manips/<nom>.js en réexporte une sous le nom monter(el, options).
import { enLettres, espacer as esp } from '../lettres.js';
import { blocs, droite, rangees } from '../dessins-p3.js';
import { colonnes } from '../notions/p4/calcul-ecrit.js';
import { etapes3 } from '../notions/p3/additions-soustractions-ecrites.js';

const borne = (x, a, b) => Math.max(a, Math.min(b, x));
const hasard = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function clics(el, f) { el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && el.contains(b) && !b.disabled) f(b.dataset, b); }); }
const btn = (attrs, txt, label = '') => `<button type="button" class="btn-l" ${attrs}${label ? ` aria-label="${label}"` : ''}>${txt}</button>`;
const choixBtns = (cle, liste, actuel) => liste.map(([v, t]) => btn(`data-${cle}="${v}" aria-pressed="${String(v) === String(actuel)}"`, t)).join('');
const reglage = (cle, etiquette, pas = 1) => `<span class="m-reglage">${btn(`data-c="${cle}" data-d="-${pas}"`, '−', `${etiquette} : moins`)}${btn(`data-c="${cle}" data-d="${pas}"`, '+', `${etiquette} : plus`)}</span>`;
const pl = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
// Réglage − / + dont les boutons se désactivent aux bornes.
const reglageB = (cle, etiquette, v, min, max, pas = 1) => `<span class="m-reglage">${btn(`data-c="${cle}" data-d="-${pas}" ${v - pas < min ? 'disabled' : ''}`, '−', `${etiquette} : moins`)}${btn(`data-c="${cle}" data-d="${pas}" ${v + pas > max ? 'disabled' : ''}`, '+', `${etiquette} : plus`)}</span>`;

// ------------------------------------------------------------ 1. plaques, barres, cubes
export function blocs3(el) {
  let c = 3, d = 4, u = 7;
  const afficher = () => {
    const n = c * 100 + d * 10 + u;
    el.innerHTML = `<div class="m-centre">${blocs(c, d, u)}</div>
<p class="m-nb" aria-live="polite">${esp(n)}<small>${enLettres(n)}</small></p>
<div class="actions"><span>Plaques de 100 : ${reglageB('c', 'Plaques', c, 0, 10)}</span><span>Barres de 10 : ${reglageB('d', 'Barres', d, 0, c === 10 ? 0 : 9)}</span><span>Cubes : ${reglageB('u', 'Cubes', u, 0, c === 10 ? 0 : 9)}</span></div>
<p class="bulle">${pl(c, 'centaine')}, ${pl(d, 'dizaine')} et ${pl(u, 'unité')} : ${esp(n)} = ${[c * 100, d * 10, u].filter(Boolean).map(esp).join(' + ') || 0}.${d === 0 && c && u ? ' Pas de barre : le 0 garde la place des dizaines.' : ''}</p>`;
  };
  clics(el, (x) => { if (x.c) { const v = { c, d, u }; v[x.c] = borne(v[x.c] + Number(x.d), 0, x.c === 'c' ? 10 : 9); ({ c, d, u } = v); if (c === 10) { d = 0; u = 0; } afficher(); } });
  afficher();
}

// ------------------------------------------------------------ 2. la grenouille qui saute
export function grenouille(el) {
  let k = 25, n = 0;
  const afficher = () => {
    const pos = n * k, pas = k >= 50 ? k : 50;
    el.innerHTML = `<div class="actions" role="group" aria-label="Taille du saut">${choixBtns('k', [10, 20, 25, 50, 100, 200, 250].map((v) => [v, String(v)]), k)}</div>
<div class="m-centre m-defile">${droite(0, 1000, pas, { ecrits: [0, 250, 500, 750, 1000], fleche: pos })}</div>
<p class="m-nb" aria-live="polite">${esp(pos)}<small>${pl(n, 'saut')} de ${k}</small></p>
<div class="actions">${btn(`data-a="saut" ${pos + k > 1000 ? 'disabled' : ''}`, '🐸 Sauter')}${btn('data-a="zero"', 'Revenir à 0')}</div>
<p class="bulle">${n ? `${n > 6 ? '…, ' : ''}${Array.from({ length: n }, (_, i) => esp((i + 1) * k)).slice(-6).join(', ')}` : `Compte par ${k} : chaque saut ajoute ${k}.`}${pos === 1000 ? ` : 1 000 en ${n} sauts !` : ''}</p>`;
  };
  clics(el, (x) => { if (x.k) { k = Number(x.k); n = 0; } if (x.a === 'saut') n++; if (x.a === 'zero') n = 0; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 3. la droite graduée et sa loupe
export function droite3(el) {
  let v = 340, g = 100;
  const afficher = () => {
    const [de, a] = g === 100 ? [0, 1000] : g === 50 ? (v < 500 ? [0, 500] : [500, 1000]) : [Math.floor(v / 100) * 100 === 1000 ? 900 : Math.floor(v / 100) * 100, (Math.floor(v / 100) * 100 === 1000 ? 900 : Math.floor(v / 100) * 100) + 100];
    const val = Math.round(v / g) * g;
    el.innerHTML = `<div class="actions" role="group" aria-label="Graduation">${choixBtns('g', [[100, 'De 100 en 100'], [50, 'De 50 en 50'], [10, 'De 10 en 10 (loupe)']], g)}</div>
<div class="m-centre m-defile">${droite(de, a, g, { ecrits: [de, a], fleche: val })}</div>
<p class="m-nb" aria-live="polite">${esp(val)}</p>
<div class="actions">${btn(`data-m="-1" ${val - g < de ? 'disabled' : ''}`, '◀', 'Reculer d\'un trait')}${btn(`data-m="1" ${val + g > a ? 'disabled' : ''}`, '▶', 'Avancer d\'un trait')}</div>
<p class="bulle">De ${esp(de)} à ${esp(a)}, il y a 10 intervalles : chaque petit trait vaut <b>${g}</b>.</p>`;
    v = val;
  };
  clics(el, (x) => { if (x.g) g = Number(x.g); if (x.m) v += Number(x.m) * g; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 4. comparer rang par rang
export function comparer3(el) {
  let a, b, etape;
  const nouveau = () => { a = hasard(100, 999); b = Math.random() < 0.6 ? Math.floor(a / 100) * 100 + hasard(0, 99) : hasard(100, 999); if (a === b) b = a === 999 ? 998 : a + 1; etape = 0; };
  const ch = (n, r) => Math.floor(n / 10 ** r) % 10;
  const afficher = () => {
    const r = [2, 1, 0][Math.min(etape, 3) - 1], noms = ['unités', 'dizaines', 'centaines'], mots = ['cubes', 'barres', 'plaques'];
    let msg = 'Compare d\'abord les plaques (les centaines).';
    let fini = false;
    if (etape > 0) {
      const ca = ch(a, r), cb = ch(b, r);
      if (ca !== cb) { msg = `${mots[r][0].toUpperCase() + mots[r].slice(1)} : ${ca} et ${cb}. ${ca > cb ? esp(a) : esp(b)} a plus de ${noms[r]} : ${esp(a)} ${a > b ? '>' : '<'} ${esp(b)}.`; fini = true; }
      else msg = `${mots[r][0].toUpperCase() + mots[r].slice(1)} : ${ca} et ${cb}, c'est pareil. Je regarde le rang suivant.`;
    }
    el.innerHTML = `<div class="m-centre m-deux"><div>${blocs(ch(a, 2), ch(a, 1), ch(a, 0), { t: 3.4 })}<p class="m-nb">${esp(a)}</p></div><p class="m-nb m-signe" aria-live="polite">${fini ? (a > b ? '>' : '<') : '?'}</p><div>${blocs(ch(b, 2), ch(b, 1), ch(b, 0), { t: 3.4 })}<p class="m-nb">${esp(b)}</p></div></div>
<p class="bulle" aria-live="polite">${msg}${fini ? ' La bouche du crocodile s\'ouvre vers le plus grand.' : ''}</p>
<div class="actions">${btn(`data-a="suite" ${fini || etape >= 3 ? 'disabled' : ''}`, ['Comparer les centaines', 'Comparer les dizaines', 'Comparer les unités', '—'][etape])}${btn('data-a="n"', '🎲 Autres nombres')}</div>`;
    return fini;
  };
  clics(el, (x) => { if (x.a === 'suite') etape++; if (x.a === 'n') nouveau(); afficher(); });
  nouveau(); afficher();
}

// ------------------------------------------------------------ 5. casser un nombre ; casser 1 000 et 100
export function casser3(el) {
  let mode = 'nombre', n = 347, tot = 1000, a = 250, f = 4;
  const afficher = () => {
    let vue = '', msg = '';
    if (mode === 'nombre') {
      const c = Math.floor(n / 100), d = Math.floor(n / 10) % 10, u = n % 10;
      vue = `${blocs(c, d, u)}<p class="m-nb">${esp(n)}</p>`;
      msg = `${esp(n)} = ${[c * 100, d * 10, u].filter(Boolean).join(' + ')} = ${pl(c, 'centaine')} + ${pl(d, 'dizaine')} + ${pl(u, 'unité')} = ${c * 10 + d} dizaines + ${pl(u, 'unité')}.`;
    } else if (mode === 'deux') {
      vue = `<p class="m-nb">${esp(tot)} = ${esp(a)} + ${esp(tot - a)}</p>`;
      msg = `Deux paquets : ${esp(a)} et ${esp(tot - a)}. Je vérifie : ${esp(a)} + ${esp(tot - a)} = ${esp(tot)}.`;
    } else {
      const fs = tot === 100 ? [2, 4, 5, 10, 20, 25, 50] : [2, 4, 5, 10, 100, 200, 250, 500];
      if (!fs.includes(f)) f = 4;
      vue = `<p class="m-nb">${esp(tot)} = ${f} × ${esp(tot / f)}</p>`;
      msg = `${f} paquets pareils de ${esp(tot / f)} font ${esp(tot)}.`;
    }
    const fs = tot === 100 ? [2, 4, 5, 10, 20, 25, 50] : [2, 4, 5, 10, 100, 200, 250, 500];
    el.innerHTML = `<div class="actions" role="group" aria-label="Que casser ?">${choixBtns('mode', [['nombre', 'Un nombre'], ['deux', 'En deux paquets'], ['pareils', 'En paquets pareils']], mode)}</div>
${mode === 'nombre' ? '' : `<div class="actions" role="group" aria-label="Nombre à casser">${choixBtns('tot', [[100, '100'], [1000, '1 000']], tot)}</div>`}
<div class="m-centre">${vue}</div>
<div class="actions">${mode === 'nombre' ? btn('data-a="n"', '🎲 Un autre nombre') : mode === 'deux' ? `<span>Premier paquet : ${reglage('a', 'Premier paquet', tot === 100 ? 5 : 50)}</span>` : choixBtns('f', fs.map((x) => [x, `${x} paquets`]), f)}</div>
<p class="bulle" aria-live="polite">${msg}</p>`;
  };
  clics(el, (x) => {
    if (x.mode) mode = x.mode;
    if (x.tot) { tot = Number(x.tot); a = tot / 4; }
    if (x.c === 'a') a = borne(a + Number(x.d), tot === 100 ? 5 : 50, tot - (tot === 100 ? 5 : 50));
    if (x.f) f = Number(x.f);
    if (x.a === 'n') n = hasard(101, 999);
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ 6. le tas qui double, qu'on partage
export function tas3(el) {
  let depart = 12, n = 12;
  const nom = () => ({ 1: 'le nombre de départ', 2: `le double de ${depart}`, 4: `le quadruple de ${depart}`, 0.5: `la moitié de ${depart}`, 0.25: `le quart de ${depart}`, 8: `8 fois ${depart}` })[n / depart] ?? '';
  const afficher = () => {
    el.innerHTML = `<div class="m-centre m-tas">${rangees(n, Math.min(n, 12))}</div>
<p class="m-nb" aria-live="polite">${n}<small>${nom()}</small></p>
<div class="actions">${btn(`data-a="double" ${n * 2 > 96 ? 'disabled' : ''}`, '× 2 Doubler')}${btn(`data-a="moitie" ${n % 2 || n < 2 ? 'disabled' : ''}`, ': 2 Partager en 2')}${btn('data-a="autre"', '🎲 Un autre tas')}</div>
<p class="bulle">Doubler deux fois, c'est le <b>quadruple</b> (× 4). Partager deux fois en 2, c'est le <b>quart</b> (: 4).</p>`;
  };
  clics(el, (x) => { if (x.a === 'double') n *= 2; if (x.a === 'moitie') n /= 2; if (x.a === 'autre') { depart = 4 * hasard(2, 6); n = depart; } afficher(); });
  afficher();
}

// ------------------------------------------------------------ 7. les jetons en rangées
export function rangees3(el) {
  let n = 12, k = 3;
  const afficher = () => {
    const reste = n % k;
    el.innerHTML = `<div class="m-centre">${rangees(n, k)}</div>
<div class="actions"><span>Jetons : ${reglageB('n', 'Jetons', n, 2, 40)}</span>${choixBtns('k', [2, 3, 4, 5, 6, 10].map((v) => [v, `Rangées de ${v}`]), k)}</div>
<p class="bulle" aria-live="polite">${n} jetons en rangées de ${k} : ${Math.floor(n / k)} rangée${Math.floor(n / k) > 1 ? 's' : ''} complète${Math.floor(n / k) > 1 ? 's' : ''}${reste ? ` et ${reste} jeton${reste > 1 ? 's' : ''} de reste (en rouge). ${n} n'est pas un multiple de ${k}.` : `, rien ne reste. ${n} est un multiple de ${k}, et ${k} est un diviseur de ${n}.`}</p>`;
  };
  clics(el, (x) => { if (x.c === 'n') n = borne(n + Number(x.d), 2, 40); if (x.k) k = Number(x.k); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 8. les tables 2-4 et 3-6 sur le tableau des nombres
export function tables3(el) {
  let t = 2;
  const afficher = () => {
    const base = t === 4 ? 2 : t === 6 ? 3 : null, l = Array.from({ length: 10 }, (_, i) => t * (i + 1));
    let s = '';
    for (let i = 0; i < 60; i++) { const v = i + 1, x = 2 + (i % 10) * 32, y = 2 + Math.floor(i / 10) * 32; s += `<rect x="${x}" y="${y}" width="32" height="32" class="case-b${l.includes(v) ? ' marque' : ''}"/><text x="${x + 16}" y="${y + 21}" class="nb-b">${v}</text>`; }
    el.innerHTML = `<div class="actions" role="group" aria-label="Table">${choixBtns('t', [[2, 'Table de 2'], [4, 'Table de 4'], [3, 'Table de 3'], [6, 'Table de 6']], t)}</div>
<div class="m-centre m-defile"><svg class="bande tab3" viewBox="0 0 324 196" width="324" role="img" aria-label="Le tableau des nombres de 1 à 60">${s}</svg></div>
<p class="bulle" aria-live="polite">Table de ${t} : ${l.join(', ')}.${base ? ` Chaque nombre est le <b>double</b> du nombre de la table de ${base} : ${Array.from({ length: 5 }, (_, i) => `${base * (i + 1)} → ${t * (i + 1)}`).join(', ')}…` : ''}</p>`;
  };
  clics(el, (x) => { if (x.t) { t = Number(x.t); afficher(); } });
  afficher();
}

// ------------------------------------------------------------ 9. la suite qui se construit
export function suite3(el) {
  let depart = 5, regle = '+ 3';
  const REGLES = ['+ 3', '+ 10', '+ 25', '− 10', '× 2'];
  const bornes = () => (regle === '− 10' ? [80, 200] : regle === '× 2' ? [1, 30] : [1, 200]);
  const afficher = () => {
    const [mn, mx] = bornes(); depart = borne(depart, mn, mx);
    const l = [depart];
    for (let i = 0; i < 7; i++) { const x = l[l.length - 1], y = regle === '× 2' ? x * 2 : regle.startsWith('−') ? x - Number(regle.slice(2)) : x + Number(regle.slice(2)); if (y < 0 || y > 1000) break; l.push(y); }
    el.innerHTML = `<div class="actions" role="group" aria-label="Règle">${choixBtns('r', REGLES.map((r) => [r, r]), regle)}</div>
<div class="actions"><span>Départ : ${reglageB('dep', 'Départ', depart, mn, mx)}</span></div>
<p class="m-nb m-suite" aria-live="polite">${l.map(esp).join(' ; ')}</p>
<p class="bulle">La règle <b>${regle}</b> fait passer d'un nombre au suivant. Pour la retrouver, je compare deux nombres qui se suivent.</p>`;
  };
  clics(el, (x) => { if (x.r) regle = x.r; if (x.c === 'dep') depart += Number(x.d); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 10. partager ou faire des paquets
export function partage3(el) {
  let mode = 'partager', n = 12, d = 3, donnes = 0;
  const afficher = () => {
    const q = n / d, fini = donnes >= n;
    let vue;
    if (mode === 'partager') {
      const parts = Array.from({ length: d }, (_, i) => Math.floor(donnes / d) + (i < donnes % d ? 1 : 0));
      vue = `<div class="m-parts">${parts.map((p, i) => `<div class="m-part"><b>Enfant ${i + 1}</b>${p ? rangees(p, Math.min(p, 5)) : ''}<span>${p}</span></div>`).join('')}</div><p class="m-msg">Il reste ${n - donnes} jeton${n - donnes > 1 ? 's' : ''} à donner.</p>`;
    } else vue = rangees(n, d);
    el.innerHTML = `<div class="actions" role="group" aria-label="Façon de diviser">${choixBtns('mode', [['partager', `Partager entre ${d}`], ['paquets', `Paquets de ${d}`]], mode)}</div>
<div class="actions">${choixBtns('nd', [['12-3', '12 et 3'], ['20-4', '20 et 4'], ['18-6', '18 et 6'], ['30-5', '30 et 5']], `${n}-${d}`)}</div>
<div class="m-centre">${vue}</div>
${mode === 'partager' ? `<div class="actions">${btn(`data-a="donner" ${fini ? 'disabled' : ''}`, 'Donner un jeton à chacun')}</div>` : ''}
<p class="bulle" aria-live="polite">${mode === 'partager' ? (fini ? `Chacun a ${q} jetons : ${n} : ${d} = ${q}.` : 'On donne un jeton à chacun, chacun son tour.') : `${q} paquets de ${d} : ${n} : ${d} = ${q}.`}</p>`;
  };
  clics(el, (x) => { if (x.mode) { mode = x.mode; donnes = 0; } if (x.nd) { [n, d] = x.nd.split('-').map(Number); donnes = 0; } if (x.a === 'donner') donnes = Math.min(n, donnes + d); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 11. le calcul découpé, étape par étape
export function decoupe3(el) {
  const CALCULS = [
    ['46 + 38', ['38 = 30 + 8', '46 + 30 = 76', '76 + 8 = 84']],
    ['63 − 19', ['19, c\'est presque 20', '63 − 20 = 43', 'J\'ai enlevé 1 de trop : 43 + 1 = 44']],
    ['57 + 29', ['29, c\'est presque 30', '57 + 30 = 87', 'J\'ai ajouté 1 de trop : 87 − 1 = 86']],
    ['6 × 12', ['12 = 10 + 2', '6 × 10 = 60 et 6 × 2 = 12', '60 + 12 = 72']],
    ['7 + 18 + 3', ['7 et 3 sont amis de 10', '7 + 3 = 10', '10 + 18 = 28']],
    ['245 + 99', ['99, c\'est presque 100', '245 + 100 = 345', 'J\'ai ajouté 1 de trop : 345 − 1 = 344']],
  ];
  let i = 0, e = 0;
  const afficher = () => {
    const [calc, etapes] = CALCULS[i];
    el.innerHTML = `<div class="actions" role="group" aria-label="Calcul">${choixBtns('i', CALCULS.map((c, k) => [k, c[0]]), i)}</div>
<p class="m-nb">${calc}</p>
<ol class="etapes-calc">${etapes.slice(0, e).map((x) => `<li>${x}</li>`).join('')}</ol>
<div class="actions">${btn(`data-a="suite" ${e >= etapes.length ? 'disabled' : ''}`, 'Étape suivante')}</div>
<p class="bulle" aria-live="polite">${e >= etapes.length ? `${calc} = ${etapes[etapes.length - 1].split('= ').pop()}` : 'Essaie de tête, puis regarde l\'étape suivante.'}</p>`;
  };
  clics(el, (x) => { if (x.i !== undefined) { i = Number(x.i); e = 0; } if (x.a === 'suite') e++; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 12. la machine × 2, × 10, : 2, : 10
export function machine3(el) {
  let depart = 7, n = 7, hist = [];
  const afficher = () => {
    el.innerHTML = `<div class="actions"><span>Nombre : ${reglage('dep', 'Nombre')}</span></div>
<p class="m-nb" aria-live="polite">${esp(n)}</p>
<div class="actions">${btn(`data-o="x2" ${n * 2 > 1000 ? 'disabled' : ''}`, '× 2')}${btn(`data-o="x10" ${n * 10 > 1000 ? 'disabled' : ''}`, '× 10')}${btn(`data-o="d2" ${n % 2 ? 'disabled' : ''}`, ': 2')}${btn(`data-o="d10" ${n % 10 ? 'disabled' : ''}`, ': 10')}${btn('data-a="raz"', 'Revenir au départ')}</div>
<p class="bulle" aria-live="polite">${hist.length ? `${esp(depart)} ${hist.join(' ')} = ${esp(n)}` : 'Touche × 2 une fois, deux fois, trois fois : c\'est × 2, × 4, × 8.'}${hist.length && hist.every((h) => h === '× 2') ? ` (× ${2 ** hist.length})` : ''}${hist.length === 2 && hist.every((h) => h === ': 2') ? ' (: 4, la moitié de la moitié)' : ''}${hist.at(-1) === '× 10' ? ' : les chiffres glissent d\'un rang vers la gauche.' : ''}</p>`;
  };
  clics(el, (x) => {
    if (x.c === 'dep') { depart = borne(depart + Number(x.d), 1, 99); n = depart; hist = []; }
    if (x.o) { n = { x2: n * 2, x10: n * 10, d2: n / 2, d10: n / 10 }[x.o]; hist.push({ x2: '× 2', x10: '× 10', d2: ': 2', d10: ': 10' }[x.o]); }
    if (x.a === 'raz') { n = depart; hist = []; }
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ 13. l'opération posée, colonne par colonne
export function posee3(el) {
  let op = '+', a, b, e;
  // Toujours au moins une retenue (addition) ou un emprunt (soustraction) : c'est ce que la manipulation montre.
  const nouveau = () => { do { if (op === '+') { a = hasard(150, 650); b = hasard(150, 999 - a); } else { a = hasard(300, 999); b = hasard(110, a - 50); } } while (op === '+' ? (a % 10) + (b % 10) < 10 && (Math.floor(a / 10) % 10) + (Math.floor(b / 10) % 10) < 10 : a % 10 >= b % 10 && Math.floor(a / 10) % 10 >= Math.floor(b / 10) % 10); e = 0; };
  const afficher = () => {
    const r = op === '+' ? a + b : a - b, n = String(a).length, ch = (x, i) => Math.floor(x / 10 ** i) % 10;
    const partiel = Array.from({ length: n }, (_, i) => (i < e ? String(ch(r, i)) : '·')).reverse().join('');
    const COL = ['Unités', 'Dizaines', 'Centaines'], etapes = op === '−' ? COL.slice(0, n).map((c, i) => etapes3(a, b).filter((x) => x.startsWith(c) || (i === 0 && x.startsWith('Pas assez'))).join(' ; ')) : Array.from({ length: n }, (_, i) => { let ret = 0; for (let j = 0; j < i; j++) ret = Math.floor((ch(a, j) + ch(b, j) + ret) / 10); const s = ch(a, i) + ch(b, i) + ret; return `${['Unités', 'Dizaines', 'Centaines'][i]} : ${ch(a, i)} + ${ch(b, i)}${ret ? ' + 1 (retenue)' : ''} = ${s}${s >= 10 && i < n - 1 ? ` : j'écris ${s % 10}, je retiens 1` : ''}`; });
    const vue = e >= n ? (op === '+' ? colonnes('+', [a, b], r, 0) : `<pre class="pose">  ${String(a).padStart(4)}\n− ${String(b).padStart(4)}\n${'─'.repeat(6)}\n  ${String(r).padStart(4)}</pre>`) : `<pre class="pose">  ${String(a).padStart(4)}\n${op} ${String(b).padStart(4)}\n${'─'.repeat(6)}\n  ${partiel.padStart(4)}</pre>`;
    el.innerHTML = `<div class="actions" role="group" aria-label="Opération">${choixBtns('o', [['+', 'Addition'], ['−', 'Soustraction']], op)}</div>
<div class="m-centre">${vue}</div>
<p class="bulle" aria-live="polite">${e === 0 ? 'On commence par les unités, à droite.' : etapes[e - 1]}${e >= n ? `. Résultat : ${esp(r)}.${op === '−' ? ` Je vérifie : ${r} + ${b} = ${a}.` : ''}` : ''}</p>
<div class="actions">${btn(`data-a="suite" ${e >= n ? 'disabled' : ''}`, 'Colonne suivante')}${btn('data-a="n"', '🎲 Autres nombres')}</div>`;
  };
  clics(el, (x) => { if (x.o) { op = x.o; nouveau(); } if (x.a === 'suite') e++; if (x.a === 'n') nouveau(); afficher(); });
  nouveau(); afficher();
}

// ------------------------------------------------------------ 14. la balance des égalités
export function balance3(el) {
  const GAUCHE = [['6 × 4', 24], ['25 + 25', 50], ['(12 + 8) × 3', 60], ['100 − 30', 70]];
  let i = 0, b = 5;
  const afficher = () => {
    const [g, v] = GAUCHE[i], dr = { 0: [`30 − ${b}`, 30 - b], 1: [`5 × ${b}`, 5 * b], 2: [`${b} × 6`, b * 6], 3: [`${b} + 45`, b + 45] }[i], [dt, dv] = dr;
    const penche = v === dv ? 0 : v > dv ? 1 : -1;
    el.innerHTML = `<div class="actions" role="group" aria-label="Calcul de gauche">${choixBtns('i', GAUCHE.map((x, k) => [k, x[0]]), i)}</div>
<div class="m-centre"><svg class="balance" viewBox="0 0 280 120" width="280" role="img" aria-label="Une balance"><g transform="rotate(${penche * -8} 140 40)"><line x1="40" y1="40" x2="240" y2="40" class="kg-fl"/><rect x="10" y="44" width="80" height="34" rx="6" class="kg-pl"/><text x="50" y="66" text-anchor="middle" class="kg-t">${g}</text><rect x="190" y="44" width="80" height="34" rx="6" class="kg-pl"/><text x="230" y="66" text-anchor="middle" class="kg-t">${dt}</text></g><path d="M140 40 L125 112 H155 Z" class="kg-pied"/></svg></div>
<div class="actions"><span>Change le nombre de droite : ${reglage('b', 'Nombre de droite')}</span></div>
<p class="bulle" aria-live="polite">${g} = ${v} ; ${dt} = ${dv}. ${penche === 0 ? `Égalité : ${g} = ${dt}. La balance est droite.` : `${g} ≠ ${dt} : la balance penche du côté le plus lourd.`}</p>`;
  };
  clics(el, (x) => { if (x.i !== undefined) { i = Number(x.i); b = 5; } if (x.c === 'b') b = borne(b + Number(x.d), 1, 29); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 15. le problème en barres
export function barres3(el) {
  const P = [
    { txt: 'Une école a 248 filles et 263 garçons. Combien d\'élèves en tout ?', a: 248, b: 263, op: '+' },
    { txt: 'Un train part avec 512 voyageurs ; 197 descendent. Combien en reste-t-il ?', a: 512, b: 197, op: '−' },
  ];
  let i = 0, e = 0;
  const afficher = () => {
    const p = P[i], arr = (x) => Math.round(x / 100) * 100, tot = p.op === '+' ? p.a + p.b : p.a, r = p.op === '+' ? p.a + p.b : p.a - p.b;
    const W = 300, k = (W - 20) / tot, bar = (x, w, cls, t) => `<rect x="${10 + x * k}" y="${cls === 'pb-tout' ? 0 : 40}" width="${w * k}" height="34" class="${cls}"/><text x="${10 + (x + w / 2) * k}" y="${cls === 'pb-tout' ? 23 : 63}" text-anchor="middle" class="pb-t">${t}</text>`;
    const morceau1 = p.op === '+' ? p.a : p.b, morceau2 = p.op === '+' ? p.b : r;
    const s = bar(0, tot, 'pb-tout', p.op === '+' ? (e >= 3 ? esp(r) : '?') : esp(p.a)) + (e >= 1 ? bar(0, morceau1, 'pb-a', esp(morceau1)) + bar(morceau1, morceau2, 'pb-b', p.op === '+' ? esp(p.b) : (e >= 3 ? esp(r) : '?')) : '');
    const msg = [p.txt, 'Je dessine : le tout en haut, les morceaux en bas.', `J'estime : ${arr(p.a)} ${p.op} ${arr(p.b)} = ${esp(p.op === '+' ? arr(p.a) + arr(p.b) : arr(p.a) - arr(p.b))}.`, `Je calcule : ${p.a} ${p.op} ${p.b} = ${esp(r)}. C'est proche de l'estimation : c'est plausible.`][e];
    el.innerHTML = `<div class="actions" role="group" aria-label="Problème">${choixBtns('i', P.map((x, k) => [k, `Problème ${k + 1}`]), i)}</div>
<div class="m-centre"><svg class="g4" viewBox="0 0 ${W} 76" width="${W}" role="img" aria-label="Schéma en barres">${s}</svg></div><p class="bulle" aria-live="polite">${msg}</p>
<div class="actions">${btn(`data-a="suite" ${e === 3 ? 'disabled' : ''}`, 'Étape suivante')}</div>`;
  };
  clics(el, (x) => { if (x.i !== undefined) { i = Number(x.i); e = 0; } if (x.a === 'suite') e = Math.min(3, e + 1); afficher(); });
  afficher();
}
