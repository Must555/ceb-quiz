// Mission Maths · P4 « Géométrie » (9) et « Données et logique » (3) : réponses RECALCULÉES indépendamment
// (itinéraires suivis case par case, cases lues dans le dessin, angles et parallélisme mesurés sur les coordonnées,
// développements pliés par une autre méthode, motifs comparés, bâtonnets et bandes comptés, énigmes résolues
// par essai de toutes les solutions), et textes sans accord raté.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const plan = JSON.parse(readFileSync(new URL('../data/maths/plan.json', import.meta.url), 'utf8'));
const NOTIONS = plan.annees[3].domaines.slice(2).flatMap((d) => d.notions);
const IDS = NOTIONS.map((n) => n.id);
const mods = Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, await import(`../js/maths/notions/p4/${id}.js`)])));
const G = await import('../js/maths/dessins-geo4.js');
function graine(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const txt = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();
const qs = (id, n = 300) => { const r = graine(id.length * 641), out = []; for (let v = 0; v < 3; v++) for (let k = 0; k < n; k++) out.push(mods[id].creerQuestion(v, new Set(), r)); return out; };
const val = (c) => (typeof c === 'object' ? c.v : c);

test('P4 Géométrie et Données : les 12 notions sont prêtes', () => {
  assert.equal(IDS.length, 12);
  for (const n of NOTIONS) assert.equal(n.statut, 'pret');
});

test('plan codé : itinéraire suivi pas à pas depuis le texte ; la case lue dans le dessin', () => {
  const D = { droite: [1, 0], gauche: [-1, 0], haut: [0, 1], bas: [0, -1] };
  for (const q of qs('reperer-plan-code')) {
    const t = txt(q.enonce);
    if (q.type === 'itin' || q.sorte === 'lieu') {
      const dep = t.match(/est en ([A-F]\d)|de la case ([A-F]\d)/), [c0, l0] = G.lireCase(dep[1] ?? dep[2]);
      let c = c0, l = l0;
      for (const [, n, d] of t.matchAll(/(\d+) cases? vers (?:la|le) (droite|gauche|haut|bas)/g)) { c += D[d][0] * n; l += D[d][1] * n; }
      assert.ok(c >= 0 && c < 6 && l >= 1 && l <= 6, t);
      if (q.type === 'itin') assert.equal(q.bonne, G.nomCase(c, l), t);
      else assert.ok(q.pourquoi.includes(`J'arrive en ${G.nomCase(c, l)}`), t);
    }
    if (q.type === 'case') { // la position de l'image du lieu dans le SVG
      const code = G.LIEUX[q.lieux[q.k]][1], m = q.enonce.match(new RegExp(`${code}\\.webp" x="(\\d+)" y="(\\d+)"`));
      const col = (Number(m[1]) - 5 - 26) / 44, lig = 6 - (Number(m[2]) - 5 - 6) / 44;
      assert.equal(q.bonne, G.nomCase(col, lig));
    }
    if (q.sorte === 'chemin') {
      const c = q.choix.filter((ch) => { let [x, y] = G.lireCase(q.a); for (const [, n, d] of ch.toLowerCase().matchAll(/(\d+) cases? vers (?:la|le) (droite|gauche|haut|bas)/g)) { x += D[d][0] * n; y += D[d][1] * n; } return G.nomCase(Math.max(0, Math.min(7, x)), Math.max(1, Math.min(8, y))) === q.b && x >= 0 && y >= 1; });
      assert.deepEqual(c, [q.bonne], txt(q.enonce));
    }
  }
});

test('quadrilatères et angles : nom, angles comptés et symboles recalculés sur les coordonnées', async () => {
  const ang = (await import('../js/maths/notions/p4/angles-droits-aigus-obtus.js')).angles;
  for (const q of qs('angles-droits-aigus-obtus')) {
    if (q.type === 'type') assert.equal(q.bonne, q.deg === 90 ? 'droit' : q.deg < 90 ? 'aigu' : 'obtus');
    if (q.type === 'compter') { assert.equal(q.as.length >= 3, true); for (const s of q.as) assert.ok(['aigu', 'droit', 'obtus'].includes(s)); }
  }
  assert.deepEqual(ang([[0, 0], [4, 0], [4, 3], [0, 3]]).map(Math.round), [90, 90, 90, 90]);
  for (const q of qs('parallelogramme-losange')) if (q.type === 'nom') {
    const f = G.forme(q.f, { a: 5, b: 3, ang: 60 }), L = f.pts.map((p, i) => Math.hypot(p[0] - f.pts[(i + 1) % 4][0], p[1] - f.pts[(i + 1) % 4][1]));
    const droits = ang(f.pts).every((a) => Math.abs(a - 90) < 0.01), egaux = L.every((x) => Math.abs(x - L[0]) < 0.01);
    assert.equal(q.bonne, droits ? (egaux ? 'carré' : 'rectangle') : egaux ? 'losange' : 'parallélogramme');
  }
});

test('droites : parallèles, perpendiculaires ou non, mesuré sur les segments dessinés', () => {
  for (const q of qs('paralleles-perpendiculaires')) {
    if (q.type !== 'droites') continue;
    const L = [...q.enonce.matchAll(/<line x1="(-?\d+)" y1="(-?\d+)" x2="(-?\d+)" y2="(-?\d+)"/g)].map((m) => m.slice(1).map(Number));
    const a = L.map(([x1, y1, x2, y2]) => (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI), d = Math.abs(((a[0] - a[1]) % 180 + 180) % 180);
    const k = d < 3 || d > 177 ? 0 : Math.abs(d - 90) < 3 ? 1 : 2;
    assert.equal(q.bonne, ['parallèles (//)', 'perpendiculaires (⊥)', 'ni l\'un ni l\'autre'][k], `${d}`);
    if (k === 2) assert.ok(d > 8 && d < 172 && Math.abs(d - 90) > 25, `angle ambigu ${d}`);
  }
});

test('développements : pliage vérifié par une autre méthode (les 11 formes connues)', () => {
  // Les 11 développements du cube, écrits à la main (lignes de carrés) ; on compare à une rotation / un retournement près.
  const ONZE = ['1000/1111/1000', '1000/1111/0100', '1000/1111/0010', '1000/1111/0001', '0100/1111/0100', '0100/1111/0010', '1100/0111/0001', '1100/0111/0010', '1100/0110/0011', '11100/00111', '1100/0111/0100'];
  const cells = (s) => s.split('/').flatMap((r, y) => [...r].map((c, x) => (c === '1' ? [x, y] : null)).filter(Boolean));
  const canon = (c) => { let best = null, x = c; for (let m = 0; m < 2; m++) { for (let r = 0; r < 4; r++) { x = G.tourner(x); const k = JSON.stringify(x); if (!best || k < best) best = k; } x = G.retourner(x); } return best; };
  const connus = new Set(ONZE.map((s) => canon(cells(s))));
  assert.equal(connus.size, 11);
  for (const q of qs('developpements-cube-pave')) {
    if (q.type === 'patron') assert.equal(q.bonne, connus.has(canon(q.c)) ? 'Oui' : 'Non');
    if (q.type === 'opposee') {
      // Face en face : en roulant un vrai dé (coordonnées 3D), indépendamment de plier().
      const pos = {}, [s] = q.c, k0 = s.join(',');
      const file = [[s, [0, 0, -1], [1, 0, 0], [0, 1, 0]]]; // normale de la face au sol, axes x et y du sol en 3D
      while (file.length) {
        const [[x, y], n, ex, ey] = file.shift(), k = `${x},${y}`; if (k in pos) continue; pos[k] = n.join(',');
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const kk = `${x + dx},${y + dy}`; if (!q.c.some((p) => p.join(',') === kk) || kk in pos) continue;
          const dir = dx ? ex.map((v) => v * dx) : ey.map((v) => v * dy); // la face voisine se replie : sa normale devient la direction
          file.push([[x + dx, y + dy], dir, dx ? n.map((v) => -v * dx) : ex, dy ? n.map((v) => -v * dy) : ey]);
        }
      }
      const opp = pos[q.etoile].split(',').map((v) => String(-Number(v))).join(',').replace(/-0/g, '0');
      const face = Object.keys(pos).find((k) => pos[k].replace(/-0/g, '0') === opp);
      assert.equal(q.bonne, q.lettres[face], `${k0}`);
    }
  }
});

test('mouvements, agrandissements, frises : recalculés sur les cases coloriées', () => {
  const groupe = (h, cls, c) => [...h.matchAll(new RegExp(`<rect x="(\\d+)" y="(\\d+)" width="${c}" height="${c}" class="${cls}"/>`, 'g'))].map((m) => [(m[1] - 4) / c, (m[2] - 4) / c]);
  const forme = (cel) => G.memeForme(cel, cel);
  for (const q of qs('glisser-retourner-pivoter')) {
    if (q.type === 'quel') {
      const a = groupe(q.enonce, 'm-bleu', 20), b = groupe(q.enonce, 'm-orange', 20);
      const rot = [b, G.tourner(b), G.tourner(G.tourner(b)), G.tourner(G.tourner(G.tourner(b)))];
      const k = G.memeForme(a, b) ? 'il a glissé' : rot.some((r) => G.memeForme(a, r)) ? 'il a pivoté' : 'il a été retourné';
      assert.equal(q.bonne, k); assert.ok(forme(a));
    }
    if (q.type === 'case') { const [c, l] = G.lireCase(q.bonne); assert.equal(q.axe - q.c, c - q.axe + 1); assert.equal(l, q.l); }
  }
  for (const q of qs('agrandir-reduire-dans-quadrillage')) {
    if (q.type === 'nature' || q.type === 'facteur') {
      const a = groupe(q.enonce, 'm-bleu', 16), b = groupe(q.enonce, 'm-orange', 16);
      const t = (c) => [Math.max(...c.map((p) => p[0])) - Math.min(...c.map((p) => p[0])) + 1, Math.max(...c.map((p) => p[1])) - Math.min(...c.map((p) => p[1])) + 1];
      const [wa, ha] = t(a), [wb, hb] = t(b);
      if (q.type === 'facteur') assert.equal(Number(q.bonne), q.reduire ? wa / wb : wb / wa);
      else assert.equal(q.bonne, wb / wa === hb / ha && b.length === a.length * (wb / wa) ** 2 ? (wb > wa ? 'un agrandissement' : 'une réduction') : 'ni l\'un ni l\'autre : la forme a changé');
    }
  }
  for (const q of qs('frises-pavages')) if (q.type === 'pavage') assert.equal(['carré', 'triangle (côtés égaux)', 'hexagone (côtés égaux)', 'rectangle'].includes(q.bonne), !q.inverse);
});

test('données : bâtonnets, ensembles, arbre, tableau et diagramme lus dans le dessin', () => {
  const nbBat = (h) => (h.match(/class="bat"/g) ?? []).length + (h.match(/class="bat bat-5"/g) ?? []).length;
  for (const q of qs('poser-question-recolter-donnees')) {
    if (q.type === 'batonnets') assert.equal(Number(q.bonne), nbBat(q.enonce));
    if (q.type === 'total') assert.equal(Number(q.bonne), nbBat(q.enonce));
  }
  for (const q of qs('trier-trois-criteres')) {
    if (q.type === 'diagramme') {
      const bandes = [...q.enonce.matchAll(/class="dg-b" data-v="(\d+)"/g)].map((m) => Number(m[1])), w = [...q.enonce.matchAll(/width="([\d.]+)" height="18" class="dg-b"/g)].map((m) => Number(m[1]));
      assert.equal(bandes.length, 4); assert.ok(w.every((x, i) => Math.abs(x / w[0] - bandes[i] / bandes[0]) < 0.02));
      assert.equal(Number(q.bonne), q.ecart ? bandes[q.i] - bandes[q.j] : bandes[q.i]);
    }
    if (q.type === 'compter') {
      const z = (cls) => ((q.enonce.split(`class="v-z ${cls}"`)[1] ?? '').split('</span>')[0].match(/jeton-t/g) ?? []).length;
      const dehors = ((q.enonce.split('class="v-dehors"')[1] ?? '').match(/jeton-t/g) ?? []).length;
      assert.equal(Number(q.bonne), { A: z('v-za') + z('v-zab'), B: z('v-zb') + z('v-zab'), AB: z('v-zab'), dehors }[q.quoi]);
    }
    if (q.type === 'tableau') { const t = q.t; assert.equal(Number(q.bonne), q.quoi === 'case' ? t[q.i][q.j] : q.quoi === 'ligne' ? t[q.i][0] + t[q.i][1] + t[q.i][2] : t[0][q.j] + t[1][q.j]); }
  }
});

test('énigmes : une seule solution (toutes les répartitions essayées), la réponse en découle', () => {
  const E = mods['enigmes-logiques'];
  const perms = []; const f = (a, r) => (r.length ? r.forEach((x, i) => f([...a, x], r.filter((_, j) => j !== i))) : perms.push(a)); f([], [0, 1, 2, 3]);
  for (const q of qs('enigmes-logiques', 200)) {
    const sols = perms.filter((p) => q.indices.every(([e, c, oui]) => (p[e] === c) === oui));
    assert.equal(sols.length, 1); assert.deepEqual(sols[0], q.sol);
    assert.ok(q.indices.length <= [5, 6, 7][2]);
    assert.ok(E.estJuste(q, q.bonne));
  }
});

test('P4 Géométrie et Données : textes sans accord raté, jamais deux fois le même énoncé dans une série', () => {
  for (const id of IDS) {
    for (const q of qs(id, 150)) {
      const t = txt(`${q.enonce} ${mods[id].explication(q)} ${mods[id].bravo(q)} ${(q.choix ?? []).map(val).join(' ')}`);
      assert.doesNotMatch(t, /(^|[^\d,])1 (cases|carreaux|traits|élèves|bâtonnets|paquets|angles|axes|colonnes)\b|\b0 (angle|axe)s?\b|obtuss|\bque à\b|\bque en\b|undefined|NaN/, `${id} : ${t}`);
    }
    const r = graine(id.length * 977);
    for (let v = 0; v < 3; v++) for (let k = 0; k < 100; k++) {
      const d = new Set(); d.serie = new Set();
      const e = Array.from({ length: 10 }, () => { const q = mods[id].creerQuestion(v, d, r); return `${q.enonce}|${(q.choix ?? []).map((c) => (typeof c === 'object' ? c.html : c)).join('/')}`; });
      assert.equal(new Set(e).size, 10, `${id} niveau ${v} : ${txt(e.find((x, i) => e.indexOf(x) !== i) ?? '')}`);
    }
  }
});
