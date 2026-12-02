// Manipulations de 1re primaire (« Je découvre ») : jetons, coup d'œil, nombre et mot, barres de 10, sauts,
// couper un nombre, deux tas, bande numérique, maison du 10, ballons qui s'envolent, passer par 10, histoires.
// Chaque fichier js/maths/manips/<nom>.js réexporte l'une d'elles sous le nom monter(el, options).
// Les nombres sont dits à voix haute quand l'appareil le permet (bouton 🔊 coupé = pas de voix automatique).
import { cadres, de, mains, barres as dessinBarres, bande as dessinBande, objets, pictogramme } from '../dessins.js';
import { enLettres } from '../lettres.js';
import { dire, taire } from '../voix.js';

const hasard = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const borne = (x, a, b) => Math.max(a, Math.min(b, x));
// Boutons − et + d'une valeur.
const reglage = (cle, etiquette) => `<span class="m-reglage"><button type="button" class="btn-l" data-c="${cle}" data-d="-1" aria-label="${etiquette} : un de moins">−</button><button type="button" class="btn-l" data-c="${cle}" data-d="1" aria-label="${etiquette} : un de plus">+</button></span>`;
// Clics sur les boutons [data-c] et [data-a] de la manipulation.
function clics(el, f) {
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button, [data-v]');
    if (!b || !el.contains(b)) return;
    f(b.dataset, b);
  });
}
// Voix automatique, sauf si l'enfant l'a coupée dans les exercices (« Lire chaque question »).
const parler = (t) => { try { if (localStorage.getItem('missionmaths.voixAuto') !== '0') dire(t); } catch { /* pas de voix */ } };

// ------------------------------------------------------------ 1. jetons : + et −, le nombre s'affiche et se dit
export function jetons(el, { max = 20, depart = 3 } = {}) {
  let n = depart;
  const afficher = () => {
    el.innerHTML = `<div class="m-centre">${cadres(n, 0, { nb: 2 })}</div>
<p class="m-nb" aria-live="polite">${n}<small>${enLettres(n)}</small></p>
<div class="actions">${reglage('n', 'Jetons')}</div>
<p class="bulle">${n === max ? `Bravo, ${max} jetons : deux cadres pleins !` : n === 10 ? 'Un cadre plein : 10 !' : ''}</p>`;
  };
  clics(el, (d) => { if (d.c) { n = borne(n + Number(d.d), 0, max); afficher(); parler(String(n)); } });
  afficher();
}

// ------------------------------------------------------------ 2. coup d'œil : une quantité montrée une seconde
export function flash(el, { max = 10 } = {}) {
  let n = 0, forme = 'de';
  const nouveau = () => {
    forme = ['de', 'doigts', 'cadre'][hasard(0, 2)];
    n = forme === 'de' ? hasard(1, 6) : hasard(1, max);
    const d = forme === 'de' ? de(n) : forme === 'doigts' ? mains(n) : cadres(n, 0, { nb: 1 });
    el.innerHTML = `<div class="m-centre m-flash"><span class="flash">${d}</span></div>
<p class="m-q">Combien ?</p>
<div class="choix-q gros m-choix">${Array.from({ length: max }, (_, i) => `<button type="button" data-v="${i + 1}">${i + 1}</button>`).join('')}</div>
<p class="bulle" aria-live="polite"></p>
<div class="actions"><button type="button" class="btn-l" data-a="encore">🎲 Encore</button></div>`;
  };
  clics(el, (d) => {
    if (d.a === 'encore') { nouveau(); return; }
    if (d.v) {
      const ok = Number(d.v) === n;
      // On remontre le dessin ; une seule réponse par dessin (puis « Encore »).
      el.querySelector('.m-flash').innerHTML = forme === 'de' ? de(n) : forme === 'doigts' ? mains(n) : cadres(n, 0, { nb: 1 });
      el.querySelectorAll('.m-choix button').forEach((x) => { x.disabled = true; if (Number(x.dataset.v) === n) x.classList.add('bon'); });
      el.querySelector('.bulle').textContent = ok ? `Bravo ! C'était bien ${n}.` : `C'était ${n}. ${forme === 'doigts' && n > 5 ? 'Une main entière, c\'est 5.' : forme === 'cadre' && n > 5 ? 'Une ligne pleine, c\'est 5.' : ''}`;
      parler(ok ? `Bravo, ${n}` : `C'était ${n}`);
    }
  });
  nouveau();
}

