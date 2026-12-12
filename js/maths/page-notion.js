// Page d'une notion Mission Maths : manipulation, exercices sur 3 niveaux, étoiles enregistrées dans le profil.
// La page est générée par scripts/maths.mjs ; <body data-annee="p4" data-notion="nombres-100000" data-manip="numeration" data-max="100000">.
import * as store from '../app/store.js';
import { brancherProfil } from './profil.js';
import { cleNotion, enregistrerSerie, etoilesDe, nbEtoiles, memoriserVus, vusDe, MAX_VUS, NB_QUESTIONS, NIVEAUX, SEUIL } from './progression.js';
import { aDire, boutonVoix, dire, taire, voixDisponible, empreinte } from './voix.js';
import { serieDuType } from './outils.js';

const { annee, notion, manip, options } = document.body.dataset;
const cle = cleNotion(annee, notion);
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Petites classes (P1, P2) : réponses à toucher (pavé de chiffres) et questions lues à voix haute.
const PETITS = annee === 'p1' || annee === 'p2';
if (voixDisponible()) document.body.classList.add('voix-ok');
// Une proposition est un texte, ou { v, html } (dessin) : v est la valeur comparée à q.bonne.
const valeur = (c) => (typeof c === 'object' ? c.v : c);
const affiche = (c) => (typeof c === 'object' ? c.html : esc(c));
// Lecture automatique des questions (petites classes) : réglage gardé sur l'appareil.
const CLE_AUTO = 'missionmaths.voixAuto';
let voixAuto = PETITS;
try { const v = localStorage.getItem(CLE_AUTO); if (v !== null) voixAuto = v === '1'; } catch { /* stockage indisponible */ }
const texteQuestion = (q) => (q.ecoute ? `${aDire(q.consigneVoix ?? q.enonce)} ${q.ecoute}` : aDire(q.consigneVoix ?? q.enonce));

// Joueur : celui choisi dans l'application (même appareil, même navigateur). Sans joueur, les étoiles restent le temps de la visite.
let joueur = store.joueurActif();
const etoilesVisite = [false, false, false];
const etoiles = () => (joueur ? etoilesDe(joueur, cle) : etoilesVisite);

function bandeauJoueur() {
  const el = $('#joueur-maths');
  if (!el) return;
  el.innerHTML = joueur
    ? `<span>Tu joues en tant que <b>${esc(joueur.pseudo)}</b> : tes étoiles sont enregistrées.</span> <button type="button" class="lien-profil">Changer de joueur</button>`
    : `<span>Pour garder tes étoiles, choisis ton joueur (sans compte, sans e-mail).</span> <button type="button" class="lien-profil">Choisir mon joueur</button>`;
  el.querySelector('.lien-profil').addEventListener('click', ouvrirProfil);
}
const ouvrirProfil = brancherProfil('../../');

function majEtoiles() {
  const e = etoiles();
  document.querySelectorAll('.et-h').forEach((img, i) => img.classList.toggle('ok', i < e.filter(Boolean).length));
  const nb = $('#nb-et'); if (nb) nb.textContent = `${e.filter(Boolean).length} / 3`;
  document.querySelectorAll('.niveau .et').forEach((img) => img.classList.toggle('ok', e[Number(img.closest('.niveau').dataset.n)]));
  // Petites étoiles du chemin (notions du même domaine).
  document.querySelectorAll('.mini-et[data-cle]').forEach((el) => {
    const n = el.dataset.cle === cle ? e.filter(Boolean).length : joueur ? nbEtoiles(joueur, el.dataset.cle) : 0;
    el.innerHTML = Array.from({ length: NIVEAUX }, (_, i) => `<i class="${i < n ? 'ok' : ''}">★</i>`).join('');
    el.setAttribute('aria-label', `${n} étoile${n > 1 ? 's' : ''} sur ${NIVEAUX}`);
  });
}

// ------------------------------------------------------------------ exercices
const mod = await import(`./notions/${annee}/${notion}.js`);
const exo = $('#exo');
let serie = null;

