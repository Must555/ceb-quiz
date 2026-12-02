// Manipulations « Grandeurs et mesures » de 1re primaire : rubans et balance, étalons, sablier, porte-monnaie,
// contour et surface, partager en moitiés et en quarts. Chaque fichier manips/<nom>.js en réexporte une.
import { rubans as dessinRubans, balance, mesure, ETALONS, argent, figure, NOMS_FORMES, partage as dessinPartage } from '../dessins-mesures.js';
import { dire } from '../voix.js';

const hasard = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const borne = (x, a, b) => Math.max(a, Math.min(b, x));
const parler = (t) => { try { if (localStorage.getItem('missionmaths.voixAuto') !== '0') dire(t); } catch { /* pas de voix */ } };
const reglage = (cle, etiquette) => `<span class="m-reglage"><button type="button" class="btn-l" data-c="${cle}" data-d="-1" aria-label="${etiquette} : plus court">−</button><button type="button" class="btn-l" data-c="${cle}" data-d="1" aria-label="${etiquette} : plus long">+</button></span>`;
function clics(el, f) {
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button, [data-part]');
    if (!b || !el.contains(b) || b.disabled) return;
    f(b.dataset, b);
  });
}

// ------------------------------------------------------------ rubans (+ balance)
export function rubans(el) {
  let a = 6, b = 9, xb = 3, aligne = false;
  const OBJ = ['rouge', 'bleu', 'vert', 'orange'];
  let g = 'rouge', d = 'bleu', penche = 'g';
  const afficher = () => {
    const dif = a === b ? 'Les deux rubans sont aussi longs.' : `Le ruban ${a > b ? 'A (rouge)' : 'B (bleu)'} est le plus long.`;
    el.innerHTML = `${dessinRubans([{ l: a, x: 0 }, { l: b, x: aligne ? 0 : xb }])}
<div class="actions"><span>A : ${reglage('a', 'Ruban A')}</span><span>B : ${reglage('b', 'Ruban B')}</span><button type="button" class="btn-p" data-a="aligner">${aligne ? 'Décaler B' : 'Aligner'}</button></div>
<p class="bulle" aria-live="polite">${aligne ? dif : 'Les rubans ne partent pas du même endroit : touche « Aligner » pour bien comparer.'}</p>
<hr class="m-sep"><div class="m-centre">${balance(g, d, penche)}</div>
<p class="bulle">${penche === '=' ? 'La balance est droite : les deux paquets pèsent autant.' : `Le plateau qui descend porte le paquet le plus lourd : le paquet ${penche === 'g' ? g : d}.`}</p>
<div class="actions"><button type="button" class="btn-l" data-a="peser">🎲 Deux autres paquets</button></div>`;
  };
  clics(el, (x) => {
    if (x.c === 'a') a = borne(a + Number(x.d), 1, 14);
    if (x.c === 'b') b = borne(b + Number(x.d), 1, 14);
    if (x.a === 'aligner') aligne = !aligne;
    if (x.a === 'peser') { [g, d] = OBJ.sort(() => Math.random() - 0.5).slice(0, 2); penche = ['g', 'd', '='][hasard(0, 2)]; }
    afficher();
    if (x.c || x.a === 'aligner') parler(aligne ? (a === b ? 'Aussi longs' : `${a > b ? 'A' : 'B'} est le plus long`) : '');
  });
  afficher();
}