// ------------------------------------------------------------ 3. nombre et mot : en chiffres, en lettres, en jetons
export function nombreMot(el, { max = 20, depart = 12 } = {}) {
  let n = depart;
  const afficher = () => {
    el.innerHTML = `<div class="m-ligne"><button type="button" class="btn-l m-fleche" data-c="n" data-d="-1" aria-label="Nombre précédent">◀</button>
<p class="m-nb" aria-live="polite">${n}<small>${enLettres(n)}</small></p>
<button type="button" class="btn-l m-fleche" data-c="n" data-d="1" aria-label="Nombre suivant">▶</button></div>
<div class="m-centre">${n ? cadres(n, 0, { nb: n > 10 ? 2 : 1 }) : ''}</div>
<p class="bulle">${n >= 10 ? `${n} = ${Math.floor(n / 10)} dizaine${n >= 20 ? 's' : ''} et ${n % 10} unité${n % 10 > 1 ? 's' : ''}${n % 10 === 0 ? ' : voilà pourquoi on écrit un 0' : ''}.` : ''}</p>
<div class="actions"><button type="button" class="btn-l" data-a="dire">🔊 Écouter</button></div>`;
  };
  clics(el, (d) => {
    if (d.c) { n = borne(n + Number(d.d), 0, max); afficher(); parler(enLettres(n)); }
    if (d.a === 'dire') parler(enLettres(n));
  });
  afficher();
}

// ------------------------------------------------------------ 4. barres de 10 : grouper 10 cubes
export function barres(el, { max = 20, depart = 8 } = {}) {
  let d = 0, u = depart;
  const afficher = (msg = '') => {
    el.innerHTML = `<div class="m-centre">${dessinBarres(d, u)}</div>
<p class="m-nb" aria-live="polite">${d} D et ${u} U${u < 10 ? ` = ${10 * d + u}` : ''}</p>
<div class="actions">${reglage('u', 'Cubes')}<button type="button" class="btn-l" data-a="grouper"${u < 10 ? ' disabled' : ''}>Grouper 10 cubes</button><button type="button" class="btn-l" data-a="defaire"${d ? '' : ' disabled'}>Défaire une barre</button></div>
<p class="bulle">${msg || (u >= 10 ? 'Tu as 10 cubes ou plus : groupe-les en une barre !' : '')}</p>`;
  };
  clics(el, (x) => {
    if (x.c) { const t = 10 * d + u + Number(x.d); if (t >= 0 && t <= max) { u += Number(x.d); if (u < 0) { d--; u += 10; } } afficher(); }
    if (x.a === 'grouper' && u >= 10) { d++; u -= 10; afficher(`10 cubes = 1 barre de 10. ${10 * d + u} = ${d} D et ${u} U.`); parler(`${10 * d + u}`); }
    if (x.a === 'defaire' && d) { d--; u += 10; afficher('Une barre, ce sont 10 cubes.'); }
  });
  afficher();
}

