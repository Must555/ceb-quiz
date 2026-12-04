// Mission Maths : plan des 188 notions, nombres en lettres, exercices générés, manipulation,
// progression (étoiles), pages générées, code de sauvegarde compact et QR code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { enLettres, espacer, chiffre } from '../js/maths/lettres.js';
import * as P4N1 from '../js/maths/notions/p4/nombres-100000.js';
import { etapeNumeration } from '../js/maths/manips/numeration.js';
import { enregistrerSerie, etoilesDe, resumeAnnee, resumeMaths, cleNotion, memoriserVus, vusDe, MAX_VUS, SEUIL, NB_QUESTIONS } from '../js/maths/progression.js';
import { genererMaths, MAX_TITRE, MAX_DESCRIPTION } from '../scripts/maths.mjs';
import * as store from '../js/app/store.js';
import { qrMatrice, qrSvg, capacite } from '../js/app/qr.js';

const lire = (c) => readFileSync(new URL(`../${c}`, import.meta.url), 'utf8');
const plan = JSON.parse(lire('data/maths/plan.json'));
const notions = (a) => a.domaines.flatMap((d) => d.notions.map((n) => ({ ...n, domaine: d.id })));

// Générateur pseudo-aléatoire reproductible.
function graine(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }

test('plan : 188 notions, réparties comme décidé le 01/12/2026', () => {
  const attendu = { p1: 25, p2: 30, p3: 33, p4: 33, p5: 34, p6: 33 };
  assert.deepEqual(Object.fromEntries(plan.annees.map((a) => [a.id, notions(a).length])), attendu);
  assert.equal(plan.annees.reduce((s, a) => s + notions(a).length, 0), 188);
  assert.deepEqual(plan.domaines.map((d) => d.nom), ['Nombres et calculs', 'Grandeurs et mesures', 'Géométrie', 'Données et logique']);
  assert.equal(plan.publie, false, 'Mission Maths n\'est pas encore lancée');
});

test('plan : chaque notion renvoie au bon champ du référentiel et aux pages de son année', () => {
  const champ = { geometrie: '1', mesures: '2', nombres: '3', donnees: '4' };
  const pages = { p1: [25, 34], p2: [35, 47], p3: [48, 62], p4: [63, 77], p5: [78, 92], p6: [93, 107] };
  for (const a of plan.annees) {
    assert.deepEqual(a.domaines.map((d) => d.id), ['nombres', 'mesures', 'geometrie', 'donnees'], a.id);
    const ids = new Set();
    for (const n of notions(a)) {
      assert.match(n.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, `${a.id}/${n.id}`);
      assert.ok(!ids.has(n.id), `id en double : ${a.id}/${n.id}`); ids.add(n.id);
      assert.ok(n.bloc.split('-').every((b) => b.startsWith(champ[n.domaine] + '.')), `${a.id}/${n.id} : bloc ${n.bloc} hors du champ ${champ[n.domaine]}`);
      for (const p of n.pages.split('-').map(Number)) assert.ok(p >= pages[a.id][0] && p <= pages[a.id][1], `${a.id}/${n.id} : page ${p}`);
      assert.ok(['pret', 'a-venir'].includes(n.statut));
    }
  }
});

