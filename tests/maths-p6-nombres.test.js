// Mission Maths · P6 « Nombres et calculs » (10 notions).
// Réponses RECALCULÉES depuis ce que l'enfant voit, et limites du référentiel de 6e primaire : nombres jusqu'aux milliards,
// décimaux jusqu'au millième, produit avec 2 chiffres après la virgule au plus, diviseur jusqu'à 20 et quotient au dixième,
// problèmes à 3 calculs au plus.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { enLettres } from '../js/maths/lettres.js';

const plan = JSON.parse(readFileSync(new URL('../data/maths/plan.json', import.meta.url), 'utf8'));
const IDS = ['grands-nombres-milliards', 'encadrer-centieme-millieme', 'regularites-tables-suites', 'calcul-mental', 'egalites-fausses-egalites', 'additions-soustractions-millieme', 'multiplier-decimaux', 'diviser', 'estimer-calculatrice', 'problemes-plusieurs-etapes'];
const mods = Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, await import(`../js/maths/notions/p6/${id}.js`)])));
function graine(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const txt = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();
const nb = (s) => Number(String(s).replace(/[\s  ]/g, '').replace(',', '.'));
function evaluer(expr) {
  const js = expr.replace(/[  ]/g, ' ').replace(/(\d) (?=\d{3}\b)/g, '$1').replace(/(\d),(\d)/g, '$1.$2').replace(/×/g, '*').replace(/:/g, '/').replace(/−/g, '-');
  assert.match(js, /^[\d\s.+\-*/()]+$/, `calcul inattendu : ${expr}`);
  return Math.round(Function(`return (${js});`)() * 10000) / 10000;
}
const proche = (a, b) => Math.abs(a - b) < 1e-6;
function questions(id, n = 300) { const m = mods[id], r = graine(id.length * 131), out = []; for (let niv = 0; niv < 3; niv++) for (let k = 0; k < n; k++) out.push(m.creerQuestion(niv, new Set(), r)); return out; }
const genre = (q) => q.genre ?? q.type;

test('P6 : les 10 notions « Nombres et calculs » sont prêtes, avec leurs textes et leurs mots', () => {
  const p6 = plan.annees.find((a) => a.id === 'p6');
  assert.deepEqual(p6.domaines[0].notions.filter((n) => n.statut === 'pret').map((n) => n.id), IDS);
  const mots = JSON.parse(readFileSync(new URL('../data/maths/mots.json', import.meta.url), 'utf8'));
  for (const id of IDS) {
    const t = JSON.parse(readFileSync(new URL(`../data/maths/notions/p6-${id}.json`, import.meta.url), 'utf8'));
    assert.equal(t.exemples.length, 2, id); assert.equal(t.pieges.length, 2, id);
    assert.ok(mots[`p6/${id}`]?.mots?.length >= 2, `${id} : les mots de la leçon`);
  }
});

test('nombres en lettres jusqu\'aux milliards (orthographe rectifiée, million et milliard sont des noms)', () => {
  assert.equal(enLettres(4250300000), 'quatre milliards deux-cent-cinquante millions trois-cent-mille');
  assert.equal(enLettres(80000000), 'quatre-vingts millions');
  assert.equal(enLettres(200000000000), 'deux-cents milliards');
  assert.equal(enLettres(1000000000), 'un milliard');
  assert.equal(enLettres(21000001), 'vingt-et-un millions un');
});

test('grands nombres : réponse recalculée', () => {
  const VAL = { unités: 1, mille: 1e3, millions: 1e6, million: 1e6, milliards: 1e9, milliard: 1e9 };
  for (const q of questions('grands-nombres-milliards')) {
    const t = txt(q.enonce);
    if (q.type === 'chiffres') { assert.ok(t.includes(enLettres(q.n)), t); assert.equal(nb(q.bonne), q.n); }
    if (q.type === 'lettres') assert.equal(q.bonne, enLettres(nb(t.split('?')[1])));
    if (q.type === 'valeur') { const n = String(nb(t.match(/Dans ([\d ]+),/)[1])), c = t.match(/chiffre (\d)/)[1], r = n.length - 1 - n.indexOf(c); assert.equal(nb(q.bonne), Number(c) * 10 ** r, t); }
    if (q.type === 'decomposer') { const v = t.split(':')[1].split('+').reduce((s, m) => { const x = m.trim().match(/^([\d ]+?)(?: ([a-z]+))?$/); return s + nb(x[1]) * (x[2] ? VAL[x[2]] : 1); }, 0); assert.equal(nb(q.bonne), v, t); }
    if (q.type === 'comparer') { const v = q.choix.map(nb); assert.equal(nb(q.bonne), t.includes('grand') ? Math.max(...v) : Math.min(...v)); }
    if (q.n) assert.ok(q.n <= 999999999999);
  }
});

test('comparer, ranger, encadrer : réponse recalculée', () => {
  for (const q of questions('encadrer-centieme-millieme')) {
    const t = txt(q.enonce);
    if (q.type === 'comparer') { const [g, d] = t.split('?')[1].split('…').map(nb); assert.equal(q.bonne, g < d ? '<' : g > d ? '>' : '=', t); }
    if (q.type === 'ranger') for (const c of q.choix) { const v = c.split(';').map(nb), bien = v.every((x, i) => i === 0 || (t.includes('petit au plus grand') ? v[i - 1] < x : v[i - 1] > x)); assert.equal(bien, c === q.bonne, `${t} : ${c}`); }
    if (q.type === 'encadrer') {
      const u = t.includes('dixième près') ? 0.1 : t.includes('centième près') ? 0.01 : 0.001, p = t.split(':').at(-1).split('<').map((x) => x.trim());
      const n = nb(p[1]), bas = Math.floor(Math.round(n * 1e4) / Math.round(u * 1e4)) * u;
      assert.ok(proche(nb(q.bonne), p[0] === '…' ? bas : bas + u), t);
    }
    if (q.type === 'intercaler') assert.ok(mods['encadrer-centieme-millieme'].estJuste(q, q.bonne) && !mods['encadrer-centieme-millieme'].estJuste(q, String(q.bas / 1000).replace('.', ',')));
  }
});

test('régularités et suites : réponse recalculée', () => {
  for (const q of questions('regularites-tables-suites')) {
    const t = txt(q.enonce);
    if (q.type === 'table') { const [, n, d] = t.match(/nombre (\d+) .* table de (\d+)/).map(Number); assert.equal(q.bonne, n % d === 0 && n / d <= 10 ? 'Oui' : 'Non', t); }
    if (q.type === 'intrus') { const d = Number(t.match(/table de (\d+)/)[1]); for (const c of q.choix) assert.equal(Number(c) % d !== 0 || Number(c) / d > 10, c === q.bonne, t); }
    if (q.type === 'unites8') assert.equal(Number(q.bonne), (8 * Number(t.match(/8 × (\d+) \?/)[1])) % 10);
    if (q.type === 'suite') { const v = t.split('?')[1].split(';').map((x) => x.trim()).filter((x) => x !== '…').map(nb); const dif = v[1] - v[0], rap = v[1] / v[0], arith = v.every((x, i) => i === 0 || proche(x - v[i - 1], dif)); assert.ok(proche(nb(q.bonne), arith ? v.at(-1) + dif : v.at(-1) * rap), t); }
    if (q.type === 'trou') { const v = t.split('?')[1].split(';').map((x) => x.trim()), i = v.indexOf('…'), w = v.map((x) => (x === '…' ? null : nb(x))), a = w.findIndex((x, j) => x !== null && w[j + 1] !== null && w[j + 1] !== undefined), dif = w[a + 1] - w[a], rap = w[a + 1] / w[a]; const arith = w.every((x, j) => j === 0 || x === null || w[j - 1] === null || proche(x - w[j - 1], dif)); const att = i > 0 ? (arith ? w[i - 1] + dif : w[i - 1] * rap) : null; assert.ok(proche(nb(q.bonne), att), t); }
  }
});

test('calcul mental, égalités, additions, multiplications, divisions : calculs affichés évalués', () => {
  for (const q of questions('calcul-mental')) if (q.type === 'calcul') assert.ok(proche(nb(q.bonne), evaluer(txt(q.enonce).split(':').slice(1).join(':').replace('= …', ''))), txt(q.enonce));
  for (const q of questions('egalites-fausses-egalites')) {
    const t = txt(q.enonce);
    if (q.type === 'vrai') { const [g, d] = t.split('?')[1].split('='); assert.equal(q.bonne, proche(evaluer(g), evaluer(d)) ? 'Vrai' : 'Faux', t); }
    if (q.type === 'signe') { const [g, d] = t.split('?')[1].split('…'); assert.equal(q.bonne, proche(evaluer(g), evaluer(d)) ? '=' : '≠', t); }
    if (q.type === 'parentheses' || q.type === 'ordre') assert.ok(proche(nb(q.bonne), evaluer(t.split(':').slice(1).join(':').replace('= …', ''))), t);
    if (q.type === 'corriger') { const [g, d] = t.split('vraie :')[1].split('='); assert.ok(proche(evaluer(g), evaluer(d.replace('…', q.bonne))), t); }
    if (q.type === 'ou') for (const c of q.choix) assert.equal(proche(evaluer(c), nb(t.match(/donne ([\d ,]+) \?/)[1])), c === q.bonne, t);
    if (q.type === 'proprio') for (const c of q.choix) { const [g, d] = c.split('='); assert.equal(!proche(evaluer(g), evaluer(d)), c === q.bonne, c); }
  }
  for (const q of questions('additions-soustractions-millieme')) {
    const t = txt(q.enonce);
    if (q.type === 'addition' || q.type === 'soustraction' || q.type === 'zeros') { assert.ok(proche(nb(q.bonne), evaluer(t.split(':').slice(1).join(':'))), t); if (q.type === 'addition') assert.ok(q.t.length <= 3); }
    if (q.type === 'compensation') { const e = t.includes('nombres.') ? t.slice(t.indexOf('nombres.') + 8) : t.split(':').slice(1).join(':'); if (e.includes('… −')) { const [g, d] = e.split('='); assert.ok(proche(evaluer(g), evaluer(d.replace('…', q.bonne))), t); } else assert.ok(proche(nb(q.bonne), evaluer(e.replace('= …', ''))), t); }
  }
  for (const q of questions('multiplier-decimaux')) {
    const t = txt(q.enonce);
    if (q.type === 'calcul') { const e = t.split(':').slice(1).join(':'), v = evaluer(e); assert.ok(proche(nb(q.bonne), v), t); assert.ok(Math.round(v * 100) === v * 100 || proche(Math.round(v * 100), v * 100), `${t} : plus de 2 chiffres après la virgule`); }
    if (q.type === 'virgule') for (const c of q.choix) assert.equal(proche(nb(c), evaluer(t.split('Combien fait')[1].replace('?', ''))), c === q.bonne, t);
  }
  for (const q of questions('diviser')) {
    const t = txt(q.enonce);
    if (q.type === 'calcul' || q.type === 'zero' || q.type === 'virgule') {
      const e = (q.type === 'calcul' ? t.split(':').slice(1).join(':') : t.split(/Combien fait/).at(-1).replace('?', '')).trim(), d = Number(e.split(':').at(-1));
      assert.ok(d >= 2 && d <= 20, `${t} : diviseur ${d}`);
      const v = evaluer(e); assert.ok(proche(nb(q.bonne), v), t); assert.ok(proche(Math.round(v * 10), v * 10), `${t} : quotient au-delà du dixième`);
    }
  }
});

test('estimer et problèmes à étapes : estimation la plus proche, 3 calculs au plus', () => {
  for (const q of questions('estimer-calculatrice')) {
    if (q.type !== 'estimer') continue;
    const v = evaluer(txt(q.enonce).split('de').at(-1).replace('?', ''));
    const d = q.choix.map((c) => Math.abs(nb(c) - v)), best = q.choix[d.indexOf(Math.min(...d))];
    assert.equal(best, q.bonne, `${txt(q.enonce)} = ${v}`);
  }
  for (const q of questions('problemes-plusieurs-etapes')) {
    if (q.type === 'probleme') assert.ok(q.etapes.length >= 2 && q.etapes.length <= 3, q.calcul);
    if (q.type === 'calcul') { const vrai = q.choix.filter((c) => proche(evaluer(c), evaluer(q.bonne))); assert.deepEqual(vrai, [q.bonne], txt(q.enonce)); }
    if (q.type === 'inutile') for (const c of q.choix) assert.equal(q.S.etapes.some((e) => e[1].replace(/[  ]/g, ' ').split(/[^\d, ]+/).some((x) => nb(x) === nb(c) && x.trim() !== '')), c !== q.bonne, `${c} : ${txt(q.enonce)}`);
  }
});

test('P6 Nombres : chaque niveau garde ses types (menu « un seul type »)', () => {
  for (const id of IDS) { const g = new Set(questions(id, 60).map(genre)); assert.ok(g.size >= 4, `${id} : ${[...g]}`); }
});
