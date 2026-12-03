// Mission Maths · P3 « Nombres et calculs » (15) : réponses RECALCULÉES indépendamment depuis ce que l'enfant voit
// (plaques, barres et cubes ; nom du nombre ; droite graduée ; calculs écrits ; opérations posées ; suites).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { enLettres } from '../js/maths/lettres.js';

const plan = JSON.parse(readFileSync(new URL('../data/maths/plan.json', import.meta.url), 'utf8'));
const NOTIONS = plan.annees.find((a) => a.id === 'p3').domaines[0].notions;
const IDS = NOTIONS.map((n) => n.id);
const mods = Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, await import(`../js/maths/notions/p3/${id}.js`)])));
function graine(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const qs = (id, n = 250) => { const r = graine(id.length * 977), out = []; for (let v = 0; v < 3; v++) for (let k = 0; k < n; k++) out.push(mods[id].creerQuestion(v, new Set(), r)); return out; };
const genre = (q) => q.genre ?? q.type;
const brut = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const nb = (s) => Number(String(s).replace(/[\s ]/g, ''));
const grandTxt = (q) => brut(q.enonce.match(/<span class="grand">([\s\S]*?)<\/span>/)[1]);
// Calcul écrit → valeur (× : − et parenthèses ; espaces des milliers).
const evaluer = (t) => Function(`return (${t.replace(/(\d)\s(?=\d{3}\b)/g, '$1').replace(/×/g, '*').replace(/ : /g, ' / ').replace(/−/g, '-')})`)();
const NOMS = new Map(Array.from({ length: 1000 }, (_, i) => [enLettres(i + 1), i + 1]));

test('P3 Nombres : 15 notions prêtes, textes, manipulation, image, mots', () => {
  assert.equal(IDS.length, 15);
  const mots = JSON.parse(readFileSync(new URL('../data/maths/mots.json', import.meta.url), 'utf8'));
  for (const n of NOTIONS) {
    assert.equal(n.statut, 'pret');
    const j = JSON.parse(readFileSync(new URL(`../data/maths/notions/p3-${n.id}.json`, import.meta.url), 'utf8'));
    assert.equal(j.titre, n.titre);
    assert.ok(existsSync(new URL(`../js/maths/manips/${j.decouvrir.manip}.js`, import.meta.url)), j.decouvrir.manip);
    assert.ok(existsSync(new URL(`../assets/emoji/${j.emoji}.webp`, import.meta.url)), j.emoji);
    assert.ok(mots[`p3/${n.id}`]?.mots?.length, `mots de p3/${n.id}`);
    assert.ok(!j.retiens.points.some((p) => p.startsWith('Les mots')), n.id);
  }
});

test('textes sans trou ; propositions sans doublon ; bonne réponse acceptée ; nombres jusqu\'à 1 000', () => {
  for (const id of IDS) for (const q of qs(id, 150)) {
    const t = brut(q.enonce) + ' ' + brut(mods[id].explication(q));
    assert.ok(!/undefined|NaN|null|\[object|\$\{/.test(t), `${id} : ${t}`);
    assert.ok(!/ de le | de les | à le | à les | je [aeéiou]| de [AEIOUÉH][a-zé]/.test(` ${t} `), `${id} : ${t}`);
    for (const x of (brut(q.enonce).replace(/(\d) (?=\d)/g, '$1 ') + ' | ' + (q.choix ?? []).map((c) => (typeof c === 'object' ? c.v : c)).join(' | ')).match(/\d+(?: \d{3})*/g) ?? []) assert.ok(nb(x) <= 1000, `${id} : ${x} dans ${t}`);
    assert.ok(!/(?<!\p{L})(de|que) [aeiouéèœ]/u.test(t.replace(/de (huit|onze)/g, '')), `${id} : élision : ${t}`);
    if (/^[\d ]+$/.test(String(q.bonne))) assert.ok(nb(q.bonne) <= 1000, `${id} : ${q.bonne}`);
    if (q.choix) { const v = q.choix.map((c) => (typeof c === 'object' ? c.v : c)); assert.ok(v.includes(String(q.bonne)), `${id} : ${q.bonne} ∉ ${v}`); assert.equal(new Set(v).size, v.length, `${id} : ${v}`); assert.ok(v.length >= 2); }
    assert.ok(mods[id].estJuste(q, q.bonne), `${id} : ${q.id}`);
  }
});

test('nombres : plaques/barres/cubes comptés, noms relus, rangs', () => {
  for (const q of qs('nombres-1000')) {
    const g = genre(q);
    if (g === 'blocs') { const c = (q.enonce.match(/class="bl-p"/g) ?? []).length, d = (q.enonce.match(/class="bl-d"/g) ?? []).length, u = (q.enonce.match(/class="bl-u"/g) ?? []).length; assert.equal(nb(q.bonne), 100 * c + 10 * d + u); }
    if (g === 'ecrire') assert.equal(nb(q.bonne), NOMS.get(grandTxt(q)));
    if (g === 'lire') assert.equal(NOMS.get(q.bonne), nb(grandTxt(q)));
    if (g === 'zero') { const t = grandTxt(q), v = (m) => Number(t.match(new RegExp(`(\\d) ${m}`))?.[1] ?? 0); assert.equal(nb(q.bonne), 100 * v('centaine') + 10 * v('dizaine') + v('unité')); }
    if (g === 'combien') { const n = nb(brut(q.enonce).match(/dans ([\d ]+) \?/)[1]), r = /dizaines/.test(brut(q.enonce)) ? 10 : 100; assert.equal(nb(q.bonne), Math.floor(n / r)); }
  }
});

test('droite graduée : la valeur de la flèche et des points relue sur le dessin', () => {
  for (const q of qs('droite-graduee-1000')) {
    if (genre(q) === 'proche') { const x = nb(brut(q.enonce).match(/marché ([\d ]+) m/)[1]); assert.equal(nb(q.bonne.match(/\d[\d\s]*/)[0]), Math.round(x / 100) * 100); continue; }
    const svg = q.enonce.match(/<svg class="droite3"[\s\S]*?<\/svg>/)[0];
    const ticks = [...svg.matchAll(/<line x1="([\d.]+)" y1="\d+" x2="[\d.]+" y2="\d+" class="dr-t"\/>/g)].map((m) => Number(m[1]));
    const labels = [...svg.matchAll(/<text x="([\d.]+)" y="66" class="dr-n" text-anchor="middle">([\d\s]+)<\/text>/g)].map((m) => [Number(m[1]), nb(m[2])]);
    const [[x0, v0], [x1, v1]] = [labels[0], labels[labels.length - 1]], val = (x) => v0 + ((x - x0) * (v1 - v0)) / (x1 - x0);
    const pas = (v1 - v0) / (ticks.length - 1);
    const g = genre(q);
    if (g === 'lire') assert.equal(nb(q.bonne), val(Number(svg.match(/<path d="M([\d.]+) 28/)[1])));
    if (g === 'pas') assert.equal(nb(q.bonne), pas);
    if (g === 'placer') { const n = nb(brut(q.enonce).match(/le nombre ([\d ]+) \?/)[1]); const pts = [...svg.matchAll(/<circle cx="([\d.]+)" cy="40" r="5" class="dr-f"\/><text[^>]*>([ABC])</g)]; assert.equal(q.bonne, pts.find((p) => val(Number(p[1])) === n)[2]); }
    if (g === 'avant') { const t = brut(q.enonce), v = nb(t.match(/(avant|après) ([\d ]+) \?/)[2]); assert.equal(nb(q.bonne), /après/.test(t) ? v + pas : v - pas); }
  }
});

test('comparer, encadrer, approximer ; décomposer ; double, moitié, quadruple, quart', () => {
  for (const q of qs('comparer-ranger-encadrer')) {
    const g = genre(q), t = q.enonce.includes('grand">') ? grandTxt(q) : '';
    if (g === 'signe') { const [a, b] = t.split(' … ').map(nb); assert.equal(q.bonne, a < b ? '<' : a > b ? '>' : '='); }
    if (g === 'dizaines' || g === 'centaines') { const k = g === 'dizaines' ? 10 : 100, n = nb(t.match(/< ([\d ]+) </)[1]); assert.equal(nb(q.bonne), t.startsWith('…') ? Math.floor(n / k) * k : Math.floor(n / k) * k + k); }
    if (g === 'proche') { const n = nb(brut(q.enonce).match(/de ([\d ]+) \?/)[1]); assert.equal(nb(q.bonne), Math.round(n / 100) * 100); }
  }
  for (const q of qs('decomposer-nombres-1000')) {
    const g = genre(q); if (g === 'probleme') continue;
    const t = grandTxt(q);
    if (g === 'additive') assert.equal(nb(q.bonne), evaluer(t));
    if (g === 'dizaines') { const [, d, u] = t.match(/(\d+) dizaines et (\d+)/); assert.equal(nb(q.bonne), 10 * d + Number(u)); }
    if (g === 'manque' || g === 'cent' || g === 'mille' || g.startsWith('facteur')) { const [gauche, droite] = t.split(' = '); assert.equal(evaluer(droite.replace('…', q.bonne.replace(/\s/g, ''))), evaluer(gauche), t); }
  }
  for (const q of qs('double-moitie-quadruple-quart')) {
    const g = genre(q), t = brut(q.enonce), f = { double: 2, moitié: 0.5, quadruple: 4, quart: 0.25 };
    if (['double', 'moitie', 'quadruple', 'quart'].includes(g)) { const [, mot, n] = t.match(/(double|moitié|quadruple|quart) de ([\d ]+) \?/); assert.equal(nb(q.bonne), nb(n) * f[mot]); }
    if (g === 'vaut') { const [, r, mot] = t.match(/([\d ]+) vaut (?:le|la) (double|moitié|quadruple|quart)/); assert.equal(nb(q.bonne) * f[mot], nb(r)); }
  }
});

test('multiples et diviseurs ; tables ; division ; calcul mental ; × et : par 10, 100, 20, 4, 8 — recalculés', () => {
  for (const q of qs('multiples-diviseurs')) {
    const g = genre(q), t = brut(q.enonce);
    if (g === 'multiple' || g === 'jetons') { const [, n, k] = t.match(/(\d+) est-il un multiple de (\d+)/); assert.equal(q.bonne, n % k ? 'Non' : 'Oui'); }
    if (g === 'diviseur') { const [, k, n] = t.match(/(\d+) est-il un diviseur de (\d+)/); assert.equal(q.bonne, n % k ? 'Non' : 'Oui'); }
    if (g === 'intrus') { const k = Number(t.match(/multiple de (\d+)/)[1]); assert.deepEqual(q.choix.filter((c) => c % k), [q.bonne]); }
    if (g === 'jetons') assert.equal((q.enonce.match(/class="jt(-r)?"/g) ?? []).length, Number(t.match(/range (\d+) jetons/)[1]));
  }
  for (const id of ['tables-3-4-6', 'division-signe', 'calcul-mental', 'multiplier-diviser-10-100']) for (const q of qs(id)) {
    if (!q.enonce.includes('grand">')) continue;
    const t = grandTxt(q);
    if (t.includes('…')) { const [g, d] = t.split(' = '); assert.equal(evaluer(g.replace('…', q.bonne)), evaluer(d.replace('…', q.bonne)), `${id} : ${t}`); continue; }
    assert.equal(nb(q.bonne), evaluer(t), `${id} : ${t}`);
  }
});

test('suites : la règle vérifiée sur tous les nombres montrés', () => {
  for (const q of qs('suites-nombres')) {
    const g = genre(q); if (g === 'probleme') continue;
    const l = grandTxt(q).split(' ; ').filter((x) => x !== '…'), vals = grandTxt(q).split(' ; ');
    const s = q.s, f = (x) => (s.op === '×' ? x * 2 : s.op === '+' ? x + s.k : x - s.k);
    if (g === 'erreur') { const v = vals.map(nb), mauvais = v.filter((x, i) => i > 0 && i < v.length - 1 && f(v[i - 1]) !== x && f(x) !== v[i + 1]); /* le nombre faux n'est jamais au bout */ assert.deepEqual(mauvais.map(String), [q.bonne.replace(/\s/g, '')]); continue; }
    const complete = vals.map((x) => (x === '…' ? null : nb(x)));
    if (g === 'manque') complete[complete.indexOf(null)] = nb(q.bonne);
    const v = complete.filter((x) => x !== null);
    for (let i = 1; i < v.length; i++) assert.equal(v[i], f(v[i - 1]), grandTxt(q));
    if (g === 'suivant') assert.equal(nb(q.bonne), f(v[v.length - 1]));
    if (g === 'trois') assert.equal(nb(q.bonne), f(f(f(v[v.length - 1]))));
    if (g === 'regle') assert.equal(q.bonne, s.regle);
    assert.ok(l.length >= 3);
  }
});

test('opérations posées, égalités, estimations : recalculées', () => {
  for (const q of qs('additions-soustractions-ecrites')) {
    const g = genre(q), pre = q.enonce.match(/<pre class="pose">([\s\S]*?)<\/pre>/)?.[1];
    if (g === 'add' || g === 'sous') { const [l1, l2] = pre.split('\n'); const a = nb(l1), b = nb(l2.slice(1)); assert.equal(nb(q.bonne), l2.startsWith('+') ? a + b : a - b); }
    if (g === 'cache') { const [l1, l2, , l4] = pre.split('\n'), plus = l2.startsWith('+'), a = nb(l1), r = nb(l4), b = String(plus ? r - a : a - r), vue = l2.slice(1).trim(); assert.equal(b.length, vue.length); assert.equal(q.bonne, b[vue.indexOf('?')]); }
  }
  for (const q of qs('parentheses-egalites-fausses-egalites')) {
    const g = genre(q); if (g === 'probleme') continue;
    const t = grandTxt(q);
    if (g === 'signe') { const [a, b] = t.split(' … ').map(evaluer); assert.equal(q.bonne, a === b ? '=' : '≠'); }
    if (g === 'parentheses') assert.equal(nb(q.bonne), evaluer(t));
    if (g === 'trou' || g === 'equivalence') { const [a, b] = t.split(' = '); assert.equal(evaluer(a.replace('…', q.bonne)), evaluer(b.replace('…', q.bonne))); }
    if (g === 'corriger') { const [a, b] = t.split(' = '), faux = brut(q.enonce).match(/place du (\d+)/)[1]; assert.equal(evaluer(a), evaluer(b.replace(new RegExp(`\\b${faux}\\b`), q.bonne))); assert.notEqual(evaluer(a), evaluer(b)); }
  }
  for (const q of qs('estimer-verifier-resoudre-problemes')) {
    const g = genre(q);
    if (g === 'estimer') { const [a, op, b] = grandTxt(q).split(' '), r = (x) => Math.round(nb(x) / 100) * 100, exact = op === '+' ? nb(a) + nb(b) : nb(a) - nb(b); assert.equal(nb(q.bonne), op === '+' ? r(a) + r(b) : r(a) - r(b)); assert.equal(nb(q.bonne), r(exact), 'le résultat exact doit aussi être le plus près de cette centaine'); }
    if (g === 'verifier') { const [, gauche, res] = brut(q.enonce).match(/^(.+?) = (\d+)\./); const depart = nb(gauche.split(/ [+−:] /)[0]); if (q.attendu !== undefined) { assert.equal(evaluer(q.bonne), depart); assert.equal(q.choix.filter((c) => evaluer(c) === depart).length, 1); } assert.equal(evaluer(gauche), nb(res)); }
  }
});
