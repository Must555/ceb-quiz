// Pages « année » et « entrée » de Mission Maths : affiche les étoiles du joueur actif.
//   <span class="mini-et" data-cle="p4/nombres-100000"></span>  → ★★☆
//   <span data-annee-etoiles="p4"></span>                         → « 2 étoiles sur 3 »
import * as store from '../app/store.js';
import { nbEtoiles, NIVEAUX } from './progression.js';

const joueur = store.joueurActif();
const etoilesHtml = (n) => Array.from({ length: NIVEAUX }, (_, i) => `<i class="${i < n ? 'ok' : ''}">★</i>`).join('');

document.querySelectorAll('[data-cle]').forEach((el) => {
  const n = joueur ? nbEtoiles(joueur, el.dataset.cle) : 0;
  el.innerHTML = etoilesHtml(n);
  el.setAttribute('aria-label', `${n} étoile${n > 1 ? 's' : ''} sur ${NIVEAUX}`);
});
document.querySelectorAll('[data-annee-etoiles]').forEach((el) => {
  const a = el.dataset.anneeEtoiles, max = Number(el.dataset.max) || 0;
  const n = joueur ? Object.entries(joueur.maths?.notions ?? {}).filter(([c]) => c.startsWith(a + '/')).reduce((s, [, x]) => s + x.e.filter(Boolean).length, 0) : 0;
  el.textContent = max ? `${n} étoile${n > 1 ? 's' : ''} sur ${max}` : '';
});
const qui = document.getElementById('joueur-maths');
if (qui) {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const prefixe = qui.dataset.racine ?? '../';
  qui.innerHTML = joueur
    ? `<span>Tu joues en tant que <b>${esc(joueur.pseudo)}</b>.</span> <a href="${prefixe}app/">Changer de joueur</a>`
    : `<span>Pour garder tes étoiles, choisis ton joueur (sans compte, sans e-mail).</span> <a href="${prefixe}app/">Choisir mon joueur</a>`;
}
addEventListener('pageshow', (ev) => { if (ev.persisted) location.reload(); });