// Exercices déjà vus : gardés dans le profil (séances suivantes) ou, sans joueur, le temps de la visite.
let vusVisite = [];
// type : null (niveau, questions mélangées, étoile possible) ou { nom, genres, niveaux } (un seul type d'exercice, sans étoile).
function demarrer(niveau, type = null) {
  const deja = joueur ? vusDe(joueur, cle) : new Set(vusVisite);
  deja.serie = new Set(); // jamais deux fois le même exercice dans une série, même si tout a déjà été vu
  deja.variante = variante; // leçons à variantes (par ex. divisions « avec les tables » ou « grands nombres »)
  const questions = type ? serieDuType(mod, type, deja, NB_QUESTIONS) : Array.from({ length: NB_QUESTIONS }, () => mod.creerQuestion(niveau, deja));
  serie = { niveau, type, i: 0, bons: 0, questions };
  poser();
}

function poser() {
  const q = serie.questions[serie.i];
  taire();
  const entree = q.choix
    ? `<div class="choix-q${q.choix.some((c) => typeof c === 'object') ? ' dessins' : q.choix.every((c) => String(c).length <= 3) ? ' gros' : ''}">${q.choix.map((c) => `<button type="button" data-v="${esc(valeur(c))}">${affiche(c)}</button>`).join('')}</div>`
    : PETITS
      ? `<div class="pave" role="group" aria-label="Pavé de chiffres"><output class="pave-aff" aria-live="polite"></output>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((c) => `<button type="button" data-c="${c}">${c}</button>`).join('')}<button type="button" data-c="eff" aria-label="Effacer">⌫</button><button type="button" data-c="0">0</button><button type="button" data-c="ok" class="ok">OK</button></div>`
      : `<form class="saisie" autocomplete="off"><input ${q.case ? 'inputmode="text" autocapitalize="characters" autocorrect="off" spellcheck="false"' : q.texte || /[^\d\s\u00a0\u202f.,−-]/.test(String(q.bonne)) ? 'inputmode="text" autocorrect="off" spellcheck="false"' : 'inputmode="decimal"'} aria-label="Ta réponse" placeholder="${q.case ? 'Ex. : B3' : 'Ta réponse'}"><button class="btn-p">Vérifier</button></form>`;
  exo.innerHTML = `<div class="exo-haut"><span>Question ${serie.i + 1} sur ${NB_QUESTIONS}${serie.type ? ` · ${esc(serie.type.nom)}` : ''}</span><span>${serie.bons} bonne${serie.bons > 1 ? 's' : ''} réponse${serie.bons > 1 ? 's' : ''}</span></div>
<div class="barre"><i style="width:${(serie.i / NB_QUESTIONS) * 100}%"></i></div><div class="enonce-l"><div class="enonce">${q.enonce}</div></div>${entree}<div class="retour"></div>`;
  const bv = boutonVoix(() => texteQuestion(q), { etiquette: 'Écouter la question' });
  if (bv) {
    $('.enonce-l', exo).prepend(bv);
    if (PETITS) {
      const auto = document.createElement('button');
      auto.type = 'button'; auto.className = 'voix-auto'; auto.setAttribute('aria-pressed', String(voixAuto));
      auto.textContent = 'Lire chaque question';
      auto.addEventListener('click', () => { voixAuto = !voixAuto; auto.setAttribute('aria-pressed', String(voixAuto)); try { localStorage.setItem(CLE_AUTO, voixAuto ? '1' : '0'); } catch { /* */ } });
      $('.exo-haut', exo).append(auto);
    }
    if ((PETITS && voixAuto) || q.ecoute) dire(texteQuestion(q), bv);
  }
  if (q.choix) exo.querySelectorAll('.choix-q button').forEach((b) => b.addEventListener('click', () => corriger(b.dataset.v, b)));
  else if (PETITS) {
    const aff = $('.pave-aff', exo);
    const touche = (c) => {
      if (c === 'ok') { if (aff.textContent) corriger(aff.textContent); return; }
      if (c === 'eff') aff.textContent = aff.textContent.slice(0, -1);
      else if (aff.textContent.length < 3) aff.textContent = (aff.textContent === '0' ? '' : aff.textContent) + c;
    };
    exo.querySelectorAll('.pave button').forEach((b) => b.addEventListener('click', () => touche(b.dataset.c)));
    clavier = (e) => {
      if (/^[0-9]$/.test(e.key)) touche(e.key);
      else if (e.key === 'Backspace') touche('eff');
      else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); touche('ok'); }
    };
  } else {
    const f = $('form', exo);
    f.addEventListener('submit', (e) => { e.preventDefault(); const v = $('input', f).value; if (v.trim()) corriger(v); });
    if (serie.i > 0) $('input', f).focus();
  }
}
// Grilles de brouillon dans un énoncé (énigmes) : une case touchée passe à ✓, puis ✗, puis vide.
exo.addEventListener('click', (e) => {
  const c = e.target.closest('.enonce .m-case');
  if (!c) return;
  const v = c.textContent.trim();
  c.textContent = v === '✓' ? '✗' : v === '✗' ? '\u00a0' : '✓';
});
// Pavé de chiffres : on peut aussi taper au clavier (actif seulement pendant une question).
let clavier = null;
addEventListener('keydown', (e) => { if (clavier && !e.target.closest?.('input, textarea, dialog')) clavier(e); });

