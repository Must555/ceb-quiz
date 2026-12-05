// Leçons de géométrie et de données de 6e primaire. La 6e est surtout une synthèse (référentiel FWB, p. 93-97 et 107) :
// chaque leçon a ses exercices propres et reprend des types d'exercices des leçons de 4e et de 5e.
//   lecon({ propres: { genre: (niveau, rnd) => question | null }, repris: { genre: [module, niveau(x) du module, genre du module] },
//           plan: [[genres du niveau 0], [niveau 1], [niveau 2]], explication, bravo })
// Une question reprise garde l'explication de son module ; son genre devient celui de la leçon (menu « un seul type »).
import { choisir, sansDoublon, lireNombre } from '../../outils.js';
import { estJuste as juste4 } from '../p4/geo.js';

// Réponse tapée : l'unité ou le nom écrit après le nombre est accepté (« 24 cm », « 8 faces », « 6 axes »).
const UNITES = /\s*(mm|cm|dm|m|km|carreaux?|cases?|faces?|arêtes?|aretes?|sommets?|cubes?|élèves?|eleves?|enfants?|axes?|côtés?|cotes?|motifs?|menus?|tenues?|possibilités?|groupes?|points?|personnes?)\.?$/i;
export function estJuste(q, r) {
  if (q.choix || q.case) return juste4(q, r);
  const t = String(r ?? '').trim().replace(UNITES, '');
  return juste4(q, t) || lireNombre(t) === Number(q.bonne);
}

export function lecon({ propres = {}, repris = {}, plan, explication = () => '', bravo = () => '' }) {
  const tous = [...new Set(plan.flat())];
  for (const g of tous) if (!propres[g] && !repris[g]) throw new Error(`Type inconnu : ${g}`);
  function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
    const voulus = deja.genres ?? null;
    let liste = plan[niveau];
    if (voulus) { liste = liste.filter((g) => voulus.has(g)); if (!liste.length) liste = tous.filter((g) => voulus.has(g)); }
    if (!liste.length) throw new Error('Ce type d\'exercice n\'existe pas dans cette leçon');
    let erreur = null;
    for (let essai = 0; essai < 16; essai++) {
      const g = choisir(rnd, liste);
      try {
        if (propres[g]) return sansDoublon(deja, () => { const q = propres[g](niveau, rnd); if (q) q.genre = g; return q; });
        const [mod, niv, genreSource] = repris[g], avant = deja.genres;
        deja.genres = new Set([genreSource]);
        try { const q = mod.creerQuestion(Array.isArray(niv) ? niv[niveau] : niv, deja, rnd); q.genre = g; q.src = g; return q; }
        finally { if (avant) deja.genres = avant; else delete deja.genres; }
      } catch (e) { erreur = e; }
    }
    throw erreur;
  }
  const source = (q) => (q.src ? repris[q.src]?.[0] : null);
  return {
    creerQuestion,
    estJuste: (q, r) => { const m = source(q); return m?.estJuste ? m.estJuste(q, r) : estJuste(q, r); },
    explication: (q) => { const m = source(q); return m ? m.explication(q) : q.type === 'situation' ? `<p>${q.pourquoi}</p>` : explication(q); },
    bravo: (q) => { const m = source(q); return m?.bravo ? m.bravo(q) : q.type === 'situation' ? q.pourquoi : bravo(q); },
    texte: (q) => { const m = source(q); return m?.texte ? m.texte(q) : q.enonce; },
  };
}
