// Manipulation « machine à astuces » : on choisit une astuce de calcul mental, la machine propose un calcul,
// l'enfant essaie de tête puis dévoile les étapes une à une.
import { espacer } from '../lettres.js';
export async function monter(el, { module, astuces } = {}) {
  const { STRATEGIES } = await import(`../notions/${module}.js`);
  const ids = astuces ?? Object.keys(STRATEGIES);
  let id = ids[0], calc = null, vues = 0;
  el.innerHTML = `<div class="astuces" role="group" aria-label="Astuce">${ids.map((x) => `<button type="button" class="puce-a" data-s="${x}">${STRATEGIES[x].nom}</button>`).join('')}</div>
<div class="machine"><p class="calc-m"></p><ol class="etapes-calc"></ol></div>
<div class="actions"><button type="button" class="btn-p" data-a="etape">Étape suivante</button><button type="button" class="btn-l" data-a="autre">🎲 Un autre calcul</button></div>`;
  const nouveau = () => {
    do { calc = STRATEGIES[id].creer(Math.random); } while (!calc);
    vues = 0;
    afficher();
  };
  const afficher = () => {
    el.querySelectorAll('.puce-a').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === id)));
    el.querySelector('.calc-m').innerHTML = `${calc.calcul} = <b>${vues >= calc.etapes.length ? espacer(calc.resultat) : '?'}</b>`;
    el.querySelector('.etapes-calc').innerHTML = calc.etapes.slice(0, vues).map((x) => `<li>${x}</li>`).join('');
    el.querySelector('[data-a="etape"]').disabled = vues >= calc.etapes.length;
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.s) { id = b.dataset.s; nouveau(); }
    else if (b.dataset.a === 'etape') { vues++; afficher(); }
    else if (b.dataset.a === 'autre') nouveau();
  });
  nouveau();
}
