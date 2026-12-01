// « Mon profil » dans Mission Maths : choisir ou créer son joueur, code de sauvegarde (QR code, copier, importer),
// sans quitter Mission Maths. Même profil que Mission CEB (localStorage « missionceb.v1 »).
import * as store from '../app/store.js';
import { AVATARS, avatarDe, emojiAvatar } from '../app/avatars.js';
import { blocQR } from '../app/qr-sauvegarde.js';

const COULEURS = ['#ffcf99', '#a7f3d0', '#bfdbfe', '#f5d0fe', '#fecaca', '#fde68a'];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function brancherProfil(racine) {
  const img = (id) => {
    const a = avatarDe(id);
    return a.img ? `<img src="${racine}assets/avatars/${a.img}.webp" alt="" width="40" height="40">` : esc(emojiAvatar(id));
  };
  const pastille = (j, t = 40) => `<span class="pastille-m" style="width:${t}px;height:${t}px;background:${esc(j.couleur)}">${img(j.avatar)}</span>`;

  // Bouton de l'en-tête : avatar + pseudo du joueur actif.
  const bouton = document.getElementById('btn-profil');
  const joueur = store.joueurActif();
  if (bouton && joueur) bouton.innerHTML = `${pastille(joueur, 28)}<span class="nom-btn">${esc(joueur.pseudo)}</span>`;

  const dlg = document.createElement('dialog');
  dlg.className = 'profil-maths';
  dlg.setAttribute('aria-label', 'Mon profil');
  document.body.append(dlg);
  const recharger = () => { dlg.close(); location.reload(); };

  function ecranChoix() {
    const j = store.joueurActif();
    const joueurs = store.listeJoueurs();
    dlg.innerHTML = `<button type="button" class="fermer" aria-label="Fermer">✕</button>
<h2>${joueurs.length ? 'Qui joue ?' : 'Crée ton joueur'}</h2>
${joueurs.length ? `<div class="liste-joueurs">${joueurs.map((x) => `<button type="button" class="joueur-m${x.id === j?.id ? ' actif' : ''}" data-id="${esc(x.id)}">${pastille(x)}<b>${esc(x.pseudo)}</b>${x.id === j?.id ? '<small>c\'est moi</small>' : ''}</button>`).join('')}</div>
<button type="button" class="btn-l" data-a="nouveau">➕ Nouveau joueur</button>` : ''}
${joueurs.length ? '' : formulaire()}
${j ? `<h3>🎨 Mon avatar</h3>
<div class="grille-av" data-zone="avatar">${AVATARS.map((a) => `<button type="button" data-changer-av="${esc(a.id)}" aria-label="${esc(a.nom)}" aria-pressed="${a.id === j.avatar}">${img(a.id)}</button>`).join('')}</div>
<h3>🔑 Code de sauvegarde de ${esc(j.pseudo)}</h3>
<p class="mute-t">Pour retrouver ta progression sur un autre appareil, deux façons :<br>• <b>QR code</b> : vise-le avec l'appareil photo de l'autre appareil ;<br>• <b>Copier mon code</b> : copie un long texte, envoie-le-toi (message, e-mail) et colle-le sur l'autre appareil dans « J'ai un code de sauvegarde ».</p>
<div class="actions-g">${store.compactDisponible() ? '<button type="button" class="btn-l" data-a="qr">📱 Afficher le QR code</button>' : ''}<button type="button" class="btn-l" data-a="copier">📋 Copier mon code</button></div>
<div class="qr-zone"></div>` : ''}
<details class="import"><summary>J'ai un code de sauvegarde</summary>
<textarea rows="3" aria-label="Code de sauvegarde"></textarea><p class="erreur"></p><button type="button" class="btn-l" data-a="importer">Importer</button></details>
<p class="mute-t">Bilan pour les parents, temps d'écran : <a href="${racine}app/">Espace parents (dans Mission CEB)</a>.</p>`;
    if (!joueurs.length) brancherFormulaire();
  }

  function formulaire() {
    return `<form class="nouveau-m" autocomplete="off">
<label>Ton pseudo <input name="pseudo" maxlength="16" placeholder="ex. Lea_2016" required></label>
<p class="mute-t">Invente un pseudo : évite ton nom de famille. Pas de compte, pas d'e-mail.</p>
<p class="etiquette">Ton avatar</p>
<div class="grille-av">${AVATARS.map((a, i) => `<button type="button" data-av="${esc(a.id)}" aria-label="${esc(a.nom)}" aria-pressed="${i === 0}">${img(a.id)}</button>`).join('')}</div>
<p class="erreur"></p>
<button class="btn-p">C'est parti !</button></form>`;
  }

  function brancherFormulaire() {
    const f = dlg.querySelector('.nouveau-m');
    let avatar = AVATARS[0].id;
    f.querySelectorAll('[data-av]').forEach((b) => b.addEventListener('click', () => {
      avatar = b.dataset.av;
      f.querySelectorAll('[data-av]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const pseudo = f.pseudo.value.trim();
      const err = f.querySelector('.erreur');
      if (pseudo.length < 2) { err.textContent = 'Ton pseudo doit avoir au moins 2 caractères.'; return; }
      if (store.pseudoPris(pseudo)) { err.textContent = 'Ce pseudo existe déjà sur cet appareil.'; return; }
      store.creerJoueur(pseudo, avatar, COULEURS[Math.floor(Math.random() * COULEURS.length)]);
      recharger();
    });
  }

  dlg.addEventListener('click', async (e) => {
    if (e.target === dlg) return dlg.close(); // clic à côté de la fenêtre
    const b = e.target.closest('button');
    if (!b) return;
    if (b.classList.contains('fermer')) return dlg.close();
    if (b.dataset.id) { store.choisirJoueur(b.dataset.id); return recharger(); }
    if (b.dataset.changerAv) { store.modifier((j) => { j.avatar = b.dataset.changerAv; }); return recharger(); }
    const a = b.dataset.a;
    if (a === 'nouveau') {
      dlg.innerHTML = `<button type="button" class="fermer" aria-label="Fermer">✕</button><h2>Nouveau joueur</h2>${formulaire()}`;
      brancherFormulaire();
    } else if (a === 'qr') {
      const zone = dlg.querySelector('.qr-zone');
      try { zone.innerHTML = await blocQR(store.joueurActif(), new URL(racine + 'app/', location.href).href); }
      catch { zone.innerHTML = '<p class="mute-t">Le QR code n\'a pas pu être créé : utilise « Copier mon code ».</p>'; }
    } else if (a === 'copier') {
      const code = store.exporterJoueur(store.joueurActif());
      try {
        await navigator.clipboard.writeText(code);
        b.textContent = '✔ Code copié';
        dlg.querySelector('.qr-zone').innerHTML = '<p class="mute-t">Le code est copié. Colle-le dans un message pour toi, puis, sur l\'autre appareil, dans « J\'ai un code de sauvegarde ».</p>';
        setTimeout(() => { b.textContent = '📋 Copier mon code'; }, 2500);
      } catch { dlg.querySelector('.qr-zone').innerHTML = `<p class="mute-t">Sélectionne et copie ce code :</p><textarea readonly rows="3">${esc(code)}</textarea>`; }
    } else if (a === 'importer') {
      const zone = dlg.querySelector('.import');
      try { store.installerJoueur(await store.lireCode(zone.querySelector('textarea').value)); recharger(); }
      catch { zone.querySelector('.erreur').textContent = 'Ce code ne fonctionne pas. Vérifie qu\'il est complet.'; }
    }
  });

  const ouvrir = () => { ecranChoix(); dlg.showModal(); };
  bouton?.addEventListener('click', ouvrir);
  return ouvrir;
}
