// Manipulations « Grandeurs et mesures » de 3e primaire (« Je découvre ») : la même longueur en m, dm, cm ; la bouteille
// et les verres, la balance et ses poids ; le porte-monnaie ; l'horloge par quarts ; la frise d'une activité ; le contour
// qu'on déplie ; le fil de 12 cm ; la tarte en parts ; les barres de fractions égales ; la machine « × ».
// Chaque fichier js/maths/manips/<nom>.js en réexporte une sous le nom monter(el, options).
import { espacer as esp } from '../lettres.js';
import { horloge as dessinHorloge, ecran, disqueFraction, barreFraction, rectangleQuadrille } from '../dessins-p4.js';
import { rectCarreaux } from '../dessins-p2.js';
import { grapheFleche } from '../dessins-p5.js';
import { monnaie } from '../dessins-p3.js';
import { hm, dite, eu } from '../notions/p3/grandeurs3.js';

const borne = (x, a, b) => Math.max(a, Math.min(b, x));
function clics(el, f) { el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && el.contains(b) && !b.disabled) f(b.dataset, b); }); }
const btn = (attrs, txt, label = '') => `<button type="button" class="btn-l" ${attrs}${label ? ` aria-label="${label}"` : ''}>${txt}</button>`;
const choixBtns = (cle, liste, actuel) => liste.map(([v, t]) => btn(`data-${cle}="${v}" aria-pressed="${String(v) === String(actuel)}"`, t)).join('');
const reglageB = (cle, etiquette, v, min, max, pas = 1) => `<span class="m-reglage">${btn(`data-c="${cle}" data-d="-${pas}" ${v - pas < min ? 'disabled' : ''}`, '−', `${etiquette} : moins`)}${btn(`data-c="${cle}" data-d="${pas}" ${v + pas > max ? 'disabled' : ''}`, '+', `${etiquette} : plus`)}</span>`;
const pl = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const barre = (lpx, couleur = '#2f6fe0') => `<svg viewBox="0 0 ${lpx + 10} 30" width="${lpx + 10}" height="30" aria-hidden="true"><rect x="5" y="6" width="${lpx}" height="18" rx="4" fill="${couleur}"/></svg>`;

// ------------------------------------------------------------ 1. la même longueur en m, dm, cm
export function longueurs3(el) {
  const OBJ = [['une gomme', 5], ['un crayon', 15], ['un cahier', 30], ['une table', 120], ['une porte', 200], ['un tableau', 300]];
  let i = 1;
  const afficher = () => {
    const [nom, cm] = OBJ[i], latte = cm <= 30, m = Math.floor(cm / 100), r = cm % 100;
    el.innerHTML = `<div class="actions" role="group" aria-label="Objet">${choixBtns('o', OBJ.map((o, k) => [k, o[0]]), i)}</div>
<div class="m-centre">${barre(Math.round(cm * (latte ? 9 : 1.1)))}</div>
<p class="m-nb" aria-live="polite">${esp(cm)} cm${cm % 10 === 0 ? ` = ${cm / 10} dm` : ''}${cm >= 100 ? ` = ${m} m${r ? ` ${r} cm` : ''}` : ''}</p>
<p class="bulle">${nom[0].toUpperCase() + nom.slice(1)} : je mesure avec ${latte ? 'la latte (en cm)' : 'le mètre'}. 1 m = 10 dm = 100 cm ; 1 dm = 10 cm.${cm >= 100 ? ` Ici, ${esp(cm)} cm, c'est ${m} m${r ? ` et ${r} cm` : ''}.` : ''}</p>`;
  };
  clics(el, (d) => { if (d.o !== undefined) { i = Number(d.o); afficher(); } });
  afficher();
}

