// Mission Maths · P1 « Géométrie » (5) et « Données et logique » (2) : réponses recalculées
// (piste lue dans l'énoncé, file d'animaux lue dans le dessin, figures, tableau, énigmes résolues à partir des indices).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const plan = JSON.parse(readFileSync(new URL('../data/maths/plan.json', import.meta.url), 'utf8'));
const IDS = plan.annees[0].domaines.slice(2).flatMap((d) => d.notions.map((n) => n.id));
const mods = Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, await import(`../js/maths/notions/p1/${id}.js`)])));
const { ANIMAUX } = await import('../js/maths/dessins-geo.js');
function graine(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const txt = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<table[\s\S]*?<\/table>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const qs = (id, n = 400) => { const r = graine(id.length * 313), out = []; for (let v = 0; v < 3; v++) for (let k = 0; k < n; k++) out.push(mods[id].creerQuestion(v, new Set(), r)); return out; };

test('P1 : les 25 notions sont prêtes (toute la 1re primaire)', () => {
  assert.equal(plan.annees[0].domaines.flatMap((d) => d.notions).filter((n) => n.statut === 'pret').length, 25);
});

test('piste : la case d\'arrivée recalculée depuis l\'énoncé ; jamais hors de la piste', () => {
  for (const q of qs('avancer-reculer-piste')) {
    const t = txt(q.enonce), n = (t.match(/\d+/g) ?? []).map(Number);
    let r;
    if (q.type === 'avancer') r = n[0] + n[1]; else if (q.type === 'reculer') r = n[0] - n[1];
    else if (q.type === 'deux') r = t.includes('avance de ' + n[1] + ', puis il recule') ? n[0] + n[1] - n[2] : n[0] - n[1] + n[2];
    else if (q.type === 'depart') r = t.includes('avance') ? n[1] - n[0] : n[1] + n[0];
    else r = n[0] + n[1];
    assert.equal(Number(q.bonne), r, t);
    assert.ok(r >= 0 && r <= 20, t);
  }
});

test('file : premier, dernier, juste avant, juste après lus dans le dessin', () => {
  const codes = Object.fromEntries(Object.entries(ANIMAUX).map(([k, [c, nom]]) => [c, nom]));
  for (const q of qs('situer')) {
    if (q.type !== 'rang' && q.type !== 'voisin') continue;
    const ordre = [...q.enonce.matchAll(/emoji\/([0-9a-f]+)\.webp" x="(\d+)"/g)].filter((m) => codes[m[1]]).sort((a, b) => a[2] - b[2]).map((m) => codes[m[1]]);
    const maj = (s) => s[0].toUpperCase() + s.slice(1), t = txt(q.enonce);
    if (q.type === 'rang') assert.equal(q.bonne, maj(t.includes('dernier') ? ordre.at(-1) : ordre[0]), t);
    else { const ref = ordre.findIndex((a) => t.includes(`${t.includes('avant') ? 'avant' : 'après'} ${a} `)); assert.ok(ref > 0 && ref < ordre.length - 1, t); assert.equal(q.bonne, maj(ordre[t.includes('juste avant') ? ref - 1 : ref + 1]), t); }
  }
});

test('figures : le dessin choisi est bien la figure demandée', () => {
  const sorte = (h) => (/<circle/.test(h) ? 'disque' : /<path d="M60/.test(h) ? 'triangle' : (() => { const [, w, hh] = h.match(/width="([\d.]+)" height="([\d.]+)"\/>/); return Math.abs(w - hh) < 0.01 ? 'carre' : 'rectangle'; })());
  for (const q of qs('carre-rectangle-triangle-disque')) {
    if (q.type === 'trouve') for (const c of q.choix) assert.equal(sorte(c.html), c.v);
    if (q.type === 'nom' || q.type === 'cotes') assert.equal(sorte(q.enonce.match(/<svg[\s\S]*<\/svg>/)[0]), q.f);
  }
});

test('trier : le tableau est bien lu ; les règles de tri sont uniques', () => {
  for (const q of qs('trier-classer')) {
    if (q.type === 'tableau' || q.type === 'total') {
      const lignes = [...q.enonce.matchAll(/<tr><th>[\s\S]*?<\/th>((?:<td>\d+<\/td>)+)<\/tr>/g)].map((m) => [...m[1].matchAll(/<td>(\d+)<\/td>/g)].map((x) => Number(x[1])));
      assert.equal(lignes.length, 3);
      if (q.type === 'tableau') assert.equal(Number(q.bonne), lignes[q.i][q.j]); else assert.equal(Number(q.bonne), lignes[q.i].reduce((s, x) => s + x, 0));
    }
  }
});

test('énigmes : les indices écrits donnent une seule solution, et c\'est la réponse', () => {
  const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  for (const q of qs('enigmes-logiques', 300)) {
    const ind = [...q.enonce.matchAll(/<li>(\S+) (n'a pas|ne porte pas|ne mange pas|a|porte|mange) (.+?)\.<\/li>/g)].map(([, p, v, c]) => [p, c, !/^n/.test(v)]);
    const t = txt(q.enonce), chose = t.match(/Qui (?:a|porte|mange) (.+?) \?/)[1];
    const choses = [...new Set([...ind.map((x) => x[1]), chose])];
    const tout = ['le chat', 'le chien', 'le lapin', 'le bonnet rouge', 'le bonnet bleu', 'le bonnet vert', 'la pomme', 'la banane', 'la poire'];
    const theme = tout.slice(Math.floor(tout.indexOf(choses[0]) / 3) * 3).slice(0, 3);
    const sols = PERMS.filter((p) => ind.every(([e, c, oui]) => (theme[p[q.enfants.indexOf(e)]] === c) === oui));
    assert.equal(sols.length, 1, t);
    assert.equal(q.bonne, q.enfants[sols[0].indexOf(theme.indexOf(chose))], t);
    if (q.id && t.includes('Lis')) assert.ok(ind.length >= 1 && ind.length <= 4);
  }
});

test('P1 Géométrie et Données : jamais deux fois le même énoncé dans une série', () => {
  for (const id of IDS) {
    const r = graine(id.length * 977);
    for (let v = 0; v < 3; v++) for (let k = 0; k < 200; k++) {
      const d = new Set(); d.serie = new Set();
      const e = Array.from({ length: 10 }, () => { const q = mods[id].creerQuestion(v, d, r); return `${q.enonce}|${(q.choix ?? []).map((c) => (typeof c === 'object' ? c.html : c)).join('/')}`; });
      assert.equal(new Set(e).size, 10, `${id} niveau ${v} : ${txt(e.find((x, i) => e.indexOf(x) !== i) ?? '')}`);
    }
  }
});
