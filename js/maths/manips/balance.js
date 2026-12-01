// Manipulation « balance » : le signe = veut dire « autant des deux côtés ».
// À gauche, un calcul fixe ; à droite, l'enfant règle le nombre manquant avec + et − jusqu'à l'équilibre.
export function monter(el, { max = 100 } = {}) {
  let a, b, c, x;
  const tirer = () => {
    const v = 20 + Math.floor(Math.random() * (max - 19));
    a = 1 + Math.floor(Math.random() * (v - 1)); b = v - a;
    c = 1 + Math.floor(Math.random() * (v - 1));
    x = 0;
  };
  el.innerHTML = `<svg class="balance" viewBox="0 0 400 210" role="img" aria-label="Balance à deux plateaux">
<path d="M200 70 L200 190 M150 190 H250" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
<g class="fleau"><line x1="60" y1="70" x2="340" y2="70" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
<g class="plateau-g"><path d="M60 70 L30 120 M60 70 L90 120" stroke="currentColor" stroke-width="2"/><path d="M20 120 H100 Q100 132 60 132 Q20 132 20 120Z" fill="#2f6fe0"/><text class="txt-g" x="60" y="112" text-anchor="middle" font-size="22" font-weight="800" fill="currentColor"></text></g>
<g class="plateau-d"><path d="M340 70 L310 120 M340 70 L370 120" stroke="currentColor" stroke-width="2"/><path d="M300 120 H380 Q380 132 340 132 Q300 132 300 120Z" fill="#e0a40f"/><text class="txt-d" x="340" y="112" text-anchor="middle" font-size="22" font-weight="800" fill="currentColor"></text></g></g>
<circle cx="200" cy="70" r="9" fill="currentColor"/></svg>
<p class="egalite-txt"></p>
<div class="actions"><button type="button" class="btn-l" data-d="-10">− 10</button><button type="button" class="btn-l" data-d="-1">− 1</button><button type="button" class="btn-l" data-d="1">+ 1</button><button type="button" class="btn-l" data-d="10">+ 10</button></div>
<p class="bulle"></p>
<div class="actions"><button type="button" class="btn-l" data-a="autre">🎲 Une autre égalité</button></div>`;
  const afficher = () => {
    const g = a + b, d = c + x;
    const angle = Math.max(-12, Math.min(12, (d - g) * 1.2));
    el.querySelector('.fleau').setAttribute('transform', `rotate(${angle} 200 70)`);
    el.querySelector('.plateau-g').setAttribute('transform', `rotate(${-angle} 60 70)`);
    el.querySelector('.plateau-d').setAttribute('transform', `rotate(${-angle} 340 70)`);
    el.querySelector('.txt-g').textContent = `${a} + ${b}`;
    el.querySelector('.txt-d').textContent = `${c} + ${x}`;
    el.querySelector('.egalite-txt').innerHTML = `${a} + ${b} <b>${g === d ? '=' : '≠'}</b> ${c} + <b class="x">${x}</b>`;
    el.querySelector('.bulle').textContent = g === d ? `Équilibre ! Les deux côtés valent ${g} : l'égalité est vraie.` : d < g ? 'Le côté droit est trop léger : ajoute.' : 'Le côté droit est trop lourd : enlève.';
  };
  el.addEventListener('click', (e) => {
    const bt = e.target.closest('button');
    if (!bt) return;
    if (bt.dataset.d) x = Math.max(0, x + Number(bt.dataset.d));
    else if (bt.dataset.a === 'autre') tirer();
    afficher();
  });
  tirer();
  afficher();
}
