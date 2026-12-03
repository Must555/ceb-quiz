// Manipulations « Grandeurs » de 2e primaire (« Je découvre ») : la boite qui grandit (longueur, largeur, hauteur),
// la latte et le mètre, la balance et les litres, l'horloge et l'écran, le chronomètre, estimer une mesure,
// acheter avec le porte-monnaie, le contour déplié, la pizza (demi, quart, trois quarts).
// Chaque fichier js/maths/manips/<nom>.js en réexporte une sous le nom monter(el, options).
import { horloge as dessinHorloge, ecran, disqueFraction } from '../dessins-p4.js';
import { latte as dessinLatte, balanceKg, bouteilles } from '../dessins-p2.js';
import { argent } from '../dessins-mesures.js';

const borne = (x, a, b) => Math.max(a, Math.min(b, x));
function clics(el, f) { el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && el.contains(b) && !b.disabled) f(b.dataset, b); }); }
const btn = (attrs, txt, label = '') => `<button type="button" class="btn-l" ${attrs}${label ? ` aria-label="${label}"` : ''}>${txt}</button>`;
const choixBtns = (cle, liste, actuel) => liste.map(([v, t]) => btn(`data-${cle}="${v}" aria-pressed="${String(v) === String(actuel)}"`, t)).join('');
const reglage = (cle, etiquette) => `<span class="m-reglage">${btn(`data-c="${cle}" data-d="-1"`, '−', `${etiquette} : moins`)}${btn(`data-c="${cle}" data-d="1"`, '+', `${etiquette} : plus`)}</span>`;

