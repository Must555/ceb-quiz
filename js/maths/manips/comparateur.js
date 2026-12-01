// Manipulation « comparateur » : deux nombres l'un sous l'autre, rang par rang.
// L'enfant choisit <, > ou =, puis le comparateur montre la règle : on compare les rangs de gauche à droite
// jusqu'au premier chiffre différent.
import { espacer, chiffre, SIGLES, RANGS } from '../lettres.js';

const signe = (a, b) => (a < b ? '<' : a > b ? '>' : '=');

export function premierRangDifferent(a, b) {
  for (let r = 5; r >= 0; r--) if (chiffre(a, r) !== chiffre(b, r)) return r;
  return -1;
}

export function monter(el, { max = 100000 } = {}) {
  let a = 0, b = 0;
  const tirer = () => {
    a = 10000 + Math.floor(Math.random() * 90000);
    const r = Math.floor(Math.random() * 4);
    const haut = Math.floor(a / 10 ** (r + 1)) * 10 ** (r + 1);
    do { b = haut + Math.floor(Math.random() * 10 ** (r + 1)); } while (b === a || b < 10000 || b > max);
  };
  const ligne = (n, cls) => `<div class="cmp-ligne ${cls}">${[4, 3, 2, 1, 0].map((r) => `<span data-r="${r}">${chiffre(n, r)}</span>`).join('')}</div>`;
  function afficher() {
    el.innerHTML = `<div class="cmp">
<div class="cmp-tete">${[4, 3, 2, 1, 0].map((r) => `<abbr title="${RANGS[r]}">${SIGLES[r]}</abbr>`).join('')}</div>
${ligne(a, 'a')}${ligne(b, 'b')}</div>
<p class="cmp-question">${espacer(a)} <b class="cmp-signe">?</b> ${espacer(b)}</p>
<div class="actions">${['<', '>', '='].map((s) => `<button type="button" class="btn-l cmp-choix" data-s="${s}">${s === '<' ? '&lt;' : s === '>' ? '&gt;' : '='}</button>`).join('')}</div>
<p class="bulle"></p>
<div class="actions"><button type="button" class="btn-l" data-a="nouveau">🎲 Deux autres nombres</button></div>`;
  }
  function verifier(choix) {
    const r = premierRangDifferent(a, b);
    const bon = signe(a, b);
    el.querySelectorAll('.cmp-ligne span').forEach((s) => {
      const rr = Number(s.dataset.r);
      s.classList.toggle('egal', rr > r);
      s.classList.toggle('diff', rr === r);
    });
    el.querySelector('.cmp-signe').textContent = bon;
    el.querySelector('.bulle').innerHTML = `${choix === bon ? '✔ Bravo ! ' : `Pas tout à fait : c'est « ${bon} ». `}Les rangs en vert sont pareils ; le premier rang différent est celui des <b>${RANGS[r]}</b> : ${chiffre(a, r)} ${bon} ${chiffre(b, r)}.`;
  }
  el.addEventListener('click', (e) => {
    const bt = e.target.closest('button');
    if (!bt) return;
    if (bt.dataset.s) verifier(bt.dataset.s);
    else if (bt.dataset.a === 'nouveau') { tirer(); afficher(); }
  });
  tirer();
  afficher();
}
