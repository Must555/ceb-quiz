// Mission Maths · P2 « Grandeurs », « Géométrie », « Données et logique » (16) : réponses RECALCULÉES indépendamment
// depuis ce que l'enfant voit (latte, balance, bouteilles, horloge, écran, billets et pièces, quadrillage, papier pointé,
// jetons, tableau, diagramme, indices des énigmes), et textes propres.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const plan = JSON.parse(readFileSync(new URL('../data/maths/plan.json', import.meta.url), 'utf8'));
const NOTIONS = plan.annees.find((a) => a.id === 'p2').domaines.slice(1).flatMap((d) => d.notions);
const IDS = NOTIONS.map((n) => n.id);
const mods = Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, await import(`../js/maths/notions/p2/${id}.js`)])));
function graine(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const qs = (id, n = 250) => { const r = graine(id.length * 911), out = []; for (let v = 0; v < 3; v++) for (let k = 0; k < n; k++) out.push(mods[id].creerQuestion(v, new Set(), r)); return out; };
const genre = (q) => q.genre ?? q.type;
const brut = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const nb = (s) => Number(s.match(/\d+/)[0]);

test('P2 Grandeurs, Géométrie, Données : les 16 notions sont prêtes, avec leurs textes et leur manipulation', () => {
  assert.equal(IDS.length, 16);
  for (const n of NOTIONS) {
    assert.equal(n.statut, 'pret');
    const j = JSON.parse(readFileSync(new URL(`../data/maths/notions/p2-${n.id}.json`, import.meta.url), 'utf8'));
    assert.equal(j.titre, n.titre);
    assert.ok(existsSync(new URL(`../js/maths/manips/${j.decouvrir.manip}.js`, import.meta.url)), j.decouvrir.manip);
    assert.ok(existsSync(new URL(`../assets/emoji/${j.emoji}.webp`, import.meta.url)), j.emoji);
  }
});

test('textes sans trou ; propositions sans doublon ; bonne réponse acceptée ; nombres jusqu\'à 100', () => {
  for (const id of IDS) for (const q of qs(id, 150)) {
    const t = brut(q.enonce) + ' ' + brut(mods[id].explication(q));
    assert.ok(!/undefined|NaN|null|\[object|\$\{/.test(t), `${id} : ${t}`);
    assert.ok(!/ de le | de les | à le | à les |jusqu'à le /.test(` ${t} `), `${id} : ${t}`);
    if (/^\d+$/.test(String(q.bonne))) assert.ok(Number(q.bonne) <= 100, `${id} : ${q.bonne}`);
    if (q.choix) { const v = q.choix.map((c) => (typeof c === 'object' ? c.v : c)); assert.ok(v.includes(String(q.bonne)), `${id} : ${q.bonne} ∉ ${v}`); assert.equal(new Set(v).size, v.length, `${id} : ${v}`); }
    assert.ok(mods[id].estJuste(q, q.bonne), `${id} : ${q.id}`);
  }
});

test('la latte : la longueur relue entre les deux repères (même quand l\'objet ne part pas du 0)', () => {
  let vus = 0;
  for (const q of qs('metre-centimetre')) {
    if (!['lire', 'decale'].includes(genre(q))) continue;
    const x = [...q.enonce.matchAll(/<line x1="([\d.]+)" y1="10"[^>]*class="lt-repere"/g)].map((m) => Number(m[1]));
    assert.equal(x.length, 2); assert.equal(Number(q.bonne), Math.round((x[1] - x[0]) / 22), q.enonce); vus++;
  }
  assert.ok(vus > 50);
});

test('balance droite, bouteilles, billets et pièces : comptés dans le dessin', () => {
  for (const q of qs('kilo-litre')) {
    if (genre(q) === 'peser') assert.equal(Number(q.bonne), (q.enonce.match(/class="kg-poids"/g) ?? []).length);
    if (genre(q) === 'litres') assert.equal(Number(q.bonne), (q.enonce.match(/class="bt"/g) ?? []).length);
  }
  for (const q of qs('acheter-100')) if (genre(q) === 'compter') assert.equal(Number(q.bonne), [...q.enonce.matchAll(/class="[pb]-t">(\d+) €/g)].reduce((a, m) => a + Number(m[1]), 0));
});

test('horloges : l\'heure relue sur les aiguilles, la trotteuse, l\'écran', () => {
  const angle = (svg, cls) => { const m = svg.match(new RegExp(`x2="([\\d.-]+)" y2="([\\d.-]+)" class="${cls}"`)); return ((Math.atan2(Number(m[1]) - 70, 70 - Number(m[2])) * 180) / Math.PI + 360) % 360; };
  for (const q of qs('lire-heure')) {
    if (genre(q) === 'pile') { const h = Math.round(angle(q.enonce, 'h-h') / 30) % 12 || 12; assert.equal(nb(q.bonne), h, q.enonce); assert.ok(Math.round(angle(q.enonce, 'h-m')) % 360 === 0); }
    if (genre(q) === 'ecran') { const [, hh, mm] = q.enonce.match(/(\d\d):(\d\d)/); assert.equal(q.bonne, `${Number(hh)} heures ${Number(mm)}`.replace(/^1 heures/, '1 heure')); }
  }
  for (const q of qs('secondes-minutes')) if (genre(q) === 'trotteuse') assert.equal(Number(q.bonne), Math.round(angle(q.enonce, 'h-s') / 6) % 60);
});

test('périmètre déplié, part d\'une collection : recalculés depuis l\'énoncé', () => {
  for (const q of qs('perimetre')) if (genre(q) === 'deplie') {
    const t = brut(q.enonce), r = t.match(/rectangle de (\d+) carreaux sur (\d+)/), c = t.match(/carré de (\d+) carreaux? de côté/);
    assert.equal(Number(q.bonne), r ? 2 * (Number(r[1]) + Number(r[2])) : 4 * Number(c[1]), t);
  }
  for (const q of qs('demi-quart-trois-quarts')) if (genre(q) === 'collection') {
    const t = brut(q.enonce), m = t.match(/(un quart|la moitié|trois quarts) de ces (\d+)/), n = Number(m[2]);
    assert.equal(Number(q.bonne), { 'un quart': n / 4, 'la moitié': n / 2, 'trois quarts': (3 * n) / 4 }[m[1]], t);
  }
});

test('déplacements : bande orientée, quadrillage, papier pointé', () => {
  for (const q of qs('devant-derriere-droite-gauche')) {
    if (!['bande', 'consignes'].includes(genre(q))) continue;
    const t = brut(q.enonce); let x = Number(t.match(/sur la case (\d+)/)[1]);
    for (const m of t.matchAll(/(avance|recule) de (\d+)/g)) x += (m[1] === 'avance' ? 1 : -1) * Number(m[2]);
    assert.ok(x >= 0 && x <= 15); assert.equal(Number(q.bonne), x, t);
  }
  const NOMS = { '1f34e': 'la pomme', '1f338': 'la fleur', '23f0': 'le réveil', '1f4da': 'les livres', '1f9e9': 'le puzzle', '1f381': 'le cadeau', '1f981': 'le lion', '1f408': 'le chat', '26bd': 'le ballon', '1f4e6': 'la boite' };
  const lireGrille = (svg) => { const H = (svg.match(/viewBox="0 0 \d+ (\d+)"/)[1] - 8) / 46; return [...svg.matchAll(/emoji\/([0-9a-f]+)\.webp" x="([\d.]+)" y="([\d.]+)"/g)].map((m) => [Math.round((m[2] - 10) / 46) + 1, H - Math.round((m[3] - 10) / 46), NOMS[m[1]]]); };
  const rang = (k) => (k === 1 ? '1re' : `${k}e`);
  for (const q of qs('reperer-dans-quadrillage')) {
    const g = genre(q), t = brut(q.enonce);
    if (g === 'modele') {
      const [a, b] = [...q.enonce.matchAll(/<svg class="grille-nc"[\s\S]*?<\/svg>/g)].map((m) => [...m[0].matchAll(/emoji\/([0-9a-f]+)\.webp" x="([\d.]+)" y="([\d.]+)"/g)].map((x) => x.slice(1).join(' ')));
      const diff = a.filter((x) => !b.includes(x)).map((x) => NOMS[x.split(' ')[0]]);
      assert.deepEqual(diff, [q.bonne]); assert.equal(a.length, 6); continue;
    }
    if (!['colonne', 'ligne', 'ou', 'trajet'].includes(g)) continue;
    const items = lireGrille(q.enonce.match(/<svg class="grille-nc"[\s\S]*?<\/svg>/)[0]), nom = t.match(/(?:est|sont|de) (l[ea]s? [a-zéè]+|l'[a-zéè]+)\s?[?.]/)?.[1];
    if (g === 'trajet') {
      const deO = (n) => n.replace(/^le /, 'du ').replace(/^les /, 'des ').replace(/^la /, 'de la '), dep = items.find((x) => t.startsWith(`Je pars ${deO(x[2])}.`)), dx = t.match(/(\d+) cases? vers la (droite|gauche)/), dy = t.match(/(\d+) cases? vers le (haut|bas)/);
      const c = dep[0] + (dx[2] === 'droite' ? 1 : -1) * Number(dx[1]), l = dep[1] + (dy[2] === 'haut' ? 1 : -1) * Number(dy[1]);
      assert.equal(q.bonne, items.find((x) => x[0] === c && x[1] === l)[2], t); continue;
    }
    const o = items.find((x) => x[2] === nom); assert.ok(o, `${t} / ${nom}`);
    if (g === 'colonne') assert.equal(q.bonne, rang(o[0])); if (g === 'ligne') assert.equal(q.bonne, rang(o[1])); if (g === 'ou') assert.equal(q.bonne, `${rang(o[0])} colonne, ${rang(o[1])} ligne`);
  }
  for (const q of qs('tracer-latte')) if (genre(q) === 'sommet') {
    const pt = (re) => [...q.enonce.matchAll(re)].map((m) => [Number(m[1]), Number(m[2]), m[3]]);
    const [A, B, C] = pt(/<circle cx="(\d+)" cy="(\d+)" r="6" class="pp-m"\/>()/g), D = [A[0] + C[0] - B[0], A[1] + C[1] - B[1]];
    const cand = pt(/<circle cx="(\d+)" cy="(\d+)" r="6" class="pp-c"\/><text[^>]*>([ABC])</g);
    assert.equal(q.bonne, cand.find((c) => c[0] === D[0] && c[1] === D[1])[2]);
    assert.ok((A[0] - B[0]) * (C[0] - B[0]) + (A[1] - B[1]) * (C[1] - B[1]) === 0); // angle droit en B
  }
});

test('figures et solides : côtés, sommets, angles droits, faces, arêtes recomptés', () => {
  for (const q of qs('figures')) if (genre(q) === 'compter') {
    const svg = q.enonce.match(/<svg[\s\S]*?<\/svg>/)[0], carre = /<rect /.test(svg), t = brut(q.enonce);
    assert.ok(/<rect |<path d="M[\d. ]+L[\d. ]+L[\d. ]+Z"/.test(svg));
    assert.equal(Number(q.bonne), /angles droits/.test(t) ? (carre ? 4 : 0) : carre ? 4 : 3, t);
  }
  for (const q of qs('solides')) if (genre(q) === 'compter' || genre(q) === 'cachees') {
    const t = brut(q.enonce); assert.equal(Number(q.bonne), /arêtes/.test(t) ? 12 : /sommets/.test(t) ? 8 : 6, t);
  }
});

test('données : jetons, arbre, critère, tableau et diagramme relus', () => {
  const COUL = { '#e0533f': 'rouge', '#2f6fe0': 'bleu', '#f6c445': 'jaune' };
  const lireJ = (s) => ({ couleur: COUL[s.match(/fill="(#[0-9a-f]+)"/)[1]], forme: /<rect /.test(s) ? 'carre' : /<circle /.test(s) ? 'disque' : 'triangle', grand: /width="28"|r="15"|M20 5 /.test(s) });
  const Q = { 'Est-il rouge ?': (j) => j.couleur === 'rouge', 'Est-il bleu ?': (j) => j.couleur === 'bleu', 'Est-ce un carré ?': (j) => j.forme === 'carre', 'Est-ce un disque ?': (j) => j.forme === 'disque', 'Est-ce un triangle ?': (j) => j.forme === 'triangle', 'Est-il grand ?': (j) => j.grand };
  const CRITERE = { 'Est-il rouge ?': 'la couleur', 'Est-il bleu ?': 'la couleur', 'Est-ce un carré ?': 'la forme', 'Est-ce un disque ?': 'la forme', 'Est-ce un triangle ?': 'la forme', 'Est-il grand ?': 'la taille' };
  let vus = 0;
  for (const q of qs('ensembles-arbre-tableau-diagramme')) {
    const g = genre(q), t = brut(q.enonce);
    const jetons = [...q.enonce.matchAll(/<svg class="jeton-t"[\s\S]*?<\/svg>/g)].map((m) => lireJ(m[0]));
    if (g === 'trier') { const qq = t.match(/« (.+?) »/)[1]; assert.equal(q.bonne.startsWith('pas ') ? false : true, Q[qq](jetons[0]), t); }
    if (g === 'arbre') { const [q1, q2] = [...q.enonce.matchAll(/class="ar-q" text-anchor="middle">([^<]+)</g)].map((m) => m[1]).filter((x, i, l) => l.indexOf(x) === i); assert.equal(Number(q.bonne), (Q[q1](jetons[0]) ? 0 : 2) + (Q[q2](jetons[0]) ? 1 : 2), t); }
    if (g === 'critere') {
      const [A, B] = [...q.enonce.matchAll(/<span class="ensemble"><b>[^<]*<\/b><span>([\s\S]*?)<\/span><\/span>/g)].map((m) => [...m[1].matchAll(/<svg class="jeton-t"[\s\S]*?<\/svg>/g)].map((x) => lireJ(x[0])));
      const T = [...['rouge', 'bleu', 'jaune'].map((x) => [(j) => j.couleur === x, 'la couleur']), ...['carre', 'disque', 'triangle'].map((x) => [(j) => j.forme === x, 'la forme']), [(j) => j.grand, 'la taille']];
      const ok = T.filter(([f]) => (A.every(f) && !B.some(f)) || (!A.some(f) && B.every(f))).map(([, n]) => n);
      assert.deepEqual([...new Set(ok)], [q.bonne], t); vus++;
    }
    if (g === 'tableau') {
      const cols = [...q.enonce.matchAll(/<th>([a-zé]+)<\/th>/g)].map((m) => m[1]).filter((x) => !['filles', 'garçons'].includes(x)), lig = t.includes('de garçons') ? 1 : 0, col = cols.indexOf(t.match(/préfèrent la ([a-z]+)/)[1]);
      const rows = [...q.enonce.matchAll(/<tr><th>[^<]+<\/th>((?:<td>\d+<\/td>)+)<\/tr>/g)].map((m) => [...m[1].matchAll(/<td>(\d+)<\/td>/g)].map((x) => Number(x[1])));
      assert.equal(Number(q.bonne), rows[lig][col], t);
    }
    if (g === 'diagramme' || g === 'plus') {
      const d = [...q.enonce.matchAll(/class="dg-t" text-anchor="end">([^<]+)<\/text><rect[^>]*data-v="(\d+)"/g)].map((m) => [m[1], Number(m[2])]), v = (n) => d.find((x) => x[0] === n)[1];
      if (g === 'plus') { const [, a, b] = t.match(/Le ([a-z]+) est choisi par combien d'enfants de plus que le ([a-z]+)/); assert.equal(Number(q.bonne), v(a) - v(b)); assert.ok(v(a) > v(b)); }
      else if (q.choix) { const m = t.includes('le plus choisi') ? Math.max(...d.map((x) => x[1])) : Math.min(...d.map((x) => x[1])); assert.equal(q.bonne, `le ${d.find((x) => x[1] === m)[0]}`); }
      else assert.equal(Number(q.bonne), v(t.match(/préfèrent le ([a-z]+)/)[1]));
    }
  }
  assert.ok(vus > 30);
});

test('énigmes : une seule solution trouvée en essayant tout, et c\'est la bonne réponse', () => {
  const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  for (const q of qs('enigmes-logiques')) {
    const g = genre(q); if (g !== 'enigme' && g !== 'complete') continue;
    const enfants = [...q.enonce.matchAll(/<tr><th>([^<]+)<\/th>/g)].map((m) => m[1]), titres = [...q.enonce.matchAll(/<th>([^<]+)<\/th>/g)].map((m) => m[1]).filter((x) => x && !enfants.includes(x));
    const indices = [...q.enonce.matchAll(/<li>([^<]+)<\/li>/g)].map((m) => m[1]);
    const choses = titres.map((ti) => indices.join(' ').match(new RegExp(`(l[ea] |l')(?:bonnet )?${ti}`))?.[0]);
    const ok = PERMS.filter((p) => indices.every((l) => { const e = enfants.findIndex((n) => l.startsWith(`${n} `)), non = /n'a pas|ne porte pas|ne mange pas/.test(l), c = titres.findIndex((ti) => new RegExp(`\\b${ti}\\.$`).test(l)); return (p[e] === c) === !non; }));
    assert.equal(ok.length, 1, indices.join(' '));
    if (g === 'complete') assert.equal(q.bonne, enfants.map((n, e) => `${n} : ${titres[ok[0][e]]}`).join(', '));
    else { const c = titres.findIndex((ti) => new RegExp(`\\b${ti} \\?`).test(brut(q.enonce))); assert.equal(q.bonne, enfants[ok[0].indexOf(c)]); }
    void choses;
  }
});
