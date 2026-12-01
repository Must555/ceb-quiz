// Mission Maths : progression par notion, rangée dans le profil Mission CEB (localStorage « missionceb.v1 »).
// Logique pure (testée dans tests/maths.test.js) : on passe le joueur, on reçoit le joueur modifié.
//   j.maths.notions['p4/nombres-100000'] = { e: [0|1, 0|1, 0|1], meilleur: [n, n, n], series, vu }
//   j.maths.jours['2026-12-01'] = { q, b }   (questions et bonnes réponses du jour, pour les parents)
//   j.maths.vus['p4/nombres-100000'] = [45302, …]   (derniers exercices vus : ils ne reviennent pas aux séances suivantes)
import { aujourdhui } from '../app/store.js';

export const NB_QUESTIONS = 10;
export const SEUIL = 8; // une étoile par niveau à 8 bonnes réponses sur 10 (décision du 01/12/2026)
export const NIVEAUX = 3;
export const MAX_VUS = 300; // par notion : les 30 dernières séries

export const cleNotion = (annee, id) => `${annee}/${id}`;

function maths(j) {
  j.maths ??= { notions: {}, jours: {} };
  j.maths.notions ??= {};
  j.maths.jours ??= {};
  j.maths.vus ??= {};
  return j.maths;
}

export function etoilesDe(j, cle) {
  const n = j?.maths?.notions?.[cle];
  return [0, 1, 2].map((i) => !!n?.e?.[i]);
}

export const nbEtoiles = (j, cle) => etoilesDe(j, cle).filter(Boolean).length;

// Enregistre une série terminée. Renvoie { etoileGagnee, etoiles }.
export function enregistrerSerie(j, cle, niveau, bonnes, total = NB_QUESTIONS, jour = aujourdhui()) {
  if (!Number.isInteger(niveau) || niveau < 0 || niveau >= NIVEAUX) throw new RangeError('niveau');
  const m = maths(j);
  const n = (m.notions[cle] ??= { e: [0, 0, 0], meilleur: [0, 0, 0], series: 0, vu: null });
  const avant = !!n.e[niveau];
  n.series += 1;
  n.vu = jour;
  n.meilleur[niveau] = Math.max(n.meilleur[niveau] ?? 0, bonnes);
  if (total === NB_QUESTIONS && bonnes >= SEUIL) n.e[niveau] = 1;
  const d = (m.jours[jour] ??= { q: 0, b: 0 });
  d.q += total;
  d.b += bonnes;
  // On garde 120 jours d'historique au plus (le code de sauvegarde reste court).
  const jours = Object.keys(m.jours).sort();
  for (const k of jours.slice(0, Math.max(0, jours.length - 120))) delete m.jours[k];
  return { etoileGagnee: !avant && !!n.e[niveau], etoiles: etoilesDe(j, cle) };
}

// Exercices déjà vus (d'une séance à l'autre) : identifiants renvoyés par la notion (ici, le nombre de la question).
export const vusDe = (j, cle) => new Set(j?.maths?.vus?.[cle] ?? []);
export function memoriserVus(j, cle, ids) {
  const m = maths(j);
  const liste = [...(m.vus[cle] ?? []).filter((x) => !ids.includes(x)), ...ids];
  m.vus[cle] = liste.slice(-MAX_VUS);
  return m.vus[cle];
}

const notionsDe = (annee) => annee.domaines.flatMap((d) => d.notions.map((n) => ({ ...n, domaine: d.id })));

// Résumé d'une année : étoiles gagnées sur les notions prêtes.
export function resumeAnnee(j, annee) {
  const pretes = notionsDe(annee).filter((n) => n.statut === 'pret');
  const etoiles = pretes.reduce((s, n) => s + nbEtoiles(j, cleNotion(annee.id, n.id)), 0);
  const commencees = pretes.filter((n) => j?.maths?.notions?.[cleNotion(annee.id, n.id)]).length;
  const completes = pretes.filter((n) => nbEtoiles(j, cleNotion(annee.id, n.id)) === NIVEAUX).length;
  return { id: annee.id, nom: annee.nom, total: notionsDe(annee).length, pretes: pretes.length, etoiles, max: pretes.length * NIVEAUX, commencees, completes };
}

// Pour l'espace parents : par année + 7 derniers jours + dernières notions travaillées.
export function resumeMaths(j, plan, jour = aujourdhui()) {
  const annees = plan.annees.map((a) => resumeAnnee(j, a));
  const d0 = new Date(jour + 'T12:00:00');
  let q = 0, b = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(d0); d.setDate(d.getDate() - i);
    const x = j?.maths?.jours?.[aujourdhui(d)];
    if (x) { q += x.q; b += x.b; }
  }
  const titres = Object.fromEntries(plan.annees.flatMap((a) => notionsDe(a).map((n) => [cleNotion(a.id, n.id), { titre: n.titre, annee: a.nom }])));
  const recentes = Object.entries(j?.maths?.notions ?? {})
    .filter(([cle]) => titres[cle])
    .sort((x, y) => (y[1].vu ?? '').localeCompare(x[1].vu ?? ''))
    .slice(0, 5)
    .map(([cle, n]) => ({ cle, ...titres[cle], etoiles: n.e.filter(Boolean).length, vu: n.vu }));
  return { annees, semaine: { questions: q, bonnes: b }, recentes, actif: !!Object.keys(j?.maths?.notions ?? {}).length };
}
