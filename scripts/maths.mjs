// Mission Maths : génération des pages /maths/ (entrée, années, notions) à partir de data/maths/.
// Appelé par scripts/generer.mjs. Même identité que les fiches (css/fiches.css + css/maths.css).
//   data/maths/plan.json                 : 188 notions (statut 'pret' = page générée)
//   data/maths/notions/<annee>-<id>.json : contenu d'une notion prête
//   js/maths/notions/<annee>/<id>.js     : exercices générés de la notion
import { readFileSync } from 'node:fs';
import { cleTexte } from '../js/maths/outils.js';
import DESSINS_EXEMPLES from './maths-exemples.mjs';
// Une étape d'exemple commence par une majuscule (« un livre à 15 € » → « Un livre à 15 € »).
const majuscule = (x) => String(x).replace(/^\p{Ll}/u, (l) => l.toUpperCase());
// Dessins des exemples : chemins d'images rendus relatifs à la page (maths/<annee>/<id>.html).
const dessinExemple = (c, i) => { const d = DESSINS_EXEMPLES[`${c.annee}/${c.id}`]?.[i]; return d ? `<div class="ex-dessin">${d.replaceAll(new URL('../', import.meta.url).href, '../../')}<!--/ex--></div>` : ''; };

const SITE = 'https://missionceb.be/';
export const MAX_TITRE = 60;
export const MAX_DESCRIPTION = 160;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Texte rédigé (balises <b>, <s>, <u> permises) : espace fine insécable dans les nombres (45 302), jamais de coupure.
// Espaces fines : milliers (45 302) ; insécables avant ? et ! (jamais seuls en début de ligne).
const T = (s) => String(s ?? '').replace(/(\d) (?=\d{3}\b)/g, '$1\u202f').replace(/ ([?!])/g, '\u00a0$1');
const emoji = (racine, code, cls = 'ic') => `<img class="${cls}" src="${racine}assets/emoji/${code}.webp" alt="" width="40" height="40">`;
const ATTENTION = readFileSync(new URL('../assets/ui/pictos/warning.svg', import.meta.url), 'utf8').trim().replace('<svg ', '<svg class="pi" aria-hidden="true" ');