// ------------------------------------------------------------ 5. sauts : la grenouille saute de 2 en 2 ou de 5 en 5
export function sauts(el, { pas = 2, max = 20 } = {}) {
  let p = pas, pos = 0, faits = [0];
  const afficher = () => {
    el.innerHTML = `<div class="actions" role="group" aria-label="Taille du saut">${[2, 5].map((x) => `<button type="button" class="btn-l" data-a="pas" data-p="${x}" aria-pressed="${x === p}">Sauts de ${x}</button>`).join('')}</div>
<div class="m-defile">${dessinBande(0, max, { marque: faits, sauts: faits.slice(1).map((x, i) => [faits[i], x]) })}</div>
<p class="m-nb" aria-live="polite">${pictogramme('1f438', 40)} ${pos}</p>
<div class="actions"><button type="button" class="btn-p" data-a="sauter"${pos + p > max ? ' disabled' : ''}>Sauter</button><button type="button" class="btn-l" data-a="zero">Recommencer</button></div>
<p class="bulle">${faits.length > 1 ? faits.join(', ') : ''}</p>`;
  };
  clics(el, (d) => {
    if (d.a === 'pas') { p = Number(d.p); pos = 0; faits = [0]; }
    if (d.a === 'sauter' && pos + p <= max) { pos += p; faits.push(pos); parler(String(pos)); }
    if (d.a === 'zero') { pos = 0; faits = [0]; }
    afficher();
    // Sur un petit écran, la bande défile jusqu'à la grenouille.
    const boite = el.querySelector('.m-defile'), r = boite.querySelector(`rect[data-v="${pos}"]`);
    if (r) boite.scrollLeft = Math.max(0, r.getBBox().x - boite.clientWidth / 2);
  });
  afficher();
}