function corriger(reponse, bouton) {
  const q = serie.questions[serie.i];
  const ok = mod.estJuste(q, reponse);
  if (ok) serie.bons++;
  clavier = null;
  if (q.choix) exo.querySelectorAll('.choix-q button').forEach((b) => { b.disabled = true; if (b.dataset.v === String(q.bonne)) b.classList.add('bon'); else if (b === bouton) b.classList.add('faux'); });
  else exo.querySelectorAll('form input, form button, .pave button').forEach((x) => { x.disabled = true; });
  const retour = $('.retour', exo);
  retour.className = `retour vu ${ok ? 'bravo' : 'oups'}`;
  retour.innerHTML = (ok ? `<p><b>Bravo !</b> ${mod.bravo(q)}</p>` : `<p><b>Pas encore.</b> ${q.plusieurs ? 'Une bonne réponse était' : 'La bonne réponse est'} <b>${esc(q.bonneTexte ?? q.bonne)}</b>.</p>${mod.explication(q)}`)
    + `<button type="button" class="btn-p suite">${serie.i < NB_QUESTIONS - 1 ? 'Question suivante' : 'Voir mon résultat'}</button>`;
  const suite = $('.suite', retour);
  const bv = boutonVoix(() => aDire([...retour.querySelectorAll(':scope > :not(.suite, .btn-voix)')].map((x) => x.innerHTML).join('. ')), { etiquette: 'Écouter la correction' });
  if (bv) { retour.prepend(bv); if (PETITS && voixAuto) dire(aDire([...retour.querySelectorAll(':scope > :not(.suite, .btn-voix)')].map((x) => x.innerHTML).join('. ')), bv); else taire(); }
  suite.addEventListener('click', () => { serie.i++; if (serie.i < NB_QUESTIONS) poser(); else bilan(); });
  suite.focus();
}

