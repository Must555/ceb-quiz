// Mission Maths · menu « un seul type d'exercice » (toutes les notions prêtes, P1 à P6).
// Chaque type tiré par un module a un nom ; chaque choix du menu donne, à chacun de ses niveaux, des séries de 10 questions
// de ce seul type, jamais deux fois la même, y compris sur plusieurs séances (questions déjà vues).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { genreDe, serieDuType } from '../js/maths/outils.js';
import { typesExercices } from '../scripts/maths.mjs';

const plan = JSON.parse(readFileSync(new URL('../data/maths/plan.json', import.meta.url), 'utf8'));
const noms = JSON.parse(readFileSync(new URL('../data/maths/types-exercices.json', import.meta.url), 'utf8'));
const pretes = plan.annees.flatMap((a) => a.domaines.flatMap((d) => d.notions.filter((n) => n.statut === 'pret').map((n) => `${a.id}/${n.id}`)));
// mulberry32 (comme Math.random, des tirages indépendants ; le générateur linéaire des autres tests lie les tirages).
function graine(x) { return () => { x = (x + 0x6d2b79f5) | 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

test('types d\'exercices : le fichier des noms ne parle que de notions prêtes', () => {
  for (const cle of Object.keys(noms).filter((k) => k !== '_doc')) assert.ok(pretes.includes(cle), cle);
});

for (const cle of pretes) {
  const mod = await import(`../js/maths/notions/${cle}.js`);
  test(`${cle} : chaque type d'exercice a un nom ; séries d'un seul type sans répétition`, () => {
    // Leçon à variantes (ex. P5 division, « grands nombres » / « avec les tables ») : un menu par variante.
    for (const variante of mod.VARIANTES ?? [null]) {
      const { menu, sansNom } = typesExercices(mod, noms[cle], variante ? { variante: variante.id } : {});
      // Une notion à un seul type (énigmes, problèmes) n'a pas de menu ; sinon, tout type rencontré est nommé.
      if (Object.keys(noms[cle] ?? {}).length || sansNom.length > 1) assert.deepEqual(sansNom, [], `types sans nom${variante ? ` (${variante.id})` : ''} : ${sansNom.join(', ')}`);
      for (const k of Object.keys(noms[cle] ?? {})) assert.ok(noms[cle][k].length <= 40, `nom trop long : ${noms[cle][k]}`);
      const rnd = graine(cle.length * 31 + (variante ? variante.id.length : 0));
      for (const t of menu) {
        const vus = new Set();
        for (let seance = 0; seance < 3; seance++) {
          const deja = new Set(vus); deja.serie = new Set();
          if (variante) deja.variante = variante.id;
          const qs = serieDuType(mod, t, deja, 10, rnd);
          for (const q of qs) assert.ok(t.genres.includes(genreDe(q)), `${t.nom} : ${genreDe(q)}`);
          assert.equal(new Set(qs.map((q) => q.id)).size, 10, `${t.nom} : une question revient dans la série`);
          qs.forEach((q) => vus.add(q.id));
        }
      }
    }
  });
}
