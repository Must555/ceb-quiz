// Manipulation « opération posée pas à pas » : addition, soustraction (avec emprunts) ou multiplication par un chiffre.
// À chaque clic, on calcule une colonne, de droite à gauche.
import { RANGS, espacer } from '../lettres.js';
import { etapesSoustraction } from '../notions/p4/calcul-ecrit.js';

const chiffre = (n, i) => Math.floor(n / 10 ** i) % 10;
const Maj = (t) => t[0].toUpperCase() + t.slice(1);

export function monter(el) {
  let op = '+', a, b, etape, total;
  const nouveau = () => {
    if (op === '+') { a = 1000 + Math.floor(Math.random() * 5000); b = 1000 + Math.floor(Math.random() * (8999 - a)); }
    else if (op === '−') { a = 2000 + Math.floor(Math.random() * 8000); if (Math.random() < 0.4) a = Math.floor(a / 1000) * 1000 + Math.floor(Math.random() * 10); b = 1000 + Math.floor(Math.random() * (a - 1100)); }
    else { b = 2 + Math.floor(Math.random() * 8); a = 101 + Math.floor(Math.random() * (Math.floor(1000 / b) - 100)); }
    total = op === '+' ? a + b : op === '−' ? a - b : a * b;
    etape = 0;
    afficher();
  };
  // On calcule autant de colonnes que de chiffres du nombre du haut ; la dernière retenue s'écrit avec la dernière colonne.
  const nbCol = () => String(a).length;
  const retenue = (i) => {
    let r = 0;
    for (let j = 0; j < i; j++) r = Math.floor(((op === '+' ? chiffre(a, j) + chiffre(b, j) : chiffre(a, j) * b) + r) / 10);
    return r;
  };
  const W = () => Math.max(String(a).length, String(b).length, String(total).length) + 1;
  const ligne = (txt, signe = ' ') => signe + txt.padStart(W() - 1, ' ');
  function afficher() {
    const n = nbCol();
    const fini = etape >= n;
    const res = fini ? String(total) : Array.from({ length: n }, (_, i) => (i < etape ? String(chiffre(total, i)) : '·')).reverse().join('');
    const ret = op === '−' ? '' : Array.from({ length: W() }, (_, k) => { const i = W() - 1 - k; return i > 0 && i < n && i <= etape && retenue(i) ? String(retenue(i)) : ' '; }).join('');
    let msg = 'Clique sur « Colonne suivante » : on commence par les unités, à droite.';
    if (etape > 0) {
      const i = etape - 1;
      if (op === '−') msg = `${etapesSoustraction(a, b, 0)[i]}.`;
      else {
        const r = retenue(i);
        const s = op === '+' ? chiffre(a, i) + chiffre(b, i) + r : chiffre(a, i) * b + r;
        const calc = op === '+' ? `${chiffre(a, i)} + ${chiffre(b, i)}${r ? ` + ${r} (retenue)` : ''}` : `${chiffre(a, i)} × ${b}${r ? ` + ${r} (retenue)` : ''}`;
        msg = `${Maj(RANGS[i])} : ${calc} = ${s}. ${s >= 10 && !fini ? `J'écris ${s % 10} et je retiens ${Math.floor(s / 10)}.` : `J'écris ${s}.`}`;
      }
      if (fini) msg += ` Résultat : ${espacer(total)}.`;
    }
    el.innerHTML = `<div class="astuces" role="group" aria-label="Opération">${[['+', 'Addition'], ['−', 'Soustraction'], ['×', 'Multiplication']].map(([o, nom]) => `<button type="button" class="puce-a" data-op="${o}" aria-pressed="${op === o}">${nom}</button>`).join('')}</div>
<pre class="pose grande">${ret.trim() ? `<span class="retenues">${ret}</span>\n` : ''}${ligne(String(a))}
${ligne(String(b), op)}
${'─'.repeat(W())}
${ligne(res)}</pre>
<p class="bulle">${msg}</p>
<div class="actions"><button type="button" class="btn-p" data-a="suite" ${fini ? 'disabled' : ''}>Colonne suivante</button><button type="button" class="btn-l" data-a="autre">🎲 Une autre opération</button></div>`;
  }
  el.addEventListener('click', (e) => {
    const bt = e.target.closest('button');
    if (!bt) return;
    if (bt.dataset.op) { op = bt.dataset.op; nouveau(); }
    else if (bt.dataset.a === 'suite') { etape = Math.min(nbCol(), etape + 1); afficher(); }
    else if (bt.dataset.a === 'autre') nouveau();
  });
  nouveau();
}