function bilan() {
  let gagnee = false;
  taire();
  const ids = serie.questions.map((q) => q.id ?? q.n);
  if (joueur) {
    store.recharger(); // relu : l'enfant a pu jouer ou changer de joueur dans un autre onglet
    joueur = store.joueurActif();
    // Un seul type d'exercice : pas d'étoile (l'étoile dit « je maitrise toute la notion »), mais les questions vues sont gardées.
    if (joueur) store.modifier((j) => { if (!serie.type) gagnee = enregistrerSerie(j, cle, serie.niveau, serie.bons).etoileGagnee; memoriserVus(j, cle, ids); });
  }
  vusVisite = [...vusVisite, ...ids].slice(-MAX_VUS);
  if (!joueur && !serie.type) { gagnee = !etoilesVisite[serie.niveau] && serie.bons >= SEUIL; if (serie.bons >= SEUIL) etoilesVisite[serie.niveau] = true; }
  majEtoiles();
  const reussi = serie.bons >= SEUIL;
  if (serie.type) {
    exo.innerHTML = `<div class="bilan"><b>${serie.bons} / ${NB_QUESTIONS}</b>
<p>${reussi ? `Bravo ! ${serie.bons} bonnes réponses sur ${NB_QUESTIONS} pour « ${esc(serie.type.nom)} ».` : 'Encore un effort : relis « Je retiens », puis réessaie.'} Pour gagner une étoile, choisis un niveau : les questions y sont mélangées.</p>
<div class="actions"><button type="button" class="btn-p" data-a="rejouer">Une nouvelle série</button></div></div>`;
    $('[data-a="rejouer"]', exo).addEventListener('click', () => demarrer(serie.niveau, serie.type));
    return;
  }
  exo.innerHTML = `<div class="bilan"><b>${serie.bons} / ${NB_QUESTIONS}${gagnee ? ' ⭐ Une étoile de plus !' : ''}</b>
<p>${reussi ? (serie.niveau < 2 ? 'Bravo ! Tu peux passer au niveau suivant.' : 'Bravo, tu as réussi le défi !') : `Encore un effort : il faut ${SEUIL} bonnes réponses. Relis « Je retiens », puis réessaie.`}</p>
<div class="actions"><button type="button" class="btn-p" data-a="rejouer">Une nouvelle série</button>${reussi && serie.niveau < 2 ? '<button type="button" class="btn-l" data-a="monter">Niveau suivant</button>' : ''}</div></div>`;
  $('[data-a="rejouer"]', exo).addEventListener('click', () => demarrer(serie.niveau));
  $('[data-a="monter"]', exo)?.addEventListener('click', () => choisirNiveau(serie.niveau + 1));
}

