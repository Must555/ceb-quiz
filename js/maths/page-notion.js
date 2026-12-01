// Page d'une notion Mission Maths : manipulation, exercices sur 3 niveaux, étoiles enregistrées dans le profil.
// La page est générée par scripts/maths.mjs ; <body data-annee="p4" data-notion="nombres-100000" data-manip="numeration" data-max="100000">.
import * as store from '../app/store.js';
import { brancherProfil } from './profil.js';
import { cleNotion, enregistrerSerie, etoilesDe, nbEtoiles, memoriserVus, vusDe, MAX_VUS, NB_QUESTIONS, NIVEAUX, SEUIL } from './progression.js';

const { annee, notion, manip, options } = document.body.dataset;
const cle = cleNotion(annee, notion);
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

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
function demarrer(niveau) {
  const deja = joueur ? vusDe(joueur, cle) : new Set(vusVisite);
  deja.serie = new Set(); // jamais deux fois le même exercice dans une série, même si tout a déjà été vu
  serie = { niveau, i: 0, bons: 0, questions: Array.from({ length: NB_QUESTIONS }, () => mod.creerQuestion(niveau, deja)) };
  poser();
}

function poser() {
  const q = serie.questions[serie.i];
  const entree = q.choix
    ? `<div class="choix-q">${q.choix.map((c) => `<button type="button">${esc(c)}</button>`).join('')}</div>`
    : '<form class="saisie" autocomplete="off"><input inputmode="numeric" aria-label="Ta réponse" placeholder="Ta réponse"><button class="btn-p">Vérifier</button></form>';
  exo.innerHTML = `<div class="exo-haut"><span>Question ${serie.i + 1} sur ${NB_QUESTIONS}</span><span>${serie.bons} bonne${serie.bons > 1 ? 's' : ''} réponse${serie.bons > 1 ? 's' : ''}</span></div>
<div class="barre"><i style="width:${(serie.i / NB_QUESTIONS) * 100}%"></i></div><p class="enonce">${q.enonce}</p>${entree}<div class="retour"></div>`;
  if (q.choix) exo.querySelectorAll('.choix-q button').forEach((b) => b.addEventListener('click', () => corriger(b.textContent, b)));
  else {
    const f = $('form', exo);
    f.addEventListener('submit', (e) => { e.preventDefault(); const v = $('input', f).value; if (v.trim()) corriger(v); });
    if (serie.i > 0) $('input', f).focus();
  }
}

function corriger(reponse, bouton) {
  const q = serie.questions[serie.i];
  const ok = mod.estJuste(q, reponse);
  if (ok) serie.bons++;
  if (q.choix) exo.querySelectorAll('.choix-q button').forEach((b) => { b.disabled = true; if (b.textContent === q.bonne) b.classList.add('bon'); else if (b === bouton) b.classList.add('faux'); });
  else exo.querySelectorAll('form input, form button').forEach((x) => { x.disabled = true; });
  const retour = $('.retour', exo);
  retour.className = `retour vu ${ok ? 'bravo' : 'oups'}`;
  retour.innerHTML = (ok ? `<p><b>Bravo !</b> ${mod.bravo(q)}</p>` : `<p><b>Pas encore.</b> La bonne réponse est <b>${esc(q.bonne)}</b>.</p>${mod.explication(q)}`)
    + `<button type="button" class="btn-p suite">${serie.i < NB_QUESTIONS - 1 ? 'Question suivante' : 'Voir mon résultat'}</button>`;
  const suite = $('.suite', retour);
  suite.addEventListener('click', () => { serie.i++; if (serie.i < NB_QUESTIONS) poser(); else bilan(); });
  suite.focus();
}

function bilan() {
  let gagnee = false;
  const ids = serie.questions.map((q) => q.id ?? q.n);
  if (joueur) {
    store.recharger(); // relu : l'enfant a pu jouer ou changer de joueur dans un autre onglet
    joueur = store.joueurActif();
    if (joueur) store.modifier((j) => { gagnee = enregistrerSerie(j, cle, serie.niveau, serie.bons).etoileGagnee; memoriserVus(j, cle, ids); });
  }
  vusVisite = [...vusVisite, ...ids].slice(-MAX_VUS);
  if (!joueur) { gagnee = !etoilesVisite[serie.niveau] && serie.bons >= SEUIL; if (serie.bons >= SEUIL) etoilesVisite[serie.niveau] = true; }
  majEtoiles();
  const reussi = serie.bons >= SEUIL;
  exo.innerHTML = `<div class="bilan"><b>${serie.bons} / ${NB_QUESTIONS}${gagnee ? ' ⭐ Une étoile de plus !' : ''}</b>
<p>${reussi ? (serie.niveau < 2 ? 'Bravo ! Tu peux passer au niveau suivant.' : 'Bravo, tu as réussi le défi !') : `Encore un effort : il faut ${SEUIL} bonnes réponses. Relis « Je retiens », puis réessaie.`}</p>
<div class="actions"><button type="button" class="btn-p" data-a="rejouer">Une nouvelle série</button>${reussi && serie.niveau < 2 ? '<button type="button" class="btn-l" data-a="monter">Niveau suivant</button>' : ''}</div></div>`;
  $('[data-a="rejouer"]', exo).addEventListener('click', () => demarrer(serie.niveau));
  $('[data-a="monter"]', exo)?.addEventListener('click', () => choisirNiveau(serie.niveau + 1));
}

function choisirNiveau(n) {
  document.querySelectorAll('.niveau').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === n)));
  demarrer(n);
}

document.querySelectorAll('.niveau').forEach((b) => b.addEventListener('click', () => choisirNiveau(Number(b.dataset.n))));

// ------------------------------------------------------------------ démarrage
if (manip) {
  const { monter } = await import(`./manips/${manip}.js`);
  monter($('#manip'), JSON.parse(options || '{}'));
}
bandeauJoueur();
majEtoiles();
// Premier niveau non encore réussi.
const e = etoiles();
choisirNiveau(Math.max(0, e.findIndex((x) => !x)));
// Retour sur la page par le bouton « précédent » : on relit le profil (l'enfant a pu changer de joueur).
addEventListener('pageshow', (ev) => { if (ev.persisted) location.reload(); });
