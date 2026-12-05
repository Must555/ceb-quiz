// Manipulations « Nombres et calculs » de 6e primaire (« Je découvre ») : les tables dans le tableau des nombres ; les
// pizzas partagées en moitiés et en quarts (: 0,5 et : 0,25) ; la balance des égalités ; les barres de dixièmes
// (× d'un décimal) ; le partage d'argent (quotient au dixième) ; la calculatrice (estimer, puis vérifier) ; les étapes
// d'un problème. Les leçons 1, 2 et 6 reprennent « numeration », « loupe » et « posee-decimaux ».
// Chaque fichier js/maths/manips/<nom>.js en réexporte une sous le nom monter(el, options).
import { tableau } from '../notions/p2/commun.js';
import { fmt } from '../outils.js';
import { espacer } from '../lettres.js';

function clics(el, f) { el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && el.contains(b) && !b.disabled) f(b.dataset, b); }); }
const btn = (attrs, txt, label = '') => `<button type="button" class="btn-l" ${attrs}${label ? ` aria-label="${label}"` : ''}>${txt}</button>`;
const choixBtns = (cle, liste, actuel) => liste.map(([v, t]) => btn(`data-${cle}="${v}" aria-pressed="${String(v) === String(actuel)}"`, t)).join('');
const d1 = (dixiemes) => fmt(dixiemes, 1).replace(/,0$/, '');

// ------------------------------------------------------------ 3. les tables dans le tableau des nombres
export function tables6(el) {
  let t = 9;
  const somme = (n) => String(n).split('').reduce((s, c) => s + Number(c), 0);
  const dire = {
    2: 'Une colonne sur deux : des nombres pairs, qui finissent par 0, 2, 4, 6 ou 8.',
    3: 'Additionne les chiffres : ça fait toujours 3, 6 ou 9.',
    4: 'Les doubles de la table de 2 : un nombre pair sur deux.',
    5: 'Deux colonnes : les nombres qui finissent par 5 et ceux qui finissent par 0.',
    6: 'Les doubles de la table de 3.',
    7: 'La table de 7 se retient par cœur : 7, 14, 21, 28, 35, 42, 49, 56, 63, 70.',
    8: 'Les unités reviennent toujours dans le même ordre : 8, 6, 4, 2, 0.',
    9: 'Une diagonale ! De 9 × 1 à 9 × 10, additionne les chiffres : ça fait toujours 9.',
    10: 'Une seule colonne : ils finissent tous par 0.',
  };
  const afficher = () => {
    const r = Array.from({ length: 10 }, (_, i) => t * (i + 1));
    const detail = t === 3 || t === 9 ? r.map((n) => (n > 9 ? `${n} → ${somme(n)}` : String(n))).join(' ; ') : t === 8 ? r.map((n) => `${n}`).join(', ') : r.join(', ');
    el.innerHTML = `<div class="actions" role="group" aria-label="Table">${choixBtns('t', [2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => [v, `Table de ${v}`]), t)}</div>
<div class="m-centre m-tab100">${tableau(0, 9, 0, 9, { marque: r })}</div>
<p class="bulle" aria-live="polite">Table de ${t} : ${dire[t]}</p><p class="m-centre">${detail}</p>`;
  };
  clics(el, (d) => { if (d.t) { t = Number(d.t); afficher(); } });
  afficher();
}

