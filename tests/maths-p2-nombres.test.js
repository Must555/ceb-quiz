// Mission Maths · P2 « Nombres et calculs » (14) : réponses RECALCULÉES indépendamment (égalités à trou résolues en
// essayant tous les nombres de 0 à 100, noms des nombres relus avec un lecteur à la belge écrit ici, cubes comptés
// dans le dessin, cases cachées du tableau retrouvées depuis les cases visibles, suites prolongées), et textes propres.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const plan = JSON.parse(readFileSync(new URL('../data/maths/plan.json', import.meta.url), 'utf8'));
const NOTIONS = plan.annees.find((a) => a.id === 'p2').domaines[0].notions;
const IDS = NOTIONS.map((n) => n.id);
const mods = Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, await import(`../js/maths/notions/p2/${id}.js`)])));
function graine(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const qs = (id, n = 250) => { const r = graine(id.length * 733), out = []; for (let v = 0; v < 3; v++) for (let k = 0; k < n; k++) out.push(mods[id].creerQuestion(v, new Set(), r)); return out; };
const grandTexte = (q) => (q.enonce.match(/<span class="grand">(.*?)<\/span>/) ?? [])[1];
const genre = (q) => q.genre ?? q.type;

// Lecteur indépendant des noms de nombres (belge, orthographe rectifiée : traits d'union partout).
const U = { zéro: 0, un: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16 };
const D = { vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, septante: 70, 'quatre-vingt': 80, 'quatre-vingts': 80, nonante: 90 };
function lire(mot) {
  if (mot === 'cent') return 100;
  if (mot in U) return U[mot];
  if (mot in D) return D[mot];
  const m = mot.match(/^(dix|vingt|trente|quarante|cinquante|soixante|septante|quatre-vingt|nonante)-(?:et-)?(.+)$/);
  if (m) return (m[1] === 'dix' ? 10 : D[m[1]]) + lire(m[2]);
  return NaN;
}
// Une égalité « a + … = c », « … = 2 × 50 », « 12 + 7 = 19 » : on essaie tous les nombres.
const evaluer = (e) => { const t = e.replace(/−/g, '-').replace(/×/g, '*').replace(/\s/g, ''); assert.ok(/^[\d+\-*]+$/.test(t), e); return Function(`return ${t}`)(); };
function resoudre(eg) {
  const [g, d] = eg.split('=').map((x) => x.trim());
  const sol = []; for (let x = 0; x <= 100; x++) { const G = g.replace('…', x), Dd = d.replace('…', x); if (evaluer(G) === evaluer(Dd)) sol.push(x); }
  return sol;
}

test('P2 Nombres et calculs : les 14 notions sont prêtes, avec leurs textes', () => {
  assert.equal(IDS.length, 14);
  for (const n of NOTIONS) { assert.equal(n.statut, 'pret'); const j = JSON.parse(readFileSync(new URL(`../data/maths/notions/p2-${n.id}.json`, import.meta.url), 'utf8')); assert.equal(j.titre, n.titre); }
});

test('égalités à trou et calculs : une seule solution, et c\'est la bonne réponse (toutes les notions)', () => {
  let vus = 0;
  for (const id of IDS) for (const q of qs(id)) {
    const g = grandTexte(q);
    if (!g || q.choix || !/=/.test(g) || /[«»a-z]/i.test(g)) continue;
    if (!/…/.test(g)) continue;
    const sol = resoudre(g);
    assert.deepEqual(sol, [Number(q.bonne)], `${id} : ${g} → ${q.bonne}`);
    vus++;
  }
  assert.ok(vus > 2000, `égalités vérifiées : ${vus}`);
});

test('= ou ≠ et <, > ou = : le signe recalculé', () => {
  for (const id of ['tables-addition', 'egalites-operation-inverse', 'comparer-ranger-encadrer']) for (const q of qs(id)) {
    const g = grandTexte(q);
    if (!q.choix || !g || !g.includes(' … ')) continue;
    const [a, b] = g.split(' … ').map(evaluer);
    if (q.choix.includes('≠')) assert.equal(q.bonne, a === b ? '=' : '≠', `${id} : ${g}`);
    else assert.equal(q.bonne, a < b ? '<' : a > b ? '>' : '=', `${id} : ${g}`);
  }
});

test('noms des nombres : écrire et lire, relus à la belge', () => {
  for (const q of qs('nombres-100')) {
    if (q.type === 'ecrire') assert.equal(Number(q.bonne), lire(q.enonce.match(/« (.+?) »/)[1]), q.enonce);
    if (q.type === 'dictee') assert.equal(Number(q.bonne), lire(q.ecoute));
    if (q.type === 'lire') { assert.equal(lire(q.bonne), Number(grandTexte(q))); assert.equal(q.choix.filter((c) => lire(c) === Number(grandTexte(q))).length, 1); for (const c of q.choix) assert.ok(!/soixante-dix|quatre-vingt-dix/.test(c), c); }
  }
});

test('cubes comptés dans le dessin (barres de 10 et cubes seuls)', () => {
  for (const id of ['nombres-100', 'dizaines-unites', 'compter-2-5-10']) for (const q of qs(id)) {
    if (!/Combien de cubes/.test(q.enonce)) continue;
    const n = (q.enonce.match(/class="cube-d"/g) ?? []).length + (q.enonce.match(/class="cube-u"/g) ?? []).length;
    assert.equal(Number(q.bonne), n, q.enonce.slice(0, 60));
  }
});

test('tableau des nombres : la case cachée retrouvée depuis les cases visibles ; suites prolongées', () => {
  for (const q of qs('tableau-nombres-100')) {
    if (q.type !== 'cache' && q.type !== 'dix') continue;
    const cache = q.enonce.match(/<rect x="([\d.]+)" y="([\d.]+)"[^>]*class="case-b[^"]*cache"/), vis = [...q.enonce.matchAll(/<rect x="([\d.]+)" y="([\d.]+)"[^>]*\/><text[^>]*>(\d+)<\/text>/g)][0];
    const v = Number(vis[3]) + (Number(cache[2]) - Number(vis[2])) / 40 * 10 + (Number(cache[1]) - Number(vis[1])) / 40;
    assert.equal(Number(q.bonne), v);
  }
  for (const q of qs('compter-2-5-10')) {
    if (q.type !== 'suite' && q.type !== 'envers') continue;
    const t = grandTexte(q).split(', ').filter((x) => x !== '…').map(Number), p = t[1] - t[0];
    assert.ok(t.every((x, i) => !i || x - t[i - 1] === p)); assert.equal(Number(q.bonne), t.at(-1) + p);
    assert.ok([2, 5, 10].includes(Math.abs(p)));
  }
});

test('pair et impair, doubles et moitiés, ranger : recalculés', () => {
  for (const q of qs('pair-impair')) {
    if (q.type === 'nombre') assert.equal(q.bonne, Number(grandTexte(q)) % 2 ? 'impair' : 'pair');
    if (q.type === 'jetons') assert.equal(q.bonne, (q.enonce.match(/<img class="obj/g) ?? []).length % 2 ? 'impair' : 'pair');
    if (q.type === 'intrus') { const p = q.choix.map(Number).filter((x) => x % 2 === 0); assert.equal(Number(q.bonne), p.length === 1 ? p[0] : q.choix.map(Number).find((x) => x % 2)); }
  }
  for (const q of qs('comparer-ranger-encadrer')) if (q.type === 'ranger') { const l = q.bonne.split(/ [<>] /).map(Number); assert.deepEqual(l, [...l].sort((a, b) => (q.bonne.includes('<') ? a - b : b - a))); assert.deepEqual([...l].sort((a, b) => a - b), grandTexte(q).split(' ; ').map(Number).sort((a, b) => a - b)); }
  for (const q of qs('doubles-moities')) if (q.type === 'choix') { const x = Number(q.enonce.match(/<b>(\d+)<\/b>/)[1]); assert.equal(Number(q.bonne), q.enonce.startsWith('La moitié') ? x / 2 : 2 * x); }
});

test('résultats et nombres jusqu\'à 100 ; textes sans trou ; bonne réponse acceptée', () => {
  for (const id of IDS) for (const q of qs(id, 120)) {
    const brut = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const t = brut(q.enonce) + ' ' + brut(mods[id].explication(q));
    assert.ok(!/undefined|NaN|null|\[object|\$\{/.test(t), `${id} : ${t}`);
    assert.ok(!/soixante-dix|quatre-vingt-dix/.test(t), `${id} : ${t}`);
    if (/^\d+$/.test(String(q.bonne))) assert.ok(Number(q.bonne) <= 100, `${id} : ${q.bonne}`);
    if (q.choix) { const v = q.choix.map((c) => (typeof c === 'object' ? c.v : c)); assert.ok(v.includes(String(q.bonne)), `${id} : ${q.bonne} ∉ ${v}`); assert.equal(new Set(v).size, v.length, `${id} : ${v}`); }
    assert.ok(mods[id].estJuste(q, q.bonne), `${id} : ${q.id}`);
  }
});
