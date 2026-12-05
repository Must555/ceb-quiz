// Mission Maths · pilote « Nombres et calculs » P4 (8 notions).
// Pour chaque notion prête : 3 niveaux × 300 séries ; structure des questions ; une seule bonne réponse ;
// réponse attendue RECALCULÉE indépendamment à partir de l'énoncé affiché ; limites du référentiel P4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansDoublon, lireNombre, fmt } from '../js/maths/outils.js';

const plan = JSON.parse(readFileSync(new URL('../data/maths/plan.json', import.meta.url), 'utf8'));
const pretes = plan.annees.flatMap((a) => a.domaines.flatMap((d) => d.notions.filter((n) => n.statut === 'pret').map((n) => `${a.id}/${n.id}`)));
const modules = Object.fromEntries(await Promise.all(pretes.map(async (c) => [c, await import(`../js/maths/notions/${c}.js`)])));
function graine(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }

// Texte visible d'un énoncé (sans balises, espaces normalisées).
const txt = (h) => h.replace(/<span class="frac"><span>(\d+)<\/span><span>([\d\s ]+)<\/span><\/span>/g, '$1/$2').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();
// Nombre écrit « 45 302 » ou « 345,6 » → valeur.
const nb = (s) => Number(s.replace(/[\s\u00a0\u202f?]/g, '').replace(',', '.'));
// Évalue un calcul affiché : « (12 + 5) × 3 », « 1 456 + 99 », « 528 : 8 », « 345,6 + 78,9 ».
function evaluer(expr) {
  const js = expr.replace(/(\d)[\s  ](?=\d{3}\b)/g, '$1').replace(/(\d),(\d)/g, '$1.$2').replace(/×/g, '*').replace(/:/g, '/').replace(/−/g, '-');
  assert.match(js, /^[\d\s.+\-*/()]+$/, `calcul inattendu : ${expr}`);
  return Math.round(Function(`return (${js});`)() * 1000) / 1000;
}

test('pilote : les 8 notions « Nombres et calculs » de P4 sont prêtes', () => {
  const nombresP4 = plan.annees[3].domaines[0].notions.filter((n) => n.statut === 'pret').map((n) => `p4/${n.id}`);
  assert.deepEqual(nombresP4, ['p4/nombres-100000', 'p4/decomposer', 'p4/comparer-ranger', 'p4/decimaux', 'p4/tables-7-8-9', 'p4/calcul-mental', 'p4/egalites', 'p4/calcul-ecrit']);
});

// Une proposition est un texte ou un dessin { v, html } : v est la valeur comparée à q.bonne.
const val = (c) => (typeof c === 'object' ? c.v : c);

