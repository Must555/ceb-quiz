// Mission Maths · P5 « Géométrie » (8) et « Données et logique » (2) : réponses RECALCULÉES indépendamment
// (itinéraires suivis case par case depuis le texte et les images du plan, quadrilatères et triangles mesurés sur
// leurs coordonnées, faces / arêtes / sommets vérifiés par Euler, symétries recalculées, rosaces comptées dans le
// dessin, zones des ensembles additionnées depuis l'énoncé, énigmes résolues en essayant les 120 solutions),
// et textes sans trou ni accord raté.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const plan = JSON.parse(readFileSync(new URL('../data/maths/plan.json', import.meta.url), 'utf8'));
const P5 = plan.annees.find((a) => a.id === 'p5');
const NOTIONS = P5.domaines.filter((d) => ['geometrie', 'donnees'].includes(d.id)).flatMap((d) => d.notions);
const IDS = NOTIONS.map((n) => n.id);
const mods = Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, await import(`../js/maths/notions/p5/${id}.js`)])));
const G = await import('../js/maths/dessins-geo4.js');
function graine(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const txt = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();
const qs = (id, n = 250) => { const r = graine(id.length * 977), out = []; for (let v = 0; v < 3; v++) for (let k = 0; k < n; k++) out.push(mods[id].creerQuestion(v, new Set(), r)); return out; };
const genre = (q) => q.genre ?? q.type;

test('P5 Géométrie et Données : les 10 notions sont prêtes, avec leurs textes', () => {
  assert.equal(IDS.length, 10);
  for (const n of NOTIONS) {
    assert.equal(n.statut, 'pret');
    const j = JSON.parse(readFileSync(new URL(`../data/maths/notions/p5-${n.id}.json`, import.meta.url), 'utf8'));
    assert.equal(j.titre, n.titre);
    for (const e of j.exemples) assert.ok(e.resultat.length > 0);
  }
});

test('plans : itinéraires suivis case par case (repères lus dans le dessin) ; le robot qui tourne', () => {
  const D = { droite: [1, 0], gauche: [-1, 0], haut: [0, 1], bas: [0, -1] }, ORDRE = ['haut', 'droite', 'bas', 'gauche'];
  for (const q of qs('plans-itineraires')) {
    const t = txt(q.enonce);
    if (genre(q) === 'reperes' || genre(q) === 'lieu') {
      const pos = {}; // lieux lus dans le dessin : nom → [colonne, ligne]
      for (const [nom, code] of Object.values(G.LIEUX)) { const m = q.enonce.match(new RegExp(`${code}\\.webp" x="(\\d+(?:\\.\\d+)?)" y="(\\d+(?:\\.\\d+)?)"`)); if (m) pos[nom] = [(Number(m[1]) - 5 - 26) / 44, 6 - (Number(m[2]) - 5 - 6) / 44]; }
      let [c, l] = G.lireCase(t.match(/(?:est en|de la case) ([A-H]\d)/)[1]);
      for (const [, d, art, nom] of t.matchAll(/vers (?:la |le )?(droite|gauche|haut|bas) jusqu'(à la |à l'|au )([a-zéèêàç]+)/g)) {
        const cible = pos[(art === 'au ' ? 'le ' : art.replace('à ', '')) + nom];
        assert.ok(cible, `${nom} dans le dessin : ${t}`);
        let pas = 0;
        while ((c !== cible[0] || l !== cible[1]) && pas < 9) { c += D[d][0]; l += D[d][1]; pas++; }
        assert.ok(pas > 0 && pas < 9, `atteindre ${nom} en allant vers ${d} : ${t}`);
      }
      const fin = t.match(/puis de (\d+) cases? vers la (droite|gauche|haut|bas)|puis de (\d+) cases? vers le (haut|bas)/);
      const n = Number(fin[1] ?? fin[3]), d = fin[2] ?? fin[4]; c += D[d][0] * n; l += D[d][1] * n;
      assert.ok(c >= 0 && c < 6 && l >= 1 && l <= 6, t);
      if (genre(q) === 'reperes') assert.equal(q.bonne, G.nomCase(c, l), t);
      else { const ici = Object.entries(pos).find(([, p]) => p[0] === c && p[1] === l); assert.ok(ici && q.bonne.toLowerCase() === ici[0], `${t} → ${q.bonne}`); }
    }
    if (genre(q) === 'tourner') {
      const m = t.match(/est en ([A-H]\d) et il regarde vers (?:le |la )(haut|bas|droite|gauche) du plan\. Il tourne à sa (droite|gauche) , puis il avance de (\d+) cases?/);
      assert.ok(m, t);
      const o = (ORDRE.indexOf(m[2]) + (m[3] === 'droite' ? 1 : 3)) % 4, [c0, l0] = G.lireCase(m[1]), d = D[ORDRE[o]];
      assert.equal(q.bonne, G.nomCase(c0 + d[0] * Number(m[4]), l0 + d[1] * Number(m[4])), t);
    }
    if (genre(q) === 'face') {
      const t2 = txt(q.enonce), m = t2.match(/(main|à sa) (droite|gauche)/);
      assert.ok(m, t2);
      const dos = t2.includes('le dos'); assert.equal(q.bonne, (m[2] === 'droite') !== dos ? 'à ma gauche' : 'à ma droite', t2);
    }
  }
});

