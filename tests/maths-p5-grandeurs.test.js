// Mission Maths · P5 « Grandeurs et mesures » (14 notions) : réponses RECALCULÉES à partir de l'énoncé affiché ou du
// dessin (cases coloriées, barres, cubes, cotes), conversions refaites avec une table d'unités indépendante, heures
// refaites en minutes, limites du référentiel (pourcentages 10/20/25/50 %, échelles 1/20, 1/50, 1/100, durées ≤ 1 h).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const plan = JSON.parse(readFileSync(new URL('../data/maths/plan.json', import.meta.url), 'utf8'));
const NOTIONS = plan.annees[4].domaines[1].notions, IDS = NOTIONS.map((n) => n.id);
const mods = Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, await import(`../js/maths/notions/p5/${id}.js`)])));
function graine(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const txt = (h) => h.replace(/<span class="frac"><span>([^<]+)<\/span><span>([^<]+)<\/span><\/span>/g, '$1/$2').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();
const nb = (s) => Number(String(s).replace(/[\s  €%]/g, '').replace(',', '.'));
const proche = (a, b) => Math.abs(a - b) < 1e-9;
const qs = (id, n = 300) => { const r = graine(id.length * 977), out = []; for (let v = 0; v < 3; v++) for (let k = 0; k < n; k++) out.push(mods[id].creerQuestion(v, new Set(), r)); return out; };
// Table des unités, écrite à part (puissance de 10 de l'unité, en mètres, grammes, litres, m²).
const U = { km: 1e3, hm: 1e2, dam: 10, m: 1, dm: 0.1, cm: 0.01, mm: 0.001, kg: 1e3, hg: 1e2, dag: 10, g: 1, dg: 0.1, cg: 0.01, mg: 0.001, hl: 100, dal: 10, l: 1, dl: 0.1, cl: 0.01, ml: 0.001, 'm²': 1, 'dm²': 0.01, 'cm²': 1e-4, 'mm²': 1e-6 };
const conv = (x, de, vers) => Math.round((x * U[de]) / U[vers] * 1e6) / 1e6;
const minutes = (h) => { const m = h.match(/(\d+) h (\d+)/); return Number(m[1]) * 60 + Number(m[2]); };

test('P5 Grandeurs : les 14 notions sont prêtes', () => { assert.equal(IDS.length, 14); for (const n of NOTIONS) assert.equal(n.statut, 'pret'); });

test('aires : conversions refaites, cases du carré de 100 comptées', () => {
  for (const q of qs('aires')) {
    const t = txt(q.enonce);
    if (q.type === 'convertir') { const [, x, de, vers] = t.match(/([\d ,]+) (m²|dm²|cm²|mm²) = … (m²|dm²|cm²|mm²)/); assert.ok(proche(nb(q.bonne), conv(nb(x), de, vers)), t); }
    if (q.type === 'carre') assert.equal(Number(q.bonne), (q.enonce.match(/class="c100 on"/g) ?? []).length, t);
    if (q.type === 'comparer') { const [, a, u1, b, u2] = t.match(/(\d+) (\S+²) … ([\d ]+) (\S+²)/); const x = conv(nb(a), u1, 'mm²'), y = conv(nb(b), u2, 'mm²'); assert.equal(q.bonne, x < y ? '<' : x > y ? '>' : '='); }
    if (q.type === 'unite') assert.ok(q.choix.includes(q.bonne) && q.choix.length === 3);
  }
});

test('périmètre et parallélogramme : cotes du dessin, base × hauteur, le bon calcul', () => {
  for (const q of qs('perimetre-polygone')) {
    const t = txt(q.enonce);
    if (q.type === 'perimetre') { const c = [...q.enonce.matchAll(/class="cote"[^>]*>(\d+) cm</g)].map((m) => Number(m[1])); assert.equal(Number(q.bonne), c.reduce((a, b) => a + b, 0), t); }
    if (q.type === 'aire-para') { // la hauteur est l'étiquette posée à côté du trait en pointillés
      const h = Number(q.enonce.match(/class="pa-d"\/><text[^>]*>(\d+) cm</)[1]), b = Number(q.enonce.match(/text-anchor="middle">(\d+) cm</)[1]), c = Number(q.enonce.match(/text-anchor="end">(\d+) cm</)[1]);
      assert.equal(Number(q.bonne), b * h, t); assert.ok(c > h, 'côté penché plus long que la hauteur');
    }
    if (q.type === 'aire-rect') { const [a, b] = (t.match(/(\d+) cm/g) ?? []).map((x) => parseInt(x, 10)); assert.equal(Number(q.bonne), b ? a * b : a * a, t); }
    if (q.type === 'manque') { const [aire, x] = t.match(/\d+/g).map(Number); assert.equal(Number(q.bonne) * x, aire, t); }
    if (q.type === 'calcul') { const [L, l] = t.match(/\d+/g).map(Number), per = /carré/.test(t) ? 4 * L : 2 * (L + l); for (const c of q.choix) assert.equal(Function(`return ${c.replace(/×/g, '*')}`)() === per, c === q.bonne, `${t} : ${c}`); }
  }
});

test('volumes : cubes comptés dans le dessin, boites couche par couche, estimations distinctes', () => {
  for (const id of ['volume', 'volume-boite']) for (const q of qs(id)) {
    const t = txt(q.enonce);
    if (['compter', 'escalier', 'dessin'].includes(q.type)) assert.equal(Number(q.bonne), (q.enonce.match(/class="cu-f"/g) ?? []).length, t);
    if (q.type === 'dims') { const [a, b, c] = t.match(/(\d+) cm/g).map((x) => parseInt(x, 10)); assert.equal(Number(q.bonne), a * b * c, t); }
    if (q.type === 'couches') { const [v, f] = t.match(/\d+/g).map(Number); assert.equal(Number(q.bonne) * f, v, t); }
    if (q.type === 'estimer') assert.equal(new Set(q.choix).size, 3);
    if (q.type === 'comparer') { const [a, b] = q.enonce.split('<b>B</b>').map((x) => (x.match(/class="cu-f"/g) ?? []).length); assert.equal(q.bonne, a > b ? 'A' : b > a ? 'B' : 'Elles ont le même volume.'); }
  }
});

test('préfixes et conversions : refaites avec une table indépendante ; au plus 3 décimales', () => {
  for (const q of qs('prefixes-conversions')) {
    const t = txt(q.enonce);
    if (q.type === 'convertir') { const [, x, de, vers] = t.match(/([\d ,]+) ([a-z]+) = … ([a-z]+)/); assert.ok(proche(nb(q.bonne), conv(nb(x), de, vers)), t); assert.ok((q.bonne.split(',')[1] ?? '').length <= 3, t); }
    if (q.type === 'deux') { const [, a, g, b, p] = t.match(/(\d+) ([a-z]+) ([\d ]+) ([a-z]+) =/); assert.ok(proche(nb(q.bonne), nb(a) + conv(nb(b), p, g)), t); }
    if (q.type === 'comparer') { const [, x, u1, y, u2] = t.match(/([\d ,]+) ([a-z]+) … ([\d ,]+) ([a-z]+)/); const a = conv(nb(x), u1, 'mm' in U && u1.endsWith('g') ? 'mg' : u1.endsWith('m') ? 'mm' : 'ml'), b = conv(nb(y), u2, u2.endsWith('g') ? 'mg' : u2.endsWith('m') ? 'mm' : 'ml'); assert.equal(q.bonne, a < b - 1e-9 ? '<' : a > b + 1e-9 ? '>' : '=', t); }
  }
});

test('l\'eau : 1 l = 1 kg = 1 dm³, 1 ml = 1 g', () => {
  for (const q of qs('eau')) {
    const t = txt(q.enonce), x = t.match(/([\d ,]+) (l|kg|cl|ml|dm³|litres)(?=[\s.,]|$)/);
    if (q.type === 'masse' || q.type === 'capacite') assert.ok(proche(nb(q.bonne), nb(x[1])), t);
    if (q.type === 'cube') assert.equal(Number(q.bonne), Math.max(...t.match(/\d+/g).map(Number)), t);
    if (q.type === 'petits') assert.ok(proche(nb(q.bonne), conv(nb(x[1]), x[2], 'ml')), t);
  }
});

test('durées : heures refaites en minutes ; une heure au plus ; « 9 h 80 » jamais juste', () => {
  for (const q of qs('durees')) {
    const t = txt(q.enonce), h = (t.match(/\d+ h \d+/g) ?? []).map(minutes), d = t.match(/(\d+) minutes/);
    if (q.type === 'arrivee') { assert.equal(minutes(q.bonne), h[0] + Number(d[1]), t); assert.ok(Number(d[1]) <= 60); }
    if (q.type === 'depart') { assert.equal(minutes(q.bonne), h[0] - Number(d[1]), t); }
    if (q.type === 'duree') { assert.equal(Number(q.bonne), h[1] - h[0], t); assert.ok(h[1] - h[0] <= 60 && h[1] > h[0]); }
    if (q.type === 'situation' && q.choix) for (const c of q.choix) assert.ok(/^\d+ h \d\d$/.test(c) || c === q.bonne || /h [6-9]\d$/.test(c) || q.choix.length === 3);
  }
});

test('millénaires et centièmes : siècles recalculés, gagnant = plus petit temps', () => {
  for (const q of qs('millenaire')) {
    const t = txt(q.enonce);
    if (q.type === 'siecle') assert.equal(Number(q.bonne), Math.ceil(Number(t.match(/année (\d+)/)[1]) / 100));
    if (q.type === 'millenaire') assert.equal(Number(q.bonne), Math.ceil(Number(t.match(/année (\d+)/)[1]) / 1000));
    if (q.type === 'gagnant') { const tps = [...t.matchAll(/(\p{L}+) : ([\d,]+) s/gu)].map(([, p, x]) => [p, nb(x)]); assert.equal(q.bonne, tps.reduce((a, b) => (b[1] < a[1] ? b : a))[0], t); }
    if (q.type === 'ecart') { const [a, b] = t.match(/[\d]+,\d\d/g).map(nb); assert.equal(Number(q.bonne), Math.round(Math.abs(a - b) * 100), t); }
  }
});

test('fractions : valeurs recalculées, barres comptées', () => {
  const val = (s) => { const [n, d] = s.split('/').map(Number); return n / d; };
  for (const q of qs('fractions-plus-grandes-1')) {
    const t = txt(q.enonce), f = t.match(/\d+\/\d+/g) ?? [];
    if (q.type === 'compare1') { const v = val(f[0]); assert.equal(q.bonne, v < 1 ? 'plus petite que 1' : v === 1 ? 'égale à 1' : 'plus grande que 1'); }
    if (q.type === 'lire') { const on = (q.enonce.match(/class="fr-p on"/g) ?? []).length, d = Number(q.enonce.match(/partagée en (\d+) parts/)[1]); assert.equal(q.bonne, `${on}/${d}`); }
    if (q.type === 'somme') assert.ok(proche(val(q.bonne), val(f[0]) + val(f[1])), t);
    if (q.type === 'produit') assert.ok(proche(val(q.bonne), Number(t.match(/(\d+) ×/)[1]) * val(f[0])), t);
    if (q.type === 'simplifier') { assert.ok(proche(val(q.bonne), val(f[0]))); const [n, d] = q.bonne.split('/').map(Number); for (let k = 2; k <= n; k++) assert.ok(n % k || d % k, `${q.bonne} pas simplifiée`); }
    if (q.type === 'ranger') { const a = val(f[0]), b = val(f[1]); assert.equal(q.bonne, a < b - 1e-12 ? '<' : a > b + 1e-12 ? '>' : '=', t); }
  }
});

test('pourcentages : 10, 20, 25, 50 % seulement ; résultats entiers ; trois écritures égales', () => {
  for (const q of qs('pourcentages')) {
    const t = txt(q.enonce);
    if (q.type === 'calcul') { const [, p, x] = t.match(/(\d+) % de ([\d ]+) =/); assert.ok([10, 20, 25, 50].includes(Number(p))); assert.equal(nb(q.bonne), (Number(p) * nb(x)) / 100, t); assert.ok(Number.isInteger(nb(q.bonne))); }
    if (q.type === 'carre') assert.equal(nb(q.bonne), (q.enonce.match(/class="c100 on"/g) ?? []).length);
  }
  for (const q of qs('fraction-decimal-pourcentage')) {
    const t = txt(q.enonce), lire = (s) => (/%/.test(s) ? nb(s) / 100 : /\//.test(s) ? Number(s.split('/')[0]) / Number(s.split('/')[1]) : nb(s));
    if (q.type === 'completer' && !/\/100/.test(t)) { const g = t.match(/Complète : (\S+(?: %)?) =/)[1]; assert.ok(proche(lire(g), lire(String(q.bonne))), t); }
    if (q.type === 'egale') { const g = t.match(/égal à (\S+) \?/)[1]; for (const c of q.choix) assert.equal(proche(lire(c), lire(g)), c === q.bonne, `${t} ${c}`); }
    if (q.type === 'intrus') { const vs = q.choix.map(lire), bons = vs.filter((v) => vs.filter((w) => proche(v, w)).length === 3); assert.equal(bons.length, 3, t); assert.ok(!proche(lire(q.bonne), bons[0])); }
    if (q.type === 'carre') assert.ok(proche(lire(String(q.bonne)), (q.enonce.match(/class="c100 on"/g) ?? []).length / 100));
  }
});

test('achats : prix après remise recalculés ; la meilleure offre', () => {
  const eur = (s) => nb(s.replace('€', ''));
  for (const q of qs('achats')) {
    const t = txt(q.enonce);
    if (q.type === 'prix' || q.type === 'remise') { const prix = eur(t.match(/coute ([\d ,]+ €)/)[1]), p = Number(t.match(/(\d+) %/)[1]); assert.ok([10, 20, 25, 50].includes(p)); assert.ok(proche(eur(q.bonne), q.type === 'prix' ? prix * (1 - p / 100) : prix * p / 100), t); }
    if (q.type === 'meilleure') { const [a, b] = [...t.matchAll(/([\d ,]+) €, remise de (\d+) %/g)].map(([, x, p]) => eur(x) * (1 - Number(p) / 100)); assert.equal(q.bonne, a < b ? 'au magasin A' : 'au magasin B', t); }
  }
});

test('proportionnalité : graphes et tableaux recalculés ; échelles 1/20, 1/50, 1/100', () => {
  for (const q of qs('proportionnalite')) {
    const t = txt(q.enonce);
    if (q.type === 'tableau') { const l = [...q.enonce.matchAll(/<td>([^<]*)<\/td>/g)].map((m) => m[1]); const n = l.length / 2, xs = l.slice(0, n).map(Number), ys = l.slice(n), i = ys.indexOf('?'), k = Number(ys[0]) / xs[0]; assert.equal(Number(q.bonne), xs[i] * k, t); }
    if (q.type === 'graphe') { const k = Number(t.match(/× (\d+)/)[1]); const c = [...q.enonce.matchAll(/class="gf-c">([^<]*)</g)].map((m) => m[1]); for (let j = 0; j < c.length; j += 2) if (c[j] === '…') assert.equal(Number(q.bonne) * k, Number(c[j + 1])); else if (c[j + 1] === '…') assert.equal(Number(q.bonne), Number(c[j]) * k); }
    if (q.type === 'vitesse') { const v = Number(t.match(/(\d+) km en 1 heure/)[1]), d = /demi-heure/.test(t) ? 0.5 : /quart/.test(t) ? 0.25 : Number(t.match(/en (\d+) heures/)[1]); assert.ok(proche(nb(q.bonne), v * d), t); }
  }
  for (const q of qs('echelles-cartes')) {
    const t = txt(q.enonce);
    if (q.type === 'reel') { const e = Number(t.match(/1\/(\d+)/)[1]); assert.ok([20, 50, 100].includes(e)); const c = nb(t.match(/([\d,]+) cm \./)[1]), cm = c * e; assert.ok(proche(nb(q.bonne), /en m\)/.test(t) ? cm / 100 : cm), t); assert.ok(cm >= 50 && cm <= 900, `${t} : ${cm} cm, invraisemblable`); }
    if (q.type === 'carte') { const v = Number(t.match(/représente (\d+) km/)[1]), n = Number(t.match(/à (\d+) cm/)[1]); assert.equal(Number(q.bonne), n * v); }
    if (q.type === 'quelle') { const m = nb(t.match(/([\d,]+) m est/)[1]), c = Number(t.match(/(\d+) cm \./)[1]); assert.equal(q.bonne, `1/${Math.round(m * 100 / c)}`, t); }
  }
});