// ------------------------------------------------------------ 6. casser : couper une barre de jetons en deux tas
export function casser(el, { n: depart = 8 } = {}) {
  let n = depart, k = 0;
  const trouvees = new Set();
  const afficher = () => {
    const R = 16, W = 40;
    let s = '';
    for (let i = 0; i < n; i++) s += `<circle cx="${20 + i * W + (k && i >= k ? 16 : 0)}" cy="22" r="${R}" class="${k && i >= k ? 'j-b' : 'j-a'}"/>`;
    for (let i = 1; i < n; i++) s += `<rect data-v="${i}" x="${20 + i * W - 24}" y="0" width="16" height="44" class="m-coupe${i === k ? ' choisie' : ''}"><title>Couper ici</title></rect>`;
    el.innerHTML = `<svg class="m-casser" viewBox="0 0 ${n * W + 20} 44" role="img" aria-label="${n} jetons à couper">${s}</svg>
<p class="m-nb" aria-live="polite">${k ? `${n} = ${k} + ${n - k}` : n}</p>
<p class="m-q">Touche l'espace entre deux jetons pour couper.</p>
<div class="actions">${reglage('n', 'Nombre de jetons')}</div>
<p class="bulle">${trouvees.size ? `Façons trouvées pour ${n} : ${[...trouvees].join(' ; ')}` : ''}</p>`;
  };
  clics(el, (d) => {
    if (d.c) { n = borne(n + Number(d.d), 2, 10); k = 0; trouvees.clear(); }
    else if (d.v) { k = Number(d.v); trouvees.add(`${k} + ${n - k}`); parler(`${n} égale ${k} plus ${n - k}`); }
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ 7. deux tas : plus, moins, autant ; <, >, =
export function deuxTas(el, { a: a0 = 7, b: b0 = 4 } = {}) {
  let a = a0, b = b0;
  const s = () => (a < b ? '<' : a > b ? '>' : '=');
  const lu = { '<': 'est plus petit que', '>': 'est plus grand que', '=': 'est égal à' };
  const afficher = () => {
    el.innerHTML = `<div class="m-tas"><div>${cadres(a, 0, { nb: 1 })}<b>${a}</b>${reglage('a', 'Tas de gauche')}</div>
<p class="m-signe" aria-live="polite">${s().replace('<', '&lt;').replace('>', '&gt;')}</p>
<div>${cadres(0, b, { nb: 1 })}<b>${b}</b>${reglage('b', 'Tas de droite')}</div></div>
<p class="bulle">${a} ${lu[s()]} ${b}.${a !== b ? ' La bouche du crocodile s\'ouvre vers le plus grand.' : ' Il y en a autant.'}</p>`;
  };
  clics(el, (d) => {
    if (d.c === 'a') a = borne(a + Number(d.d), 0, 10);
    if (d.c === 'b') b = borne(b + Number(d.d), 0, 10);
    afficher(); parler(`${a} ${lu[s()]} ${b}`);
  });
  afficher();
}

// ------------------------------------------------------------ 8. bande numérique : voisins et nombre caché
export function bande(el, { max = 20 } = {}) {
  let choisi = null, cache = null;
  const afficher = (msg = '') => {
    el.innerHTML = `<div class="m-defile">${dessinBande(0, max, { marque: choisi === null ? [] : [choisi], cache: cache === null ? [] : [cache] })}</div>
<p class="bulle" aria-live="polite">${msg}</p>
${cache !== null ? `<div class="choix-q gros m-choix">${[...new Set([cache, cache + 1, cache - 1, cache + 10].filter((x) => x >= 0 && x <= max))].sort(() => Math.random() - 0.5).map((x) => `<button type="button" data-r="${x}">${x}</button>`).join('')}</div>` : ''}
<div class="actions"><button type="button" class="btn-l" data-a="cache">🎲 Un nombre caché</button></div>`;
  };
  clics(el, (d) => {
    if (d.a === 'cache') { cache = hasard(1, max - 1); choisi = null; afficher('Quel nombre se cache sous le « ? » ?'); return; }
    if (d.r !== undefined) { const ok = Number(d.r) === cache; const c = cache; cache = null; choisi = c; afficher(ok ? `Bravo ! C'est ${c} : juste après ${c - 1}, juste avant ${c + 1}.` : `C'était ${c} : il est entre ${c - 1} et ${c + 1}.`); parler(ok ? `Bravo, ${c}` : `C'était ${c}`); return; }
    if (d.v !== undefined && cache === null) {
      choisi = Number(d.v);
      afficher(`${choisi > 0 ? `Juste avant ${choisi}, c'est ${choisi - 1}. ` : ''}${choisi < max ? `Juste après ${choisi}, c'est ${choisi + 1}.` : ''}`);
      parler(String(choisi));
    }
  });
  afficher('Touche une case de la bande.');
}

// ------------------------------------------------------------ 9. maison du 10 : rouges + bleus = 10
export function maison10(el, { n: depart = 7 } = {}) {
  let n = depart;
  const afficher = () => {
    el.innerHTML = `<div class="m-centre">${cadres(n, 10 - n, { nb: 1 })}</div>
<p class="m-nb" aria-live="polite"><span class="r">${n}</span> + <span class="b">${10 - n}</span> = 10</p>
<div class="actions">${reglage('n', 'Jetons rouges')}</div>`;
  };
  clics(el, (d) => { if (d.c) { n = borne(n + Number(d.d), 0, 10); afficher(); parler(`${n} plus ${10 - n} égale 10`); } });
  afficher();
}

// ------------------------------------------------------------ 10. retirer : les ballons qui s'envolent
export function retirer(el, { n: n0 = 8, moins: m0 = 3 } = {}) {
  let n = n0, m = m0;
  const afficher = () => {
    el.innerHTML = `<div class="m-centre">${objets(n, 'ballon', { barres: m })}</div>
<p class="m-nb" aria-live="polite">${n} − ${m} = ${n - m}</p>
<div class="actions"><span>Ballons : ${reglage('n', 'Ballons')}</span><span>S'envolent : ${reglage('m', 'Ballons qui s\'envolent')}</span></div>
<p class="bulle">${m === 0 ? 'Aucun ballon ne s\'envole : rien ne change.' : m === n ? 'Tous les ballons s\'envolent : il ne reste rien.' : `Il reste ${n - m} ballon${n - m > 1 ? 's' : ''}.`}</p>`;
  };
  clics(el, (d) => {
    if (d.c === 'n') { n = borne(n + Number(d.d), 1, 10); m = Math.min(m, n); }
    if (d.c === 'm') m = borne(m + Number(d.d), 0, n);
    afficher(); parler(`${n} moins ${m} égale ${n - m}`);
  });
  afficher();
}

// ------------------------------------------------------------ 11. passer par 10 : remplir le premier cadre d'abord
export function dixPlus(el, { a: a0 = 8, b: b0 = 5 } = {}) {
  let a = a0, b = b0;
  const afficher = () => {
    const c = 10 - a, r = a + b;
    const etapes = r > 10 && b > c ? `${a} + ${b} = ${a} + ${c} + ${b - c} = 10 + ${b - c} = ${r}` : `${a} + ${b} = ${r}`;
    el.innerHTML = `<div class="m-centre">${cadres(a, b, { nb: 2 })}</div>
<p class="m-nb${etapes.length > 14 ? ' long' : ''}" aria-live="polite">${etapes}</p>
<div class="actions"><span><span class="r">Rouges</span> : ${reglage('a', 'Jetons rouges')}</span><span><span class="b">Bleus</span> : ${reglage('b', 'Jetons bleus')}</span></div>
<p class="bulle">${r > 10 && b > c ? `Les bleus remplissent d'abord le premier cadre (${c} jeton${c > 1 ? 's' : ''}), puis il en reste ${b - c} dans le deuxième.` : ''}</p>`;
  };
  clics(el, (d) => {
    if (d.c === 'a') a = borne(a + Number(d.d), 1, 9);
    if (d.c === 'b') b = borne(b + Number(d.d), 1, 9);
    afficher(); parler(`${a} plus ${b} égale ${a + b}`);
  });
  afficher();
}

// ------------------------------------------------------------ 12. histoire : on joue l'histoire, puis on choisit le calcul
const HISTOIRES = [
  { o: 'pomme', a: [3, 7], b: [1, 3], op: '+', t: (a, b) => `Léa a ${a} pommes. Son papa lui en donne ${b}.`, q: 'Combien de pommes a-t-elle maintenant ?' },
  { o: 'ballon', a: [4, 9], b: [1, 3], op: '−', t: (a, b) => `Hugo a ${a} ballons. ${b > 1 ? `${b} ballons s'envolent` : "Un ballon s'envole"}.`, q: 'Combien de ballons lui reste-t-il ?' },
  { o: 'fleur', a: [2, 6], b: [2, 4], op: '+', t: (a, b) => `Emma cueille ${a} fleurs, puis encore ${b}.`, q: 'Combien de fleurs a-t-elle en tout ?' },
  { o: 'carotte', a: [5, 9], b: [2, 4], op: '−', t: (a, b) => `Le lapin de Lucas a ${a} carottes. Il en mange ${b}.`, q: 'Combien de carottes reste-t-il ?' },
];
export function histoire(el) {
  let h, a, b, etape = 0;
  const nouvelle = () => { h = HISTOIRES[hasard(0, HISTOIRES.length - 1)]; a = hasard(...h.a); b = hasard(...h.b); etape = 0; afficher(); };
  const afficher = (msg = '') => {
    const d = etape === 0 ? objets(a, h.o) : h.op === '+' ? objets(a + b, h.o, { plus: b }) : objets(a, h.o, { barres: b });
    const calculs = [`${a} + ${b}`, `${a} − ${b}`];
    el.innerHTML = `<p class="m-histoire">${h.t(a, b)} <b>${h.q}</b></p>
<div class="m-centre">${d}</div>
${etape === 0 ? '<div class="actions"><button type="button" class="btn-p" data-a="jouer">▶ Jouer l\'histoire</button></div>'
    : `<p class="m-q">Quel calcul faut-il faire ?</p><div class="choix-q gros m-choix">${calculs.map((c) => `<button type="button" data-r="${c}">${c}</button>`).join('')}</div>`}
<p class="bulle" aria-live="polite">${msg}</p>
<div class="actions"><button type="button" class="btn-l" data-a="nouvelle">🎲 Une autre histoire</button></div>`;
  };
  clics(el, (d) => {
    if (d.a === 'nouvelle') { taire(); nouvelle(); return; }
    if (d.a === 'jouer') { etape = 1; afficher(); parler(`${h.t(a, b)} ${h.q}`); return; }
    if (d.r) {
      const bon = `${a} ${h.op} ${b}`, r = h.op === '+' ? a + b : a - b;
      afficher(d.r === bon ? `Bravo ! ${bon} = ${r}.` : `Pas tout à fait : on ${h.op === '+' ? 'ajoute' : 'enlève'}, donc ${bon} = ${r}.`);
      parler(d.r === bon ? `Bravo ! ${r}` : `On ${h.op === '+' ? 'ajoute' : 'enlève'}. ${r}`);
    }
  });
  nouvelle();
}
