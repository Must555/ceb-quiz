// Mission Maths · P3 Grandeurs et mesures (10), Géométrie (6), Données et logique (2).
// Réponses RECALCULÉES depuis ce que l'enfant voit (énoncé et dessin), et limites du référentiel de 3e primaire :
// pas de nombre à virgule, durées calculées jusqu'à une heure, × et : jusqu'à 100, fractions plus petites que l'unité ou égales.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const plan = JSON.parse(readFileSync(new URL('../data/maths/plan.json', import.meta.url), 'utf8'));
const IDS = ['longueurs', 'capacites-masses', 'euros-centimes', 'lire-heure', 'durees', 'perimetre-rectangle-carre', 'aire-carreaux', 'tiers-sixiemes-huitiemes', 'fractions-egales', 'graphes-fleches-tableaux', 'reperer-plan', 'triangles', 'diagonales-medianes-carre-rectangle', 'cone-pyramide', 'glisser-retourner', 'symetrie-dans-quadrillage', 'trier-deux-criteres', 'enigmes-logiques'];
const mods = Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, await import(`../js/maths/notions/p3/${id}.js`)])));
const await_lire = await import('../js/maths/notions/p3/grandeurs3.js');
function graine(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const txt = (h) => h.replace(/<span class="frac"><span>([^<]+)<\/span><span>([^<]+)<\/span><\/span>/g, '$1/$2').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[\s  ]+/g, ' ').trim();
const nb = (s) => Number(String(s).replace(/[\s  ]/g, ''));
function questions(id, n = 300) { const m = mods[id], r = graine(id.length * 977), out = []; for (let niv = 0; niv < 3; niv++) for (let k = 0; k < n; k++) out.push(m.creerQuestion(niv, new Set(), r)); return out; }
const genre = (q) => q.genre ?? q.type;

test('P3 : les 18 notions de grandeurs, géométrie et données sont prêtes, avec leurs textes et leurs mots', () => {
  const p3 = plan.annees.find((a) => a.id === 'p3');
  const pretes = p3.domaines.slice(1).flatMap((d) => d.notions.filter((n) => n.statut === 'pret').map((n) => n.id));
  assert.deepEqual(pretes, IDS);
  const mots = JSON.parse(readFileSync(new URL('../data/maths/mots.json', import.meta.url), 'utf8'));
  for (const id of IDS) {
    const c = JSON.parse(readFileSync(new URL(`../data/maths/notions/p3-${id}.json`, import.meta.url), 'utf8'));
    assert.ok(c.exemples.length >= 2 && c.pieges.length >= 2 && c.retiens.points.length >= 2, id);
    assert.ok(mots[`p3/${id}`]?.mots?.length >= 2, `${id} : les mots de la leçon`);
    assert.doesNotMatch(JSON.stringify(c), /\d,\d/, `${id} : pas de nombre à virgule en 3e`);
  }
});

test('aucun nombre à virgule dans les exercices de grandeurs (3e primaire)', () => {
  for (const id of IDS.slice(0, 10)) for (const q of questions(id, 150)) {
    const t = txt(q.enonce) + ' ' + (q.choix ?? []).map((c) => (typeof c === 'object' ? c.v : c)).join(' ') + ' ' + q.bonne;
    assert.doesNotMatch(t, /\d,\d/, `${id} : ${t}`);
  }
});