for (const cle of pretes) {
  const mod = modules[cle];
  test(`${cle} : 3 × 300 séries bien formées, une seule bonne réponse`, () => {
    assert.equal(mod.NIVEAUX.length, 3);
    const rnd = graine(cle.length * 7919);
    for (let niveau = 0; niveau < 3; niveau++) for (let k = 0; k < 300; k++) {
      const deja = new Set();
      const qs = Array.from({ length: 10 }, () => mod.creerQuestion(niveau, deja, rnd));
      assert.equal(new Set(qs.map((q) => String(q.id ?? q.n))).size, 10, `${cle} : exercice répété dans une série`);
      for (const q of qs) {
        const t = `${cle} niveau ${niveau} : ${txt(q.enonce)}`;
        assert.ok(typeof q.enonce === 'string' && q.enonce.length > 5, t);
        assert.doesNotMatch(q.enonce + (q.choix ?? []).map((c) => (typeof c === 'object' ? `${c.v}${c.html}` : c)).join('|') + String(q.bonne), /undefined|NaN|null|\[object/, t);
        assert.ok(!!q.saisie !== !!q.choix, `${t} : saisie ou choix`);
        assert.ok(mod.estJuste(q, q.bonne), `${t} : la bonne réponse n'est pas acceptée`);
        if (q.choix) {
          assert.ok(q.choix.length >= 2 && new Set(q.choix.map(val)).size === q.choix.length, `${t} : choix ${q.choix.map(val)}`);
          assert.equal(q.choix.filter((c) => mod.estJuste(q, val(c))).length, 1, `${t} : ${q.choix.map(val)}`);
        } else {
          assert.ok(!mod.estJuste(q, 'abc') && !mod.estJuste(q, ''), t);
        }
        const e = mod.explication(q);
        assert.ok(e.length > 20 && !/undefined|NaN/.test(e), `${t} : explication ${e}`);
        assert.doesNotMatch(mod.bravo(q), /undefined|NaN/);
      }
    }
  });
  test(`${cle} : même graine = même fiche ; jamais deux fois le même exercice dans une série, même réservoir épuisé`, () => {
    const fiche = (s) => { const r = graine(s), d = new Set(); return [0, 1, 2].flatMap((n) => Array.from({ length: 4 }, () => txt(mod.creerQuestion(n, d, r).enonce))); };
    assert.deepEqual(fiche(48213), fiche(48213));
    assert.notDeepEqual(fiche(48213), fiche(48214));
    const vus = new Set(), rnd = graine(3);
    for (let s = 0; s < 40; s++) {
      const deja = new Set(vus); deja.serie = new Set();
      const ids = Array.from({ length: 10 }, () => String((q => q.id ?? q.n)(mod.creerQuestion(0, deja, rnd))));
      assert.equal(new Set(ids).size, 10, `${cle} : séance ${s}`);
      ids.forEach((i) => vus.add(i));
    }
  });
}

// ---------------------------------------------------------------- recalcul indépendant, notion par notion
function questions(cle, n = 400) {
  const mod = modules[cle], rnd = graine(99), out = [];
  for (let niveau = 0; niveau < 3; niveau++) for (let k = 0; k < n; k++) out.push({ niveau, q: mod.creerQuestion(niveau, new Set(), rnd) });
  return out;
}
const SIG = { U: 1, D: 10, C: 100, UM: 1000, DM: 10000 };

test('décomposer : la réponse recalculée depuis l\'énoncé', () => {
  for (const { q } of questions('p4/decomposer')) {
    const t = txt(q.enonce);
    if (q.type === 'additive') assert.equal(nb(q.bonne), evaluer(t.split(':')[1]), t);
    else if (q.type === 'rangs' || q.type === 'echange') assert.equal(nb(q.bonne), t.split(':')[1].split('+').reduce((s, m) => { const [c, r] = m.trim().split(' '); return s + Number(c) * SIG[r]; }, 0), t);
    else if (q.type === 'manquant') { const [g, d] = t.split(':')[1].split('='); assert.equal(nb(q.bonne), nb(g) - d.split('+').filter((x) => !x.includes('…')).reduce((s, x) => s + nb(x), 0), t); }
    else if (q.type === 'combien') { const r = { dizaines: 1, centaines: 2, 'unités de mille': 3 }[t.match(/(?:de|d') ?(.+?) en tout/)[1]]; assert.equal(nb(q.bonne), Math.floor(nb(t.split('dans')[1]) / 10 ** r), t); }
    else if (q.type === 'qcm') { const n = nb(t.split('de')[t.split('de').length - 1]); for (const c of q.choix) assert.equal(evaluer(c) === n, c === q.bonne, `${t} : ${c}`); }
    if (q.n !== undefined) assert.ok(q.n <= 100000, `${t} : dépasse 100 000`);
  }
});

test('comparer, ranger, encadrer : la réponse recalculée depuis l\'énoncé', () => {
  for (const { q } of questions('p4/comparer-ranger')) {
    const t = txt(q.enonce);
    if (q.type === 'comparer' || q.type === 'somme') { const [g, d] = t.split('?')[1].split('…'); const a = evaluer(g), b = evaluer(d); assert.equal(q.bonne, a < b ? '<' : a > b ? '>' : '=', t); assert.ok(a <= 100000 && b <= 100000); }
    else if (q.type === 'extreme') { const v = q.choix.map(nb); assert.equal(nb(q.bonne), t.includes('grand') ? Math.max(...v) : Math.min(...v), t); }
    else if (q.type === 'ordre') for (const c of q.choix) { const v = c.split(/[<>]/).map(nb); const bien = v.every((x, i) => i === 0 || (t.includes('plus petit au plus grand') ? v[i - 1] < x : v[i - 1] > x)); assert.equal(bien, c === q.bonne, `${t} : ${c}`); }
    else if (q.type === 'encadrer') {
      const u = { 'à la dizaine près': 10, 'à la centaine près': 100, 'au millier près': 1000, 'à la dizaine de mille près': 10000 }[t.match(/(à la .+? près|au millier près)/)[1]];
      const parts = t.split(':')[1].split('<').map((x) => x.trim());
      const n = nb(parts[1]), rep = nb(q.bonne);
      assert.equal(rep, parts[0] === '…' ? Math.floor(n / u) * u : Math.floor(n / u) * u + u, t);
    } else if (q.type === 'suite') { const v = t.split('?')[1].split(';').map((x) => x.trim()); const k = v.indexOf('…'); const nums = v.map((x) => (x === '…' ? null : nb(x))); const i = nums.findIndex((x, j) => x !== null && nums[j + 1] != null); const pas = nums[i + 1] - nums[i]; assert.equal(nb(q.bonne), k > 0 ? nums[k - 1] + pas : nums[1] - pas, t); assert.ok([100, 125, 200, 250, 500, 1000].includes(Math.abs(pas)), `pas ${pas}`); assert.ok(Math.max(...nums.filter((x) => x !== null), nb(q.bonne)) <= (Math.abs(pas) === 1000 ? 20000 : 2000), t); }
  }
});

const mod4 = modules['p4/decimaux'];
test('décimaux : la réponse recalculée depuis l\'énoncé ; dixièmes seulement sur la droite', () => {
  const MOTS = { unité: 1, dixième: 0.1, centième: 0.01, millième: 0.001 };
  for (const { q } of questions('p4/decimaux')) {
    const t = txt(q.enonce);
    if (q.type === 'ecrire') { const v = [...t.matchAll(/(\d+) (unité|dixième|centième|millième)s?/g)].reduce((s, [, n, m]) => s + Number(n) * MOTS[m], 0); assert.equal(nb(q.bonne), Math.round(v * 1000) / 1000, t); }
    else if (q.type === 'fraction') { const [n, d] = t.split(':')[1].trim().split('/').map(nb); assert.equal(nb(q.bonne), Math.round((n / d) * 1000) / 1000, t); }
    else if (q.type === 'fraction-qcm') for (const c of q.choix) { const [n, d] = c.split('/').map(Number); assert.equal(Math.abs(n / d - nb(t.split('à')[1])) < 1e-9, c === q.bonne, `${t} : ${c}`); }
    else if (q.type === 'rang') { const n = t.match(/Dans ([\d,]+)/)[1]; const i = ['dixièmes', 'centièmes', 'millièmes'].indexOf(t.match(/des (\S+) \?/)[1]); assert.ok(i >= 0, t); assert.equal(q.bonne, n.split(',')[1][i] ?? '0', t); }
    else if (q.type === 'droite') { assert.ok(q.trait >= 1 && q.trait <= 9); assert.equal(nb(q.bonne), Math.round((q.a + q.trait / 10) * 10) / 10); assert.match(mod4.explication(q), new RegExp(`${q.trait} traits? après`)); assert.equal(String(nb(q.bonne)).split('.')[1]?.length ?? 0, 1, 'droite : dixièmes seulement'); }
    else if (q.type === 'encadrer') { const p = t.split(':')[1].split('<').map((x) => x.trim()); const n = nb(p[1]); assert.equal(nb(q.bonne), p[0] === '…' ? Math.floor(n) : Math.floor(n) + 1, t); }
    else if (q.type === 'decomposer') assert.equal(nb(q.bonne), evaluer(t.split(':')[1]), t);
    else if (q.type === 'reste') { const [g, d] = t.split(':')[1].split('='); assert.equal(nb(q.bonne), Math.round((nb(g) - nb(d.split('+')[0])) * 1000) / 1000, t); }
    if (q.m !== undefined) assert.ok(q.m < 100000 * 1000, t);
  }
});

test('tables de 7, 8, 9 : la réponse recalculée depuis l\'énoncé', () => {
  for (const { q } of questions('p4/tables-7-8-9')) {
    const t = txt(q.enonce);
    if (q.type === 'produit' || q.type === 'division') assert.equal(Number(q.bonne), evaluer(t.split(':').slice(1).join(':')), t);
    else if (q.type === 'manquant') { const m = t.match(/(\d+) × … = (\d+)/); assert.equal(Number(q.bonne) * Number(m[1]), Number(m[2]), t); }
    else if (q.type === 'multiple') { const [, n, d] = t.match(/(\d+) est-il un multiple de (\d+)/); assert.equal(q.bonne, Number(n) % Number(d) === 0 ? 'Oui' : 'Non', t); }
    else if (q.type === 'diviseur') { const n = Number(t.match(/de (\d+)/)[1]); for (const c of q.choix) assert.equal(n % Number(c) === 0, c === q.bonne, `${t} : ${c}`); }
    else if (q.type === 'lien') assert.equal(Number(q.bonne), evaluer(t.split('font')[1].replace('?', '')), t);
  }
});

test('calcul mental : résultats exacts, étapes cohérentes, limites de P4', () => {
  for (const { q } of questions('p4/calcul-mental', 600)) {
    if (q.type === 'probleme') continue; // vérifiés dans le test des problèmes
    const v = evaluer(q.calcul);
    assert.equal(q.resultat, v, q.calcul);
    assert.ok(Number.isInteger(v) && v > 0, q.calcul);
    if (/[+−]/.test(q.calcul)) assert.ok(v <= 10000 && evaluer(q.calcul.split(/[+−]/)[0]) <= 10000, `${q.calcul} : au-delà de 10 000`);
    if (/[×:]/.test(q.calcul)) assert.ok(Math.max(v, evaluer(q.calcul.split(/[×:]/)[0])) <= 1000, `${q.calcul} : au-delà de 1 000`);
    for (const etape of q.etapes) { const m = etape.match(/^([\d\s ×:+−]+) = ([\d\s ]+)$/); if (m) assert.equal(evaluer(m[1]), nb(m[2]), `${q.calcul} : ${etape}`); }
    assert.ok(q.etapes.at(-1).endsWith(fmt(v, 0)), `${q.calcul} : dernière étape ${q.etapes.at(-1)}`);
  }
});

test('égalités : la réponse recalculée depuis l\'énoncé ; valeurs jusqu\'à 200, parenthèses partout', () => {
  for (const { q } of questions('p4/egalites', 600)) {
    const t = txt(q.enonce);
    if (q.type === 'vraifaux') { const [g, d] = t.split('?')[1].split('='); assert.equal(q.bonne, evaluer(g) === evaluer(d) ? 'Vraie' : 'Fausse', t); assert.ok(Math.max(evaluer(g), evaluer(d)) <= 200); }
    else if (q.type === 'trou') { const [g, d] = t.split('?')[1].split('='); const v = evaluer(g); const [c, op] = d.trim().split(' '); assert.equal(Number(q.bonne), op === '+' ? v - Number(c) : Number(c) - v, t); assert.ok(v <= 200 && Number(c) <= 200, t); }
    else if (q.type === 'corriger') { const g = t.split(':')[1].split('=')[0]; assert.equal(Number(q.bonne), evaluer(g), t); const ns = t.split(':')[1].split('Quel')[0].match(/\d+/g); assert.equal(ns.filter((x) => x === String(q.faux)).length, 1, `${t} : le nombre à remplacer apparait deux fois`); }
    else if (q.type === 'corriger2') { const [g, d] = t.split(':')[1].split('Par')[0].split('='); const c = Number(d.split('+')[0]); assert.equal(Number(q.bonne), evaluer(g) - c, t); const ns = t.split(':')[1].split('Par')[0].match(/\d+/g); assert.equal(ns.filter((x) => x === String(q.mauvais)).length, 1, `${t} : le nombre à remplacer apparait deux fois`); }
    else if (q.type === 'parentheses') { const e = t.split(':')[1]; assert.match(e, /\(/); assert.equal(Number(q.bonne), evaluer(e), t); assert.ok(evaluer(e) <= 200, t); }
    else if (q.type === 'placer') { const cible = Number(t.match(/donne (\d+)/)[1]); for (const c of q.choix) { assert.match(c, /\(/, 'toujours des parenthèses'); assert.equal(evaluer(c) === cible, c === q.bonne, `${t} : ${c}`); } }
  }
});

test('calcul écrit : la réponse recalculée depuis l\'énoncé ; 3 termes au plus, dixièmes, limites de P4', () => {
  for (const { q } of questions('p4/calcul-ecrit', 600)) {
    const t = txt(q.enonce);
    if (['addition', 'soustraction', 'multiplication'].includes(q.type)) {
      const e = t.split(':')[1];
      const v = evaluer(e);
      assert.equal(nb(q.bonne), v, t);
      assert.ok(e.split(/[+−×]/).length <= 3, `${t} : plus de 3 termes`);
      for (const n of e.split(/[+−×]/)) assert.ok((String(nb(n)).split('.')[1] ?? '').length <= 1, `${t} : plus que des dixièmes`);
      if (q.type === 'multiplication') { assert.ok(v <= 1000, t); assert.ok(nb(e.split('×')[1]) <= 9, `${t} : multiplicateur d'un chiffre`); }
      else assert.ok(v <= 10000 && Math.max(...e.split(/[+−]/).map(nb)) <= 10000, t);
      assert.ok(v > 0, t);
    } else if (q.type === 'estimer') { const v = evaluer(t.split('de')[t.split('de').length - 1].replace('?', '')); for (const c of q.choix) assert.equal(nb(c) === v, c === q.bonne, `${t} : ${c}`); }
    else if (q.type === 'verifier') { const [, a, b, r] = t.match(/calculé ([\d\s,]+) − ([\d\s,]+) = ([\d\s,]+) Quel/); assert.equal(Math.round((nb(r) + nb(b)) * 10), Math.round(nb(a) * 10), t); for (const c of q.choix) { const ok = c.includes('+') && Math.abs(evaluer(c) - nb(a)) < 1e-9 && !c.startsWith(a.trim()); assert.equal(ok, c === q.bonne, `${t} : ${c}`); } }
  }
});

test('problèmes (toutes les notions prêtes) : réponse recalculée, nombres du calcul pris dans l\'énoncé, prénoms, limites', async () => {
  const { enLettres } = await import('../js/maths/lettres.js');
  const { PRENOMS } = await import('../js/maths/contextes.js');
  let total = 0;
  for (const cle of pretes) {
    const mod = modules[cle], rnd = graine(cle.length * 31);
    let n = 0, situations = 0;
    for (let niveau = 0; niveau < 3; niveau++) for (let k = 0; k < 600; k++) {
      const q = mod.creerQuestion(niveau, new Set(), rnd);
      if (q.type === 'situation') { situations++; assert.ok(q.pourquoi && q.choix.map(val).includes(q.bonne), `${cle} : situation ${q.id}`); continue; }
      if (q.type !== 'probleme') continue;
      n++;
      const t = txt(q.enonce);
      assert.ok(q.cherche && q.etapes?.length && q.phrase, `${cle} : ${t}`);
      assert.match(t, /\?|\.$/, `${cle} : ${t}`);
      for (const p of t.match(/\b[A-ZÉ][a-zéèëï]+\b/g) ?? []) if (/^(Léa|Lucas)$/.test(p) === false && PRENOMS.includes(p) === false) assert.ok(!/^(Lina|Noah|Inès|Nora|Sarah|Adam|Mia)$/.test(p), `${cle} : prénom ${p}`);
      if (q.lettres !== undefined) { assert.ok(t.includes(enLettres(q.lettres)), t); assert.equal(nb(q.bonne), q.lettres, t); continue; }
      if (q.villes) { const v = [...t.matchAll(/(Les [A-ZÉ]\p{L}+) : ([\d ]+)/gu)].map(([, nom, x]) => [nom, nb(x)]); const best = v.reduce((a, b) => ((q.plus ? b[1] > a[1] : b[1] < a[1]) ? b : a)); assert.equal(q.bonne, best[0], t); continue; }
      assert.ok(q.calcul, `${cle} : problème sans calcul : ${t}`);
      if (/[<>=]/.test(q.calcul)) { // comparaison : « 10 > 7 » doit être vraie
        const [g, s, d] = q.calcul.split(' ');
        assert.equal(s, evaluer(g) < evaluer(d) ? '<' : evaluer(g) > evaluer(d) ? '>' : '=', `${cle} : ${q.calcul}`);
        continue;
      }
      const v = evaluer(q.calcul);
      if (q.frac) assert.equal(Number(q.bonne.split('/')[0]), v, `${cle} : ${t} → ${q.calcul}`); // réponse en fraction : le calcul donne le numérateur
      else if (!q.choix || /^\d+$/.test(q.bonne)) assert.equal(nb(q.bonne), v, `${cle} : ${t} → ${q.calcul}`);
      else if (q.bonne !== q.calcul) assert.ok(new RegExp(`(^|\\D)${v}(\\D|$)`).test(q.bonne), `${cle} : la phrase réponse « ${q.bonne} » ne contient pas ${v}`);
      assert.ok(v > 0 && v <= (cle.startsWith('p6') ? 999999999999 : cle.startsWith('p5') ? 1000000 : 100000), `${cle} : ${q.calcul} = ${v}`);
      const dans = new Set((t.match(/\d+(?:[ \u00a0]\d{3})*(?:,\d+)?/g) ?? []).map(nb));
      if (/\b[Uu]ne? (ballon|papillon)/.test(t)) dans.add(1); // « Un ballon s'envole »
      for (const x of q.calcul.match(/\d+(?:[ \u00a0]\d{3})*(?:,\d+)?/g)) assert.ok(dans.has(nb(x)) || (q.implicites ?? []).includes(nb(x)), `${cle} : le nombre ${x} du calcul n'est pas dans l'énoncé : ${t}`);
      if (q.choix) assert.equal(q.choix.filter((c) => val(c) === q.bonne).length, 1);
      assert.ok(mod.estJuste(q, `${q.bonne} unités`) || q.choix, `${cle} : réponse avec unité refusée`);
    }
    assert.ok(n > 20 || situations > 20 || mod.SANS_PROBLEME, `${cle} : seulement ${n} problèmes et ${situations} situations`);
    total += n;
  }
  assert.ok(total > 500);
});

test('outils : lecture des réponses tapées', () => {
  assert.equal(lireNombre('45 302'), 45302); assert.equal(lireNombre('45.302'), 45302); assert.equal(lireNombre('3,4', 1), 34);
  assert.equal(lireNombre('3.4', 1), 34); assert.equal(lireNombre('3,40', 1), 34); assert.ok(Number.isNaN(lireNombre('3,45', 1)));
  assert.equal(lireNombre('abc'), null); assert.equal(lireNombre(''), null); assert.equal(lireNombre('0,07', 3), 70);
  assert.equal(fmt(3456, 1), '345,6'); assert.equal(fmt(4005, 0), '4 005'); assert.equal(fmt(70, 3), '0,070');
  const d = new Set(['a']); d.serie = new Set();
  assert.equal(sansDoublon(d, () => ({ id: 'a' })).id, 'a', 'réservoir épuisé : un exercice déjà vu avant est accepté');
  assert.throws(() => sansDoublon(d, () => ({ id: 'a' })), 'mais jamais deux fois dans la série');
});