test('plan : chaque notion prête a son contenu et ses exercices', () => {
  for (const a of plan.annees) for (const n of notions(a).filter((x) => x.statut === 'pret')) {
    const c = JSON.parse(lire(`data/maths/notions/${a.id}-${n.id}.json`));
    assert.equal(c.annee, a.id); assert.equal(c.id, n.id);
    assert.ok(existsSync(new URL(`../js/maths/notions/${a.id}/${n.id}.js`, import.meta.url)), `exercices de ${a.id}/${n.id}`);
    assert.ok(c.seo.titre.length <= MAX_TITRE, c.seo.titre);
    assert.ok(c.seo.description.length <= MAX_DESCRIPTION, `${c.seo.description.length} caractères`);
    for (const k of ['objectifs', 'exemples', 'pieges']) assert.ok(c[k].length >= 2, `${a.id}/${n.id} : ${k}`);
    assert.match(c.miseAJour, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test('nombres en lettres : Belgique et orthographe rectifiée', () => {
  const cas = {
    0: 'zéro', 17: 'dix-sept', 21: 'vingt-et-un', 70: 'septante', 71: 'septante-et-un', 80: 'quatre-vingts', 81: 'quatre-vingt-un',
    90: 'nonante', 91: 'nonante-et-un', 100: 'cent', 101: 'cent-un', 180: 'cent-quatre-vingts', 200: 'deux-cents', 201: 'deux-cent-un',
    1000: 'mille', 1001: 'mille-un', 2000: 'deux-mille', 12009: 'douze-mille-neuf', 23008: 'vingt-trois-mille-huit',
    45302: 'quarante-cinq-mille-trois-cent-deux', 70405: 'septante-mille-quatre-cent-cinq', 80000: 'quatre-vingt-mille',
    80612: 'quatre-vingt-mille-six-cent-douze', 100000: 'cent-mille', 200000: 'deux-cent-mille', 300300: 'trois-cent-mille-trois-cents',
    61061: 'soixante-et-un-mille-soixante-et-un', 99999: 'nonante-neuf-mille-neuf-cent-nonante-neuf',
  };
  for (const [n, l] of Object.entries(cas)) assert.equal(enLettres(Number(n)), l, n);
  for (let n = 0; n <= 100000; n++) assert.doesNotMatch(enLettres(n), /--|\s|milles|cents-|vingts-/, String(n));
  assert.equal(enLettres(1000000), 'un million'); assert.equal(enLettres(1000001), 'un million un'); assert.throws(() => enLettres(1e12)); assert.throws(() => enLettres(-1)); assert.throws(() => enLettres(1.5));
  assert.equal(espacer(45302), '45 302'); assert.equal(espacer(100000, ' '), '100 000'); assert.equal(chiffre(45302, 3), 5);
});

test('P4 « nombres jusqu\'à 100 000 » : 3 × 500 séries sans doublon ni erreur', () => {
  const rnd = graine(42);
  for (let niveau = 0; niveau < 3; niveau++) for (let k = 0; k < 500; k++) {
    const deja = new Set();
    const qs = Array.from({ length: NB_QUESTIONS }, () => P4N1.creerQuestion(niveau, deja, rnd));
    assert.equal(new Set(qs.map((q) => q.id ?? q.n)).size, NB_QUESTIONS, 'deux fois le même exercice dans une série');
    for (const q of qs.filter((x) => x.type !== 'probleme')) {
      assert.ok(q.n >= 1000 && q.n <= 100000);
      if (niveau === 0) assert.ok(q.n <= 9999);
      if (niveau === 1) assert.ok(q.n >= 10000 && q.n <= 99999);
      if (niveau === 2) assert.match(String(q.n).slice(1), /0/, 'le défi contient un zéro');
      if (q.type === 'chiffres') { assert.ok(P4N1.estJuste(q, String(q.n))); assert.ok(P4N1.estJuste(q, espacer(q.n, ' '))); assert.ok(!P4N1.estJuste(q, String(q.n + 1))); assert.ok(q.enonce.includes(enLettres(q.n))); }
      if (q.type === 'rang') assert.equal(q.bonne, String(chiffre(q.n, q.r)));
      if (q.type === 'lettres') assert.equal(q.bonne, enLettres(q.n));
      if (q.type === 'zeros') assert.equal(q.bonne, espacer(q.n));
      if (q.choix) {
        assert.equal(q.choix.length, 4); assert.equal(new Set(q.choix).size, 4); assert.ok(q.choix.includes(q.bonne));
        assert.ok(P4N1.estJuste(q, q.bonne)); assert.ok(q.choix.filter((c) => P4N1.estJuste(q, c)).length === 1);
      }
      assert.ok(P4N1.explication(q).length > 20);
    }
  }
});

test('tableau de numération : chaque rang tourne de 0 à 9, sans dépasser 100 000', () => {
  assert.deepEqual(etapeNumeration(9, 0, 1, 100000), { valeur: 0, message: 'Après 9, la roue des unités revient à 0 (ici, pas d\'échange : pour avancer, clique sur + de la colonne de gauche).' });
  assert.deepEqual(etapeNumeration(0, 0, -1, 100000), { valeur: 9, message: 'Avant 0, la roue des unités revient à 9.' });
  assert.equal(etapeNumeration(45302, 1, -1, 100000).valeur, 45392, 'les autres rangs ne bougent pas');
  assert.equal(etapeNumeration(45992, 2, 1, 100000).valeur, 45092);
  assert.equal(etapeNumeration(5, 3, 1, 100000).valeur, 1005);
  assert.equal(etapeNumeration(0, 5, 1, 100000).valeur, 100000);
  assert.equal(etapeNumeration(100000, 0, 1, 100000).valeur, 100000, 'on ne dépasse pas 100 000');
  assert.equal(etapeNumeration(5, 5, 1, 100000).valeur, 5, '100 005 refusé');
  assert.equal(etapeNumeration(0, 4, -1, 100000).valeur, 90000);
  assert.equal(etapeNumeration(100000, 5, -1, 100000).valeur, 0, '1 centaine de mille − 1 = 0');
  assert.equal(etapeNumeration(0, 5, -1, 100000).valeur, 0, '900 000 refusé');
});

test('étoiles : une par niveau à 8 sur 10, enregistrées dans le profil', () => {
  const j = store.nouveauJoueur('Lea', 'renard', '#fff');
  const cle = cleNotion('p4', 'nombres-100000');
  assert.equal(SEUIL, 8);
  assert.deepEqual(enregistrerSerie(j, cle, 0, 7, 10, '2026-12-01'), { etoileGagnee: false, etoiles: [false, false, false] });
  assert.deepEqual(enregistrerSerie(j, cle, 0, 8, 10, '2026-12-01'), { etoileGagnee: true, etoiles: [true, false, false] });
  assert.equal(enregistrerSerie(j, cle, 0, 10, 10, '2026-12-02').etoileGagnee, false, 'pas deux fois la même étoile');
  enregistrerSerie(j, cle, 2, 9, 10, '2026-12-02');
  assert.deepEqual(etoilesDe(j, cle), [true, false, true]);
  assert.equal(enregistrerSerie(j, cle, 1, 3, 10, '2026-12-02').etoileGagnee, false, 'une étoile ne se perd jamais');
  assert.deepEqual(j.maths.jours['2026-12-01'], { q: 20, b: 15 });
  assert.equal(j.maths.notions[cle].meilleur[0], 10);
  assert.throws(() => enregistrerSerie(j, cle, 3, 8));
  const p4 = plan.annees.find((a) => a.id === 'p4');
  const r = resumeAnnee(j, p4);
  assert.equal(r.etoiles, 2); assert.equal(r.max, r.pretes * 3); assert.equal(r.commencees, 1);
  const m = resumeMaths(j, plan, '2026-12-02');
  assert.equal(m.semaine.questions, 50); assert.equal(m.recentes[0].cle, cle); assert.ok(m.actif);
  for (let d = 1; d <= 130; d++) enregistrerSerie(j, cle, 0, 5, 10, `2027-${String(1 + Math.floor((d - 1) / 28)).padStart(2, '0')}-${String(1 + ((d - 1) % 28)).padStart(2, '0')}`);
  assert.equal(Object.keys(j.maths.jours).length, 120, 'on garde 120 jours au plus');
});

test('exercices déjà vus : ils ne reviennent pas aux séances suivantes', () => {
  const j = store.nouveauJoueur('Tom', 'renard', '#fff');
  const cle = 'p4/nombres-100000', rnd = graine(7);
  const vusTous = [];
  for (let seance = 0; seance < 30; seance++) {
    const deja = vusDe(j, cle);
    const qs = Array.from({ length: NB_QUESTIONS }, () => P4N1.creerQuestion(0, deja, rnd));
    const ids = qs.map((q) => q.n);
    for (const n of ids) assert.ok(!vusTous.slice(-MAX_VUS).includes(n), `${n} déjà vu dans une séance précédente`);
    vusTous.push(...ids);
    memoriserVus(j, cle, ids);
  }
  assert.equal(j.maths.vus[cle].length, MAX_VUS);
  memoriserVus(j, cle, [1, 2]);
  assert.equal(j.maths.vus[cle].length, MAX_VUS, 'on garde les 300 derniers');
  assert.deepEqual(j.maths.vus[cle].slice(-2), [1, 2]);
});

test('pages générées : entrée, 6 années, notions prêtes ; noindex tant que ce n\'est pas lancé', async () => {
  const { out, sitemap } = await genererMaths(async (c) => JSON.parse(lire(c)));
  const pretes = plan.annees.flatMap((a) => notions(a).filter((n) => n.statut === 'pret').map((n) => `maths/${a.id}/${n.id}.html`));
  assert.deepEqual(Object.keys(out).sort(), ['maths/index.html', 'maths/fiche.html', ...plan.annees.map((a) => `maths/${a.id}/index.html`), ...pretes].sort());
  assert.deepEqual(sitemap, []);
  for (const [chemin, html] of Object.entries(out)) {
    assert.match(html, /<meta name="robots" content="noindex">/, chemin);
    assert.doesNotMatch(html, /undefined|\[object |NaN/, chemin);
    const titre = html.match(/<title>(.*?)<\/title>/)[1].replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    assert.ok(titre.length <= MAX_TITRE, `${chemin} : titre de ${titre.length} caractères`);
    const desc = html.match(/<meta name="description" content="(.*?)">/)[1].replace(/&#39;/g, "'");
    assert.ok(desc.length <= MAX_DESCRIPTION, `${chemin} : description de ${desc.length} caractères`);
    // Liens internes vers des notions : toujours des pages qui existent.
    const dossier = chemin.replace(/[^/]*$/, '');
    for (const [, lien] of html.matchAll(/href="([a-z0-9-]+\.html)"/g)) assert.ok(out[dossier + lien], `${chemin} → ${lien}`);
  }
  const page = out['maths/p4/nombres-100000.html'];
  assert.match(page, /data-annee="p4" data-notion="nombres-100000" data-manip="numeration"/);
  assert.match(page, /js\/maths\/page-notion\.js/);
  assert.match(page, /bloc 3\.1/);
});

test('code de sauvegarde compact : aller-retour, historique local conservé, ancien code accepté', async () => {
  const j = store.nouveauJoueur('Noé', 'renard', '#ffd166');
  j.xp = 1234; j.historique = ['q1', 'q2'];
  for (let d = 1; d <= 40; d++) j.jours[`2026-11-${String(d).padStart(2, '0')}`] = { questions: 1, bonnes: 1 };
  for (let i = 0; i < 12; i++) j.sessions.push({ i });
  enregistrerSerie(j, 'p4/nombres-100000', 0, 9, 10, '2026-12-01');
  const code = await store.exporterCompact(j);
  assert.match(code, /^z1\.[A-Za-z0-9_-]+$/);
  const recu = await store.lireCode(code);
  assert.equal(recu.pseudo, 'Noé'); assert.equal(recu.xp, 1234);
  assert.deepEqual(recu.maths.notions['p4/nombres-100000'].e, [1, 0, 0]);
  assert.equal(recu.historique.length, 0); assert.deepEqual(recu.maths.vus, {}); assert.equal(recu.sessions.length, 5); assert.equal(Object.keys(recu.jours).length, 21);
  // Installé sur un appareil qui a déjà ce joueur : l'historique local reste.
  store.installerJoueur({ ...j });
  const installe = store.installerJoueur(recu);
  assert.deepEqual(installe.historique, ['q1', 'q2']);
  assert.equal(store.joueurActif().id, j.id);
  // L'ancien code (complet) fonctionne toujours.
  assert.equal((await store.lireCode(store.exporterJoueur(j))).pseudo, 'Noé');
  await assert.rejects(store.lireCode('z1.abc'));
  assert.throws(() => store.installerJoueur({ pseudo: 'sans id' }));
});

test('QR code par paliers : un gros profil tient toujours, l\'import complète sans effacer', async () => {
  const { LIEN_MAX } = await import('../js/app/qr-sauvegarde.js');
  const j = store.nouveauJoueur('Gros', '🦊', '#fff');
  j.xp = 18450;
  for (let i = 0; i < 4000; i++) j.historique.push(`q-${i}`);
  for (let i = 0; i < 50; i++) j.sessions.push({ mode: 'entrainement', questions: 20, bonnes: 15, i });
  for (let d = 1; d <= 60; d++) j.jours[`2026-10-${String(d).padStart(2, '0')}`] = { questions: 40, bonnes: 30, sessions: 2, secondes: 1200 + d, mat: { ma: d, fr: 40 - d } };
  for (let i = 0; i < 190; i++) j.notions[`notion-${i}`] = { r: Array.from({ length: 12 }, (_, k) => ((i * k) % 3) / 2), vu: `2026-11-${10 + (i % 18)}` };
  for (let i = 0; i < 150; i++) j.aRevoir[`m:modele-${i}`] = { notion: `notion-${i}`, boite: 1 + (i % 4), due: `2026-12-0${1 + (i % 9)}` };
  enregistrerSerie(j, 'p4/decimaux', 1, 9, 10, '2026-12-01');
  const base = 'https://missionceb.be/app/#import=';
  const r = await store.exporterPourQR(j, LIEN_MAX - base.length);
  assert.ok(r.tient, 'le QR code est créé');
  assert.ok(r.palier >= 1, 'ce gros profil est allégé');
  assert.ok((base + r.code).length <= LIEN_MAX);
  const recu = await store.lireCode(r.code);
  assert.deepEqual(recu.maths.notions['p4/decimaux'].e, [0, 1, 0], 'les étoiles Mission Maths voyagent toujours');
  assert.equal(recu.xp, 18450);
  // Sur un appareil qui a déjà ce joueur : ce que le QR n'apporte pas reste.
  store.installerJoueur(JSON.parse(JSON.stringify(j)));
  const installe = store.installerJoueur(recu);
  assert.equal(Object.keys(installe.jours).length, 60, 'les jours de l\'appareil restent');
  assert.equal(installe.sessions.length, 50);
  assert.equal(installe._qr, undefined);
  // Petit profil : tout passe (palier 0).
  const p = store.nouveauJoueur('Petit', '🦊', '#fff');
  assert.equal((await store.exporterPourQR(p, LIEN_MAX - base.length)).palier, 0);
});

test('QR code : tailles, motifs de repérage, capacité', () => {
  assert.equal(qrMatrice('HELLO').length, 21);
  assert.equal(capacite(1, 'M'), 14); assert.equal(capacite(40, 'L'), 2953); assert.equal(capacite(40, 'M'), 2331);
  for (let v = 1; v < 40; v++) assert.ok(capacite(v + 1, 'L') > capacite(v, 'L'));
  for (const [n, v] of [[14, 1], [15, 2], [capacite(10, 'M'), 10], [capacite(10, 'M') + 1, 11], [2331, 40]]) {
    const m = qrMatrice('x'.repeat(n), 'M');
    assert.equal(m.length, v * 4 + 17, `${n} octets → version ${v}`);
    const t = m.length;
    // Motifs de repérage (7 × 7) dans 3 coins, motif de synchronisation sur la ligne et la colonne 6.
    for (const [x0, y0] of [[0, 0], [t - 7, 0], [0, t - 7]]) for (let i = 0; i < 7; i++) {
      assert.ok(m[y0][x0 + i] && m[y0 + 6][x0 + i] && m[y0 + i][x0] && m[y0 + i][x0 + 6]);
      assert.ok(m[y0 + 3][x0 + 3]);
    }
    for (let i = 8; i < t - 8; i++) { assert.equal(m[6][i], i % 2 === 0); assert.equal(m[i][6], i % 2 === 0); }
    assert.ok(m[t - 8][8], 'module noir obligatoire');
  }
  assert.throws(() => qrMatrice('x'.repeat(2332), 'M'));
  assert.match(qrSvg('test'), /^<svg[^>]+viewBox="0 0 29 29"/);
});
