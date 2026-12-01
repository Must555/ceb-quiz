// Manipulation « droite graduée » de 0 à 10, au dixième (limite du référentiel en 4e primaire).
// On déplace le curseur : le nombre s'écrit en chiffres, en unités et dixièmes, et en fraction.
const pl = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const virgule = (d) => `${Math.floor(d / 10)},${d % 10}`; // d = nombre de dixièmes

export function monter(el, { max = 10 } = {}) {
  const W = 620, x = (d) => 20 + (d * (W - 40)) / (max * 10);
  const traits = Array.from({ length: max * 10 + 1 }, (_, d) => `<line x1="${x(d)}" y1="${d % 10 === 0 ? 24 : d % 5 === 0 ? 30 : 36}" x2="${x(d)}" y2="54" stroke="currentColor" stroke-width="${d % 10 === 0 ? 2.5 : 1.2}"/>`).join('');
  const nombres = Array.from({ length: max + 1 }, (_, u) => `<text x="${x(u * 10)}" y="88" text-anchor="middle" font-size="26" font-weight="700" fill="currentColor">${u}</text>`).join('');
  el.innerHTML = `<svg class="droite-manip" viewBox="0 0 ${W} 96" role="img" aria-label="Droite graduée de 0 à ${max}, chaque unité partagée en 10 dixièmes">
<line x1="10" y1="44" x2="${W - 10}" y2="44" stroke="currentColor" stroke-width="2"/>${traits}${nombres}<path class="fleche" d="M0 20 l-9 -16 h18 z" fill="#e0a40f"/></svg>
<input type="range" class="curseur" min="0" max="${max * 10}" step="1" value="37" aria-label="Position sur la droite graduée, en dixièmes">
<div class="lecture" aria-live="polite"><div class="chiffres"></div><div class="lettres"></div></div>
<div class="actions"><button type="button" class="btn-l" data-p="-1">− 0,1</button><button type="button" class="btn-l" data-p="1">+ 0,1</button><button type="button" class="btn-l" data-p="-10">− 1</button><button type="button" class="btn-l" data-p="10">+ 1</button></div>`;
  const curseur = el.querySelector('.curseur');
  const afficher = () => {
    const d = Number(curseur.value), u = Math.floor(d / 10), t = d % 10;
    el.querySelector('.fleche').setAttribute('transform', `translate(${x(d)} 0)`);
    el.querySelector('.chiffres').innerHTML = t ? `<span class="cl-m">${u}</span>,<span class="cl-s">${t}</span>` : `<span class="cl-m">${u}</span>`;
    const mots = [u ? pl(u, 'unité') : null, t ? pl(t, 'dixième') : null].filter(Boolean).join(' et ') || 'zéro';
    // Fractions de P4 : seulement des dixièmes plus petits que 1 (3,7 = 3 + 7/10).
    const fr = t ? `<span class="frac"><span>${t}</span><span>10</span></span>` : '';
    el.querySelector('.lettres').innerHTML = !t ? `${u} = ${mots}` : u ? `${virgule(d)} = ${mots} = ${u} + ${fr}` : `${virgule(d)} = ${mots} = ${fr}`;
  };
  curseur.addEventListener('input', afficher);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-p]');
    if (!b) return;
    curseur.value = Math.min(max * 10, Math.max(0, Number(curseur.value) + Number(b.dataset.p)));
    afficher();
  });
  afficher();
}
