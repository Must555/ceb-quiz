// Mission Maths · P6 « Grandeurs et mesures » (13 notions).
// Réponses RECALCULÉES depuis les mesures de la question, et limites du référentiel de 6e primaire : mesures agraires,
// volumes (m³ à mm³), durées de plus d'une heure, aires du triangle, du losange et du trapèze, volume du pavé, pourcentages,
// fractions (addition, × entier, fraction d'une quantité), échelles 1/50 à 1/250 000, proportionnalité.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { U6, nombreEn6, egalEn6, lireFraction, pgcd } from '../js/maths/notions/p6/grandeurs6.js';

const lire = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const plan = lire('../data/maths/plan.json');
const IDS = ['are-hectare-centiare', 'volumes', 'toutes-conversions', 'durees-plus-heure', 'aire-triangle', 'aire-losange-trapeze', 'volume-cube-pave', 'meme-perimetre-aires-differentes', 'calculer-pourcentage', 'fractions-equivalentes', 'calculer-fractions', 'echelles-distances-carte', 'proportionnalite'];
const mods = Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, await import(`../js/maths/notions/p6/${id}.js`)])));
function graine(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const nb = (s) => Number(String(s).replace(/[\s  ]/g, '').replace(',', '.'));
const proche = (a, b) => Math.abs(a - b) < 1e-6;
function questions(id, n = 300) { const m = mods[id], r = graine(id.length * 131), out = []; for (let niv = 0; niv < 3; niv++) for (let k = 0; k < n; k++) out.push(m.creerQuestion(niv, new Set(), r)); return out; }
const genre = (q) => q.genre ?? q.type;
const sp = (t) => String(t).replace(/[\s\u00a0\u202f]/g, ' ');
const decimales = (s) => (String(s).split(',')[1] ?? '').length;

test('P6 : les 13 notions « Grandeurs et mesures » sont prêtes, avec textes, mots, manipulation et libellés', async () => {
  const p6 = plan.annees.find((a) => a.id === 'p6');
  assert.deepEqual(p6.domaines[1].notions.filter((n) => n.statut === 'pret').map((n) => n.id), IDS);
  const mots = lire('../data/maths/mots.json'), libelles = lire('../data/maths/types-exercices.json');
  for (const id of IDS) {
    const t = lire(`../data/maths/notions/p6-${id}.json`);
    assert.equal(t.exemples.length, 2, id); assert.equal(t.pieges.length, 2, id);
    assert.ok(mots[`p6/${id}`]?.mots?.length >= 2, `${id} : les mots de la leçon`);
    const manip = t.decouvrir.manip;
    assert.ok(existsSync(new URL(`../js/maths/manips/${manip}.js`, import.meta.url)), `${id} : manipulation ${manip}`);
    assert.equal(typeof (await import(`../js/maths/manips/${manip}.js`)).monter, 'function', manip);
    for (const q of questions(id, 120)) assert.ok(libelles[`p6/${id}`]?.[genre(q)], `${id} : libellé du type ${genre(q)}`);
  }
});

test('unités : abaque des longueurs, aires (dont ha, a, ca) et volumes', () => {
  assert.equal(U6.aire.ha, U6.aire['hm²']); assert.equal(U6.aire.a, U6.aire['dam²']); assert.equal(U6.aire.ca, U6.aire['m²']);
  assert.equal(sp(nombreEn6(10 ** U6.aire.ha, 'm²')), '10 000');
  assert.equal(sp(nombreEn6(10 ** U6.volume['m³'], 'dm³')), '1 000');
  assert.equal(nombreEn6(2350 * 10 ** U6.aire.a, 'ha'), '23,5');
  assert.ok(egalEn6('4,5 a', 450 * 10 ** U6.aire['m²'], 'a'));
  assert.ok(!egalEn6('450 m²', 450 * 10 ** U6.aire['m²'], 'a'), 'une autre unité tapée est refusée');
});

test('conversions : la réponse est la mesure exprimée dans l\'unité demandée, au millième au plus', () => {
  for (const id of ['are-hectare-centiare', 'volumes', 'toutes-conversions']) for (const q of questions(id)) {
    if (q.type !== 'convertir') continue;
    assert.equal(q.bonne, nombreEn6(q.v, q.u2), `${id} : ${q.id}`);
    assert.ok(decimales(q.bonne) <= 3, `${id} : ${q.bonne}`);
    assert.ok(nb(q.bonne) <= 999999999999, q.bonne);
  }
});

test('aires : triangle (b × h) : 2, losange (D × d) : 2, trapèze ((B + b) × h) : 2', () => {
  for (const q of questions('aire-triangle')) {
    if (['formule', 'moitie', 'rectangle', 'hauteur'].includes(q.type)) { assert.ok(proche(q.aire, (q.b * q.h) / 2), q.id); assert.ok(proche(nb(q.bonne), q.aire), q.id); }
    if (q.type === 'manquant') assert.ok(proche((q.b * nb(q.bonne)) / 2, q.aire) || proche((nb(q.bonne) * q.h) / 2, q.aire), q.id);
  }
  for (const q of questions('aire-losange-trapeze')) {
    if (q.type === 'losange' || q.type === 'rectangle') assert.ok(proche(nb(q.bonne), (q.D * q.d) / 2), q.id);
    if (q.type === 'trapeze' || q.type === 'piege') assert.ok(proche(nb(q.bonne), ((q.B + q.b) * q.h) / 2), q.id);
  }
});

test('volumes : pavé L × l × h, cube c × c × c, 1 dm³ = 1 l', () => {
  for (const q of questions('volume-cube-pave')) {
    if (['pave', 'litres'].includes(q.type)) assert.equal(nb(q.bonne), q.L * q.l * q.h, q.id);
    if (q.type === 'cube') assert.equal(nb(q.bonne), q.c ** 3, q.id);
    if (q.type === 'manquant') assert.equal(q.L * q.l * nb(q.bonne), q.V, q.id);
  }
});

test('pourcentages : p % de n = n × p : 100 ; prix à payer = prix − remise', () => {
  for (const q of questions('calculer-pourcentage')) {
    if (q.type === 'quantite' || q.type === 'remise') assert.ok(proche(nb(q.bonne), (q.n * q.p) / 100), q.id);
    if (q.type === 'payer') assert.ok(proche(nb(q.bonne), q.n - (q.n * q.p) / 100), q.id);
    if (q.type === 'decimal') assert.ok(proche(nb(q.bonne), q.p / 100), q.id);
  }
});

test('échelles : distance réelle = distance sur la carte × dénominateur ; plan = réel : dénominateur', () => {
  for (const q of questions('echelles-distances-carte')) {
    const div = q.E < 1000 ? 100 : 100000; // cm → m pour les plans, cm → km pour les cartes
    if (q.type === 'reel') assert.ok(proche(nb(q.bonne), (q.c * q.E) / div), q.id);
    if (q.type === 'plan' || q.type === 'carte') assert.ok(proche(nb(q.bonne), (q.r * div) / q.E), q.id);
    if (q.type === 'lineaire') assert.ok(proche(nb(q.bonne), (q.t * q.rk) / q.n), q.id);
    if (q.saisie) assert.ok(decimales(q.bonne) <= 1, q.bonne);
  }
});

test('proportionnalité : tableaux recalculés ; rapport en fraction ; graphe fléché multiplicatif', () => {
  for (const q of questions('proportionnalite')) {
    const f = q.argent ? 100 : 1;
    if (q.type === 'multiple' || q.type === 'parUn') assert.ok(proche(nb(q.bonne) * f, q.b * q.un), q.id);
    if (q.type === 'somme') assert.ok(proche(nb(q.bonne) * f, (q.a + q.b) * q.un), q.id);
    if (q.type === 'rapport') assert.deepEqual(lireFraction(q.bonne), [q.n, q.d]);
    if (q.type === 'fleche') assert.equal(q.bonne, `× ${q.k}`);
  }
});

test('fractions : résultats irréductibles quand on demande de simplifier', () => {
  for (const q of questions('fractions-equivalentes')) if (q.type === 'simplifier') { const f = lireFraction(q.bonne); assert.ok(f && pgcd(f[0], f[1]) === 1, q.id); }
});

test('relecture : pas de « 1/1 », pas de point décimal, millièmes au plus, durée « 1 h 75 » refusée, côté penché réel', () => {
  const sans = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ');
  for (const id of IDS) for (const q of questions(id, 150)) {
    const m = mods[id], ex = sans(`${q.enonce} ${m.explication(q)} ${(q.etapes ?? []).join(' ')} ${q.phrase ?? ''}`);
    assert.doesNotMatch(String(q.bonne), /\/1$/, `${id} : ${q.bonne}`);
    assert.doesNotMatch(ex, /\d\.\d/, `${id} : point décimal : ${ex}`);
    for (const x of ex.match(/\d,\d+/g) ?? []) assert.ok(x.split(',')[1].length <= 3, `${id} : ${x}`);
    if (id === 'calculer-fractions' && !String(q.bonne).includes('/') && q.saisie && q.type !== 'probleme') assert.ok(m.estJuste(q, q.bonne), q.id);
    if (id === 'durees-plus-heure' && q.saisie && q.d && q.d % 60 < 45) assert.ok(!m.estJuste(q, `${Math.floor(q.d / 60) - 1} h ${(q.d % 60) + 60}`), `${q.id} : minutes ≥ 60 acceptées`);
    if (id === 'aire-triangle' && q.type === 'hauteur') assert.ok(q.c > q.h, q.id);
  }
});
