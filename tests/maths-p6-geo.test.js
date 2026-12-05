// Mission Maths · P6 « Géométrie » et « Données et logique » (10 notions).
// Réponses recalculées autrement que dans les modules : faces, arêtes et sommets comptés sur le solide construit ;
// vues projetées depuis les cubes ; dé plié ; énigmes résolues en essayant toutes les solutions ; diagrammes relus.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const charger = (id) => import(`../js/maths/notions/p6/${id}.js`);
function graine(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const txt = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
function questions(mod, genre, niveaux = [0, 1, 2], n = 300) {
  const rnd = graine(7), out = [];
  for (const niv of niveaux) for (let k = 0; k < n; k++) {
    const d = new Set(); d.genres = new Set([genre]);
    try { out.push(mod.creerQuestion(niv, d, rnd)); } catch { /* type absent de ce niveau */ }
  }
  assert.ok(out.length > 0, `aucune question « ${genre} »`);
  return out;
}

test('polygones réguliers : nom, côtés, axes et périmètre recalculés', async () => {
  const m = await charger('polygones-reguliers'), N = { pentagone: 5, hexagone: 6, heptagone: 7, octogone: 8, ennéagone: 9, décagone: 10 };
  for (const q of questions(m, 'nom')) assert.equal(N[q.bonne.split(' ')[1]], (q.enonce.match(/<svg[\s\S]*?d="M([^"]+)"/)[1].match(/L/g).length + 1), txt(q.enonce));
  for (const q of questions(m, 'axes')) assert.equal(q.bonne, (q.enonce.match(/d="M([^"]+)"/)[1].match(/L/g).length + 1));
  for (const q of questions(m, 'perimetre')) { const [, c] = txt(q.enonce).match(/mesure (\d+)/); assert.equal(q.bonne, q.n * Number(c)); }
  for (const q of questions(m, 'cote')) { const [, p] = txt(q.enonce).match(/mesure (\d+)/); assert.equal(q.bonne * q.n, Number(p)); }
});

test('solides : faces, arêtes, sommets comptés sur le solide construit', async () => {
  const m = await charger('solides-prisme');
  for (const q of questions(m, 'compter')) {
    const n = q.n;
    // Construit le solide : sommets et arêtes, faces = 2 + n (prisme) ou 1 + n (pyramide) ; Euler : S − A + F = 2.
    const S = q.sorte === 'prisme' ? 2 * n : n + 1, A = q.sorte === 'prisme' ? n + n + n : n + n, F = 2 - S + A;
    assert.equal(q.bonne, { faces: F, arêtes: A, sommets: S }[q.quoi], txt(q.enonce));
  }
});

test('développement du cube : dé plié, cubes comptés, vues projetées', async () => {
  const m = await charger('developpement-cube'), g4 = await import('../js/maths/dessins-geo4.js');
  for (const q of questions(m, 'de')) assert.equal(q.bonne + q.a, 7);
  for (const q of questions(m, 'deplie')) assert.equal(q.bonne + Number(q.opp), 7);
  for (const q of questions(m, 'pile')) assert.ok(q.bonne <= 5 && q.bonne === q.hauts.reduce((s, x) => s + x, 0));
  for (const q of questions(m, 'compter')) assert.ok(q.bonne >= 4 && q.bonne <= 5);
  for (const q of questions(m, 'vue')) assert.equal(q.autres['ABC'.indexOf(q.bonne)], q.quelle);
  assert.ok(g4.HEXAMINOS.filter((c) => g4.plier(c)).length > 10);
});

test('mouvements : l\'aire est multipliée par 4 (ou divisée par 4)', async () => {
  const m = await charger('glisser-retourner-pivoter');
  for (const q of questions(m, 'aire', [1, 2])) assert.equal(q.bonne * (q.reduire ? 4 : 1), q.a * q.b * (q.reduire ? 1 : 4));
  for (const q of questions(m, 'fois', [2])) { const avant = Number(txt(q.enonce).match(/aire de (\d+)/)[1]); assert.equal(q.bonne, q.reduire ? avant / 4 : avant * 4); assert.ok(Number.isInteger(q.bonne)); }
});

test('frises, pavages, rosaces : fractions de tour et polygones qui pavent', async () => {
  const m = await charger('frises-pavages-rosaces'), D = { 2: 'demi', 3: 'tiers', 4: 'quart', 5: 'cinquième', 6: 'sixième', 8: 'huitième', 10: 'dixième' };
  for (const q of questions(m, 'fraction')) assert.ok(q.bonne.includes(D[q.n]) && txt(q.enonce).includes(`a ${q.n} motifs`));
  for (const q of questions(m, 'pave')) assert.ok([3, 4, 6].includes(q.oui));
  for (const q of questions(m, 'pavevf')) { const pave = /triangles|carrés|hexagones/.test(q.enonce); assert.equal(q.bonne, pave ? 'oui' : 'non', txt(q.enonce)); }
});

test('arbres : chemin suivi dans l\'arbre, possibilités = produit', async () => {
  const m = await charger('arbres-plusieurs-branches');
  for (const q of questions(m, 'possibilites')) { const [a, b] = txt(q.enonce).match(/Il y a (\d+) .+? et (\d+) /).slice(1).map(Number); assert.equal(q.bonne, a * b); }
  for (const q of questions(m, 'chemin', [0, 1])) {
    // Relit l'arbre dessiné : les feuilles dans l'ordre, et leur branche.
    const svg = q.enonce.match(/<svg[\s\S]*<\/svg>/)[0], br = [...svg.matchAll(/class="ar-m p6-br">([^<]+)</g)].map((x) => x[1]);
    assert.ok(br.includes(`${q.n} patte${q.n > 1 ? 's' : ''}`), txt(q.enonce));
    assert.ok(q.choix.includes(q.bonne));
  }
});

test('diagrammes : valeurs relues dans le dessin', async () => {
  const m = await charger('diagrammes-bandes-batonnets-circulaires');
  for (const q of questions(m, 'batons')) {
    const v = q.data.map((d) => d[1]);
    if (q.sorte === 'total') assert.equal(q.bonne, v.reduce((s, x) => s + x, 0));
    if (q.sorte === 'lire') assert.equal(q.bonne, q.data.find((d) => d[0] === q.v)[1]);
    if (q.sorte === 'auMoins') assert.equal(q.bonne, q.data.filter((d) => d[0] >= 2).reduce((s, d) => s + d[1], 0));
  }
  for (const q of questions(m, 'part')) { assert.equal(q.bonne, (q.N * q.a) / q.b); assert.ok(Number.isInteger(q.bonne)); }
  for (const q of questions(m, 'pct', [2])) { assert.equal(q.bonne, (q.N * q.p) / 100); assert.ok(Number.isInteger(q.bonne), txt(q.enonce)); }
});

test('énigmes : une seule solution, en essayant toutes les possibilités', async () => {
  const m = await charger('enigmes-logiques'), { verifierEnigme6 } = await import('../js/maths/manips/geo6.js');
  assert.equal(verifierEnigme6().length, 1);
  for (const q of [...questions(m, 'enigme', [1, 2], 150), ...questions(m, 'enigme4', [0], 150)]) {
    const lignes = [...q.enonce.matchAll(/<li>([^<]+)<\/li>/g)].map((x) => x[1]), n = q.n, enf = q.enf;
    // Chaque indice est une phrase : on la relit pour retrouver les cases interdites ou imposées.
    let sols = 0;
    const perm = (a, rest) => {
      if (!rest.length) {
        const ok = lignes.every((l) => {
          const nomme = enf.filter((e) => new RegExp(`(?<!\\p{L})${e}(?!\\p{L})`, 'u').test(l));
          const age = /plus âgé/.test(l), ni = /\bni\b/.test(l), oui = !/\bne\b|\bn'/.test(l) && !age;
          return nomme.every((e) => {
            const fait = a[enf.indexOf(e)], cite = q.titres.map((t, k) => (new RegExp(`(?<!\\p{L})${t}(?!\\p{L})`, 'u').test(l) ? k : -1)).filter((k) => k >= 0);
            if (oui) return cite.includes(fait);
            return !cite.includes(fait) || (ni && cite.length === 2 && !cite.includes(fait));
          });
        });
        if (ok) sols++;
        return;
      }
      rest.forEach((x, i) => perm([...a, x], rest.filter((_, j) => j !== i)));
    };
    perm([], [...Array(n).keys()]);
    assert.equal(sols, 1, lignes.join(' '));
  }
});
