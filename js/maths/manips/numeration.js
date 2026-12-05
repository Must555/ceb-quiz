// Manipulation « tableau de numération » : + et − par rang (chaque rang de 0 à 9).
// Le nombre s'affiche en chiffres (classes colorées) et en lettres.
import { enLettres, espacer, chiffre, RANGS, SIGLES, singulier } from '../lettres.js';


const NOMS_CLASSES = ['Classe des unités simples', 'Classe des mille', 'Classe des millions', 'Classe des milliards'];
const CL = ['simples', 'mille', 'millions', 'milliards'], CLC = ['cl-s', 'cl-m', 'cl-mi', 'cl-md'];

// Chaque rang tourne comme une roue : + après 9 revient à 0, − avant 0 revient à 9 (les autres rangs ne bougent pas).
// Demande de l'utilisateur (01/12/2026). On ne dépasse jamais le plus grand nombre de l'année (max).
export function etapeNumeration(valeur, r, d, max) {
  const c = chiffre(valeur, r);
  const nouveauChiffre = (c + d + 10) % 10;
  const nouveau = valeur + (nouveauChiffre - c) * 10 ** r;
  if (nouveau > max) return { valeur, message: `Cette année, on s'arrête à ${espacer(max)}. Les nombres plus grands, c'est pour l'année suivante !` };
  let message = '';
  if (d > 0 && c === 9) message = `Après 9, la roue des ${RANGS[r]} revient à 0 (ici, pas d'échange : pour avancer, clique sur + de la colonne de gauche).`;
  else if (d < 0 && c === 0) message = `Avant 0, la roue des ${RANGS[r]} revient à 9.`;
  return { valeur: nouveau, message };
}

export function monter(el, { max = 100000, rangs = 6, affichage = 'lettres' } = {}) {
  const classes = Math.ceil(rangs / 3);
  const rang = (r) => `<div class="rang"><button type="button" data-r="${r}" data-d="1" aria-label="Ajouter : ${singulier(RANGS[r])}">+</button><abbr title="${RANGS[r]}">${SIGLES[r]}</abbr><output data-o="${r}">0</output><button type="button" data-r="${r}" data-d="-1" aria-label="Enlever : ${singulier(RANGS[r])}">−</button></div>`;
  const classe = (k) => `<div class="classe ${CL[k]}"><b>${NOMS_CLASSES[k]}</b><div class="rangs">${[2, 1, 0].map((i) => rang(k * 3 + i)).join('')}</div></div>`;
  el.innerHTML = `<div class="classes${classes > 2 ? ' larges' : ''}" style="grid-template-columns:repeat(${classes},1fr)">${Array.from({ length: classes }, (_, i) => classe(classes - 1 - i)).join('')}</div>
<div class="lecture" aria-live="polite"><div class="chiffres"></div><div class="lettres"></div></div>
<p class="bulle"></p>
<div class="actions"><button type="button" class="btn-l" data-a="hasard">🎲 Un nombre au hasard</button><button type="button" class="btn-l" data-a="zero">Remettre à zéro</button></div>`;
  let valeur = 0;
  const bulle = el.querySelector('.bulle');
  const afficher = () => {
    el.querySelectorAll('output').forEach((o) => { o.textContent = chiffre(valeur, Number(o.dataset.o)); });
    const m = Math.floor(valeur / 1000), s = valeur % 1000;
    // Au-delà de 2 classes (6e) : une couleur par classe.
    const grp = espacer(valeur, '|').split('|'), n = grp.length;
    el.querySelector('.chiffres').innerHTML = rangs > 6 ? grp.map((g, i) => `<span class="${CLC[n - 1 - i]}">${g}</span>`).join(' ')
      : m ? `<span class="cl-m">${espacer(m)}</span> <span class="cl-s">${String(s).padStart(3, '0')}</span>`
      : `<span class="cl-s">${s}</span>`;
    if (affichage === 'decomposition') {
      const t = [5, 4, 3, 2, 1, 0].map((r) => [r, chiffre(valeur, r)]).filter(([, c]) => c > 0);
      el.querySelector('.lettres').innerHTML = t.length
        ? `${t.map(([r, c]) => espacer(c * 10 ** r)).join(' + ')}<br><span class="rangs-txt">${t.map(([r, c]) => `${c} ${SIGLES[r]}`).join(' + ')}</span>`
        : '0';
    } else el.querySelector('.lettres').textContent = enLettres(valeur);
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.r) {
      const res = etapeNumeration(valeur, Number(b.dataset.r), Number(b.dataset.d), max);
      valeur = res.valeur;
      bulle.textContent = res.message;
    } else if (b.dataset.a === 'hasard') {
      // Au-delà du million (6e) : quelques chiffres et des zéros, pour voir le rôle du zéro.
      valeur = rangs > 6 ? Array.from({ length: 3 }, (_, i) => (1 + Math.floor(Math.random() * 9)) * 10 ** (rangs - 1 - i - Math.floor(Math.random() * 3) * (i ? 1 : 0))).reduce((s, x) => s + x, 0) % (max + 1)
        : Math.min(max, 1000 + Math.floor(Math.random() * (max - 1000)));
      bulle.textContent = affichage === 'decomposition' ? 'Regarde comment ce nombre se découpe, en valeurs et en rangs.' : 'Lis ce nombre à voix haute, puis vérifie avec la ligne en dessous.';
    } else if (b.dataset.a === 'zero') { valeur = 0; bulle.textContent = ''; }
    afficher();
  });
  afficher();
}