// Menu « type d'exercice » : on tire 400 questions par niveau (graine fixe) et on note les types rencontrés.
// Un choix du menu = les clés qui portent le même nom dans data/maths/types-exercices.json ;
// ses niveaux = ceux où il sort au moins 10 fois sur 400 ; il n'est proposé que s'il a au moins 12 questions différentes
// (une série de 10 sans répétition).
export const SEUIL_TYPE = 10, MIN_DIFFERENTES = 12;
// deja0 : propriétés à poser sur le `deja` (Set) de l'échantillonnage, par ex. { variante: 'tables' } pour une leçon
// à variantes (scripts/maths.mjs appelle alors typesExercices une fois par variante, avec le même `noms`).
export function typesExercices(mod, noms, deja0 = {}) {
  // mulberry32 : un générateur de bonne qualité (le générateur linéaire des tests lie les tirages successifs).
  const graine = (x) => () => { x = (x + 0x6d2b79f5) | 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const compte = new Map(), ids = new Map();
  for (let niv = 0; niv < 3; niv++) {
    const rnd = graine(7 + niv);
    for (let i = 0; i < 400; i++) {
      const deja = Object.assign(new Set(), deja0);
      const q = mod.creerQuestion(niv, deja, rnd), k = q.genre ?? q.type;
      if (!compte.has(k)) { compte.set(k, [0, 0, 0]); ids.set(k, [new Set(), new Set(), new Set()]); }
      compte.get(k)[niv]++; ids.get(k)[niv].add(`i:${q.id}`).add(`t:${cleTexte(q)}`); // différentes par l'identifiant ET par ce que l'enfant voit
    }
  }
  const groupes = new Map();
  for (const [k, nom] of Object.entries(noms ?? {})) {
    if (!compte.has(k)) continue;
    if (!groupes.has(nom)) groupes.set(nom, { nom, genres: [], n: [0, 0, 0], ids: [new Set(), new Set(), new Set()] });
    const g = groupes.get(nom); g.genres.push(k); compte.get(k).forEach((x, i) => { g.n[i] += x; ids.get(k)[i].forEach((id) => g.ids[i].add(id)); });
  }
  const menu = [...groupes.values()].map((g) => {
    const niveaux = [0, 1, 2].filter((i) => g.n[i] >= SEUIL_TYPE);
    const vus = niveaux.flatMap((i) => [...g.ids[i]]), nb = (p) => new Set(vus.filter((x) => x.startsWith(p))).size;
    return { nom: g.nom, genres: g.genres, niveaux, differentes: Math.min(nb('i:'), nb('t:')) };
  }).filter((g) => g.niveaux.length && g.differentes >= MIN_DIFFERENTES).map(({ nom, genres, niveaux }) => ({ nom, genres, niveaux }));
  return { menu: menu.length > 1 ? menu : [], sansNom: [...compte.keys()].filter((k) => !(k in (noms ?? {}))) };
}

// Copie hors ligne de Mission CEB (service worker) : une version ancienne servirait d'anciens codes à une page nouvelle.
// La page demande donc une mise à jour, et se recharge une fois quand la nouvelle version a pris la main.
// Cherche une nouvelle version du site, sans recharger la page : les pages Maths sont servies « réseau d'abord »
// (page et code toujours assortis). Le rechargement automatique coupait la lecture 🔊 en plein milieu.
const MAJ_SW = "if('serviceWorker'in navigator&&navigator.serviceWorker.controller)navigator.serviceWorker.getRegistration().then(function(g){if(g)g.update()})";

// Difficulté écrite sur chaque niveau (Découverte, Entrainement, Défi).
const DIFFICULTE = ['Facile', 'Moyen', 'Difficile'];

const notionsDe = (annee) => annee.domaines.flatMap((d) => d.notions.map((n) => ({ ...n, domaine: d })));
const lienNotion = (annee, n) => `${SITE}maths/${annee.id}/${n.id}.html`;

function tete({ racine, titre, description, chemin, publie, jsonld, annee = null, data = '' }) {
  return `<!doctype html>
<html lang="fr-BE">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titre)}</title>
<meta name="description" content="${esc(description)}">
${publie ? '' : '<meta name="robots" content="noindex">\n'}<link rel="canonical" href="${SITE}${chemin}">
<link rel="icon" href="${racine}assets/icones/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="apple-touch-icon" href="${racine}assets/icones/apple-touch-icon.png">
<meta name="theme-color" content="#10245e">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Mission Maths">
<meta property="og:locale" content="fr_BE">
<meta property="og:url" content="${SITE}${chemin}">
<meta property="og:title" content="${esc(titre)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}assets/icones/partage.jpg">
<link rel="preload" href="${racine}assets/polices/baloo-2.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${racine}assets/polices/atkinson-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${racine}css/polices.css">
<link rel="stylesheet" href="${racine}css/fiches.css">
<link rel="stylesheet" href="${racine}css/maths.css">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>\n` : ''}<script>${MAJ_SW}</script>
</head>
<body${data}>
<header class="haut"><div class="barre-haut"><a class="marque" href="${racine}maths/"><img src="${racine}assets/icones/logo-96.webp" width="44" height="44" alt=""><span>Mission Maths<small>par Mission CEB</small></span></a>
<nav class="menu annees-menu" aria-label="Années">${['p1', 'p2', 'p3', 'p4', 'p5', 'p6'].map((a) => `<a href="${racine}maths/${a}/"${a === annee ? ' class="actif" aria-current="page"' : ''}>${a.toUpperCase()}</a>`).join('')}</nav>
<button type="button" class="btn-jouer" id="btn-profil">Mon profil</button></div></header>
<main>
`;
}

const pied = (racine) => `</main>
<footer class="pied">
<p><b>Mission Maths</b> : cours et exercices de mathématiques de la 1re à la 6e primaire, d'après le référentiel du tronc commun de la Fédération Wallonie-Bruxelles. Sans compte et sans publicité : la progression reste sur l'appareil de l'enfant.</p>
<p><a href="${racine}maths/">Mission Maths</a> · ${['p1', 'p2', 'p3', 'p4', 'p5', 'p6'].map((a) => `<a href="${racine}maths/${a}/">${a.toUpperCase()}</a>`).join(' · ')} · <a href="${racine}">Mission CEB</a></p>
</footer>
`;

const ariane = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, ...(item ? { item } : {}) })) });

// ------------------------------------------------------------------ schéma « classes » (Je retiens)
function schemaClasses(n) {
  const s = String(n).padStart(6, ' ');
  const mille = s.slice(0, 3), simples = s.slice(3);
  const chiffres = (txt, x0, couleur) => [...txt].map((c, i) => (c === ' ' ? '' : `<text x="${x0 + i * 40}" y="57" fill="${couleur}">${c}</text>`)).join('');
  return `<svg class="schema" viewBox="0 0 520 112" role="img" aria-label="Le nombre ${esc(String(n))} découpé en deux classes : ${Number(mille)} dans la classe des mille, ${simples} dans la classe des unités simples">
<rect x="10" y="10" width="245" height="64" rx="12" fill="none" stroke="#2f6fe0" stroke-width="3"/>
<rect x="265" y="10" width="245" height="64" rx="12" fill="none" stroke="#e0a40f" stroke-width="3"/>
<g font-family="Baloo 2, sans-serif" font-weight="800" font-size="40" text-anchor="middle">${chiffres(mille, 92, '#2f6fe0')}${chiffres(simples, 347, '#c98f00')}</g>
<g font-family="Atkinson Hyperlegible, sans-serif" font-size="21" font-weight="700" text-anchor="middle" fill="currentColor"><text x="132" y="102">classe des mille</text><text x="387" y="102">classe des unités simples</text></g>
</svg>`;
}

// ------------------------------------------------------------------ page d'une notion
// Bloc « un seul type d'exercice » : un seul par leçon, ou un par variante (data-v), tous hors du premier cachés au départ.
const blocTypes = (menuTypes, attrs = '') => (menuTypes.length ? `<div class="types-exo"${attrs}><p>Ou entraine-toi sur <b>un seul type d'exercice</b> (10 questions, sans étoile) :</p>
<div class="types" role="group" aria-label="Type d'exercice">${menuTypes.map((t) => `<button type="button" class="type-exo" aria-pressed="false" data-genres="${esc(t.genres.join(' '))}" data-niveaux="${t.niveaux.join(' ')}">${T(esc(t.nom))}</button>`).join('')}</div></div>` : '');
function pageNotion(plan, annee, n, c, niveauxModule = null, menuTypes = [], variantes = null, menusVariantes = null) {
  const racine = '../../';
  const toutes = notionsDe(annee);
  const duDomaine = toutes.filter((x) => x.domaine.id === n.domaine.id);
  const rang = duDomaine.findIndex((x) => x.id === n.id);
  const prec = duDomaine[rang - 1], suiv = duDomaine[rang + 1];
  const lien = (x, sens) => (!x ? '<span class="vide">·</span>'
    : x.statut === 'pret' ? `<a href="${x.id}.html">${sens < 0 ? '← ' : ''}${sens < 0 ? 'Notion précédente' : 'Notion suivante'} : ${esc(x.titre)}${sens > 0 ? ' →' : ''}</a>`
      : `<span class="mute-t">${sens < 0 ? 'Notion précédente' : 'Notion suivante'} : ${esc(x.titre)} (bientôt)</span>`);
  const titre = c.seo?.titre ?? `${c.titre} – Maths ${annee.nom}`;
  const description = c.seo?.description ?? '';
  const jsonld = [
    ariane([['Mission Maths', `${SITE}maths/`], [annee.nom, `${SITE}maths/${annee.id}/`], [n.domaine.nom, `${SITE}maths/${annee.id}/#${n.domaine.id}`], [c.titre]]),
    { '@context': 'https://schema.org', '@type': 'LearningResource', name: c.titre, description, inLanguage: 'fr-BE', learningResourceType: 'Cours et exercices', educationalLevel: annee.nom, about: 'Mathématiques', isAccessibleForFree: true, url: lienNotion(annee, n), dateModified: c.miseAJour },
  ];
  const niveaux = c.niveaux ?? niveauxModule;
  return tete({ racine, titre, description, chemin: `maths/${annee.id}/${n.id}.html`, publie: plan.publie, jsonld, annee: annee.id,
    data: ` data-annee="${annee.id}" data-notion="${n.id}"${c.decouvrir?.manip ? ` data-manip="${c.decouvrir.manip}" data-options="${esc(JSON.stringify(c.decouvrir.options ?? {}))}"` : ''}` }) + `<nav class="fil" aria-label="Fil d'Ariane"><a href="../">Mission Maths</a> › <a href="./">${esc(annee.nom)}</a> › <a href="./#${n.domaine.id}">${esc(n.domaine.nom)}</a> › <span>${T(esc(c.titre))}</span></nav>
<p class="joueur-maths" id="joueur-maths"></p>
<article class="fiche notion">
<div class="notion-tete"><p class="etape">${esc(annee.nom)} · ${esc(n.domaine.nom)} · Notion ${rang + 1} sur ${duDomaine.length}</p>
<div class="etoiles" aria-label="Étoiles gagnées"><span id="nb-et">0 / 3</span>${emoji(racine, '2b50', 'et-h').repeat(3)}</div></div>
<h1>${emoji(racine, c.emoji, 'emo')} ${T(esc(c.titre))}</h1>
<p><b>Je vais apprendre à :</b></p>
<ul class="objectifs">${c.objectifs.map((o) => `<li>${T(o)}</li>`).join('')}</ul>
</article>

<section class="bloc" aria-labelledby="t1">
<h2 id="t1"><span class="num">1</span>Je découvre</h2>
<p>${T(c.decouvrir.consigne)}</p>
<div class="manip" id="manip"><noscript>Active JavaScript pour manipuler.</noscript></div>
</section>

<section class="bloc" aria-labelledby="t2">
<h2 id="t2"><span class="num">2</span>Je retiens</h2>
<div class="retiens">
${c.retiens.schema?.type === 'classes' ? schemaClasses(c.retiens.schema.nombre) : ''}
${c.retiens.mots ? `<div class="mots"><p class="mots-t">Les mots de la leçon</p><dl>${c.retiens.mots.map(([m, d]) => `<div><dt>${esc(m)}</dt><dd>${T(esc(d))}</dd></div>`).join('')}</dl></div>` : ''}
<ul>${c.retiens.points.map((p) => `<li>${T(p)}</li>`).join('')}</ul>
</div>
</section>

<section class="bloc" aria-labelledby="t3">
<h2 id="t3"><span class="num">3</span>Exemples expliqués</h2>
<ol class="pas">${c.exemples.map((e, i) => `<li><b>${T(esc(e.titre))}</b>${dessinExemple(c, i)}<ol>${e.etapes.map((x) => `<li>${T(esc(majuscule(x)))}</li>`).join('')}</ol><span class="res">${T(esc(e.resultat))}</span></li>`).join('\n')}</ol>
</section>

<section class="bloc" aria-labelledby="t4">
<h2 id="t4"><span class="num">4</span>Attention aux pièges</h2>
<ul class="pieges">${c.pieges.map((p) => `<li>${ATTENTION}<b>${T(esc(p.titre))}</b><span>${T(p.texte)}</span></li>`).join('\n')}</ul>
</section>

<section class="bloc" aria-labelledby="t5" id="entrainement">
<h2 id="t5"><span class="num">5</span>Je m'entraine</h2>
<p>Choisis ton niveau, du plus facile au plus difficile : 10 questions, une étoile si tu en réussis au moins 8. Les questions changent à chaque fois.</p>
${variantes ? `<div class="variantes" role="group" aria-label="Sorte d'exercices">${variantes.map((v, i) => `<button type="button" class="variante" data-v="${esc(v.id)}" data-details="${esc(JSON.stringify(v.niveaux.map((x) => x.detail)))}" aria-pressed="${i === 0}">${T(esc(v.nom))}</button>`).join('')}</div>` : ''}<div class="niveaux" role="group" aria-label="Niveau">${(niveaux ?? DEFAUT_NIVEAUX).map((x, i) => `<button type="button" class="niveau" data-n="${i}" aria-pressed="${i === 0}">${emoji(racine, x.emoji, '')}<b>${esc(x.nom)}</b><span class="diff d${i}"><span aria-hidden="true">${'●'.repeat(i + 1)}${'○'.repeat(2 - i)}</span> ${DIFFICULTE[i]}</span><small>${T(esc(x.detail))}</small><span class="ets">${emoji(racine, '2b50', 'et')}</span></button>`).join('')}</div>
${menusVariantes
    ? menusVariantes.map((vm, i) => blocTypes(vm.menu, ` data-v="${esc(vm.id)}"${i ? ' hidden' : ''}`)).join('')
    : blocTypes(menuTypes)}
<div class="exo" id="exo" aria-live="polite"><noscript>Active JavaScript pour faire les exercices.</noscript></div>
</section>

<div class="duo">
<section class="bloc" aria-labelledby="t6">
<h2 id="t6">${emoji(racine, '1f5a8')} Fiche à imprimer</h2>
<p>12 exercices (4 par niveau) et leur corrigé. Une nouvelle fiche à chaque fois.</p>
<a class="btn-p" href="../fiche.html?notion=${annee.id}/${n.id}">Préparer une fiche</a>
</section>
<section class="bloc" aria-labelledby="t7">
<h2 id="t7">${emoji(racine, '1f46a')} Parents et enseignants</h2>
<p class="mute-t">Attendu visé : référentiel de mathématiques du tronc commun (FWB), ${esc(annee.nom)}, bloc ${esc(n.bloc)} : ${T(esc(c.parents))}${/\bp\. \d/.test(c.parents) ? '' : ` (p. ${esc(n.pages)}).`}</p>
<p class="mute-t"><a href="${esc(plan.source)}">Voir le référentiel officiel</a></p>
</section>
</div>
<p></p>
<nav class="precsuiv" aria-label="Notions voisines">${lien(prec, -1)}${lien(suiv, 1)}</nav>

<section class="bloc" aria-labelledby="t8">
<h2 id="t8">Ton chemin en ${esc(n.domaine.nom)} (${esc(annee.nom)})</h2>
${chemin(annee, n.domaine, n.id)}
</section>
<script type="module" src="${racine}js/maths/page-notion.js"></script>
` + pied(racine) + '</body>\n</html>\n';
}

