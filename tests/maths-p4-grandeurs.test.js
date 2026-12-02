// Mission Maths · P4 « Grandeurs et mesures » (13 notions) : réponses RECALCULÉES à partir de l'énoncé ou du dessin
// (conversions avec une table d'unités indépendante, carreaux et cubes comptés, côtés additionnés, aiguilles lues,
// parts coloriées, tableaux), et vraisemblance (polygones qui existent, dénominateurs du programme).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const plan = JSON.parse(readFileSync(new URL('../data/maths/plan.json', import.meta.url), 'utf8'));
const IDS = plan.annees[3].domaines[1].notions.map((n) => n.id);
const mods = Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, await import(`../js/maths/notions/p4/${id}.js`)])));
function graine(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const txt = (h) => h.replace(/<span class="frac"><span>([^<]+)<\/span><span>([^<]+)<\/span><\/span>/g, '$1/$2').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();
const qs = (id, n = 400) => { const r = graine(id.length * 733), out = []; for (let v = 0; v < 3; v++) for (let k = 0; k < n; k++) out.push(mods[id].creerQuestion(v, new Set(), r)); return out; };
const nb = (s) => Number(String(s).replace(/[\s  ]/g, '').replace(',', '.'));
// Table indépendante : valeur d'une unité en millièmes de l'unité de base (m, l, g).
const VAL = { km: 1e6, hm: 1e5, dam: 1e4, m: 1e3, dm: 100, cm: 10, mm: 1, l: 1e3, dl: 100, cl: 10, ml: 1, kg: 1e6, g: 1e3, mg: 1 };
const versBase = (s) => [...s.matchAll(/([\d\s,]+?)\s*(km|hm|dam|dm|cm|mm|m|dl|cl|ml|l|kg|mg|g)\b/g)].reduce((t, [, n, u]) => t + nb(n) * VAL[u], 0);

test('P4 Grandeurs : les 13 notions sont prêtes', () => {
  assert.equal(IDS.length, 13);
  for (const n of plan.annees[3].domaines[1].notions) assert.equal(n.statut, 'pret');
});

test('conversions : la réponse recalculée avec une table d\'unités indépendante', () => {
  for (const id of ['longueurs-mm-km', 'capacites-masses', 'mesures-decimaux']) for (const q of qs(id)) {
    const t = txt(q.enonce), m = t.match(/:\s*(.+?) = … (km|hm|dam|dm|cm|mm|m|dl|cl|ml|l|kg|mg|g)\b/);
    if (q.saisie && m && q.type !== 'probleme') assert.ok(Math.abs(versBase(m[1]) / VAL[m[2]] - nb(q.bonne)) < 1e-9, `${id} : ${t} → ${q.bonne}`);
    if (q.type === 'comparer') { const [g, d] = t.split('?')[1].split('…'); const a = versBase(g), b = versBase(d); assert.equal(q.bonne, a < b ? '<' : a > b ? '>' : '=', t); }
  }
});

test('aire : les carreaux (et demi-carreaux) comptés dans le dessin', () => {
  for (const q of qs('aire')) {
    if (q.type !== 'compter' && q.type !== 'demis') continue;
    const pleins = (q.enonce.match(/<rect[^>]*class="q-plein"/g) ?? []).length, demis = (q.enonce.match(/class="q-plein q-demi"/g) ?? []).length;
    assert.equal(Number(q.bonne), pleins + demis / 2);
  }
});

test('périmètre : la somme des côtés écrits ; les polygones existent', () => {
  for (const q of qs('perimetre-polygone')) {
    const cotes = [...q.enonce.matchAll(/class="cote" text-anchor="middle">([^<]+)</g)].map((m) => m[1]);
    if (q.type === 'somme') assert.equal(Number(q.bonne), cotes.reduce((s, c) => s + parseFloat(c), 0));
    if (q.type === 'manque') { const p = Number(txt(q.enonce).match(/est de (\d+) cm/)[1]); assert.equal(Number(q.bonne), p - cotes.filter((c) => c !== '?').reduce((s, c) => s + parseFloat(c), 0)); }
    if (q.type === 'unites') assert.equal(Number(q.bonne), cotes.reduce((s, c) => s + versBase(c) / 10, 0));
    if (['somme', 'manque', 'unites'].includes(q.type)) { const v = q.c ?? q.cm; assert.ok(Math.max(...v) < v.reduce((a, b) => a + b, 0) - Math.max(...v), `polygone impossible : ${v}`); }
  }
});

test('aire du rectangle, volume : recalculés', () => {
  for (const q of qs('aire-rectangle-carre')) {
    const t = txt(q.enonce);
    if (q.type === 'formule') { const [, L, l] = t.match(/de (\d+) \w+ sur (\d+)/); assert.equal(Number(q.bonne), L * l); }
    if (q.type === 'carre') { const [, c] = t.match(/carré de (\d+)/); assert.equal(Number(q.bonne), c * c); }
    if (q.type === 'cote') { const [, a, L] = t.match(/aire de (\d+) cm²\s*\.\s*Sa longueur mesure (\d+)/); assert.equal(Number(q.bonne) * L, Number(a)); }
    if (q.type === 'meme') for (const c of q.choix) { const [x, y] = c.match(/\d+/g).map(Number); assert.equal(x * y === q.a, c === q.bonne, c); }
  }
  for (const q of qs('volume')) if (['boite', 'tour', 'escalier'].includes(q.type)) assert.equal(Number(q.bonne), (q.enonce.match(/class="cu-f"/g) ?? []).length, txt(q.enonce));
});

test('heure : l\'heure lue sur les aiguilles ; durées dans la même heure', () => {
  for (const q of qs('heure-seconde')) {
    if (q.type === 'lire') {
      const ang = (cls) => { const m = q.enonce.match(new RegExp(`x2="([\\d.-]+)" y2="([\\d.-]+)" class="${cls}"`)); return ((Math.atan2(m[2] - 70, m[1] - 70) * 180) / Math.PI + 90 + 360) % 360; };
      const mn = Math.round(ang('h-m') / 6) % 60, hr = Math.floor((ang('h-h') + 0.5) / 30) % 12 || 12;
      assert.equal(q.bonne, `${hr} h ${String(mn).padStart(2, '0')}`);
    }
    if (q.type === 'arrivee' || q.type === 'depart' || q.type === 'duree') { const hs = [...txt(q.enonce).matchAll(/(\d+) h (\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]); for (const [h] of hs) assert.equal(h, hs[0][0], 'même heure'); }
  }
});

test('fractions : parts coloriées comptées ; dénominateurs du programme', () => {
  const PERMIS = [2, 3, 4, 5, 6, 8, 10, 12, 20, 100, 1000];
  for (const q of qs('fractions')) {
    if (q.type === 'lire') { const on = (q.enonce.match(/class="fr-p on"/g) ?? []).length, tout = (q.enonce.match(/class="fr-p/g) ?? []).length; assert.equal(q.bonne, `${on}/${tout}`); }
    for (const m of txt(q.enonce).matchAll(/(\d+)\/(\d+)/g)) assert.ok(PERMIS.includes(Number(m[2])), `${txt(q.enonce)} : dénominateur ${m[2]}`);
  }
  for (const q of qs('additionner-fractions-multiplier-nombre')) {
    const t = txt(q.enonce);
    const s = t.match(/(\d+)\/(\d+) \+ (\d+)\/(\d+)/), p = t.match(/(\d+) × (\d+)\/(\d+)/);
    if (q.type === 'somme') assert.ok(mods['additionner-fractions-multiplier-nombre'].estJuste(q, `${Number(s[1]) + Number(s[3])}/${s[2]}`));
    if (q.type === 'produit') assert.ok(mods['additionner-fractions-multiplier-nombre'].estJuste(q, `${p[1] * p[2]}/${p[3]}`));
    if (q.type !== 'simplifier' && q.type !== 'probleme') assert.ok(!mods['additionner-fractions-multiplier-nombre'].estJuste(q, '1/1000'));
  }
});

test('proportionnalité : le tableau est bien lu', () => {
  for (const q of qs('tableaux-proportionnalite')) {
    if (q.type !== 'tableau' && q.type !== 'multi' && q.type !== 'propo') continue;
    const lignes = [...q.enonce.matchAll(/<tr><th>[^<]*<\/th>((?:<td>[^<]*<\/td>)+)<\/tr>/g)].map((m) => [...m[1].matchAll(/<td>([^<]*)<\/td>/g)].map((x) => x[1]));
    const [h, b] = lignes, u = Number(b[0]) / Number(h[0]);
    if (q.type === 'tableau') assert.equal(Number(q.bonne), Number(h[b.indexOf('?')]) * u);
    if (q.type === 'multi') assert.equal(Number(q.bonne), u);
    if (q.type === 'propo') assert.equal(q.bonne, h.every((x, i) => Number(b[i]) === Number(x) * u) ? 'Oui' : 'Non');
  }
});

test('P4 Grandeurs : jamais deux fois le même énoncé dans une série', () => {
  for (const id of IDS) {
    const r = graine(id.length * 977);
    for (let v = 0; v < 3; v++) for (let k = 0; k < 150; k++) {
      const d = new Set(); d.serie = new Set();
      const e = Array.from({ length: 10 }, () => { const q = mods[id].creerQuestion(v, d, r); return `${q.enonce}|${(q.choix ?? []).map((c) => (typeof c === 'object' ? c.html : c)).join('/')}`; });
      assert.equal(new Set(e).size, 10, `${id} niveau ${v} : ${txt(e.find((x, i) => e.indexOf(x) !== i) ?? '')}`);
    }
  }
});

test('P4 Grandeurs : textes sans accord raté, sans trou, sans « 0 kg 964 g », réponses booléennes', () => {
  for (const id of IDS) for (const q of qs(id, 250)) {
    const t = txt(`${q.enonce} ${mods[id].explication(q)} ${mods[id].bravo(q)}`);
    assert.doesNotMatch(t, /(^|[^\d,])1 (parts|minutes|rangées|quarts|tiers coloriés|coloriées|carreaux)\b/, `${id} : ${t}`);
    assert.doesNotMatch(t, /(^|[^\d,])0 (km|m|l|kg) \d/, `${id} : ${t}`);
    assert.doesNotMatch(t, / à {1,2}(et|\.)| = 1\/1|\/1\b|coût/, `${id} : ${t}`);
    assert.equal(typeof mods[id].estJuste(q, 'xyz'), 'boolean', id);
  }
});

test('P4 Grandeurs : unités tapées par l\'enfant', async () => {
  const g = await import('../js/maths/notions/p4/grandeurs.js');
  assert.ok(g.egalEn('3,5 m', 3500, 'm') && g.egalEn('3,5', 3500, 'm') && !g.egalEn('3,5 cm', 3500, 'm') && !g.egalEn('300 mm', 3000, 'cm'));
  assert.ok(g.egalEuros('9 € 25', 925) && g.egalEuros('9,25 €', 925) && g.egalEuros('9 euros 25', 925) && !g.egalEuros('9 € 5', 925));
  assert.ok(mods.aire.estJuste({ bonne: '12' }, '12 cm2') && mods['aire-rectangle-carre'].estJuste({ bonne: '12' }, '12 cm²'));
  const h = mods['heure-seconde'];
  assert.ok(h.estJuste({ bonne: '2', sorte: 'vers-min', m: 2, s: 45 }, '2 min 45 s') && h.estJuste({ bonne: '2', sorte: 'vers-min', m: 2, s: 45 }, '2'));
  assert.ok(!h.estJuste({ bonne: '12 h 30', analog: true }, '24 h 30') && h.estJuste({ bonne: '3 h 30', analog: true }, '15 h 30'));
  assert.ok(mods['annees-decennies-siecles'].estJuste({ type: 'siecle', bonne: '18' }, 'XVIIIe'));
  assert.ok(mods['additionner-fractions-multiplier-nombre'].estJuste({ type: 'probleme', n: 4, d: 4 }, '1 m'));
});