test('longueurs, capacités et masses : conversions recalculées depuis l\'énoncé', () => {
  const U = { km: 1000000, m: 1000, dm: 100, cm: 10, l: 1000, cl: 10, kg: 1000000, g: 1000 };
  for (const id of ['longueurs', 'capacites-masses']) for (const q of questions(id)) {
    const t = txt(q.enonce);
    let m = t.match(/Convertis : ([\d ]+) (km|m|dm|cm|l|cl|kg|g) = … (km|m|dm|cm|l|cl|kg|g)/);
    if (m) { assert.equal(nb(q.bonne), (nb(m[1]) * U[m[2]]) / U[m[3]], t); continue; }
    m = t.match(/Écris en (\w+) : ([\d ]+) (\w+) ([\d ]+) (\w+) = …/);
    if (m) { assert.equal(nb(q.bonne), (nb(m[2]) * U[m[3]] + nb(m[4]) * U[m[5]]) / U[m[1]], t); continue; }
    m = t.match(/verres de (\d+) cl .* bouteille de (\d+) l/);
    if (m) { assert.equal(nb(q.bonne), (nb(m[2]) * 100) / nb(m[1]), t); continue; }
    m = t.match(/ces poids : ([\d g+ ]+) Combien/);
    if (m) assert.equal(nb(q.bonne), m[1].split('+').reduce((a, x) => a + nb(x.replace('g', '')), 0), t);
    m = t.match(/Quel signe faut-il mettre \? ([\d ]+) (\w+) … ([\d ]+) (\w+)/);
    if (m) { const a = nb(m[1]) * U[m[2]], b = nb(m[3]) * U[m[4]]; assert.equal(q.bonne, a < b ? '<' : a > b ? '>' : '=', t); }
  }
});

test('euros et centimes : le total et la monnaie recalculés depuis l\'énoncé ; 3 articles au plus', () => {
  const { lireEuros } = await_lire;
  for (const q of questions('euros-centimes')) {
    const t = txt(q.enonce);
    const prix = [...t.matchAll(/coute ((?:\d+ € \d+ c)|(?:\d+ €)|(?:\d+ c))/g)].map((x) => lireEuros(x[1]));
    if (genre(q) === 'total') { assert.ok(prix.length >= 2 && prix.length <= 3, t); assert.equal(lireEuros(q.bonne), prix.reduce((a, b) => a + b, 0), t); }
    if (genre(q) === 'monnaie') { const b = lireEuros(t.match(/billet de (\d+ €)/)[1]); assert.equal(lireEuros(q.bonne), b - prix[0], t); assert.ok(b > prix[0], t); }
    if (genre(q) === 'assez') { const a = lireEuros(t.match(/ a ((?:\d+ € \d+ c)|(?:\d+ €)) /)[1]); assert.equal(q.bonne, prix[0] <= a ? 'Oui' : 'Non', t); }
  }
});

test('durées : recalculées depuis les heures de l\'énoncé, jamais plus d\'une heure', () => {
  const { lireDuree } = await_lire;
  const min = (s) => { const m = s.match(/(\d+) h(?: (\d+))?/); return 60 * Number(m[1]) + Number(m[2] ?? 0); };
  for (const q of questions('durees')) {
    const t = txt(q.enonce), h = [...t.matchAll(/\d+ h(?: \d{2})?/g)].map((x) => min(x[0]));
    if (genre(q) === 'duree') { assert.equal(Number(q.bonne), h[1] - h[0], t); assert.ok(h[1] - h[0] <= 60 && h[1] > h[0], t); }
    if (genre(q) === 'fin') { const d = Number(t.match(/dure (\d+) minutes/)[1]); assert.ok(d <= 60, t); assert.equal(min(q.bonne), h[0] + d, t); }
    if (genre(q) === 'comparer') { const d1 = h[1] - h[0], d2 = h[3] - h[2]; assert.notEqual(d1, d2); assert.ok(q.bonne.length > 3 && t.toLowerCase().includes(q.bonne), t); }
    if (q.type === 'probleme') assert.ok(Number(q.bonne) <= 60, t);
  }
  assert.equal(lireDuree('1 h 15 min'), 75); assert.equal(lireDuree('45'), 45); assert.equal(lireDuree('45 minutes'), 45);
});