const DEFAUT_NIVEAUX = [
  { nom: 'Découverte', detail: 'Pour commencer', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Pour s\'exercer', emoji: '1f680' },
  { nom: 'Défi', detail: 'Avec des pièges', emoji: '1f3c6' },
];

function chemin(annee, domaine, actuel = null) {
  return `<ol class="chemin">${domaine.notions.map((x) => x.statut === 'pret'
    ? `<li><a href="${x.id}.html"${x.id === actuel ? ' aria-current="page"' : ''}>${T(esc(x.titre))}<span class="mini-et" data-cle="${annee.id}/${x.id}"></span></a></li>`
    : `<li><span class="bientot">${T(esc(x.titre))}<small>bientôt</small></span></li>`).join('\n')}</ol>`;
}

// ------------------------------------------------------------------ page d'une année
function pageAnnee(plan, annee) {
  const racine = '../../';
  const toutes = notionsDe(annee);
  const pretes = toutes.filter((x) => x.statut === 'pret').length;
  const titre = `Maths en ${annee.nom} : cours et exercices | Mission Maths`;
  const description = `Les ${toutes.length} notions de maths de ${annee.nom} (programme de la FWB) : nombres, mesures, géométrie, données. Cours simples et exercices corrigés sans fin.`;
  const jsonld = ariane([['Mission Maths', `${SITE}maths/`], [annee.nom]]);
  return tete({ racine, titre, description, chemin: `maths/${annee.id}/`, publie: plan.publie, jsonld, annee: annee.id })
    .replace('<header class="haut">', '<header class="haut grand">')
    .replace('</div></header>', `</div><div class="heros"><p class="sur">Mission Maths</p><h1>Les maths de ${esc(annee.nom)}</h1><p class="intro">${toutes.length} notions, dans l'ordre du programme officiel de la Fédération Wallonie-Bruxelles. ${pretes ? `<span data-annee-etoiles="${annee.id}" data-max="${pretes * 3}"></span>` : ''}</p></div></header>`)
    + `<nav class="domaines-nav" aria-label="Domaines">${annee.domaines.map((d) => `<a href="#${d.id}">${esc(d.nom)}</a>`).join('')}</nav>
<p class="joueur-maths" id="joueur-maths" data-racine="${racine}"></p>
${annee.domaines.map((d) => `<section class="matiere domaine" id="${d.id}"><h2>${esc(d.nom)}<small>${d.notions.length} notions</small></h2>
${chemin(annee, d)}
</section>`).join('\n')}
<script type="module" src="${racine}js/maths/page-annee.js"></script>
` + pied(racine) + '</body>\n</html>\n';
}