function choisirNiveau(n) {
  document.querySelectorAll('.niveau').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === n)));
  document.querySelectorAll('.type-exo').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  demarrer(n);
}
function choisirType(bouton) {
  document.querySelectorAll('.niveau').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  document.querySelectorAll('.type-exo').forEach((b) => b.setAttribute('aria-pressed', String(b === bouton)));
  const type = { nom: bouton.textContent, genres: bouton.dataset.genres.split(' '), niveaux: bouton.dataset.niveaux.split(' ').map(Number) };
  try { demarrer(type.niveaux[0], type); } catch {
    bouton.setAttribute('aria-pressed', 'false');
    exo.innerHTML = '<div class="bilan"><p>Ce type d\'exercice n\'est pas disponible pour le moment. Choisis un niveau.</p></div>';
  }
  exo.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

// Variantes : l'enfant choisit la sorte d'exercices ; le choix est gardé sur cet appareil.
const boutonsVar = [...document.querySelectorAll('.variante')], CLE_VAR = `missionmaths.variante.${cle}`;
let variante = boutonsVar[0]?.dataset.v ?? null;
function appliquerVariante(v) {
  if (!boutonsVar.some((b) => b.dataset.v === v)) return;
  variante = v;
  boutonsVar.forEach((b) => {
    const actif = b.dataset.v === v;
    b.setAttribute('aria-pressed', String(actif));
    if (actif) JSON.parse(b.dataset.details).forEach((d, i) => { const s = document.querySelector(`.niveau[data-n="${i}"] small`); if (s) s.textContent = d; });
  });
  // Chaque variante a son propre menu « un seul type d'exercice » (data-v) : on montre celui de la variante choisie.
  document.querySelectorAll('.types-exo').forEach((m) => { if (m.dataset.v) m.hidden = m.dataset.v !== v; });
  try { localStorage.setItem(CLE_VAR, v); } catch {}
}
if (boutonsVar.length) {
  let memo = null; try { memo = localStorage.getItem(CLE_VAR); } catch {}
  appliquerVariante(memo ?? variante);
  boutonsVar.forEach((b) => b.addEventListener('click', () => { appliquerVariante(b.dataset.v); serie = null; exo.innerHTML = '<div class="bilan depart"><p>Choisis maintenant un niveau.</p></div>'; }));
}
document.querySelectorAll('.niveau').forEach((b) => b.addEventListener('click', () => choisirNiveau(Number(b.dataset.n))));
document.querySelectorAll('.type-exo').forEach((b) => b.addEventListener('click', () => choisirType(b)));

// ------------------------------------------------------------------ démarrage
if (manip) {
  const { monter } = await import(`./manips/${manip}.js`), opts = JSON.parse(options || '{}');
  monter($('#manip'), opts);
  // ↺ Recommencer : la manipulation est remontée dans un cadre neuf (sans les écouteurs de l'ancien), comme au départ.
  const barre = document.createElement('div');
  barre.className = 'manip-barre';
  barre.innerHTML = '<button type="button" class="btn-l manip-raz">↺ Recommencer</button>';
  $('#manip').before(barre);
  barre.firstChild.addEventListener('click', () => {
    const ancien = $('#manip'), neuf = ancien.cloneNode(false);
    ancien.replaceWith(neuf);
    monter(neuf, JSON.parse(options || '{}'));
  });
}
// 🔊 sur le(s) menu(x) des types d'exercices (petites classes) : la phrase, puis chaque choix.
if (PETITS) for (const menuTypes of document.querySelectorAll('.types-exo')) {
  const b = boutonVoix(() => aDire([$('p', menuTypes).textContent, ...[...menuTypes.querySelectorAll('.type-exo')].map((x) => x.textContent)].join('. ')), { etiquette: 'Écouter les types d\'exercices' });
  if (b) $('p', menuTypes).append(b);
}
// 🔊 sur chaque partie du cours (consigne, Je retiens, exemples, pièges) : le texte de la partie, phrase par phrase.
// Enregistrements des blocs de la leçon (assets/audio/maths/index.json, produit sur la branche « audio »).
let indexAudio = null;
async function fichierLecon(bloc, texte) {
  indexAudio ??= fetch(new URL('../../assets/audio/maths/index.json', location.href)).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  const f = (await indexAudio).fichiers?.[`${document.body.dataset.annee}/${document.body.dataset.notion}/${bloc}`];
  return f && f.h === empreinte(texte) ? new URL(`../../assets/audio/maths/${f.f}`, location.href).href : null;
}
function texteBloc(bloc) {
  const c = bloc.cloneNode(true);
  c.querySelectorAll('h2, .manip, .manip-barre, .btn-voix, svg, noscript').forEach((x) => x.remove());
  c.querySelectorAll('dt').forEach((x) => x.append(' : '));
  c.querySelectorAll('li, p, dd, .res, .pas > li > b, .pieges li > b').forEach((x) => x.append('. '));
  return aDire(c.innerHTML).replace(/([.:;!?])\s*\./g, '$1').replace(/\.\s*\./g, '.');
}
for (const h of document.querySelectorAll('.bloc > h2')) {
  if (!['t1', 't2', 't3', 't4'].includes(h.id)) continue;
  const b = boutonVoix(() => texteBloc(h.closest('.bloc')), { etiquette: `Écouter : ${h.textContent.replace(/^\d+/, '')}`, fichier: (texte) => fichierLecon(h.id, texte) });
  if (b) h.append(b);
}
bandeauJoueur();
majEtoiles();
// Au chargement, rien ne démarre tout seul : on propose le premier niveau non encore réussi, et l'enfant choisit.
const e = etoiles(), propose = Math.max(0, e.findIndex((x) => !x)), boutonsNiv = [...document.querySelectorAll('.niveau')];
boutonsNiv.forEach((b) => b.setAttribute('aria-pressed', 'false'));
const nomNiv = boutonsNiv[propose]?.querySelector('b')?.textContent ?? '';
exo.innerHTML = `<div class="bilan depart"><p>Quand tu as lu la leçon, choisis un niveau ou un type d'exercice pour commencer.</p><div class="actions"><button type="button" class="btn-p" data-a="commencer">▶ Commencer${nomNiv ? ` : ${esc(nomNiv)}` : ''}</button></div></div>`;
$('[data-a="commencer"]', exo).addEventListener('click', () => { choisirNiveau(propose); exo.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
// Retour sur la page par le bouton « précédent » : on relit le profil (l'enfant a pu changer de joueur).
addEventListener('pageshow', (ev) => { if (ev.persisted) location.reload(); });