// ------------------------------------------------------------ 2. la bouteille et les verres ; la balance et ses poids
export function litreKilo3(el) {
  let v = 2, p = 4;
  const afficher = () => {
    const cl = v * 25, g = p * 100;
    const bouteille = `<svg viewBox="0 0 70 130" width="70" height="130" aria-hidden="true"><path d="M27 6 h16 v16 q20 10 20 30 v68 q0 6 -6 6 h-44 q-6 0 -6 -6 v-68 q0 -20 20 -30 z" fill="none" stroke="var(--txt)" stroke-width="2"/><rect x="8" y="${120 - (cl / 100) * 88}" width="54" height="${(cl / 100) * 88}" fill="#7fb8f0" opacity=".8"/></svg>`;
    el.innerHTML = `<div class="m-centre m-deux"><div class="fig-ab"><b>La bouteille de 1 l</b>${bouteille}<span>${pl(v, 'verre')} de 25 cl = ${cl} cl${cl === 100 ? ' = 1 l' : ''}</span>${reglageB('v', 'Verres', v, 0, 4)}</div>
<div class="fig-ab"><b>La balance</b><svg viewBox="0 0 170 60" width="170" height="60" aria-hidden="true"><path d="M5 52 h160 l-10 8 h-140 z" class="bal-p"/>${Array.from({ length: p }, (_, k) => `<rect x="${8 + (k % 5) * 32}" y="${k < 5 ? 30 : 6}" width="28" height="22" rx="3" fill="#9aa7b8" stroke="var(--txt)"/><text x="${22 + (k % 5) * 32}" y="${k < 5 ? 45 : 21}" class="kg-p" text-anchor="middle">100 g</text>`).join('')}</svg><span>${p ? `${p} poids` : 'aucun poids'} de 100 g = ${g} g${g === 1000 ? ' = 1 kg' : ''}</span>${reglageB('p', 'Poids de 100 g', p, 0, 10)}</div></div>
<p class="bulle" aria-live="polite">${cl === 100 ? '4 verres de 25 cl remplissent la bouteille : 100 cl = 1 l.' : `Encore ${pl((100 - cl) / 25, 'verre')} pour remplir la bouteille (100 cl = 1 l).`} ${g === 1000 ? '10 poids de 100 g : 1 000 g = 1 kg.' : `Encore ${pl((1000 - g) / 100, 'poids')} de 100 g pour faire 1 kg (1 000 g).`.replace('poidss', 'poids')}</p>`;
  };
  clics(el, (d) => { if (d.c === 'v') v = borne(v + Number(d.d), 0, 4); if (d.c === 'p') p = borne(p + Number(d.d), 0, 10); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 3. le porte-monnaie : total et monnaie
export function achats3(el) {
  const ART = [['cahier', 180], ['stylo', 90], ['gomme', 60], ['jus', 120], ['balle', 250], ['livre', 450]];
  const pris = new Set([0, 1]); let billet = 500;
  const afficher = () => {
    const t = [...pris].reduce((a, k) => a + ART[k][1], 0), rend = billet - t, haut = Math.ceil(t / 100) * 100;
    el.innerHTML = `<p class="m-q">Choisis jusqu'à 3 articles :</p><div class="actions" role="group" aria-label="Articles">${ART.map(([n, p], k) => btn(`data-a="${k}" aria-pressed="${pris.has(k)}"`, `${n} : ${eu(p)}`)).join('')}</div>
<p class="m-nb" aria-live="polite">Total : ${eu(t)}</p>
<div class="actions" role="group" aria-label="Je paie avec">${choixBtns('b', [[500, 'Billet de 5 €'], [1000, 'Billet de 10 €']], billet)}</div>
<div class="m-centre">${monnaie([billet])}</div>
<p class="bulle">${rend < 0 ? `Pas assez : il manque ${eu(-rend)}.` : t === 0 ? 'Choisis un article.' : `Je complète : ${eu(t)}${haut > t ? ` + ${eu(haut - t)} = ${eu(haut)}` : ''}${haut < billet ? ` ; ${eu(haut)} + ${eu(billet - haut)} = ${eu(billet)}` : ''}. On me rend <b>${eu(rend)}</b>.`}</p>`;
  };
  clics(el, (d) => { if (d.a !== undefined) { const k = Number(d.a); if (pris.has(k)) pris.delete(k); else if (pris.size < 3) pris.add(k); } if (d.b) billet = Number(d.b); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 4. l'horloge par quarts d'heure
export function quarts3(el) {
  let t = 8 * 60;
  const afficher = () => {
    const h = Math.floor(t / 60) % 12 || 12, m = t % 60;
    el.innerHTML = `<div class="m-centre m-deux"><div class="fig-ab">${dessinHorloge(h, m)}</div><div class="fig-ab">${ecran(Math.floor(t / 60), m)}</div></div>
<p class="m-nb" aria-live="polite">${hm(t)}${m ? ` : ${dite(t)}` : ''}</p>
<div class="actions">${btn('data-d="-15"', '− un quart d\'heure')}${btn('data-d="15"', '+ un quart d\'heure')}${btn('data-d="30"', '+ une demi-heure')}</div>
<p class="bulle">${m === 0 ? 'Grande aiguille sur le 12 : heure pile.' : m === 15 ? 'Un quart de tour (sur le 3) : « et quart », 15 minutes.' : m === 30 ? 'Un demi-tour (sur le 6) : « et demie », 30 minutes. La petite aiguille est entre deux chiffres.' : 'Trois quarts de tour (sur le 9) : il manque un quart d\'heure, « moins le quart » de l\'heure suivante.'}</p>`;
  };
  clics(el, (d) => { if (d.d) { t = borne(t + Number(d.d), 7 * 60, 19 * 60); afficher(); } });
  afficher();
}

// ------------------------------------------------------------ 5. la durée d'une activité (jusqu'à une heure)
export function duree3(el) {
  let t = 9 * 60 + 40, f = 10 * 60 + 15;
  const afficher = () => {
    const d = f - t, hp = Math.ceil((t + 1) / 60) * 60, x = (v) => 10 + ((v - 8 * 60) / 240) * 300;
    const frise = `<svg viewBox="0 0 320 60" width="320" aria-hidden="true"><line x1="10" y1="30" x2="310" y2="30" class="dr-l"/>${[8, 9, 10, 11, 12].map((h) => `<line x1="${x(h * 60)}" y1="22" x2="${x(h * 60)}" y2="38" class="dr-t"/><text x="${x(h * 60)}" y="54" class="dr-n" text-anchor="middle">${h} h</text>`).join('')}<rect x="${x(t)}" y="20" width="${x(f) - x(t)}" height="20" rx="4" fill="#f6c445" opacity=".85"/></svg>`;
    el.innerHTML = `<div class="m-centre">${frise}</div>
<p class="m-nb" aria-live="polite">De ${hm(t)} à ${hm(f)} : ${d} minutes</p>
<div class="actions"><span>Début : ${btn(`data-t="-5" ${d >= 60 ? 'disabled' : ''}`, '−5 min')}${btn(`data-t="5" ${d <= 5 ? 'disabled' : ''}`, '+5 min')}</span><span>Fin : ${btn(`data-f="-5" ${d <= 5 ? 'disabled' : ''}`, '−5 min')}${btn(`data-f="5" ${d >= 60 ? 'disabled' : ''}`, '+5 min')}</span></div>
<p class="bulle">${f > hp && t < hp ? `J'avance par bonds : ${hm(t)} → ${hm(hp)} : ${hp - t} min ; ${hm(hp)} → ${hm(f)} : ${f - hp} min. ${hp - t} + ${f - hp} = ${d} min.` : `${hm(t)} + ${d} min = ${hm(f)}.`}</p>`;
  };
  clics(el, (x) => { if (x.t) t = borne(t + Number(x.t), Math.max(8 * 60, f - 60), f - 5); /* une activité jusqu'à une heure */ if (x.f) f = borne(f + Number(x.f), t + 5, Math.min(t + 60, 12 * 60)); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 6. le contour du rectangle qu'on déplie
export function perimetre3(el) {
  let L = 6, l = 4, deplie = false;
  const afficher = () => {
    const C = ['#e0533f', '#2f6fe0', '#e0533f', '#2f6fe0'], c = [L, l, L, l], u = 12;
    const ligne = `<svg viewBox="0 0 ${2 * (L + l) * u + 20} 40" width="${2 * (L + l) * u + 20}" aria-hidden="true">${c.map((x, k) => { const x0 = 10 + c.slice(0, k).reduce((a, b) => a + b, 0) * u; return `<line x1="${x0}" y1="20" x2="${x0 + x * u}" y2="20" stroke="${C[k]}" stroke-width="6"/><text x="${x0 + (x * u) / 2}" y="38" class="dr-n" text-anchor="middle">${x}</text>`; }).join('')}</svg>`;
    el.innerHTML = `<div class="m-centre">${deplie ? ligne : rectangleQuadrille(L, l, { grille: false })}</div>
<p class="m-nb" aria-live="polite">${deplie ? `${L} + ${l} + ${L} + ${l} = ${2 * (L + l)} cm` : `Périmètre : (${L} + ${l}) × 2 = ${2 * (L + l)} cm`}</p>
<div class="actions"><span>Longueur : ${reglageB('L', 'Longueur', L, l + 1, 12)}</span><span>Largeur : ${reglageB('l', 'Largeur', l, 1, L - 1)}</span><button type="button" class="btn-p" data-a="d">${deplie ? 'Replier' : 'Déplier le contour'}</button></div>
<p class="bulle">Le contour, c'est 2 longueurs (rouge) et 2 largeurs (bleu) mises bout à bout.</p>`;
  };
  clics(el, (d) => { if (d.c === 'L') L = borne(L + Number(d.d), l + 1, 12); if (d.c === 'l') l = borne(l + Number(d.d), 1, L - 1); if (d.a) deplie = !deplie; afficher(); });
  afficher();
}

// ------------------------------------------------------------ 7. un fil de 12 cm : même périmètre, autre aire
export function fil3(el) {
  let p = 12, L = 4;
  const afficher = () => {
    const l = p / 2 - L;
    el.innerHTML = `<div class="actions" role="group" aria-label="Longueur du fil">${choixBtns('p', [[12, 'Fil de 12 cm'], [16, 'Fil de 16 cm'], [20, 'Fil de 20 cm']], p)}</div>
<div class="m-centre">${rectCarreaux(L, l, 26)}</div>
<p class="m-nb" aria-live="polite">${L} sur ${l}<small>périmètre ${p} cm · aire ${L * l} carreaux</small></p>
<div class="actions"><span>Longueur : ${reglageB('L', 'Longueur', L, Math.ceil(p / 4), p / 2 - 1)}</span></div>
<p class="bulle">Le fil ne change pas : le périmètre reste ${p} cm. Mais l'aire change : ${L * l} carreaux. ${L === l ? 'Le carré a la plus grande aire.' : 'Essaie de faire un rectangle plus « carré ».'}</p>`;
  };
  clics(el, (d) => { if (d.p) { p = Number(d.p); L = borne(L, Math.ceil(p / 4), p / 2 - 1); } if (d.c === 'L') L = borne(L + Number(d.d), Math.ceil(p / 4), p / 2 - 1); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 8. la tarte en parts égales
export function tarte3(el) {
  let n = 3, k = 1;
  const NOM = { 2: ['demi', 'demis'], 3: ['tiers', 'tiers'], 4: ['quart', 'quarts'], 6: ['sixième', 'sixièmes'], 8: ['huitième', 'huitièmes'] };
  const afficher = () => {
    el.innerHTML = `<div class="actions" role="group" aria-label="Nombre de parts">${choixBtns('n', [2, 3, 4, 6, 8].map((v) => [v, `${v} parts`]), n)}</div>
<div class="m-centre">${disqueFraction(n, k)}</div>
<p class="m-nb" aria-live="polite">${k}/${n} : ${k === 1 ? 'un' : k} ${NOM[n][k > 1 ? 1 : 0]}${k === n ? ' = la tarte entière' : ''}</p>
<div class="actions"><span>Parts coloriées : ${reglageB('k', 'Parts coloriées', k, 0, n)}</span></div>
<p class="bulle">Dénominateur <b>${n}</b> : la tarte est coupée en ${n} parts égales. Numérateur <b>${k}</b> : ${pl(k, 'part')} coloriée${k > 1 ? 's' : ''}.</p>`;
  };
  clics(el, (d) => { if (d.n) { n = Number(d.n); k = Math.min(k, n); } if (d.c === 'k') k = borne(k + Number(d.d), 0, n); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 9. des barres l'une sous l'autre : fractions égales
export function egales3(el) {
  const SERIES = [[[1, 2], [2, 4], [4, 8]], [[1, 3], [2, 6]], [[1, 4], [2, 8]], [[3, 4], [6, 8]]];
  let s = 0, vu = 1;
  const afficher = () => {
    const f = SERIES[s].slice(0, vu + 1);
    el.innerHTML = `<div class="actions" role="group" aria-label="Fractions">${choixBtns('s', SERIES.map((x, i) => [i, x.map(([a, b]) => `${a}/${b}`).join(' = ')]), s)}</div>
<div class="m-centre"><span class="ex-lot">${f.map(([a, b]) => barreFraction(b, a)).join('')}</span></div>
<p class="m-nb" aria-live="polite">${f.map(([a, b]) => `${a}/${b}`).join(' = ')}</p>
<div class="actions">${btn(`data-a="p" ${vu >= SERIES[s].length - 1 ? 'disabled' : ''}`, 'Couper chaque part en deux')}</div>
<p class="bulle">Les parties coloriées ont la même longueur : les fractions sont égales. En coupant chaque part en deux, il y a 2 fois plus de parts, 2 fois plus petites.</p>`;
  };
  clics(el, (d) => { if (d.s !== undefined) { s = Number(d.s); vu = 1; } if (d.a === 'p') vu = Math.min(vu + 1, SERIES[s].length - 1); afficher(); });
  afficher();
}

// ------------------------------------------------------------ 10. la machine « × »
export function machineX3(el) {
  let k = 3;
  const afficher = () => {
    el.innerHTML = `<div class="actions" role="group" aria-label="Règle">${choixBtns('k', [2, 3, 4, 5, 10].map((v) => [v, `× ${v}`]), k)}</div>
<div class="m-centre">${grapheFleche([1, 2, 3, 5, 10].map((x) => [x, x * k]), `× ${k}`, { gauche: 'entre', droite: 'sort' })}</div>
<p class="bulle" aria-live="polite">Règle × ${k} : 1 donne ${k}, 2 donne ${2 * k} (2 fois plus), 10 donne ${10 * k}. C'est comme le prix : 1 ticket à ${k} €, 5 tickets à ${5 * k} €.</p>`;
  };
  clics(el, (d) => { if (d.k) { k = Number(d.k); afficher(); } });
  afficher();
}