// ------------------------------------------------------------ 4. des pizzas en moitiés et en quarts
export function pizzas6(el) {
  let n = 3, part = 2; // part : 2 (moitiés, 0,5) ou 4 (quarts, 0,25) ou 10 (dixièmes, 0,1)
  const pizza = (k) => { // une pizza coupée en k parts égales
    const R = 34, c = 38;
    let s = `<circle cx="${c}" cy="${c}" r="${R}" fill="#f2c14e" stroke="#b3561d" stroke-width="3"/>`;
    for (let i = 0; i < k; i++) { const a = (2 * Math.PI * i) / k - Math.PI / 2; s += `<line x1="${c}" y1="${c}" x2="${c + R * Math.cos(a)}" y2="${c + R * Math.sin(a)}" stroke="#b3561d" stroke-width="2"/>`; }
    return `<svg viewBox="0 0 76 76" width="70" height="70" aria-hidden="true">${s}</svg>`;
  };
  const afficher = () => {
    const nom = { 2: ['moitiés', '0,5'], 4: ['quarts', '0,25'], 10: ['dixièmes', '0,1'] }[part];
    el.innerHTML = `<div class="actions" role="group" aria-label="Nombre de pizzas">${choixBtns('n', [1, 2, 3, 4, 5].map((v) => [v, `${v} pizza${v > 1 ? 's' : ''}`]), n)}</div>
<div class="actions" role="group" aria-label="Taille des parts">${choixBtns('p', [[2, 'En moitiés'], [4, 'En quarts'], [10, 'En dixièmes']], part)}</div>
<div class="m-centre">${Array.from({ length: n }, () => pizza(part)).join('')}</div>
<p class="m-nb" aria-live="polite">${n} : ${nom[1]} = ${n * part}<small>${n} pizza${n > 1 ? 's' : ''} coupée${n > 1 ? 's' : ''} en ${nom[0]} : ${n * part} parts</small></p>
<p class="bulle">Dans 1 pizza, il y a ${part} ${nom[0]} ; dans ${n}, il y en a ${n} × ${part} = ${n * part}. Diviser par ${nom[1]}, c'est multiplier par ${part}.</p>`;
  };
  clics(el, (d) => { if (d.n) n = Number(d.n); if (d.p) part = Number(d.p); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 5. la balance des égalités
export function balance6(el) {
  const CALCS = [['25 × 4', 100], ['50 × 2', 100], ['99 + 1', 100], ['8 + 7', 15], ['10 + 5', 15], ['(6 + 4) × 3', 30], ['6 + (4 × 3)', 18], ['120 : 4', 30], ['0,25 × 4', 1], ['8 × 0,125', 1], ['2 × 0,5', 1], ['20 − 2', 18]];
  let g = 0, d = 1;
  const afficher = () => {
    const [cg, vg] = CALCS[g], [cd, vd] = CALCS[d], pente = vg === vd ? 0 : vg > vd ? -8 : 8;
    el.innerHTML = `<svg class="balance" viewBox="0 0 400 170" role="img" aria-label="Balance : ${cg} d'un côté, ${cd} de l'autre">
<path d="M200 60 L200 160 M150 160 H250" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
<g transform="rotate(${pente} 200 60)"><path d="M60 60 H340" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
<rect x="15" y="64" width="150" height="40" rx="10" fill="#2f6fe0"/><text x="90" y="91" fill="#fff" text-anchor="middle" font-weight="800" font-size="20">${cg}</text>
<rect x="235" y="64" width="150" height="40" rx="10" fill="#e0533f"/><text x="310" y="91" fill="#fff" text-anchor="middle" font-weight="800" font-size="20">${cd}</text></g></svg>
<div class="actions">${btn('data-c="g"', '◀ Changer à gauche')}${btn('data-c="d"', 'Changer à droite ▶')}</div>
<p class="m-nb" aria-live="polite">${cg} ${vg === vd ? '=' : '≠'} ${cd}<small>À gauche : ${fmt(vg * 1000, 3).replace(/,?0+$/, '')} ; à droite : ${fmt(vd * 1000, 3).replace(/,?0+$/, '')}</small></p>
<p class="bulle">${vg === vd ? 'La balance est droite : les deux côtés ont la même valeur, c\'est une égalité.' : 'La balance penche : les deux côtés n\'ont pas la même valeur. On écrit ≠.'}</p>`;
  };
  clics(el, (x) => { if (x.c === 'g') g = (g + 1) % CALCS.length; if (x.c === 'd') d = (d + 1) % CALCS.length; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 7. des barres de dixièmes : 3 × 2,4
export function barres6(el) {
  let a = 24, k = 3; // a en dixièmes
  const barre = (x) => { // x dixièmes : unités (grands blocs) + dixièmes (petits blocs)
    const u = Math.floor(x / 10), r = x % 10;
    let s = '', X = 2;
    for (let i = 0; i < u; i++) { s += `<rect x="${X}" y="2" width="50" height="22" rx="3" fill="#2f6fe0"/>`; X += 53; }
    for (let i = 0; i < r; i++) { s += `<rect x="${X}" y="2" width="5" height="22" rx="1" fill="#e0a40f"/>`; X += 7; }
    return `<svg viewBox="0 0 ${X + 2} 26" width="${X + 2}" height="26" aria-hidden="true">${s}</svg>`;
  };
  const afficher = () => {
    el.innerHTML = `<div class="actions" role="group" aria-label="Nombre">${choixBtns('a', [12, 15, 24, 35, 0.8 * 10].map((v) => [v, d1(v)]), a)}</div>
<div class="actions" role="group" aria-label="Combien de fois">${choixBtns('k', [2, 3, 4, 5].map((v) => [v, `${v} fois`]), k)}</div>
<div class="m-centre" style="flex-direction:column">${Array.from({ length: k }, () => barre(a)).join('')}</div>
<p class="m-nb" aria-live="polite">${k} × ${d1(a)} = ${d1(k * a)}<small>${k} × ${a} dixièmes = ${k * a} dixièmes</small></p>
<p class="bulle">Je calcule sans la virgule (${k} × ${a} = ${k * a}), puis je remets 1 chiffre après la virgule : ${fmt(k * a, 1)}${(k * a) % 10 ? '' : ` = ${d1(k * a)}`}. Bleu : une unité ; jaune : un dixième.</p>`;
  };
  clics(el, (d) => { if (d.a) a = Number(d.a); if (d.k) k = Number(d.k); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 8. partager de l'argent : quotient au dixième
export function partage6(el) {
  const CAS = [[46, 4], [30, 4], [57, 6], [26, 4], [93, 15], [7, 2]];
  let c = 0, etape = 0;
  const afficher = () => {
    const [e, n] = CAS[c], q = Math.floor(e / n), r = e - q * n, pieces = r * 10, p = pieces / n;
    const lignes = [`${e} € pour ${n} enfants : ${e} : ${n} = ${q}, il reste ${r} €. Chacun reçoit ${q} €.`,
      r ? `Je change les ${r} € qui restent en pièces de 10 c : ${pieces} pièces (${pieces} dixièmes d'euro). Je mets une virgule au quotient.` : 'Il ne reste rien : le partage est fini.',
      r ? `${pieces} : ${n} = ${p} : chacun reçoit encore ${p} pièces de 10 c. ${e} : ${n} = ${d1(q * 10 + p)}, soit ${fmt((q * 10 + p) * 10, 2)} € chacun.` : ''].filter(Boolean);
    el.innerHTML = `<div class="actions" role="group" aria-label="Partage">${choixBtns('c', CAS.map(([x, y], i) => [i, `${x} € pour ${y}`]), c)}</div>
<ol class="etapes-calc">${lignes.slice(0, etape + 1).map((l) => `<li>${l}</li>`).join('')}</ol>
<div class="actions">${btn(`data-s="1" ${etape >= lignes.length - 1 ? 'disabled' : ''}`, 'Étape suivante ▶')}</div>
<p class="m-nb" aria-live="polite">${etape >= lignes.length - 1 ? `${e} : ${n} = ${d1(q * 10 + p)}` : '…'}</p>`;
  };
  clics(el, (d) => { if (d.c) { c = Number(d.c); etape = 0; } if (d.s) etape++; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 9. la calculatrice : estimer, calculer, vérifier
export function calculatrice6(el) {
  // Sur la calculatrice, la division s'écrit ÷.
  const CAS = [['19,8 × 4,1', 81.18, ['8', '80', '800'], '80', '81,18 ÷ 4,1'], ['398 × 0,52', 206.96, ['20', '200', '2 000'], '200', '206,96 ÷ 0,52'], ['25,3 + 9,8', 35.1, ['3,5', '35', '350'], '35', '35,1 − 9,8'], ['45,6 ÷ 8', 5.7, ['0,6', '6', '60'], '6', '5,7 × 8'], ['612,4 − 89,7', 522.7, ['52', '520', '5 200'], '520', '522,7 + 89,7']];
  let c = 0, choix = null, verifie = false;
  const afficher = () => {
    const [calc, res, est, bon, inv] = CAS[c], aff = String(res);
    el.innerHTML = `<div class="actions" role="group" aria-label="Calcul">${choixBtns('c', CAS.map((x, i) => [i, x[0]]), c)}</div>
<p class="m-nb">${calc} = <span class="ecran-calc">${choix === null ? '?' : aff}</span></p>
<p class="m-centre">Avant d'appuyer sur « = », le résultat le plus proche :</p>
<div class="actions" role="group" aria-label="Estimation">${est.map((x) => btn(`data-e="${x}" aria-pressed="${choix === x}"`, `≈ ${x}`)).join('')}</div>
${choix !== null ? `<p class="bulle" aria-live="polite">${choix === bon ? `Oui, ≈ ${bon}.` : `Pas tout à fait : le plus proche est ${bon}.`} La calculatrice affiche ${aff} (le point, c'est la virgule : ${espacer(String(res).replace('.', ','))}).</p>
<div class="actions">${btn('data-v="1"', 'Vérifier avec l\'opération inverse')}</div>${verifie ? `<p class="m-centre"><b>${inv} = ${calc.split(/ [×÷+−] /)[0]}</b> ✓</p>` : ''}` : ''}`;
  };
  clics(el, (d) => { if (d.c) { c = Number(d.c); choix = null; verifie = false; } if (d.e) choix = d.e; if (d.v) verifie = true; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 10. ranger les étapes d'un problème
export function etapes6(el) {
  const PB = [
    { txt: 'Lucas achète 3 cahiers à 2,40 € et un stylo à 1,30 €. Il paie avec un billet de 20 €. Combien lui rend-on ?', etapes: [['Combien coutent les cahiers ?', '3 × 2,40 = 7,20 €'], ['Combien coute tout l\'achat ?', '7,20 + 1,30 = 8,50 €'], ['Combien lui rend-on ?', '20 − 8,50 = 11,50 €']] },
    { txt: '24 élèves vont au musée. Le bus coute 180 € pour toute la classe et l\'entrée 3,50 € par élève. Combien paie chaque élève ?', etapes: [['Combien coute le bus pour un élève ?', '180 : 24 = 7,50 €'], ['Combien paie chaque élève ?', '7,50 + 3,50 = 11 €']] },
    { txt: 'Une recette pour 4 personnes demande 250 g de farine. Emma cuisine pour 12 personnes avec un paquet de 1 000 g. Combien de farine restera-t-il ?', etapes: [['Combien de fois la recette ?', '12 : 4 = 3'], ['Combien de farine faut-il ?', '250 × 3 = 750 g'], ['Combien en restera-t-il ?', '1 000 − 750 = 250 g']] },
  ];
  let p = 0, fait = [], ordre = [];
  const melange = () => { ordre = PB[p].etapes.map((_, i) => i); for (let i = ordre.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [ordre[i], ordre[k]] = [ordre[k], ordre[i]]; } if (ordre.every((x, i) => x === i)) ordre.reverse(); };
  let message = '';
  const afficher = () => {
    const P = PB[p];
    el.innerHTML = `<div class="actions" role="group" aria-label="Problème">${choixBtns('p', PB.map((_, i) => [i, `Problème ${i + 1}`]), p)}</div>
<p class="histoire">${P.txt}</p>
<p class="m-centre">Touche les étapes dans l'ordre :</p>
<div class="actions" style="flex-direction:column">${ordre.map((i) => btn(`data-e="${i}" ${fait.includes(i) ? 'disabled' : ''}`, P.etapes[i][0])).join('')}</div>
<ol class="etapes-calc">${fait.map((i) => `<li>${P.etapes[i][0]} ${P.etapes[i][1]}</li>`).join('')}</ol>
<p class="bulle" aria-live="polite">${message}</p>`;
  };
  clics(el, (d) => {
    if (d.p) { p = Number(d.p); fait = []; message = ''; melange(); }
    if (d.e) {
      const i = Number(d.e);
      if (i === fait.length) { fait.push(i); message = fait.length === PB[p].etapes.length ? 'Bravo : chaque étape donne un nombre dont la suivante a besoin.' : 'Oui ! Et ensuite ?'; }
      else message = 'Pas encore : de quel nombre as-tu besoin d\'abord ?';
    }
    afficher();
  });
  melange();
  afficher();
}
