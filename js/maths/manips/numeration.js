// Manipulation « tableau de numération » : + et − par rang, avec échanges (10 unités = 1 dizaine…).
// Le nombre s'affiche en chiffres (classes colorées) et en lettres.
import { enLettres, espacer, chiffre, RANGS, SIGLES, singulier } from '../lettres.js';

const NOMS_CLASSES = ['Classe des unités simples', 'Classe des mille'];

export function etapeNumeration(valeur, r, d, max) {
  const nouveau = valeur + d * 10 ** r;
  if (nouveau > max) return { valeur, message: `Cette année, on s'arrête à ${espacer(max)}. Les nombres plus grands, c'est pour l'année suivante !` };
  if (nouveau < 0) return { valeur, message: 'Il n\'y a plus rien à enlever.' };
  const avant = chiffre(valeur, r);
  let message = '';
  if (d > 0 && avant === 9) message = `10 ${RANGS[r]} = 1 ${singulier(RANGS[r + 1])} : on échange !`;
  else if (d < 0 && avant === 0) message = `On défait 1 ${singulier(RANGS[r + 1])} en 10 ${RANGS[r]}.`;
  return { valeur: nouveau, message };
}

export function monter(el, { max = 100000, rangs = 6 } = {}) {
  const classes = Math.ceil(rangs / 3);
  const rang = (r) => `<div class="rang"><button type="button" data-r="${r}" data-d="1" aria-label="Ajouter : ${singulier(RANGS[r])}">+</button><abbr title="${RANGS[r]}">${SIGLES[r]}</abbr><output data-o="${r}">0</output><button type="button" data-r="${r}" data-d="-1" aria-label="Enlever : ${singulier(RANGS[r])}">−</button></div>`;
  const classe = (k) => `<div class="classe ${k ? 'mille' : 'simples'}"><b>${NOMS_CLASSES[k]}</b><div class="rangs">${[2, 1, 0].map((i) => rang(k * 3 + i)).join('')}</div></div>`;
  el.innerHTML = `<div class="classes" style="grid-template-columns:repeat(${classes},1fr)">${Array.from({ length: classes }, (_, i) => classe(classes - 1 - i)).join('')}</div>
<div class="lecture" aria-live="polite"><div class="chiffres"></div><div class="lettres"></div></div>
<p class="bulle"></p>
<div class="actions"><button type="button" class="btn-l" data-a="hasard">🎲 Un nombre au hasard</button><button type="button" class="btn-l" data-a="zero">Remettre à zéro</button></div>`;
  let valeur = 0;
  const bulle = el.querySelector('.bulle');
  const afficher = () => {
    el.querySelectorAll('output').forEach((o) => { o.textContent = chiffre(valeur, Number(o.dataset.o)); });
    const m = Math.floor(valeur / 1000), s = valeur % 1000;
    el.querySelector('.chiffres').innerHTML = m
      ? `<span class="cl-m">${espacer(m)}</span> <span class="cl-s">${String(s).padStart(3, '0')}</span>`
      : `<span class="cl-s">${s}</span>`;
    el.querySelector('.lettres').textContent = enLettres(valeur);
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.r) {
      const res = etapeNumeration(valeur, Number(b.dataset.r), Number(b.dataset.d), max);
      valeur = res.valeur;
      bulle.textContent = res.message;
    } else if (b.dataset.a === 'hasard') {
      valeur = Math.min(max, 1000 + Math.floor(Math.random() * (max - 1000)));
      bulle.textContent = 'Lis ce nombre à voix haute, puis vérifie avec la ligne en dessous.';
    } else if (b.dataset.a === 'zero') { valeur = 0; bulle.textContent = ''; }
    afficher();
  });
  afficher();
}