// ------------------------------------------------------------ étalon : poser bout à bout
export function etalon(el) {
  let e = 'trombone', n = 0, longueur = hasard(5, 8) * 34 + 10;
  const afficher = () => {
    const t = ETALONS[e].t, rentre = Math.floor(longueur / t), fin = n >= rentre;
    el.innerHTML = `<div class="actions" role="group" aria-label="Étalon">${Object.keys(ETALONS).map((k) => `<button type="button" class="btn-l" data-e="${k}" aria-pressed="${k === e}">${ETALONS[k].p[0].toUpperCase() + ETALONS[k].p.slice(1)}</button>`).join('')}</div>
<div class="m-defile">${mesure(e, longueur, n)}</div>
<p class="m-nb" aria-live="polite">${n} ${n > 1 ? ETALONS[e].p : ETALONS[e].s}</p>
<div class="actions"><button type="button" class="btn-p" data-a="poser"${fin ? ' disabled' : ''}>+ Poser</button><button type="button" class="btn-l" data-a="zero">Recommencer</button><button type="button" class="btn-l" data-a="ruban">🎲 Un autre ruban</button></div>
<p class="bulle">${fin ? `Le ruban mesure ${(() => { const r = (longueur - rentre * t) / t, nom = (k) => `${k} ${k > 1 ? ETALONS[e].p : ETALONS[e].s}`; return r < 0.1 ? nom(rentre) : r < 0.4 ? `un peu plus de ${nom(rentre)}` : r > 0.6 ? `presque ${nom(rentre + 1)}` : `entre ${rentre} et ${rentre + 1} ${ETALONS[e].p}`; })()}. Essaie avec un autre étalon !` : ''}</p>`;
  };
  clics(el, (x) => {
    if (x.e) { e = x.e; n = 0; }
    if (x.a === 'poser') { n++; parler(String(n)); }
    if (x.a === 'zero') n = 0;
    if (x.a === 'ruban') { longueur = hasard(4, 9) * 34 + hasard(0, 20); n = 0; }
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ sablier : mesurer une action vécue
export function sablier(el, { secondes = 10 } = {}) {
  let debut = 0, minuterie = null;
  const afficher = (msg = '') => {
    el.innerHTML = `<div class="m-centre"><svg class="m-sablier" viewBox="0 0 80 120" width="80" height="120" aria-hidden="true"><path class="sab-haut" d="M22 14 H58 L40 54 Z"/><path class="sab-bas" d="M40 70 L58 108 H22 Z"/><path d="M12 6 H68 M12 114 H68 M18 6 L40 58 L62 6 M18 114 L40 62 L62 114" class="sab-v"/><path d="M40 58 V62" class="sab-v"/></svg></div>
<p class="m-nb" aria-live="polite">${msg}</p>
<div class="actions"><button type="button" class="btn-p" data-a="go"${minuterie ? ' disabled' : ''}>▶ Démarrer</button><button type="button" class="btn-l" data-a="fini"${minuterie ? '' : ' disabled'}>J'ai fini</button></div>`;
    el.style.setProperty('--sab', `${secondes}s`);
    if (minuterie) el.querySelector('.m-sablier').classList.add('coule');
  };
  clics(el, (x) => {
    if (x.a === 'go') { debut = Date.now(); minuterie = setInterval(() => { if (!el.isConnected) { clearInterval(minuterie); return; } const k = Math.floor((Date.now() - debut) / 1000 / secondes); const m = el.querySelector('.m-nb'); if (m) m.textContent = k ? `${k} sablier${k > 1 ? 's' : ''} déjà` : 'Le sablier coule…'; const s = el.querySelector('.m-sablier'); if (s && (Date.now() - debut) / 1000 % secondes < 0.6) { s.classList.remove('coule'); void s.getBoundingClientRect(); s.classList.add('coule'); } }, 500); afficher('C\'est parti !'); }
    if (x.a === 'fini') {
      clearInterval(minuterie); minuterie = null;
      const d = (Date.now() - debut) / 1000 / secondes, k = Math.floor(d), reste = d - k;
      const t = `Ton action a duré ${k === 0 ? 'moins d\'un sablier' : `${reste > 0.15 ? 'un peu plus de ' : ''}${k} sablier${k > 1 ? 's' : ''}`}.`;
      afficher(t); parler(t);
    }
  });
  afficher('Prêt ?');
}

// ------------------------------------------------------------ porte-monnaie : payer juste
export function porteMonnaie(el) {
  let prix = hasard(3, 20), paye = [];
  const somme = () => paye.reduce((s, x) => s + x, 0);
  const afficher = () => {
    const s = somme();
    el.innerHTML = `<p class="m-q">Prix à payer : <b class="m-prix">${prix} €</b></p>
<div class="actions m-caisse">${[1, 2, 5, 10, 20].map((v) => `<button type="button" class="btn-l m-argent" data-v="${v}" aria-label="${v} €">${argent([v])}</button>`).join('')}</div>
<div class="m-centre m-paye">${paye.length ? argent(paye) : '<span class="mute-t">Touche les pièces et les billets.</span>'}</div>
<p class="m-nb" aria-live="polite">${s} €</p>
<p class="bulle">${s === prix ? `Bravo, tu paies juste : ${paye.join(' + ')} = ${prix} € !` : s > prix ? `Trop : ${s} €, c'est plus que ${prix} €. Retire une pièce.` : ''}</p>
<div class="actions"><button type="button" class="btn-l" data-a="retirer"${paye.length ? '' : ' disabled'}>Retirer la dernière</button><button type="button" class="btn-l" data-a="prix">🎲 Un autre prix</button></div>`;
  };
  clics(el, (x) => {
    if (x.v) { paye.push(Number(x.v)); paye.sort((a, b) => b - a); if (somme() === prix) parler(`Bravo, ${prix} euros`); }
    if (x.a === 'retirer') paye.pop();
    if (x.a === 'prix') { prix = hasard(3, 20); paye = []; }
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ contour et surface
export function contour(el) {
  let f = 'carre', mode = 'rien';
  const afficher = () => {
    el.innerHTML = `<div class="actions" role="group" aria-label="Figure">${Object.keys(NOMS_FORMES).map((k) => `<button type="button" class="btn-l" data-f="${k}" aria-pressed="${k === f}">${NOMS_FORMES[k].replace(/^(le|la) /, '')}</button>`).join('')}</div>
<div class="m-centre m-fig${mode === 'contour' ? ' anime' : ''}">${figure(f, mode)}</div>
<div class="actions"><button type="button" class="btn-p" data-m="contour">Contour</button><button type="button" class="btn-p" data-m="surface">Surface</button></div>
<p class="bulle" aria-live="polite">${mode === 'contour' ? 'Le contour : tout le tour de la figure.' : mode === 'surface' ? 'La surface : tout l\'intérieur de la figure.' : ''}</p>`;
  };
  clics(el, (x) => {
    if (x.f) { f = x.f; mode = 'rien'; }
    if (x.m) { mode = x.m; parler(mode === 'contour' ? 'Le contour, c\'est le tour' : 'La surface, c\'est l\'intérieur'); }
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ partager en moitiés et en quarts
export function partager(el) {
  let f = 'disque', k = 2, colorie = [];
  const afficher = () => {
    el.innerHTML = `<div class="actions" role="group" aria-label="Forme">${['disque', 'rectangle', 'carre'].map((x) => `<button type="button" class="btn-l" data-f="${x}" aria-pressed="${x === f}">${NOMS_FORMES[x].replace(/^(le|la) /, '')}</button>`).join('')}</div>
<div class="actions" role="group" aria-label="Couper">${[1, 2, 4].map((x) => `<button type="button" class="btn-l" data-k="${x}" aria-pressed="${x === k}">${x === 1 ? 'Entier' : `En ${x}`}</button>`).join('')}</div>
<div class="m-centre m-parts">${dessinPartage(f, k, colorie)}</div>
<p class="m-nb" aria-live="polite">${k === 1 ? 'Le tout' : `${colorie.length} ${k === 2 ? (colorie.length > 1 ? 'moitiés' : 'moitié') : (colorie.length > 1 ? 'quarts' : 'quart')} sur ${k}`}</p>
<p class="bulle">${k > 1 && colorie.length === k ? `${k === 2 ? '2 demis' : '4 quarts'} : c'est le tout !` : k === 4 && colorie.length === 2 ? '2 quarts, c\'est une moitié.' : k > 1 ? 'Touche une part pour la colorier.' : ''}</p>`;
    // Chaque part devient cliquable.
    el.querySelectorAll('.m-parts .part').forEach((p, i) => { p.setAttribute('data-part', String(i)); p.style.cursor = 'pointer'; });
  };
  clics(el, (x) => {
    if (x.f) { f = x.f; colorie = []; }
    if (x.k) { k = Number(x.k); colorie = []; }
    if (x.part !== undefined) { const i = Number(x.part); colorie = colorie.includes(i) ? colorie.filter((y) => y !== i) : [...colorie, i]; }
    afficher();
  });
  afficher();
}