// ------------------------------------------------------------------ page d'entrée
function pageEntree(plan) {
  const racine = '../';
  const titre = 'Mission Maths : les maths de la 1re à la 6e primaire';
  const description = 'Cours et exercices de maths de la 1re à la 6e primaire, d\'après le programme de la FWB. Manipulations, exercices corrigés sans fin, sans compte ni publicité.';
  const jsonld = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Mission Maths', url: `${SITE}maths/`, inLanguage: 'fr-BE' };
  return tete({ racine, titre, description, chemin: 'maths/', publie: plan.publie, jsonld })
    .replace('<header class="haut">', '<header class="haut grand">')
    .replace('</div></header>', `</div><div class="heros"><p class="sur">Mission Maths</p><h1>Les maths de la 1re à la 6e primaire</h1><p class="intro">Un cours simple, une manipulation à l'écran et des exercices qui changent à chaque fois, pour chaque notion du programme.</p></div></header>`)
    + `<div class="cartes-mat annees-maths">${plan.annees.map((a) => {
      const t = notionsDe(a), p = t.filter((x) => x.statut === 'pret').length;
      return `<a class="carte-mat" href="${a.id}/"><b>${a.id.toUpperCase()}</b><small>${esc(a.nom)} · ${t.length} notions</small><span>${p ? `${p} prête${p > 1 ? 's' : ''} · <span data-annee-etoiles="${a.id}" data-max="${p * 3}"></span>` : 'Bientôt'}</span></a>`;
    }).join('')}</div>
<p class="joueur-maths" id="joueur-maths" data-racine="${racine}"></p>
<section class="matiere"><h2>Comment ça marche ?</h2>
<ul class="comment">
<li><b>1. Je découvre</b>Je manipule à l'écran avant d'apprendre la règle.</li>
<li><b>2. Je retiens</b>La règle en quelques lignes, des exemples pas à pas et les pièges à éviter.</li>
<li><b>3. Je m'entraine</b>3 niveaux, une explication à chaque erreur, une étoile par niveau réussi.</li>
</ul></section>
<section class="matiere"><h2>Pour les parents et les enseignants</h2>
<p>Chaque notion suit le <a href="${esc(plan.source)}">référentiel de mathématiques du tronc commun</a> de la Fédération Wallonie-Bruxelles et indique l'attendu visé. Pas de compte, pas d'e-mail, pas de publicité : les étoiles restent dans le navigateur de l'enfant, dans le même profil que <a href="${racine}">Mission CEB</a>.</p></section>
<script type="module" src="${racine}js/maths/page-annee.js"></script>
` + pied(racine) + '</body>\n</html>\n';
}

