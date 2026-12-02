// Mission Maths · P1 « Nombres et calculs » (12 notions) : réponse RECALCULÉE à partir de ce que l'enfant voit
// (dessins comptés dans le SVG ou les images, calculs lus dans l'énoncé) ; limites du référentiel P1
// (nombres jusqu'à 20, comptine jusqu'à 39, additions et soustractions jusqu'à 20).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { enLettres } from '../js/maths/lettres.js';

const plan = JSON.parse(readFileSync(new URL('../data/maths/plan.json', import.meta.url), 'utf8'));
const P1 = plan.annees[0].domaines[0].notions.map((n) => n.id);
function graine(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const txt = (h) => h.replace(/<span class="sans-voix">[\s\S]*?<\/span><\/span>|<span class="sans-voix">[\s\S]*?<\/span>/g, ' ').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const val = (c) => (typeof c === 'object' ? c.v : c);

// Ce que montre un dessin.
const nbObjets = (h) => (h.match(/<img class="obj/g) ?? []).length;
const nbBarres = (h) => (h.match(/class="obj barre"/g) ?? []).length;
const nbJetons = (h) => (h.match(/class="j-[ab]"/g) ?? []).length;
const nbPoints = (h) => (h.match(/class="de-p"/g) ?? []).length;
const nbDoigts = (h) => (h.match(/class="doigt"/g) ?? []).length;
const nbCubes = (h) => 10 * (h.match(/class="cube-d"/g) ?? []).length / 10 + (h.match(/class="cube-u"/g) ?? []).length;
const quantite = (h) => nbJetons(h) + nbPoints(h) + nbDoigts(h) + (/<img class="obj/.test(h) ? nbObjets(h) : 0);

// Évalue « 8 + 5 » ; résout « 9 = 4 + … » ou « … − 3 = 2 » (une seule solution entre 0 et 40).
const ev = (e) => Function(`return (${e.replace(/−/g, '-').replace(/×/g, '*')});`)();
function resoudre(eq) {
  const [g, d] = eq.split('=');
  const sol = [];
  for (let x = 0; x <= 40; x++) if (ev(g.replace('…', x)) === ev(d.replace('…', x))) sol.push(x);
  assert.equal(sol.length, 1, `${eq} : ${sol.length} solutions`);
  return sol[0];
}
const equation = (t) => t.match(/([\d …+−]+=[\d …+−]+)/)[1].trim();

const modules = Object.fromEntries(await Promise.all(P1.map(async (id) => [id, await import(`../js/maths/notions/p1/${id}.js`)])));
function questions(id, n = 500) {
  const mod = modules[id], rnd = graine(id.length * 977), out = [];
  for (let niveau = 0; niveau < 3; niveau++) for (let k = 0; k < n; k++) out.push(mod.creerQuestion(niveau, new Set(), rnd));
  return out;
}

test('P1 : les 12 notions de « Nombres et calculs » sont prêtes, avec leur cours', () => {
  assert.equal(P1.length, 12);
  for (const n of plan.annees[0].domaines[0].notions) assert.equal(n.statut, 'pret', n.id);
});

test('P1 : limites du référentiel (nombres jusqu\'à 20, comptine jusqu\'à 39) dans tous les énoncés et réponses', () => {
  for (const id of P1) for (const q of questions(id, 300)) {
    const t = txt(q.enonce);
    for (const x of t.match(/\d+/g) ?? []) assert.ok(Number(x) <= 39, `${id} : ${x} dans « ${t} »`);
    if (/^\d+$/.test(q.bonne)) assert.ok(Number(q.bonne) <= 39 && Number(q.bonne) >= 0, `${id} : réponse ${q.bonne}`);
    // Les calculs ne dépassent jamais 20.
    for (const m of t.matchAll(/(\d+) ([+−]) (\d+)/g)) { const r = ev(`${m[1]} ${m[2]} ${m[3]}`); assert.ok(r >= 0 && r <= 20, `${id} : ${m[0]} = ${r}`); }
    if (q.calcul && /^[\d +−]+$/.test(q.calcul)) assert.ok(ev(q.calcul) <= 20 && ev(q.calcul) >= 0, `${id} : ${q.calcul}`);
  }
});

test('compter jusqu\'à 20 : la réponse recalculée', () => {
  for (const q of questions('compter-20')) {
    const t = txt(q.enonce);
    if (q.type === 'compter') { assert.equal(Number(q.bonne), nbObjets(q.enonce), t); assert.ok(q.n <= 20); }
    else if (q.type === 'apres' || q.type === 'avant') { const n = Number(t.match(/(\d+) \?/)[1]); assert.equal(Number(q.bonne), q.type === 'apres' ? n + 1 : n - 1, t); assert.ok(Number(q.bonne) <= 39); }
    else if (q.type === 'suite') { const v = t.split('?')[1].split(',').map((x) => x.trim()); const k = v.indexOf('…'); const nums = v.map(Number); const pas = k === 0 ? nums[2] - nums[1] : k === 1 ? nums[3] - nums[2] : nums[1] - nums[0]; assert.equal(Number(q.bonne), k > 0 ? nums[k - 1] + pas : nums[1] - pas, t); assert.equal(Math.abs(pas), 1, t); }
    else if (q.type === 'verifier') { const dit = Number(t.match(/Y a-t-il (\d+)/)[1]); assert.equal(q.bonne, nbObjets(q.enonce) === dit ? 'Oui' : 'Non', t); }
  }
});

test('coup d\'œil : la quantité dessinée = la réponse', () => {
  for (const q of questions('quantites-coup-oeil')) {
    if (q.type === 'probleme') continue;
    if (q.type === 'meme') { for (const c of q.choix) assert.equal(quantite(c.html) === q.n, c.v === q.bonne, `${q.n} : ${c.v}`); for (const c of q.choix) assert.equal(quantite(c.html), Number(c.v)); continue; }
    assert.equal(Number(q.bonne), quantite(q.enonce), `${q.type} ${q.forme ?? ''} : ${txt(q.enonce)}`);
  }
});

test('lire et écrire : le mot et le nombre vont ensemble', () => {
  for (const q of questions('lire-ecrire-nombres-20')) {
    if (q.type === 'dictee') { assert.equal(enLettres(Number(q.bonne)), q.ecoute); assert.match(q.enonce, new RegExp(`« ${q.ecoute} »`)); assert.ok(Number(q.bonne) <= 20); }
    else if (q.type === 'mot-nombre') { const mot = txt(q.enonce).split('lettres ?')[1].trim(); for (const c of q.choix) assert.equal(enLettres(Number(c)) === mot, c === q.bonne, `${mot} : ${c}`); }
    else if (q.type === 'nombre-mot') { const n = Number(txt(q.enonce).match(/(\d+)$/)[1]); for (const c of q.choix) assert.equal(c === enLettres(n), c === q.bonne, `${n} : ${c}`); }
    else if (q.type === 'probleme') { const mot = q.enonce.match(/<b>([a-zéè-]+)<\/b>/)[1]; assert.equal(enLettres(Number(q.bonne)), mot); }
  }
});

test('dizaines et unités : la réponse recalculée', () => {
  for (const q of questions('dizaines-unites-20')) {
    const t = txt(q.enonce);
    if (q.type === 'barres') assert.equal(Number(q.bonne), nbCubes(q.enonce), t);
    else if (q.type === 'du') { const n = Number(t.match(/(\d+) =/)[1]); assert.equal(Number(q.bonne), t.includes('… D') ? Math.floor(n / 10) : n % 10, t); }
    else if (q.type === 'composer' || q.type === 'inverse' || q.type === 'composer-choix') { const d = Number(t.match(/(\d+) D/)[1]), u = Number(t.match(/(\d+) U/)[1]); assert.equal(Number(q.bonne), 10 * d + u, t); }
    else if (q.type === 'grouper') assert.equal(Number(q.bonne), nbObjets(q.enonce) - 10, t);
    else if (q.type === 'dessin') for (const c of q.choix) assert.equal(nbCubes(c.html) === q.n, c.v === q.bonne, `${q.n} : ${c.v}`);
  }
});

test('compter par 2 et par 5 : la réponse recalculée', () => {
  for (const q of questions('compter-2-5')) {
    const t = txt(q.enonce);
    if (q.type === 'suite') { const pas = Number(t.match(/de (\d+) en/)[1]); const v = t.split('?')[1].split(',').map((x) => x.trim()); const k = v.indexOf('…'); const voisin = k > 0 ? Number(v[k - 1]) : Number(v[k + 1]); const sens = t.includes('reculons') ? -1 : 1; assert.equal(Number(q.bonne), k > 0 ? voisin + sens * pas : voisin - sens * pas, t); assert.ok(Number(q.bonne) % pas === 0 && Number(q.bonne) <= 20, t); }
    else if (q.type === 'paires') assert.equal(Number(q.bonne), nbObjets(q.enonce), t);
    else if (q.type === 'mains') assert.equal(Number(q.bonne), nbDoigts(q.enonce), t);
    else if (q.type === 'intrus') for (const c of q.choix) assert.equal(Number(c) % q.pas !== 0, c === q.bonne, `${t} : ${c}`);
    else if (q.type === 'sauts') { const [, p, n] = t.match(/sauts de (\d+)\. .* à (\d+)/).map(Number); assert.equal(Number(q.bonne) * p, n, t); }
  }
});

test('décomposer : la réponse recalculée', () => {
  for (const q of questions('decomposer-recomposer-nombres-20')) {
    const t = txt(q.enonce);
    if (['completer', 'dizaine', 'plusieurs'].includes(q.type)) assert.equal(Number(q.bonne), resoudre(equation(t)), t);
    else if (q.type === 'paquets') { const [, n, p] = t.match(/(\d+) = … paquets de (\d+)/).map(Number); assert.equal(Number(q.bonne) * p, n, t); assert.equal(nbObjets(q.enonce), n); }
    else if (q.type === 'quelle') { const n = Number(t.match(/fait (\d+)/)[1]); for (const c of q.choix) assert.equal(ev(c) === n, c === q.bonne, `${t} : ${c}`); }
    else if (q.type === 'intrus') { const n = Number(t.match(/pas (\d+)/)[1]); for (const c of q.choix) assert.equal(ev(c) !== n, c === q.bonne, `${t} : ${c}`); }
  }
});

test('comparer : la réponse recalculée', () => {
  const signe = (a, b) => (a < b ? '<' : a > b ? '>' : '=');
  for (const q of questions('comparer')) {
    const t = txt(q.enonce);
    if (q.type === 'tas') { const [, g, d] = q.enonce.split('<span class="objets'); const a = nbObjets(`<span class="objets${g}`), b = nbObjets(`<span class="objets${d}`); assert.equal(q.bonne, a > b ? 'À gauche' : a < b ? 'À droite' : 'Autant des deux côtés', t); }
    else if (q.type === 'signe') { const [, a, b] = t.match(/(\d+) … (\d+)/).map(Number); assert.equal(q.bonne, signe(a, b), t); }
    else if (q.type === 'vrai-faux') { const [, a, s, b] = t.match(/(\d+) ([<>=]) (\d+)/); assert.equal(q.bonne, signe(Number(a), Number(b)) === s ? 'Vrai' : 'Faux', t); }
    else if (q.type === 'plus-grand' || q.type === 'plus-petit') { const v = q.choix.map(Number); assert.equal(Number(q.bonne), q.type === 'plus-grand' ? Math.max(...v) : Math.min(...v)); }
  }
});

test('ranger et bande numérique : la réponse recalculée', () => {
  for (const q of questions('ranger-placer-bande-numerique')) {
    const t = txt(q.enonce);
    if (q.type === 'cache') { const nums = [...q.enonce.matchAll(/class="nb-b">(\d+|\?)</g)].map((m) => m[1]); const k = nums.indexOf('?'); assert.equal(Number(q.bonne), Number(nums[k - 1]) + 1, t); assert.equal(Number(q.bonne), Number(nums[k + 1]) - 1, t); }
    else if (q.type === 'voisin') { const n = t.match(/\d+/g).map(Number); assert.equal(Number(q.bonne), t.includes('avant') ? n[0] - 1 : t.includes('après') ? n[0] + 1 : (n[0] + n[1]) / 2, t); }
    else if (q.type === 'ranger') { const v = t.split(':')[1].split(';').map(Number); const bon = [...v].sort((a, b) => (t.includes('grand au plus petit') ? b - a : a - b)).join(', '); for (const c of q.choix) assert.equal(c === bon, c === q.bonne, `${t} : ${c}`); }
    else if (q.type === 'placer') { const rects = [...q.enonce.matchAll(/<rect data-v="\d+" x="([\d.]+)"[^>]*class="case-b( marque)?/g)]; const i = rects.findIndex((r) => r[2]); assert.equal(Number(q.bonne), 10 + i, t); }
    else if (q.type === 'proche') { const n = Number(t.match(/\d+/)[0]); assert.equal(q.bonne, n - 10 < 20 - n ? '10' : '20', t); }
  }
});

for (const id of ['additions-10', 'soustractions-10', 'additionner-soustraire-20']) {
  test(`${id} : la réponse recalculée depuis le calcul affiché`, () => {
    for (const q of questions(id)) {
      if (q.type === 'probleme') continue;
      const t = txt(q.enonce);
      if (q.type === 'vrai-faux') { const [g, d] = equation(t).split('='); assert.equal(q.bonne, ev(g) === ev(d) ? 'Vrai' : 'Faux', t); }
      else if (q.type === 'egal') { const [, g, d] = t.match(/\? ([\d +−]+) … (\d+)/); assert.equal(q.bonne, ev(g) === Number(d) ? '=' : '≠', t); }
      else if (q.type === 'partenaire') assert.equal(Number(q.bonne) + Number(t.match(/avec (\d+)/)[1]), 10, t);
      else if (q.type === 'lien') assert.equal(Number(q.bonne), ev(t.match(/font ([\d −]+) \?/)[1]), t);
      else assert.equal(Number(q.bonne), resoudre(equation(t)), `${q.type} : ${t}`);
      if (id === 'soustractions-10') for (const m of t.matchAll(/(\d+) − /g)) assert.ok(Number(m[1]) <= 10, `${t} : premier terme > 10`);
      if (id === 'additions-10') for (const m of t.matchAll(/= (\d+)/g)) assert.ok(Number(m[1]) <= 10, `${t} : résultat > 10`);
      if (q.type === 'calcul' && id === 'additions-10' && q.enonce.includes('cadre')) assert.equal(nbJetons(q.enonce), Number(q.bonne));
      if (q.type === 'calcul' && id === 'soustractions-10' && q.enonce.includes('obj')) { assert.equal(nbObjets(q.enonce), q.a); assert.equal(nbBarres(q.enonce), q.b); }
    }
  });
}

test('problèmes : la bonne opération, le bon nombre, une seule phrase juste', () => {
  for (const q of questions('problemes-addition-soustraction')) {
    const t = txt(q.enonce);
    const r = ev(q.calcul);
    if (/^\d+$/.test(q.bonne)) assert.equal(Number(q.bonne), r, t);
    else if (q.bonne === q.calcul) assert.ok(q.choix.length === 2 && q.choix.includes(q.calcul), t);
    else { assert.match(q.bonne, new RegExp(`\\b${r}\\b`), t); assert.equal(q.choix.filter((c) => new RegExp(`\\b${r}\\b`).test(c) && c === q.phrase).length, 1, t); }
    // L'opération va avec l'histoire.
    const plus = /donne|cueille|trouve|reçoit|en tout/.test(t) && !/manque|de plus que/.test(t);
    assert.equal(q.calcul.includes('+'), plus, `${t} → ${q.calcul}`);
  }
});

test('P1 : jamais deux fois le même énoncé dans une série (même sous deux types différents)', () => {
  for (const id of P1) {
    const mod = modules[id], rnd = graine(id.length * 4243);
    for (let niveau = 0; niveau < 3; niveau++) for (let k = 0; k < 300; k++) {
      const deja = new Set(); deja.serie = new Set();
      const e = Array.from({ length: 10 }, () => { const q = mod.creerQuestion(niveau, deja, rnd); return `${q.enonce}|${(q.choix ?? []).map(val).join('/')}`; });
      assert.equal(new Set(e).size, 10, `${id} niveau ${niveau} : ${e.map(txt).find((x, i, t) => t.indexOf(x) !== i)}`);
    }
  }
});
