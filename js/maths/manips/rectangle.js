// Manipulation « rectangle de points » : a rangées de b points = a × b.
// Pour 4, 6 et 8, le rectangle se coupe en deux moitiés (double de la table de 2, de 3 ou de 4) ;
// pour 9, on montre 10 rangées moins 1.
export function monter(el, { a = 8, b = 7 } = {}) {
  let A = a, B = b;
  el.innerHTML = `<div class="rect-reglages">
<div class="rect-r"><span>Rangées</span><button type="button" class="btn-l" data-v="A" data-d="-1">−</button><output data-o="A"></output><button type="button" class="btn-l" data-v="A" data-d="1">+</button></div>
<div class="rect-r"><span>Points par rangée</span><button type="button" class="btn-l" data-v="B" data-d="-1">−</button><output data-o="B"></output><button type="button" class="btn-l" data-v="B" data-d="1">+</button></div></div>
<div class="rect-points" aria-hidden="true"></div>
<div class="lecture" aria-live="polite"><div class="chiffres"></div><div class="lettres"></div></div>`;
  const afficher = () => {
    el.querySelector('[data-o="A"]').textContent = A;
    el.querySelector('[data-o="B"]').textContent = B;
    const coupe = A === 4 || A === 6 || A === 8 ? A / 2 : 0;
    const grille = el.querySelector('.rect-points');
    grille.style.gridTemplateColumns = `repeat(${B}, 1fr)`;
    grille.innerHTML = Array.from({ length: (A === 9 ? 10 : A) * B }, (_, i) => {
      const rang = Math.floor(i / B);
      const cls = A === 9 && rang === 9 ? 'barre' : coupe && rang >= coupe ? 'moitie' : '';
      return `<i class="${cls}${coupe && rang === coupe ? ' coupe' : ''}"></i>`;
    }).join('');
    el.querySelector('.chiffres').textContent = `${A} × ${B} = ${A * B}`;
    el.querySelector('.lettres').innerHTML = coupe
      ? `${A} × ${B}, c'est 2 fois ${coupe} × ${B}, donc ${coupe * B} + ${coupe * B} = <b>${A * B}</b>`
      : A === 9 ? `9 × ${B}, c'est 10 × ${B} moins ${B} (la rangée barrée), donc ${10 * B} − ${B} = <b>${9 * B}</b>`
        : `${A} rangées de ${B} points : <b>${A * B}</b> points.${A !== B ? ` Et ${B} × ${A} donne le même nombre !` : ''}`;
  };
  el.addEventListener('click', (e) => {
    const bt = e.target.closest('[data-v]');
    if (!bt) return;
    if (bt.dataset.v === 'A') A = Math.min(10, Math.max(1, A + Number(bt.dataset.d)));
    else B = Math.min(10, Math.max(1, B + Number(bt.dataset.d)));
    afficher();
  });
  afficher();
}