// ------------------------------------------------------------------ fiche à imprimer (remplie par js/maths/page-fiche.js)
function pageFiche() {
  const racine = '../';
  return `<!doctype html>
<html lang="fr-BE">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fiche à imprimer – Mission Maths</title>
<meta name="description" content="Fiche d'exercices de maths à imprimer, avec son corrigé.">
<meta name="robots" content="noindex">
<link rel="icon" href="${racine}assets/icones/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="stylesheet" href="${racine}css/polices.css">
<link rel="stylesheet" href="${racine}css/fiches.css">
<link rel="stylesheet" href="${racine}css/maths.css">
</head>
<body class="page-fiche">
<div class="barre-fiche no-print"><a id="retour" href="./">← Retour à la notion</a><button type="button" class="btn-p" id="imprimer">🖨️ Imprimer</button><button type="button" class="btn-l" id="autre">Une autre fiche</button></div>
<main class="feuille">
<header class="entete-fiche"><div><h1 id="titre">Fiche</h1><p id="sous-titre"></p></div><p class="nom-date">Prénom : ……………………<br>Date : ……………………</p></header>
<ol class="exercices" id="exercices"></ol>
<section class="corrige"><h2>Corrigé</h2><ol id="corrige"></ol></section>
</main>
<script type="module" src="${racine}js/maths/page-fiche.js"></script>
</body>
</html>
`;
}

