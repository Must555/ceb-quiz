// Manipulations « Géométrie » et « Données » de 1re primaire : scène (positions), piste, figures, solides,
// empreintes, trier, énigme. Chaque fichier manips/<nom>.js en réexporte une.
import { scene as dessinScene, POSITIONS, figure, assemblage, solide, NOMS_SOLIDES, empreintes, jeton, tableau2 } from '../dessins-geo.js';
import { bande } from '../dessins.js';
import { dire } from '../voix.js';

const hasard = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const parler = (t) => { try { if (localStorage.getItem('missionmaths.voixAuto') !== '0') dire(t); } catch { /* pas de voix */ } };
function clics(el, f) {
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button, [data-i]');
    if (!b || !el.contains(b) || b.disabled) return;
    f(b.dataset, b);
  });
}

export function scene(el) {
  let p = 'sur la table';
  const afficher = () => {
    el.innerHTML = `<div class="m-centre">${dessinScene(p)}</div><p class="m-nb" aria-live="polite">Le cadeau est ${p}.</p>
<div class="actions">${POSITIONS.map((x) => `<button type="button" class="btn-l" data-p="${x}" aria-pressed="${x === p}">${x}</button>`).join('')}</div>`;
  };
  clics(el, (d) => { if (d.p) { p = d.p; afficher(); parler(`Le cadeau est ${p}`); } });
  afficher();
}

export function piste(el, { max = 20 } = {}) {
  let pos = 0, msg = 'Lance le dé !';
  const afficher = (sauts = []) => {
    el.innerHTML = `<div class="m-defile">${bande(0, max, { marque: [pos], sauts })}</div><p class="m-nb" aria-live="polite">Case ${pos}</p>
<div class="actions"><button type="button" class="btn-p" data-a="de">🎲 Lancer le dé</button><button type="button" class="btn-l" data-a="recule">Recule de 2</button><button type="button" class="btn-l" data-a="zero">Recommencer</button></div><p class="bulle">${msg}</p>`;
  };
  clics(el, (d) => {
    const avant = pos;
    if (d.a === 'de') { const n = hasard(1, 6); pos = Math.min(max, pos + n); msg = pos - avant < n ? `Le dé montre ${n}, mais je ne peux avancer que de ${pos - avant} : arrivée sur la case ${max} !` : `Le dé montre ${n} : j'avance de ${n}, de la case ${avant} à la case ${pos}.`; }
    if (d.a === 'recule') { pos = Math.max(0, pos - 2); msg = `Je recule de 2 : de la case ${avant} à la case ${pos}.`; }
    if (d.a === 'zero') { pos = 0; msg = 'Lance le dé !'; }
    const pas = Array.from({ length: Math.abs(pos - avant) }, (_, i) => (pos > avant ? [avant + i, avant + i + 1] : [avant - i - 1, avant - i]));
    afficher(pas); parler(msg);
  });
  afficher();
}

export function figures(el) {
  const NOMS = { carre: 'un carré : 4 côtés tous pareils', rectangle: 'un rectangle : 2 longs côtés et 2 courts', triangle: 'un triangle : 3 côtés', disque: 'un disque : tout rond' };
  let msg = 'Touche une figure.', ass = null;
  const afficher = () => {
    el.innerHTML = `<div class="actions">${Object.keys(NOMS).map((f, i) => `<button type="button" class="btn-l m-fig-b" data-f="${f}">${figure(f, { angle: [0, 20, 0, 0][i], taille: 0.8, couleur: ['#2f6fe0', '#e0533f', '#2e8b57', '#c77d0a'][i] })}</button>`).join('')}</div>
<p class="bulle" aria-live="polite">${msg}</p><hr class="m-sep">
<div class="actions"><button type="button" class="btn-l" data-a="carre-2triangles">2 triangles</button><button type="button" class="btn-l" data-a="rectangle-2carres">2 carrés</button><button type="button" class="btn-l" data-a="carre-2rectangles">2 rectangles</button></div>
<div class="m-centre">${ass ? assemblage(ass) : ''}</div><p class="bulle">${ass ? { 'carre-2triangles': 'Deux triangles pareils font un carré.', 'rectangle-2carres': 'Deux carrés pareils font un rectangle.', 'carre-2rectangles': 'Deux rectangles pareils peuvent faire un carré.' }[ass] : 'Assemble deux figures : que fabriques-tu ?'}</p>`;
  };
  clics(el, (d) => {
    if (d.f) { msg = `C'est ${NOMS[d.f]}.`; parler(msg); }
    if (d.a) { ass = d.a; }
    afficher();
  });
  afficher();
}

export function solides(el) {
  const OBJ = { cube: 'un dé, un glaçon', pave: 'une boite à chaussures, une brique', cylindre: 'une boite de conserve, un rouleau', boule: 'un ballon, une bille, une orange' };
  let s = 'cube', msg = '';
  const afficher = () => {
    el.innerHTML = `<div class="actions">${Object.keys(NOMS_SOLIDES).map((x) => `<button type="button" class="btn-l m-fig-b" data-s="${x}" aria-pressed="${x === s}">${solide(x)}</button>`).join('')}</div>
<p class="m-nb" aria-live="polite">${NOMS_SOLIDES[s][0].toUpperCase() + NOMS_SOLIDES[s].slice(1)}</p><p class="bulle">Ça ressemble à : ${OBJ[s]}.</p>
<div class="actions"><button type="button" class="btn-p" data-a="rouler">Rouler</button></div><p class="bulle">${msg}</p>`;
  };
  clics(el, (d) => {
    if (d.s) { s = d.s; msg = ''; parler(NOMS_SOLIDES[s]); }
    if (d.a) { msg = { cube: 'Le cube ne roule pas : il glisse.', pave: 'Le pavé ne roule pas : il glisse.', cylindre: 'Couché, le cylindre roule tout droit. Debout, il glisse.', boule: 'La boule roule dans tous les sens !' }[s]; parler(msg); }
    afficher();
  });
  afficher();
}