// ------------------------------------------------------------ 1. la boite qui grandit
export function boite(el) {
  let L = 5, l = 3, h = 2;
  const afficher = () => {
    const u = 22, dx = l * 9, dy = l * 7, x0 = 14, y0 = 14 + dy, W = x0 + L * u + dx + 14, H = y0 + h * u + 14;
    const P = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    const avant = `M${P(x0, y0)} h${L * u} v${h * u} h${-L * u} z`, dessus = `M${P(x0, y0)} l${dx} ${-dy} h${L * u} l${-dx} ${dy} z`, cote = `M${P(x0 + L * u, y0)} l${dx} ${-dy} v${h * u} l${-dx} ${dy} z`;
    const s = `<path d="${avant}" class="bx-f"/><path d="${dessus}" class="bx-f bx-h"/><path d="${cote}" class="bx-f bx-c"/>`
      + `<line x1="${x0}" y1="${y0 + h * u}" x2="${x0 + L * u}" y2="${y0 + h * u}" class="bx-L"/>`
      + `<line x1="${x0 + L * u}" y1="${y0 + h * u}" x2="${x0 + L * u + dx}" y2="${y0 + h * u - dy}" class="bx-l"/>`
      + `<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 + h * u}" class="bx-ht"/>`;
    el.innerHTML = `<div class="m-centre"><svg class="boite-m" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="Une boite">${s}</svg></div>
<p class="m-nb" aria-live="polite"><span class="t-L">longueur ${L}</span> · <span class="t-l">largeur ${l}</span> · <span class="t-h">hauteur ${h}</span></p>
<div class="actions"><span>Longueur : ${reglage('L', 'Longueur')}</span><span>Largeur : ${reglage('l', 'Largeur')}</span><span>Hauteur : ${reglage('h', 'Hauteur')}</span></div>
<p class="bulle">La <b class="t-L">longueur</b> est le plus grand côté posé au sol, la <b class="t-l">largeur</b> va vers l'arrière, la <b class="t-h">hauteur</b> monte, de bas en haut.</p>`;
  };
  clics(el, (d) => { if (d.c === 'L') L = borne(L + Number(d.d), Math.max(l, 2), 9); if (d.c === 'l') l = borne(l + Number(d.d), 1, L); if (d.c === 'h') h = borne(h + Number(d.d), 1, 6); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 2. la latte (au 0) et le mètre
export function latte(el) {
  const OBJ = [['crayon', 9, 'Le crayon'], ['ruban', 12, 'Le ruban'], ['crayon', 6, 'Le petit crayon'], ['ruban', 14, 'Le long ruban']];
  let i = 0, depart = 2, metre = false;
  const afficher = () => {
    const [objet, n, nom] = OBJ[i];
    const vue = metre
      ? `<svg class="latte" viewBox="0 0 330 70" width="330" role="img" aria-label="Un mètre de 100 centimètres">${Array.from({ length: 10 }, (_, k) => `<rect x="${10 + k * 31}" y="14" width="31" height="28" class="${k % 2 ? 'mt-a' : 'mt-b'}"/><text x="${10 + (k + 1) * 31}" y="60" class="lt-n" text-anchor="middle">${(k + 1) * 10}</text>`).join('')}<text x="10" y="60" class="lt-n" text-anchor="middle">0</text></svg>`
      : dessinLatte(depart, depart + n, { objet, max: 16 });
    el.innerHTML = `<div class="m-centre m-defile">${vue}</div>
<p class="m-msg" aria-live="polite">${metre ? '1 m = 100 cm' : depart === 0 ? `${nom} mesure ${n} cm.` : `Le bout est au ${depart + n}… mais l'objet ne commence pas au 0 !`}</p>
<div class="actions">${metre ? btn('data-a="latte"', 'Revenir à la latte') : `${depart ? btn('data-a="zero"', 'Poser au 0') : btn('data-a="decaler"', 'Décaler l\'objet')}${btn('data-a="autre"', '🎲 Un autre objet')}${btn('data-a="metre"', 'Voir le mètre')}`}</div>
<p class="bulle">${metre ? 'Le mètre est fait de 10 morceaux de 10 cm : 10 + 10 + … = 100 cm. On mesure en mètres les grandes longueurs (une classe, un couloir).' : 'Je pose l\'objet au 0, puis je lis le nombre au bout de l\'objet.'}</p>`;
  };
  clics(el, (d) => { if (d.a === 'zero') depart = 0; if (d.a === 'decaler') depart = 2; if (d.a === 'autre') { i = (i + 1) % OBJ.length; depart = 2; } if (d.a === 'metre') metre = true; if (d.a === 'latte') metre = false; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 3. la balance (kg) et les litres
export function kiloLitre(el) {
  const OBJ = [['pommes', 2, 'Les pommes pèsent'], ['pastèque', 3, 'La pastèque pèse'], ['cartable', 3, 'Le cartable pèse'], ['farine', 1, 'Le paquet de farine pèse']], SEAU = 6;
  let i = 0, n = 0, verse = 0;
  const afficher = () => {
    const [nom, m, pese] = OBJ[i], penche = n < m ? 'g' : n > m ? 'd' : '=';
    const plein = Math.round((verse / SEAU) * 70);
    el.innerHTML = `<div class="m-centre m-deux"><div>${balanceKg(n, penche, { etiquette: nom })}</div><div><svg class="seau" viewBox="0 0 100 100" width="100" role="img" aria-label="Un seau"><path d="M15 20 L85 20 L75 95 L25 95 Z" class="se-b"/><clipPath id="se-c"><path d="M15 20 L85 20 L75 95 L25 95 Z"/></clipPath><rect x="0" y="${95 - plein}" width="100" height="${plein}" class="se-eau" clip-path="url(#se-c)"/></svg>${bouteilles(1)}</div></div>
<p class="m-msg" aria-live="polite">${penche === '=' ? `La balance est droite : ${pese.toLowerCase()} ${m} kg.` : `${n} kg : la balance penche du côté le plus lourd.`} · Seau : ${verse} litre${verse > 1 ? 's' : ''}${verse === SEAU ? ' : il est plein !' : ''}</p>
<div class="actions"><span>Poids de 1 kg : ${reglage('n', 'Poids')}</span>${btn('data-a="autre"', '🎲 Un autre objet')}${btn('data-a="verser"', 'Verser 1 litre')}${btn('data-a="vider"', 'Vider le seau')}</div>
<p class="bulle">Le <b>kilogramme</b> (kg) mesure si c'est lourd. Le <b>litre</b> (l) mesure ce qu'un récipient peut contenir : ici, ${SEAU} bouteilles de 1 litre remplissent le seau.</p>`;
  };
  clics(el, (d) => { if (d.c === 'n') n = borne(n + Number(d.d), 0, 8); if (d.a === 'autre') { i = (i + 1) % OBJ.length; n = 0; } if (d.a === 'verser') verse = Math.min(SEAU, verse + 1); if (d.a === 'vider') verse = 0; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 4. l'horloge et l'écran
export function horloge2(el) {
  let t = 8 * 60;
  const afficher = () => {
    const h = Math.floor(t / 60) % 24, m = t % 60;
    el.innerHTML = `<div class="m-centre">${dessinHorloge(h, m)}${ecran(h, m)}</div>
<p class="m-nb" aria-live="polite">${h} h ${m ? String(m).padStart(2, '0') : ''}${h === 12 && !m ? ' (midi)' : h === 0 && !m ? ' (minuit)' : h >= 18 ? ' (le soir)' : h >= 12 ? ' (l\'après-midi)' : h < 6 ? ' (la nuit)' : ' (le matin)'}</p>
<div class="actions">${btn('data-t="-60"', '−1 heure')}${btn('data-t="60"', '+1 heure')}${btn('data-t="5"', '+5 min')}${btn('data-t="30"', '+30 min')}</div>
<p class="bulle">La <b>petite aiguille</b> montre les heures, la <b>grande aiguille</b> les minutes. Quand la grande est sur le 12, c'est une heure pile. Après midi, on continue : 13 h, 14 h…</p>`;
  };
  clics(el, (d) => { if (d.t) { t = (t + Number(d.t) + 1440) % 1440; afficher(); } });
  afficher();
}

// ------------------------------------------------------------ 5. le chronomètre
export function chrono2(el) {
  let debut = null, ecoule = 0, defi = false, minuterie = null;
  const temps = () => (debut === null ? ecoule : ecoule + (Date.now() - debut) / 1000);
  const arreter = () => { if (debut !== null) { ecoule = temps(); debut = null; } clearInterval(minuterie); minuterie = null; };
  const afficher = (seulementTemps = false) => {
    if (!el.isConnected && minuterie) return arreter();
    const t = temps(), s = Math.floor(t) % 60, mn = Math.floor(t / 60), marche = debut !== null;
    const centre = `${dessinHorloge(12, mn, s)}<span class="m-ecran-l">${ecran(mn, s)}<small>min:s</small></span>`;
    const msg = `${marche ? (defi ? 'Tape dans tes mains… et arrête à 10 secondes, sans regarder !' : `${Math.floor(t)} s`) : defi && t ? `Tu as arrêté à ${t.toFixed(1).replace('.', ',')} s ${Math.abs(t - 10) < 1 ? ': bravo, presque 10 secondes !' : t < 10 ? ': un peu trop tôt.' : ': un peu trop tard.'}` : `${mn} min ${s} s`}`;
    // Pendant la marche, on ne refait que l'horloge et le message : les boutons restent en place (un toucher n'est jamais perdu).
    if (seulementTemps && el.querySelector('.m-centre')) { el.querySelector('.m-centre').innerHTML = centre; el.querySelector('.m-nb').innerHTML = msg; return; }
    el.innerHTML = `<div class="m-centre">${centre}</div>
<p class="m-nb" aria-live="polite">${msg}</p>
<div class="actions">${marche ? btn('data-a="stop"', '⏸ Arrêter') : btn('data-a="go"', '▶ Lancer')}${btn('data-a="zero"', 'Remettre à 0')}${marche ? '' : btn('data-a="defi"', '👏 Défi des 10 secondes')}</div>
<p class="bulle">La <b>trotteuse</b> (l'aiguille fine) fait un tour complet en <b>60 secondes</b> : c'est <b>1 minute</b>.</p>`;
    if (marche && defi) el.querySelector('.m-centre')?.classList.add('m-cache');
  };
  const lancer = () => { debut = Date.now(); minuterie = setInterval(() => afficher(true), 250); };
  clics(el, (d) => {
    if (d.a === 'go') { defi = false; lancer(); }
    if (d.a === 'stop') arreter();
    if (d.a === 'zero') { arreter(); ecoule = 0; defi = false; }
    if (d.a === 'defi') { arreter(); ecoule = 0; defi = true; lancer(); }
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ 6. estimer une mesure
export function estimer2(el) {
  const OBJ = [['un crayon', '15 cm', ['15 cm', '1 cm', '15 m']], ['une porte (en hauteur)', '2 m', ['2 cm', '2 m', '20 m']], ['un cartable', '3 kg', ['3 kg', '30 kg', '90 kg']], ['un enfant de 7 ans', '25 kg', ['2 kg', '25 kg', '90 kg']], ['un brossage de dents', '2 minutes', ['2 secondes', '2 minutes', '2 heures']], ['une nuit de sommeil', '10 heures', ['10 minutes', '10 heures', '10 secondes']], ['un seau plein', '10 litres', ['1 litre', '10 litres', '90 litres']]];
  let i = 0, choix = null;
  const afficher = () => {
    const [nom, bonne, props] = OBJ[i];
    el.innerHTML = `<div class="actions">${OBJ.map((o, k) => btn(`data-o="${k}" aria-pressed="${k === i}"`, o[0])).join('')}</div>
<p class="m-q">Combien pour <b>${nom}</b> ?</p>
<div class="actions">${props.map((p) => btn(`data-p="${p}" aria-pressed="${p === choix}"`, p)).join('')}</div>
<p class="m-msg" aria-live="polite">${choix === null ? 'Touche la mesure possible.' : choix === bonne ? `Oui ! ${nom[0].toUpperCase() + nom.slice(1)} : environ ${bonne}.` : `Vérifie : ${choix}, ce n'est pas possible. C'est environ ${bonne}.`}</p>
<p class="bulle">Pour estimer, je compare avec ce que je connais : 1 cm, c'est la largeur d'un doigt ; 1 m, un grand pas ; 1 kg, un paquet de farine ; 1 litre, une brique de lait.</p>`;
  };
  clics(el, (d) => { if (d.p) choix = d.p; if (d.o) { i = Number(d.o); choix = null; } afficher(); });
  afficher();
}

// ------------------------------------------------------------ 7. acheter avec le porte-monnaie
export function achats2(el) {
  const ART = [['un livre', 12], ['un ballon', 15], ['une gourde', 7], ['un jeu', 25], ['un puzzle', 18]], VAL = [1, 2, 5, 10, 20, 50];
  let pris = new Set([0]), paye = [];
  const afficher = () => {
    const total = [...pris].reduce((a, k) => a + ART[k][1], 0), donne = paye.reduce((a, b) => a + b, 0);
    el.innerHTML = `<div class="actions">${ART.map(([n, p], k) => btn(`data-art="${k}" aria-pressed="${pris.has(k)}"`, `${n} : ${p} €`)).join('')}</div>
<p class="m-q">À payer : <b class="m-prix">${total} €</b></p>
<div class="actions">${VAL.map((v) => btn(`data-v="${v}"`, `+ ${v} €`, `Donner ${v} euros`)).join('')}${btn('data-a="reprendre"', 'Reprendre l\'argent')}</div>
<div class="m-centre">${paye.length ? argent(paye) : ''}</div>
<p class="m-msg" aria-live="polite">${!donne ? 'Paie avec les billets et les pièces.' : donne < total ? `Tu as donné ${donne} €. Il manque ${total - donne} €.` : donne === total ? `Tu as donné ${donne} € : le compte est juste !` : `Tu as donné ${donne} €. On te rend ${donne - total} € (${total} + ${donne - total} = ${donne}).`}</p>`;
  };
  clics(el, (d) => {
    if (d.art) { const k = Number(d.art); if (pris.has(k)) pris.delete(k); else pris.add(k); }
    if (d.v && paye.length < 10) paye.push(Number(d.v));
    if (d.a === 'reprendre') paye = [];
    afficher();
  });
  afficher();
}

// ------------------------------------------------------------ 8. le contour déplié
export function deplier2(el) {
  const R = [[5, 3], [4, 4], [6, 2], [7, 3]], c = 20;
  let i = 0, deplie = false;
  const afficher = () => {
    const [L, l] = R[i], cotes = [L, l, L, l], tot = 2 * (L + l), coul = ['#e0533f', '#2f6fe0', '#2e8b57', '#c77d0a'];
    let fig;
    if (!deplie) {
      let g = '';
      for (let x = 0; x < L; x++) for (let y = 0; y < l; y++) g += `<rect x="${10 + x * c}" y="${10 + y * c}" width="${c}" height="${c}" class="pp-g"/>`;
      const pts = [[10, 10], [10 + L * c, 10], [10 + L * c, 10 + l * c], [10, 10 + l * c], [10, 10]];
      g += pts.slice(0, 4).map((p, k) => `<line x1="${p[0]}" y1="${p[1]}" x2="${pts[k + 1][0]}" y2="${pts[k + 1][1]}" stroke="${coul[k]}" stroke-width="5" stroke-linecap="round"/>`).join('');
      fig = `<svg class="poly-s" viewBox="0 0 ${20 + L * c} ${20 + l * c}" width="${20 + L * c}" role="img" aria-label="Un rectangle sur des carreaux">${g}</svg>`;
    } else {
      let g = '', x = 10;
      cotes.forEach((n, k) => { g += `<line x1="${x}" y1="20" x2="${x + n * 14}" y2="20" stroke="${coul[k]}" stroke-width="5" stroke-linecap="round"/>`; for (let j = 0; j <= n; j++) g += `<line x1="${x + j * 14}" y1="14" x2="${x + j * 14}" y2="26" class="dg-l"/>`; x += n * 14; });
      fig = `<svg class="poly-s" viewBox="0 0 ${tot * 14 + 20} 40" width="${tot * 14 + 20}" role="img" aria-label="Le contour déplié en ligne droite">${g}</svg>`;
    }
    el.innerHTML = `<div class="m-centre m-defile">${fig}</div>
<p class="m-msg" aria-live="polite">${deplie ? `Périmètre : ${cotes.join(' + ')} = ${tot} carreaux` : 'Chaque côté a sa couleur.'}</p>
<div class="actions">${btn('data-a="deplier"', deplie ? 'Replier' : 'Déplier')}${btn('data-a="autre"', '🎲 Un autre rectangle')}</div>
<p class="bulle">Le <b>périmètre</b>, c'est la longueur du contour : j'additionne la longueur de tous les côtés.</p>`;
  };
  clics(el, (d) => { if (d.a === 'deplier') deplie = !deplie; if (d.a === 'autre') { i = (i + 1) % R.length; deplie = false; } afficher(); });
  afficher();
}

// ------------------------------------------------------------ 9. la pizza : demi, quart, trois quarts
export function pizza(el) {
  let n = 1, k = 0;
  const NOM = { '1-0': 'rien', '1-1': 'la pizza entière', '2-0': 'rien', '2-1': 'un demi (la moitié)', '2-2': 'deux demis : la pizza entière', '4-0': 'rien', '4-1': 'un quart', '4-2': 'deux quarts : la moitié', '4-3': 'trois quarts', '4-4': 'quatre quarts : la pizza entière' };
  const afficher = () => {
    el.innerHTML = `<div class="m-centre">${disqueFraction(n, k)}</div>
<p class="m-msg" aria-live="polite">${n === 1 ? (k ? 'La pizza entière, pas encore coupée.' : 'La pizza n\'est pas encore coupée.') : `Coupée en ${n} parts égales. Colorié : ${NOM[`${n}-${k}`]}.`}</p>
<div class="actions">${choixBtns('n', [[1, 'Pizza entière'], [2, 'Couper en 2'], [4, 'Couper en 4']], n)}<span>Colorier : ${reglage('k', 'Parts coloriées')}</span></div>
<p class="bulle">Les parts doivent être <b>égales</b>. En 2 parts égales : des <b>demis</b>. En 4 parts égales : des <b>quarts</b>.</p>`;
  };
  clics(el, (d) => { if (d.n) { n = Number(d.n); k = Math.min(k, n); } if (d.c === 'k') k = borne(k + Number(d.d), 0, n); afficher(); });
  afficher();
}