// ------------------------------------------------------------------ les mots de la leçon (audit de compréhension)
// data/maths/mots.json : mots définis en tête de « Je retiens », et remplacements de texte appliqués à toute la leçon.
export function avecMots(c, m) {
  if (!m) return c;
  let t = JSON.stringify(c);
  for (const [a, b] of m.remplacer ?? []) {
    const ja = JSON.stringify(a).slice(1, -1), jb = JSON.stringify(b).slice(1, -1);
    if (!t.includes(ja)) throw new Error(`mots.json : « ${a} » introuvable dans ${c.annee}-${c.id}`);
    t = t.split(ja).join(jb);
  }
  const r = JSON.parse(t);
  if (m.mots?.length) r.retiens = { ...r.retiens, mots: m.mots };
  return r;
}

// ------------------------------------------------------------------ point d'entrée
export async function genererMaths(lireJson) {
  const plan = await lireJson('data/maths/plan.json');
  const nomsTypes = await lireJson('data/maths/types-exercices.json');
  const mots = await lireJson('data/maths/mots.json');
  const out = { 'maths/index.html': pageEntree(plan), 'maths/fiche.html': pageFiche() };
  const urls = [`${SITE}maths/`];
  const dates = {};
  for (const annee of plan.annees) {
    out[`maths/${annee.id}/index.html`] = pageAnnee(plan, annee);
    urls.push(`${SITE}maths/${annee.id}/`);
    for (const n of notionsDe(annee).filter((x) => x.statut === 'pret')) {
      const c = avecMots(await lireJson(`data/maths/notions/${annee.id}-${n.id}.json`), mots[`${annee.id}/${n.id}`]);
      const mod = await import(new URL(`../js/maths/notions/${annee.id}/${n.id}.js`, import.meta.url));
      // Leçon à variantes (ex. P5 division, « grands nombres » / « avec les tables ») : un menu « un seul type » par variante.
      const menusVariantes = mod.VARIANTES
        ? mod.VARIANTES.map((v) => ({ id: v.id, menu: typesExercices(mod, nomsTypes[`${annee.id}/${n.id}`], { variante: v.id }).menu }))
        : null;
      const menu = menusVariantes ? menusVariantes[0].menu : typesExercices(mod, nomsTypes[`${annee.id}/${n.id}`]).menu;
      out[`maths/${annee.id}/${n.id}.html`] = pageNotion(plan, annee, n, c, mod.NIVEAUX, menu, mod.VARIANTES ?? null, menusVariantes);
      urls.push(lienNotion(annee, n));
      if (c.miseAJour) dates[lienNotion(annee, n)] = c.miseAJour;
    }
  }
  // Tant que Mission Maths n'est pas lancée (plan.publie = false) : pages en noindex et absentes du sitemap.
  return { out, sitemap: plan.publie ? urls : [], dates };
}