export function empreintesManip(el) {
  const E = { cube: ['carre', 6, 'Le cube laisse 6 carrés.'], pave: ['rectangle', 6, 'Le pavé laisse des rectangles (6 faces).'], cylindre: ['disque', 2, 'Le cylindre laisse 2 disques avec ses deux bouts.'], boule: ['point', 1, 'La boule n\'a pas de face plate : juste un petit point.'] };
  let s = 'cube', vu = false;
  const afficher = () => {
    el.innerHTML = `<div class="actions">${Object.keys(NOMS_SOLIDES).map((x) => `<button type="button" class="btn-l m-fig-b" data-s="${x}" aria-pressed="${x === s}">${solide(x)}</button>`).join('')}</div>
<div class="actions"><button type="button" class="btn-p" data-a="tampon">Tamponner</button></div>
<div class="m-centre">${vu ? empreintes(E[s][0], E[s][1]) : ''}</div><p class="bulle" aria-live="polite">${vu ? E[s][2] : ''}</p>`;
  };
  clics(el, (d) => { if (d.s) { s = d.s; vu = false; } if (d.a) { vu = true; parler(E[s][2]); } afficher(); });
  afficher();
}

export function trier(el) {
  const F = ['carre', 'disque', 'triangle'], C = ['rouge', 'bleu', 'jaune'];
  let regle = 'couleur', objets = [], ranges = {};
  const nouveaux = () => { objets = Array.from({ length: 6 }, () => ({ forme: F[hasard(0, 2)], couleur: C[hasard(0, 2)] })); ranges = {}; };
  const afficher = (msg = '') => {
    const vals = regle === 'couleur' ? C : F;
    el.innerHTML = `<div class="actions" role="group" aria-label="Règle">${['couleur', 'forme'].map((r) => `<button type="button" class="btn-l" data-r="${r}" aria-pressed="${r === regle}">Par ${r}</button>`).join('')}</div>
<p class="m-q">Touche un objet, puis touche son paquet.</p>
<div class="actions">${objets.map((o, i) => (ranges[i] === undefined ? `<button type="button" class="btn-l m-fig-b" data-o="${i}" aria-pressed="${i === choisi}">${jeton(o)}</button>` : '')).join('')}</div>
<div class="ensembles">${vals.map((v) => `<button type="button" class="ensemble" data-v="${v}"><b>${{ rouge: 'Rouges', bleu: 'Bleus', jaune: 'Jaunes', carre: 'Carrés', disque: 'Disques', triangle: 'Triangles' }[v]}</b><span>${objets.filter((o, i) => ranges[i] === v).map(jeton).join('')}</span></button>`).join('')}</div>
<p class="bulle" aria-live="polite">${msg}</p><div class="actions"><button type="button" class="btn-l" data-a="neuf">🎲 D'autres objets</button></div>`;
  };
  let choisi = null;
  clics(el, (d) => {
    if (d.r) { regle = d.r; ranges = {}; choisi = null; return afficher(); }
    if (d.a) { nouveaux(); choisi = null; return afficher(); }
    if (d.o !== undefined) { choisi = Number(d.o); return afficher('Où va-t-il ?'); }
    if (d.v && choisi === null) return afficher('Touche d\'abord un objet.');
    if (d.v && choisi !== null) {
      const bon = objets[choisi][regle] === d.v;
      if (bon) ranges[choisi] = d.v;
      choisi = null;
      const fini = Object.keys(ranges).length === objets.length;
      afficher(bon ? (fini ? 'Bravo, tout est rangé !' : 'Bien rangé !') : `Non : regarde seulement ${regle === 'couleur' ? 'la couleur' : 'la forme'}.`);
    }
  });
  nouveaux(); afficher();
}

export function enigme(el) {
  const enfants = ['Léa', 'Hugo', 'Zoé'], animaux = ['chat', 'chien', 'lapin'];
  const etat = enfants.map(() => animaux.map(() => ''));
  const afficher = (msg = '') => {
    el.innerHTML = `<ul class="indices"><li>Léa a le chien.</li><li>Hugo n'a pas le chat.</li></ul>
${tableau2(enfants, animaux, etat.map((l, i) => l.map((v, j) => `<button type="button" class="m-case" data-i="${i * 3 + j}">${v || '&nbsp;'}</button>`)))}
<p class="bulle" aria-live="polite">${msg || 'Touche une case : ✓, puis ✗, puis vide.'}</p>`;
  };
  clics(el, (d) => {
    if (d.i === undefined) return;
    const i = Math.floor(d.i / 3), j = d.i % 3;
    etat[i][j] = etat[i][j] === '' ? '✓' : etat[i][j] === '✓' ? '✗' : '';
    const ok = etat.every((l, a) => l.every((v, b) => v === (['chien', 'lapin', 'chat'][a] === animaux[b] ? '✓' : '✗')));
    afficher(ok ? 'Bravo ! Léa a le chien, Hugo a le lapin, Zoé a le chat.' : '');
  });
  afficher();
}