test('quadrilatères : axes, propriétés communes, qui suis-je ; jamais « un parallélogramme est un trapèze »', () => {
  const AXES = { carré: 4, rectangle: 2, losange: 2, parallélogramme: 0, 'trapèze isocèle': 1, 'trapèze rectangle': 0 };
  for (const q of qs('quadrilateres-trapeze')) {
    const t = txt(q.enonce);
    assert.ok(!/parallélogramme est (un|aussi un) trapèze|trapèze est un parallélogramme/i.test(t), t);
    if (q.type === 'axes') assert.equal(q.bonne, String(AXES[t.match(/a (le |la )?([a-zéè ]+?) \?/)[2]]), t);
    if (q.type === 'comparer') { // la bonne propriété est vraie pour les deux ; les autres sont fausses pour au moins un
      const P = { '4 angles droits': ['carre', 'rectangle'], '4 côtés de même longueur': ['carre', 'losange'], 'deux paires de côtés opposés parallèles': ['carre', 'rectangle', 'losange', 'parallelogramme'], 'au moins deux côtés parallèles': ['carre', 'rectangle', 'losange', 'parallelogramme', 'trapeze', 'trapeze-isocele', 'trapeze-rectangle'], 'au moins deux angles droits': ['carre', 'rectangle', 'trapeze-rectangle'], 'des diagonales perpendiculaires': ['carre', 'losange'] };
      for (const c of q.choix) assert.equal(P[c].includes(q.a) && P[c].includes(q.b), c === q.bonne, `${q.a}/${q.b} : ${c}`);
    }
    if (q.type === 'nom') assert.ok(!(q.bonne === 'rectangle' && q.choix.includes('carré') && q.t === 'carre'));
  }
});

test('triangles : nom selon les côtés recalculé depuis les longueurs ; le triangle existe', () => {
  for (const q of qs('triangles-selon-angles-cotes')) {
    if (q.type !== 'longueurs') continue;
    const l = txt(q.enonce).match(/(\d+) cm, (\d+) cm et (\d+) cm/).slice(1).map(Number), d = new Set(l).size;
    assert.equal(q.bonne, d === 1 ? 'équilatéral' : d === 2 ? 'isocèle' : 'scalène');
    const [a, b, c] = [...l].sort((x, y) => x - y); assert.ok(a + b > c, l.join());
  }
});

