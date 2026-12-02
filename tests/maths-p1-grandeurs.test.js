// Mission Maths · P1 « Grandeurs et mesures » (6 notions) : réponse RECALCULÉE à partir des dessins
// (longueurs des rubans, plateau qui descend, niveau de l'eau, étalons posés, pièces et billets, sabliers,
// contour ou surface, parts égales) ; limites du référentiel (achats de 2 articles au plus, jusqu'à 20 €).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const plan = JSON.parse(readFileSync(new URL('../data/maths/plan.json', import.meta.url), 'utf8'));
const IDS = plan.annees[0].domaines[1].notions.map((n) => n.id);
const mods = Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, await import(`../js/maths/notions/p1/${id}.js`)])));
function graine(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const txt = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const qs = (id, n = 500) => { const r = graine(id.length * 131), out = []; for (let v = 0; v < 3; v++) for (let k = 0; k < n; k++) out.push(mods[id].creerQuestion(v, new Set(), r)); return out; };
const L = ['A', 'B', 'C'];
const val = (c) => (typeof c === 'object' ? c.v : c);

test('P1 Grandeurs : les 6 notions sont prêtes', () => {
  assert.deepEqual(IDS, ['plus-long-plus-lourd', 'mesurer-etalon', 'durees', 'euro', 'contour-surface', 'moitie-quart']);
  for (const n of plan.annees[0].domaines[1].notions) assert.equal(n.statut, 'pret');
});

test('P1 Grandeurs : nombres jusqu\'à 20 partout', () => {
  for (const id of IDS) for (const q of qs(id, 200)) {
    for (const x of txt(q.enonce).match(/\d+/g) ?? []) assert.ok(Number(x) <= 20, `${id} : ${txt(q.enonce)}`);
    if (/^\d+$/.test(q.bonne)) assert.ok(Number(q.bonne) <= 20, id);
  }
});

test('comparer : le plus long, le plus lourd, le plus plein, lus sur le dessin', () => {
  for (const q of qs('plus-long-plus-lourd')) {
    const h = q.enonce;
    const largeurs = [...h.matchAll(/<rect x="[\d.]+" y="[\d.]+" width="([\d.]+)" height="22"/g)].map((m) => Number(m[1]));
    if (q.type === 'long' || q.type === 'decale') { const v = q.court ? Math.min(...largeurs) : Math.max(...largeurs); assert.equal(largeurs.filter((x) => x === v).length, 1); assert.equal(q.bonne, L[largeurs.indexOf(v)], txt(h)); }
    else if (q.type === 'aussi') assert.equal(q.bonne, largeurs[0] === largeurs[1] ? 'Ils sont aussi longs' : largeurs[0] > largeurs[1] ? 'A est plus long' : 'B est plus long');
    else if (q.type === 'ranger') assert.equal(q.bonne, [0, 1, 2].sort((i, j) => largeurs[i] - largeurs[j]).map((i) => L[i]).join(', '));
    else if (q.type === 'balance') {
      const [, , y1, , y2] = h.match(/class="bal-b"/) ? h.match(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" class="bal-b"/) : [];
      const gauche = Number(y1) > Number(y2) + 0.5, droite = Number(y2) > Number(y1) + 0.5;
      const plusLourd = gauche ? q.choix[0] : droite ? q.choix[1] : null, plusLeger = gauche ? q.choix[1] : droite ? q.choix[0] : null;
      assert.equal(q.bonne, plusLourd === null ? 'Les deux pèsent autant' : q.leger ? plusLeger : plusLourd, txt(h));
    } else if (q.type === 'verres') { const hs = [...h.matchAll(/class="eau"/g)].length && [...h.matchAll(/<rect x="[\d.]+" y="[\d.]+" width="[\d.]+" height="([\d.]+)" class="eau"/g)].map((m) => Number(m[1])); const v = q.moins ? Math.min(...hs) : Math.max(...hs); assert.equal(q.bonne, L[hs.indexOf(v)]); }
  }
});

test('mesurer : on compte les étalons dessinés ; le ruban va avec la réponse', () => {
  const T = { trombone: 34, gomme: 48, crayon: 102 };
  for (const q of qs('mesurer-etalon')) {
    if (q.type !== 'combien' && q.type !== 'environ') continue;
    const h = q.enonce;
    const n = q.e === 'crayon' ? (h.match(/class="et-crayon"/g) ?? []).length : (h.match(new RegExp(`class="et-${q.e}"`, 'g')) ?? []).length / (q.e === 'trombone' ? 2 : 1);
    const ruban = Number(h.match(/<rect x="10" y="6" width="([\d.]+)"/)[1]);
    if (q.type === 'combien') { assert.equal(Number(q.bonne), n); assert.equal(ruban, n * T[q.e]); }
    else assert.equal(q.bonne.startsWith('Un peu plus'), ruban > n * T[q.e], txt(h));
  }
});

test('durées : on compte les sabliers de chacun', () => {
  for (const q of qs('durees')) {
    if (!q.id.startsWith('s-')) continue;
    const [l1, l2] = q.enonce.split('<span class="sabliers"').slice(1).map((x) => (x.split('</span>')[0].match(/<img/g) ?? []).length);
    const plus = l1 > l2 ? q.choix[0] : q.choix[1], moins = l1 > l2 ? q.choix[1] : q.choix[0];
    assert.equal(q.bonne, txt(q.enonce).includes('le moins') ? moins : plus, txt(q.enonce));
  }
});

test('euro : l\'argent dessiné est bien compté ; 2 articles au plus, 20 € au plus', () => {
  const total = (h) => [...h.matchAll(/class="[pb]-t">(\d+) €</g)].reduce((s, m) => s + Number(m[1]), 0);
  for (const q of qs('euro')) {
    if (q.type === 'compter') assert.equal(Number(q.bonne), total(q.enonce));
    if (q.type === 'payer') for (const c of q.choix) assert.equal(total(c.html), Number(c.v));
    assert.ok((q.enonce.match(/class="article"/g) ?? []).length <= 2, 'deux articles au plus');
    for (const m of q.enonce.matchAll(/<b>(\d+) €<\/b>/g)) assert.ok(Number(m[1]) <= 20);
  }
});

test('contour et surface : ce qui est colorié correspond à la réponse', () => {
  const sorte = (h) => (/fig-partiel|clip-path/.test(h) ? 'interieur-partiel' : /stroke-dasharray/.test(h) ? 'bord-partiel' : /fig-contour/.test(h) ? 'contour' : /fig-surface/.test(h) ? 'surface' : 'rien');
  for (const q of qs('contour-surface')) {
    if (q.type === 'quoi') assert.equal(q.bonne, sorte(q.enonce) === 'contour' ? 'Le contour' : 'La surface');
    if (q.type === 'complet') assert.equal(q.bonne, ['contour', 'surface'].includes(sorte(q.enonce)) ? 'Oui' : 'Non');
    if (q.type === 'ou') for (const c of q.choix) assert.equal(sorte(c.html), c.v);
  }
});

test('moitié et quart : parts égales mesurées sur le dessin', () => {
  // Parts d'un dessin : largeurs (rectangles) ou angles (disque).
  const parts = (h) => {
    const r = [...h.matchAll(/<rect x="[\d.]+" y="[\d.]+" width="([\d.]+)" height="([\d.]+)" class="part/g)].map((m) => Number(m[1]) * Number(m[2]));
    if (r.length) return r;
    const a = [...h.matchAll(/<path d="M60 60 L([\d.-]+) ([\d.-]+) A50 50 0 (\d) 1 ([\d.-]+) ([\d.-]+) Z"/g)].map((m) => { const a1 = Math.atan2(m[2] - 60, m[1] - 60), a2 = Math.atan2(m[5] - 60, m[4] - 60); let d = (a2 - a1) * 180 / Math.PI; if (d <= 0) d += 360; return Math.round(d); });
    return a.length ? a : [1];
  };
  const egales = (p) => Math.max(...p) - Math.min(...p) < 1e-6 * Math.max(...p) + 1;
  for (const q of qs('moitie-quart')) {
    if (q.type === 'egales') { const p = parts(q.enonce); assert.equal(p.length, q.k); assert.equal(q.bonne, egales(p) ? 'Oui' : 'Non', `${q.f} ${p}`); }
    if (q.type === 'ou-moitie' || q.type === 'ou-quart') for (const c of q.choix) { const p = parts(c.html); const juste = egales(p) && p.length === (q.type === 'ou-moitie' ? 2 : 4); assert.equal(juste, val(c) === q.bonne, `${q.type} ${c.v} ${p}`); }
    if (q.type === 'nom') assert.equal(q.bonne, parts(q.enonce).length === 2 ? 'une moitié' : 'un quart');
  }
});

test('P1 Grandeurs : jamais deux fois le même énoncé dans une série', () => {
  for (const id of IDS) {
    const r = graine(id.length * 977);
    for (let v = 0; v < 3; v++) for (let k = 0; k < 300; k++) {
      const d = new Set(); d.serie = new Set();
      const e = Array.from({ length: 10 }, () => { const q = mods[id].creerQuestion(v, d, r); return `${q.enonce}|${(q.choix ?? []).map((c) => (typeof c === 'object' ? c.html : c)).join('/')}`; });
      assert.equal(new Set(e).size, 10, `${id} niveau ${v} : ${txt(e.find((x, i) => e.indexOf(x) !== i) ?? '')}`);
    }
  }
});
