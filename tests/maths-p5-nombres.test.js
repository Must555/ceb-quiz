// Mission Maths · P5 « Nombres et calculs » (10 notions) : réponses RECALCULÉES à partir de l'énoncé (nombres en
// lettres relus, droite graduée lue dans le dessin, suites prolongées, signes de comparaison, calculs évalués, égalités
// vérifiées des deux côtés), limites du référentiel, et jamais deux fois le même énoncé dans une série.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const plan = JSON.parse(readFileSync(new URL('../data/maths/plan.json', import.meta.url), 'utf8'));
const NOTIONS = plan.annees[4].domaines[0].notions, IDS = NOTIONS.map((n) => n.id);
const mods = Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, await import(`../js/maths/notions/p5/${id}.js`)])));
const { enLettres } = await import('../js/maths/lettres.js');
function graine(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const txt = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<pre[\s\S]*?<\/pre>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();
const nb = (s) => Number(String(s).replace(/[\s  ]/g, '').replace(',', '.'));
// « 1 234,5 × 2 » → nombre (×, :, −, parenthèses), arrondi au millième.
const evaluer = (s) => Math.round(Function(`return (${s.replace(/(\d)[\s  ](?=\d{3}\b)/g, '$1').replace(/,/g, '.').replace(/×/g, '*').replace(/:/g, '/').replace(/−/g, '-')})`)() * 1000) / 1000;
const qs = (id, n = 300) => { const r = graine(id.length * 911), out = []; for (let v = 0; v < 3; v++) for (let k = 0; k < n; k++) out.push(mods[id].creerQuestion(v, new Set(), r)); return out; };

test('P5 Nombres : les 10 notions sont prêtes', () => { assert.equal(IDS.length, 10); for (const n of NOTIONS) assert.equal(n.statut, 'pret'); });

test('nombres jusqu\'au million : lettres relues, valeur des chiffres, décompositions', () => {
  for (const q of qs('nombres-million')) {
    const t = txt(q.enonce);
    if (q.type === 'ecrire') assert.equal(t.split(': ')[1], enLettres(nb(q.bonne)));
    if (q.type === 'lire') { assert.equal(q.bonne, enLettres(nb(t.match(/lit-on ([\d ]+)/)[1]))); assert.equal(new Set(q.choix).size, 3); }
    if (q.type === 'valeur') { const [, c, n] = t.match(/chiffre (\d) dans ([\d ]+)/); const s = String(nb(n)); assert.equal(nb(q.bonne), Number(c) * 10 ** (s.length - 1 - s.indexOf(c))); }
    if (q.type === 'decomposer' && q.sens === 'recomposer') assert.equal(nb(q.bonne), evaluer(t.split('égal à ')[1].replace('?', '')));
    if (q.type === 'decomposer' && q.sens === 'decomposer') for (const c of q.choix) assert.equal(evaluer(c) === nb(t.match(/de ([\d ]+) \?/)[1]), c === q.bonne, c);
    if (q.type === 'apres') { const m = t.match(/(juste après|juste avant|([\d ]+) de (plus|moins) que) ([\d ]+) \?/); const x = nb(m[4]), pas = m[2] ? nb(m[2]) : 1, plus = m[1] === 'juste après' || m[3] === 'plus'; assert.equal(nb(q.bonne), plus ? x + pas : x - pas); }
    if (/^\d[\d ]*$/.test(q.bonne)) assert.ok(nb(q.bonne) <= 1000000);
  }
});

test('décimaux : la droite graduée lue dans le dessin ; rangs ; zéros', () => {
  for (const q of qs('decimaux-millieme')) {
    if (q.type === 'droite') {
      const lab = [...q.enonce.matchAll(/class="dr-n" text-anchor="middle">([^<]+)</g)].map((m) => nb(m[1])), x = Number(q.enonce.match(/<path d="M([\d.]+) 30/)[1]);
      const t = (x - 20) / 26, v = lab[0] + (t * (lab[1] - lab[0])) / 10;
      assert.ok(Math.abs(v - nb(q.bonne)) < 1e-9, `${lab} ${t} ${q.bonne}`);
      assert.ok((String(q.bonne).split(',')[1] ?? '').length <= 3);
    }
    if (q.type === 'rang') { const t = txt(q.enonce), [, n, r] = t.match(/Dans ([\d ,]+?) ?, quel est le chiffre des (\p{L}+(?: de mille)?)/u); const [e, d = ''] = n.replace(/ /g, '').split(','); const D = d.padEnd(3, '0'); const R = { millièmes: D[2], centièmes: D[1], dixièmes: D[0], unités: e.at(-1), dizaines: e.at(-2) ?? '0', centaines: e.at(-3) ?? '0', 'unités de mille': e.at(-4) ?? '0' }; assert.equal(q.bonne, R[r], t); }
    if (q.type === 'zero') for (const c of q.choix) assert.equal(nb(c) === nb(txt(q.enonce).match(/égal à ([\d,]+)/)[1]), c === q.bonne);
  }
});

test('suites : l\'écart est constant ; la réponse prolonge la suite ; de 0 à 2', () => {
  for (const q of qs('compter-dixiemes')) {
    const t = txt(q.enonce);
    if (q.type === 'suite' || q.type === 'trou' || q.type === 'table') {
      const s = t.split(/: |\?/).at(-1).split(';').map((x) => x.trim()).filter(Boolean).map((x) => (x === '…' ? null : nb(x)));
      if (q.type === 'suite') s.push(null);
      const i = s.indexOf(null), known = s.map((v, k) => [v, k]).filter(([v]) => v !== null), pas = (known[1][0] - known[0][0]) / (known[1][1] - known[0][1]);
      for (let k = 0; k < known.length; k++) assert.ok(Math.abs(known[k][0] - (known[0][0] + pas * (known[k][1] - known[0][1]))) < 1e-9, t);
      assert.ok(Math.abs(nb(q.bonne) - (known[0][0] + pas * (i - known[0][1]))) < 1e-9, t);
      if (q.type !== 'table') { assert.ok(s.every((v) => v === null || (v >= 0 && v <= 2))); assert.ok([0.1, 0.2, 0.5, 0.25, 0.125].includes(Math.round(Math.abs(pas) * 1000) / 1000), `${t} : pas ${pas}`); }
    }
    if (q.type === 'sauts') { const [, p, c] = t.match(/par ([\d,]+) .* arriver à ([\d,]+)/); assert.equal(Number(q.bonne), Math.round(nb(c) / nb(p))); }
  }
});

test('comparer, encadrer, arrondir, décomposer 1 : recalculés', () => {
  for (const q of qs('comparer-encadrer-dixieme')) {
    const t = txt(q.enonce);
    if (q.type === 'comparer') { const [a, b] = t.split('écrire ? ')[1].split(' … ').map(nb); assert.equal(q.bonne, a < b ? '<' : a > b ? '>' : '='); }
    if (q.type === 'ranger') { const v = t.split(': ')[1].split(';').map(nb), cro = /petit au plus grand/.test(t); assert.equal(q.bonne.split(';').map(nb).join(), [...v].sort((x, y) => (cro ? x - y : y - x)).join()); }
    if (q.type === 'encadrer') { const v = nb(t.match(/Encadre ([\d,]+)/)[1]); assert.equal(nb(q.bonne), Math.round((t.includes('… <') ? Math.floor(v * 10) : Math.floor(v * 10) + 1)) / 10); }
    if (q.type === 'arrondir') { const v = nb(t.match(/Arrondis ([\d,]+)/)[1]); assert.notEqual(Math.floor(Math.round(v * 1000) / 10) % 10, 5, `${v} : centièmes = 5`); assert.equal(nb(q.bonne), Math.round(v * 10) / 10); }
    if (q.type === 'un') { const e = t.split(': ')[1].replace('…', 'X'); const x = nb(q.bonne); assert.ok(Math.abs(evaluer(e.split('=')[1].replace('X', String(x).replace('.', ','))) - 1) < 1e-9, t); }
  }
});

test('calcul mental, additions, multiplications, divisions : calculs évalués', () => {
  for (const q of qs('calcul-mental')) if (q.type === 'calcul') { const t = txt(q.enonce); assert.equal(nb(q.bonne), evaluer(t.slice(t.indexOf(': ') + 2).replace('= …', ''))); }
  for (const q of qs('calcul-mental')) if (q.type === 'deduire') assert.equal(nb(q.bonne), evaluer(txt(q.enonce).match(/font ([\d ,×]+) \?/)[1]));
  for (const q of qs('additions-soustractions-decimaux')) {
    if (q.type === 'addition' || q.type === 'soustraction') { const t0 = txt(q.enonce), e = t0.slice(t0.indexOf(': ') + 2); assert.equal(nb(q.bonne), evaluer(e)); assert.ok(e.split(/[+−]/).length <= 3); assert.ok(e.split(/[+−]/).every((x) => (x.trim().split(',')[1] ?? '').length <= 3)); assert.ok(nb(q.bonne) > 0); }
    if (q.type === 'complement') { const [, a, c] = txt(q.enonce).match(/: ([\d,]+) \+ … = ([\d,]+)/); assert.ok(Math.abs(nb(a) + nb(q.bonne) - nb(c)) < 1e-9); }
  }
  for (const q of qs('multiplication-ecrite')) {
    const t = txt(q.enonce);
    if (q.type === 'calcul') { const [a, b] = t.slice(t.indexOf(': ') + 2).split('×').map(nb); assert.equal(nb(q.bonne), a * b); assert.ok(b < 100, 'multiplicateur de 2 chiffres'); }
    if (q.type === 'ligne' || q.type === 'erreur') {
      const L = q.enonce.match(/<pre class="pose">([\s\S]*?)<\/pre>/)[1].split('\n').filter((l) => !/─/.test(l)).map((l) => l.replace(/[×+]/, '').trim());
      const [a, b] = [Number(L[0]), Number(L[1])], vrai = [a * (b % 10), a * Math.floor(b / 10) * 10, a * b];
      if (q.type === 'ligne') assert.equal(nb(q.bonne), vrai[L.slice(2).indexOf('…')]);
      else { const faux = L.slice(2).map(Number).map((x, i) => x !== vrai[i]); const premier = faux.indexOf(true); assert.equal(q.choix.indexOf(q.bonne), premier, `${L}`); }
    }
  }
  for (const q of qs('division-ecrite')) {
    const t = txt(q.enonce);
    if (q.type === 'quotient') { const [n, d] = t.match(/: ([\d ]+) : (\d)/).slice(1).map(nb); assert.equal(n % d, 0); assert.equal(nb(q.bonne), n / d); assert.ok(d <= 9); }
    if (q.type === 'qr') { const [n, d] = t.match(/: ([\d ]+) : (\d)/).slice(1).map(nb); assert.ok(mods['division-ecrite'].estJuste(q, `${Math.floor(n / d)} reste ${n % d}`)); assert.ok(!mods['division-ecrite'].estJuste(q, `${Math.floor(n / d)} reste ${n % d + d}`)); }
    if (q.type === 'reste-possible') assert.ok(Number(q.bonne) < q.d && q.choix.filter((c) => Number(c) < q.d).length === 1);
  }
});

test('estimer et problèmes en deux étapes : ordre de grandeur, égalités, parenthèses', () => {
  for (const q of qs('estimer-calculatrice')) if (q.type === 'estimer') { const ex = evaluer(txt(q.enonce).match(/de ([\d ×+−]+) \?/)[1]); const proche = q.choix.map(nb).reduce((a, b) => (Math.abs(Math.log10(b / ex)) < Math.abs(Math.log10(a / ex)) ? b : a)); assert.equal(nb(q.bonne), proche); }
  for (const q of qs('resoudre-problemes')) {
    const t = txt(q.enonce);
    if (/^Vrai ou faux \?/.test(t)) { const [g, d] = t.split('? ')[1].split('='); assert.equal(q.bonne, evaluer(g) === evaluer(d) ? 'Vrai' : 'Faux'); }
    if (q.type === 'parentheses') assert.equal(nb(q.bonne), evaluer(t.split('parenthèses. ')[1].replace('= …', '')));
    if (/Quelle écriture est juste/.test(t)) for (const c of q.choix) { const p = c.split('='); const ok = p.every((x) => evaluer(x) === evaluer(p[0])); assert.equal(ok, c === q.bonne, c); }
    if (q.sorte === 'calcul') { const bon = q.choix.filter((c) => evaluer(c) === evaluer(q.bonne)); assert.equal(bon.length, 1, q.choix.join(' | ')); }
  }
});

test('P5 Nombres : textes sans accord raté ; jamais deux fois le même énoncé dans une série', () => {
  for (const id of IDS) {
    for (const q of qs(id, 120)) {
      const t = txt(`${q.enonce} ${mods[id].explication(q)} ${mods[id].bravo(q)} ${(q.choix ?? []).join(' ')}`);
      assert.doesNotMatch(t, /(^|[^\d,])1 (sauts|élèves|pages|caisses|équipes|sachets|traits)\b|undefined|NaN|\bque à\b|\d{1,3}(?:\s\d{3})*\d{4}/, `${id} : ${t}`);
      assert.ok(mods[id].estJuste(q, q.bonne), `${id} : bonne réponse refusée`);
    }
    const r = graine(id.length * 977);
    for (let v = 0; v < 3; v++) for (let k = 0; k < 100; k++) {
      const d = new Set(); d.serie = new Set();
      const e = Array.from({ length: 10 }, () => { const q = mods[id].creerQuestion(v, d, r); return `${q.enonce}|${(q.choix ?? []).join('/')}`; });
      assert.equal(new Set(e).size, 10, `${id} niveau ${v} : ${txt(e.find((x, i) => e.indexOf(x) !== i) ?? '')}`);
    }
  }
});

// Types ajoutés le 02/12 (comparaison avec jeuxmaths.fr) : réponses recalculées depuis l'énoncé ou le dessin.
const lireDroite = (q) => {
  const lab = [...q.enonce.matchAll(/class="dr-n" text-anchor="middle">([^<]+)</g)].map((m) => nb(m[1]));
  const pos = (x) => lab[0] + (((Number(x) - 20) / 26) * (lab[1] - lab[0])) / 10;
  const fl = q.enonce.match(/<path d="M([\d.]+) 30 l-7/), marques = [...q.enonce.matchAll(/<path d="M([\d.]+) 30 l-6[^>]*\/><text[^>]*>([ABC])</g)].map((m) => [m[2], pos(m[1])]);
  return { fleche: fl ? pos(fl[1]) : null, marques };
};
test('droites graduées (grands nombres et décimaux) : lire et placer, recalculés dans le dessin', () => {
  for (const id of ['nombres-million', 'decimaux-millieme']) for (const q of qs(id)) {
    if (q.type !== 'droite' && q.type !== 'placer') continue;
    const { fleche, marques } = lireDroite(q), t = txt(q.enonce);
    if (q.choix) {
      const cible = nb(t.match(/montre ([\d ,]+) \?/)[1]);
      assert.equal(marques.length, 3);
      assert.deepEqual(marques.filter(([, v]) => Math.abs(v - cible) < 1e-9).map(([l]) => l), [q.bonne], t);
    } else assert.ok(Math.abs(fleche - nb(q.bonne)) < 1e-9, `${t} ${q.bonne}`);
  }
});
test('calcul mental : × et : par 10, 100, 1 000 ; nombres cachés ; divisions de tête', () => {
  for (const q of qs('calcul-mental')) {
    const t = txt(q.enonce);
    if (q.type === 'x10' || q.type === 'div-tete') assert.equal(nb(q.bonne), evaluer(t.split(': ').slice(1).join(': ').replace('= …', '')), t);
    if (q.type === 'trou') { const [g, d] = t.split('? ')[1].split('='); const essai = (g + '=' + d).replace('…', q.bonne.replace(/ /g, '')); const [a, b] = essai.split('='); assert.equal(evaluer(a), evaluer(b), t); }
  }
});
test('divisions et multiplications à trou : le nombre trouvé rend l\'égalité juste', () => {
  for (const id of ['division-ecrite', 'multiplication-ecrite']) for (const q of qs(id)) {
    if (q.type !== 'trou') continue;
    const t = txt(q.enonce), [g, d] = t.split('? ')[1].replace('…', q.bonne.replace(/ /g, '')).split('=');
    const m = d.match(/^\s*([\d ]+) reste (\d+)/);
    if (m) { const [n, dv] = g.split(':').map(nb); assert.equal(Math.floor(n / dv), nb(m[1])); assert.equal(n % dv, Number(m[2])); assert.ok(Number(m[2]) < dv); } else assert.equal(evaluer(g), evaluer(d), t);
    if (id === 'division-ecrite') assert.ok(Number(t.match(/: (\d+|…) =/)[1] === '…' ? q.bonne : t.match(/: (\d+) =/)[1]) <= 9);
  }
});
test('intercaler : la réponse exemple est entre les deux nombres ; les nombres hors de l\'intervalle sont refusés', () => {
  const m = mods['comparer-encadrer-dixieme'];
  for (const q of qs('comparer-encadrer-dixieme')) {
    if (q.type !== 'intercaler') continue;
    const [a, b] = txt(q.enonce).match(/entre ([\d ,]+) et ([\d ,]+) \(/).slice(1).map(nb);
    assert.ok(nb(q.bonne) > a && nb(q.bonne) < b);
    assert.ok(m.estJuste(q, q.bonne)); assert.ok(!m.estJuste(q, String(a).replace('.', ','))); assert.ok(!m.estJuste(q, String(b).replace('.', ',')));
    assert.ok(!m.estJuste(q, '1,23456'));
  }
});