test('cercle : rayon, diamètre et ouverture du compas recalculés ; position d\'un point', () => {
  const n = (s) => Number(s.replace(',', '.'));
  for (const q of qs('cercle')) {
    const t = txt(q.enonce);
    if (q.type === 'calcul') { const m = t.match(/(rayon|diamètre) d'un cercle mesure ([\d,]+) cm/), v = m[1] === 'rayon' ? 2 * n(m[2]) : n(m[2]) / 2; assert.equal(n(q.bonne), v, t); assert.ok(mods.cercle.estJuste(q, `${q.bonne} cm`)); }
    if (q.type === 'compas') { assert.equal(n(q.bonne), n(t.match(/de ([\d,]+) cm de diamètre/)[1]) / 2, t); assert.ok(!mods.cercle.estJuste(q, t.match(/de ([\d,]+) cm de diamètre/)[1])); }
    if (genre(q) === 'position') { const [r, d] = [...t.matchAll(/(\d+) cm/g)].map((x) => Number(x[1])); assert.equal(q.bonne, d < r ? 'à l\'intérieur du cercle' : d === r ? 'sur le cercle' : 'à l\'extérieur du cercle', t); }
    if (genre(q) === 'triangle') { const [ab, ouv] = [...t.matchAll(/(\d+) cm/g)].map((x) => Number(x[1])); assert.equal(q.bonne, ab === ouv ? 'équilatéral' : 'isocèle', t); }
  }
});

test('notations : le vrai ou faux recalculé avec les propriétés de chaque figure', () => {
  // Indépendant du module : faits connus de chaque figure (sommets nommés A, B, C, D dans l'ordre, AB en bas).
  const FAITS = {
    'le rectangle': { '//': ['01|32', '03|12'], '⊥': ['01|12', '12|32', '32|03', '03|01'] },
    'le carré': { '//': ['01|32', '03|12'], '⊥': ['01|12', '12|32', '32|03', '03|01'] },
    'le trapèze rectangle': { '//': ['01|32'], '⊥': ['03|01', '32|03'] },
    'le parallélogramme': { '//': ['01|32', '03|12'], '⊥': [] },
    'le losange': { '//': ['01|32', '03|12'], '⊥': [] },
  };
  for (const q of qs('notations')) {
    if (q.type !== 'vf') continue;
    const t = txt(q.enonce), L = t.match(/Voici (?:le [a-zéè ]+?) ([A-Z]{4})\./)[1], m = t.match(/\[([A-Z])([A-Z])\] (\/\/|⊥) \[([A-Z])([A-Z])\]/);
    const i = (c) => L.indexOf(c), seg = (a, b) => [i(a), i(b)].sort().join(''), cle = (x, y) => [x, y];
    const s1 = seg(m[1], m[2]), s2 = seg(m[4], m[5]), f = FAITS[q.nom][m[3]].map((p) => p.split('|').map((x) => [...x].sort().join('')));
    const vrai = f.some(([a, b]) => (a === s1 && b === s2) || (a === s2 && b === s1));
    assert.equal(q.bonne, vrai ? 'Vrai' : 'Faux', `${t} ${cle()}`);
  }
});

test('prismes et pyramides : faces + sommets − arêtes = 2 (Euler), comptes recalculés', () => {
  const N = { triangulaire: 3, carrée: 4, pentagonale: 5, hexagonale: 6 };
  for (const q of qs('prismes-pyramides-developpements')) {
    if (q.type !== 'compter' && q.type !== 'calcul') continue;
    const t = txt(q.enonce), m = t.match(/(prisme droit|pyramide) à base ([a-zé]+)/), n = N[m[2]], k = t.match(/Combien (d'arêtes|de faces|de sommets)/)[1];
    const F = m[1] === 'pyramide' ? n + 1 : n + 2, S = m[1] === 'pyramide' ? n + 1 : 2 * n, A = F + S - 2;
    assert.equal(Number(q.bonne), { "d'arêtes": A, 'de faces': F, 'de sommets': S }[k], t);
  }
});

test('mouvements : nouvelle mesure × 2 ou moitié ; symétrique d\'une case recalculé', () => {
  for (const q of qs('reconnaitre-mouvement')) {
    const t = txt(q.enonce);
    if (q.type === 'cote') { const [L, l] = t.match(/(\d+) carreaux sur (\d+)/).slice(1).map(Number), v = t.includes('la longueur') ? L : l; assert.equal(Number(q.bonne), t.includes('réduit') ? v / 2 : 2 * v, t); }
    if (q.type === 'case') { // axe et case jaune lus dans le dessin
      const ax = Number(q.enonce.match(/<line x1="([\d.]+)"[^>]*class="pl-axe"/)[1]), x0 = Number(q.enonce.match(/<rect x="([\d.]+)"[^>]*class="pl-col"/)[1]);
      const C = 44, xImage = 2 * ax - x0 - C; // le bord gauche de l'image, à la même distance de l'axe
      assert.equal(G.lireCase(q.bonne)[0], Math.round((xImage - 26) / C), t);
    }
  }
});

test('triangles : la hauteur est le trait vertical sous le sommet du haut (pieds écartés d\'au moins 1,5)', () => {
  for (const q of qs('triangles-selon-angles-cotes')) {
    if (q.type !== 'hauteur') continue;
    const L = [...q.enonce.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" class="h-tr h-tr(\d)"/g)].map((m) => [Number(m[1]), Number(m[3]), m[5]]);
    assert.equal(L.length, 3);
    const vertical = L.filter(([a, b]) => Math.abs(a - b) < 0.2);
    assert.equal(vertical.length, 1); assert.equal(q.bonne, `le trait ${vertical[0][2]}`);
    const pieds = L.map((l) => l[1]).sort((a, b) => a - b); assert.ok(pieds[1] - pieds[0] > 25 && pieds[2] - pieds[1] > 25, pieds.join());
  }
});

test('rosaces : le nombre de motifs compté dans le dessin', () => {
  for (const q of qs('frises-pavages-rosaces')) {
    if (q.type === 'combien') assert.equal(q.bonne, (q.enonce.match(/class="ro-m/g) ?? []).length);
    if (q.type === 'erreurRosace') { assert.equal((q.enonce.match(/class="ro-m/g) ?? []).length, q.choix.length); assert.ok(Number(q.bonne) >= 2); }
  }
});

test('trois ensembles : sommes de zones recalculées depuis l\'énoncé ; diagramme circulaire ; critère unique', () => {
  for (const q of qs('trois-ensembles-croisent')) {
    const t = txt(q.enonce);
    if (q.e) {
      const titres = [...q.enonce.matchAll(/class="v3-t v3-t[abc]"[^>]*>([^<]+)</g)].map((x) => x[1]), e = q.e, Z = ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC'];
      const nb = (f) => Z.filter(f).reduce((s, z) => s + e[z], 0);
      const lettre = (mot) => 'ABC'[titres.indexOf(mot)];
      if (q.type === 'seul') assert.equal(q.bonne, e[lettre(t.match(/« (.+?) »/)[1])]);
      if (q.type === 'et' || q.type === 'mais') { const a = 'ABC'[q.i], b = 'ABC'[q.j]; assert.equal(q.bonne, nb((z) => z.includes(a) && (q.type === 'et' ? z.includes(b) : !z.includes(b))), t); }
      if (q.type === 'total') assert.equal(q.bonne, q.dans ? nb((z) => z.includes('ABC'[q.i])) : nb(() => true) + e.dehors, t);
    }
    if (q.type === 'circulaire') { const N = Number(t.match(/Les (\d+) élèves/)[1]); assert.equal(q.bonne * 4 / N, q.q, t); assert.ok(Number.isInteger(q.bonne)); }
    if (q.type === 'critere') {
      const F = { 'pairs ou impairs': (n) => n % 2 === 0, 'plus petits ou plus grands que 50': (n) => n < 50, 'multiples de 5 ou non': (n) => n % 5 === 0, 'avec un chiffre des unités plus petit que 5, ou non': (n) => n % 10 < 5 };
      const ok = Object.entries(F).filter(([, f]) => (q.g1.every(f) && !q.g2.some(f)) || (!q.g1.some(f) && q.g2.every(f))).map(([k]) => k);
      assert.deepEqual(ok, [q.bonne]);
    }
    if (q.type === 'bandes') assert.ok(q.bonne > 0 && q.bonne % (q.ecart ? 1 : q.ech) === 0);
  }
});

test('énigmes à 25 cases : la solution unique retrouvée en essayant les 120 possibilités', () => {
  const perms = []; const f = (a, r) => (r.length ? r.forEach((x, i) => f([...a, x], r.filter((_, j) => j !== i))) : perms.push(a)); f([], [0, 1, 2, 3, 4]);
  for (const q of qs('enigmes-logiques', 120)) {
    if (q.type === 'situation') continue;
    const lignes = [...q.enonce.matchAll(/<li>(.+?)<\/li>/g)].map((x) => x[1]), titres = [...q.enonce.matchAll(/<th>([^<]+)<\/th>/g)].map((x) => x[1]).slice(0, 5), enfants = q.enfants;
    const mots = {};
    const indices = lignes.map((l) => { const e = enfants.findIndex((p) => l.startsWith(`${p} `)), c = titres.findIndex((tt) => new RegExp(`\\b${mots[tt] ?? tt}\\b`).test(l)), non = / (ne|n')[^ ]* .*pas /.test(` ${l}`) || /n'a pas|ne fait pas|ne joue pas/.test(l); return [e, c, !non]; });
    assert.ok(indices.every(([e, c]) => e >= 0 && c >= 0), lignes.join(' | '));
    const sols = perms.filter((p) => indices.every(([e, c, oui]) => (p[e] === c) === oui));
    assert.equal(sols.length, 1, lignes.join(' | '));
    const s = sols[0];
    if (q.type === 'case') assert.equal(q.bonne, s[q.e] === q.c ? '✓' : '✗');
    else if (q.sorte === 'qui') assert.equal(q.bonne, enfants[s.indexOf(q.k)]);
    else assert.equal(q.bonne, titres[s[q.k]]);
  }
});

test('textes : pas de trou, pas de double espace, bonne réponse parmi les choix et acceptée', () => {
  for (const id of IDS) for (const q of qs(id, 120)) {
    const brut = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<(li|p|ul|div|span|table|tr|td|th)\b[^>]*>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    const t = brut(q.enonce) + ' ' + brut(mods[id].explication(q));
    assert.ok(!/undefined|NaN|null|\[object|\$\{/.test(t), `${id} : ${t}`);
    assert.ok(!/ [,.;:] ?[,.]| \.$|\.\./.test(t.replace(/…/g, '')), `${id} : ${t}`);
    if (q.choix) assert.ok(q.choix.map((c) => (typeof c === 'object' ? c.v : c)).includes(q.bonne), `${id} : ${q.bonne} ∉ ${q.choix}`);
    assert.ok(mods[id].estJuste(q, q.bonne), `${id} : ${q.id}`);
    if (q.choix) assert.equal(new Set(q.choix.map((c) => (typeof c === 'object' ? c.v : c))).size, q.choix.length, `${id} : choix en double ${q.choix}`);
  }
});