test('lire l\'heure : l\'heure dite correspond à l\'heure écrite ; une seule horloge juste', () => {
  const { dite, hm } = await_lire;
  for (const q of questions('lire-heure')) {
    const t = txt(q.enonce);
    if (genre(q) === 'dire') { const m = t.match(/(\d+) h(?: (\d+))?/); assert.equal(q.bonne, dite(60 * Number(m[1]) + Number(m[2] ?? 0)), t); }
    if (genre(q) === 'lire') { const svg = q.enonce.match(/<svg[\s\S]*?<\/svg>/)[0]; assert.ok(svg, t); assert.match(q.bonne, /^\d+ h( \d{2})?$/); }
    if (genre(q) === 'apres') { const [a] = [...t.matchAll(/(\d+) h(?: (\d+))?/g)]; const d = /quart d'heure/.test(t) && !/trois/.test(t) ? 15 : /demi-heure/.test(t) ? 30 : 45; assert.equal(q.bonne, hm(60 * Number(a[1]) + Number(a[2] ?? 0) + d), t); }
  }
});

test('périmètre et aire : recalculés depuis les longueurs ou les carreaux dessinés', () => {
  for (const q of questions('perimetre-rectangle-carre')) {
    const t = txt(q.enonce), cotes = [...q.enonce.matchAll(/>(\d+) cm</g)].map((x) => Number(x[1]));
    if (genre(q) === 'rectangle') { const [L, l] = cotes.length ? cotes : [...t.matchAll(/(\d+) cm/g)].map((x) => Number(x[1])); assert.equal(Number(q.bonne), 2 * (L + l), t); }
    if (genre(q) === 'carre') assert.equal(Number(q.bonne), 4 * cotes[0], t);
    if (genre(q) === 'cote') assert.equal(Number(q.bonne) * 4, nb(t.match(/périmètre de (\d+)/)[1]), t);
    if (genre(q) === 'largeur') { const [p, L] = [...t.matchAll(/(\d+) cm/g)].map((x) => Number(x[1])); assert.equal(Number(q.bonne), p / 2 - L, t); }
    if (q.type === 'probleme') assert.ok(Number(q.bonne) <= 100, `× jusqu'à 100 : ${t}`);
  }
  for (const q of questions('aire-carreaux')) {
    if (genre(q) === 'rectangle') assert.equal(Number(q.bonne), (q.enonce.match(/class="rc-c"/g) ?? []).length, txt(q.enonce));
    if (genre(q) === 'compter') { const svg = q.enonce.match(/<svg[\s\S]*?<\/svg>/)[0], pleines = (svg.match(/<rect[^>]*class="q-plein"/g) ?? []).length; assert.equal(Number(q.bonne), pleines); }
    if (genre(q) === 'fil') { for (const [L, l] of q.dims) assert.equal(2 * (L + l), q.p); }
  }
});

test('fractions : égalités justes, fractions plus petites que l\'unité ou égales, mesures recalculées', () => {
  for (const q of questions('fractions-egales')) {
    if (['egal', 'barres'].includes(genre(q))) { assert.equal(q.a * q.d, q.c * q.b, txt(q.enonce)); assert.equal(Number(q.bonne), q.c); }
    if (genre(q) === 'vrai') assert.equal(q.bonne, q.a * q.d === q.c * q.b ? 'Oui' : 'Non', txt(q.enonce));
    for (const f of txt(q.enonce).matchAll(/(\d+)\/(\d+)/g)) assert.ok(Number(f[1]) <= Number(f[2]), txt(q.enonce));
  }
  const TOT = { '1 m': 100, '1 l': 100, '1 kg': 1000, '1 h': 60 };
  for (const q of questions('tiers-sixiemes-huitiemes')) {
    const t = txt(q.enonce);
    if (genre(q) === 'mesure') { const m = t.match(/(\d+)\/(\d+) de (1 \w+)/); assert.equal(Number(q.bonne), (TOT[m[3]] / Number(m[2])) * Number(m[1]), t); }
    if (genre(q) === 'lire') { const [k, n] = q.bonne.split('/').map(Number); assert.ok(k <= n && [2, 3, 4, 6, 8].includes(n), t); }
    if (genre(q) === 'reste') { const [k, n] = q.bonne.split('/').map(Number); assert.equal(k + q.k, n); }
  }
});

test('graphes fléchés et tableaux : la valeur qui manque recalculée ; × et : jusqu\'à 100', () => {
  for (const q of questions('graphes-fleches-tableaux')) {
    const t = txt(q.enonce);
    if (genre(q) === 'graphe') assert.equal(Number(q.bonne), q.xs[q.trou] * q.k, t);
    if (genre(q) === 'tableau') assert.equal(Number(q.bonne), q.xs[q.trou] * q.p, t);
    if (genre(q) === 'un') { const [n, p] = [...t.matchAll(/(\d+)/g)].map((x) => Number(x[1])); assert.equal(Number(q.bonne) * n, p, t); }
    for (const x of t.matchAll(/\d+/g)) assert.ok(Number(x[0]) <= 100, t);
  }
});

test('triangles : le nom recalculé depuis les longueurs ; jamais « isocèle » et « équilatéral » vrais ensemble', () => {
  for (const q of questions('triangles')) {
    if (genre(q) === 'mesures') { const c = q.cotes, egaux = new Set(c).size; assert.match(q.bonne, egaux === 1 ? /équilatéral/ : egaux === 2 ? /isocèle/ : /aucun/); }
    if (genre(q) === 'nom' && q.bonne.includes('équilatéral')) assert.ok(!q.choix.some((c) => c.includes('isocèle')));
  }
});

test('glisser et symétrie : le glissement et l\'image recalculés depuis les cases dessinées', () => {
  const cases = (svg, cls) => [...svg.matchAll(new RegExp(`<rect x="([\\d.]+)" y="([\\d.]+)" width="(\\d+)"[^>]*class="${cls}"`, 'g'))].map((m) => [Math.round((Number(m[1]) - 4) / Number(m[3])), Math.round((Number(m[2]) - 4) / Number(m[3]))]);
  for (const q of questions('glisser-retourner')) {
    if (genre(q) !== 'cases') continue;
    const svg = q.enonce.match(/<svg[\s\S]*?<\/svg>/)[0], b = cases(svg, 'm-bleu'), o = cases(svg, 'm-orange');
    const dx = Math.min(...o.map((p) => p[0])) - Math.min(...b.map((p) => p[0]));
    assert.equal(Number(q.bonne), dx);
    assert.deepEqual(o.map(([x, y]) => `${x - dx},${y}`).sort(), b.map((p) => p.join(',')).sort(), 'un glissement ne tourne pas le motif');
  }
  for (const q of questions('symetrie-dans-quadrillage')) {
    if (genre(q) !== 'sym') continue;
    const svg = q.enonce.match(/<svg[\s\S]*?<\/svg>/)[0], b = cases(svg, 'm-bleu'), o = cases(svg, 'm-orange');
    const sym = b.map(([x, y]) => `${2 * 6 - x - 1},${y}`).sort().join(' ') === o.map((p) => p.join(',')).sort().join(' ');
    assert.equal(q.bonne, sym ? 'Oui' : 'Non');
  }
});

test('trier avec deux critères : la zone et les comptes recalculés depuis les jetons', () => {
  for (const q of questions('trier-deux-criteres')) {
    if (genre(q) === 'zone') { const r = q.j.couleur === 'rouge', o = q.j.forme === 'disque'; assert.match(q.bonne, r && o ? /milieu/ : r ? /« rouge »/ : o ? /« rond »/ : /dehors/); }
    if (genre(q) === 'arbre') assert.equal(Number(q.bonne), (q.j.couleur === 'rouge' ? 0 : 2) + (q.j.forme === 'disque' ? 0 : 1) + 1);
    if (genre(q) === 'compter') {
      const zone = (z) => ((q.enonce.match(new RegExp(`<span class="v-z ${z}">([\\s\\S]*?)</span>`)) ?? ['', ''])[1].match(/<svg/g) ?? []).length;
      const dehors = ((q.enonce.match(/<span class="v-dehors">([\s\S]*?)<\/span><\/span>$/) ?? ['', ''])[1].match(/<svg/g) ?? []).length;
      const a = zone('v-za'), ab = zone('v-zab'), b = zone('v-zb');
      const attendu = { rouges: a + ab, ronds: ab + b, 'rouges et ronds': ab, 'ni rouges ni ronds': dehors }[q.q];
      assert.equal(Number(q.bonne), attendu, txt(q.enonce));
    }
  }
});

test('P3 : exercices ajoutés le 04/12 (payer juste, décrire un itinéraire, triangles tracés, une case sûre), réponses recalculées', async () => {
  // Payer juste : une seule proposition fait exactement le prix (pièces relues dans le texte).
  const somme = (t) => t.split(' + ').reduce((s, x) => s + (x.endsWith(' €') ? 100 * nb(x.slice(0, -2)) : nb(x.slice(0, -2))), 0);
  const pa = questions('euros-centimes').filter((q) => q.type === 'payer');
  assert.ok(pa.length > 30, String(pa.length));
  for (const q of pa) { const prix = q.p; assert.deepEqual(q.choix.filter((c) => somme(c) === prix), [q.bonne], q.enonce); }
  // Décrire un itinéraire : la bonne description mène de la maison au parc, pas les autres.
  const { lireCase } = await import('../js/maths/dessins-geo4.js');
  const D = { droite: [1, 0], gauche: [-1, 0], haut: [0, 1], bas: [0, -1] };
  const ch = questions('reperer-plan').filter((q) => genre(q) === 'chemin');
  assert.ok(ch.length > 10, String(ch.length));
  for (const q of ch) {
    const [a, b] = [/la maison est en ([A-F]\d)/i, /le parc en ([A-F]\d)/i].map((re) => q.pourquoi.match(re)[1]);
    const arrive = (t) => { let [c, l] = lireCase(a); for (const m of t.matchAll(/(\d+) cases? vers (?:la |le )(\w+)/g)) { c += D[m[2]][0] * Number(m[1]); l += D[m[2]][1] * Number(m[1]); } return `${c},${l}`; };
    assert.deepEqual(q.choix.filter((c) => arrive(c) === lireCase(b).join(',')), [q.bonne], q.enonce);
  }
  // Triangles tracés : nature recalculée avec les coordonnées (angle droit, côtés égaux).
  const nature = (A, B, P) => { const d2 = (U, V) => (U[0] - V[0]) ** 2 + (U[1] - V[1]) ** 2, [x, y, z] = [d2(A, B), d2(B, P), d2(A, P)].sort((m, n) => m - n); return { rectangle: x + y === z, isocele: x === y || y === z }; };
  const tr = questions('triangles');
  for (const q of tr.filter((x) => x.type === 'dansRect')) {
    const n = nature([0, q.h], [q.L, q.h], [q.x, 0]), attendu = n.rectangle ? 'un triangle rectangle' : n.isocele ? 'un triangle isocèle' : 'aucun de ces noms';
    assert.ok(!(n.rectangle && n.isocele)); assert.equal(q.bonne, attendu);
  }
  const po = tr.filter((x) => x.type === 'pointe');
  assert.ok(po.length > 30);
  for (const q of po) {
    const cand = [...q.enonce.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="6" class="pp-c"\/><text[^>]*>([ABC])</g)].map((m) => [m[3], [(Number(m[1]) - 16) / 30, (Number(m[2]) - 26) / 30]]);
    assert.equal(cand.length, 3);
    const ok = cand.filter(([, P]) => nature(q.A, q.B, P)[q.sorte]).map(([l]) => l);
    assert.deepEqual(ok, [q.bonne], q.enonce);
  }
  // Une case sûre : vraie dans toutes les solutions compatibles avec les indices ; les autres propositions ne le sont pas.
  const P4 = await import('../js/maths/notions/p4/enigmes-logiques.js');
  const su = questions('enigmes-logiques').filter((q) => q.type === 'sure');
  assert.ok(su.length > 30);
  for (const q of su) {
    const th = P4.THEMES[q.t], indices = [...q.enonce.matchAll(/<li>([^<]+)<\/li>/g)].map((m) => m[1]);
    const phrases = []; q.enf.forEach((p, e) => th.choses.forEach((c, k) => { phrases.push([th.a(p, c), e, k, true], [th.na(p, c), e, k, false]); }));
    const lire = (t) => { const x = phrases.find(([s]) => s === t); assert.ok(x, t); return x.slice(1); };
    const sols = P4.compatibles(indices.map(lire));
    const toujours = (t) => { const [e, k, oui] = lire(t); return sols.every((s) => (s[e] === k) === oui); };
    assert.deepEqual(q.choix.filter(toujours), [q.bonne], q.enonce);
  }
});
