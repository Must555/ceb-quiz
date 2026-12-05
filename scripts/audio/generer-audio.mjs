// Génère les fichiers audio des textes d'écoute (livret 1 « Écouter ») avec Microsoft Azure Speech.
// Lancé par GitHub Actions (.github/workflows/audio.yml) : la clé reste dans les secrets du dépôt.
//   AZURE_SPEECH_KEY, AZURE_SPEECH_REGION : secrets ; COMMANDE : scripts/audio/commande.json
// commande.json : { "mode": "essai" | "tout", "examens": [...facultatif], "voix": {...}, "vitesse": "-5%" }
// Le texte officiel n'est jamais modifié : un appel par segment, assemblés en un seul MP3.
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';

const cle = process.env.AZURE_SPEECH_KEY;
const region = (process.env.AZURE_SPEECH_REGION ?? '').toLowerCase().replace(/[^a-z0-9]/g, ''); // « France Central » → francecentral
if (!cle || !region) { console.error('Secrets AZURE_SPEECH_KEY et AZURE_SPEECH_REGION manquants.'); process.exit(1); }
const commande = JSON.parse(await readFile('scripts/audio/commande.json', 'utf8'));
const VOIX = { 1: 'fr-BE-CharlineNeural', 2: 'fr-BE-GerardNeural', ...(commande.voix ?? {}) };
const vitesse = commande.vitesse ?? '-5%';
const pauseLecteur = commande.pauseLecteur ?? 600; // ms entre deux personnes
const essai = commande.mode === 'essai';

const echap = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Pauses (leçons de Mission Maths, version PAUSES) : un « : » qui reste dans le texte n'est jamais une division (elle
// est déjà dite « divisé par ») ; Azure le liait à la suite. Une vraie pause l'aide à s'entendre, comme un point.
const PAUSES = 1;
const avecPauses = (x) => x.replace(/ : /g, ' : <break time="350ms"/>').replace(/ ; /g, ' ; <break time="200ms"/>');
async function synthese(texte, voix, debut = 0, pauses = false) {
  const langue = voix.slice(0, 5);
  // debut : silence en tête (ms). Un haut-parleur ou un casque en veille met un instant à s'allumer et mangeait la
  // première syllabe au premier appui sur 🔊.
  const ssml = `<speak version="1.0" xml:lang="${langue}"><voice name="${voix}">${debut ? `<break time="${debut}ms"/>` : ''}<prosody rate="${vitesse}">${pauses ? avecPauses(echap(texte)) : echap(texte)}</prosody></voice></speak>`;
  for (let essaiN = 1; essaiN <= (commande.mode === 'comparer' ? 2 : commande.mode === 'maths' ? 8 : 4); essaiN++) {
    const r = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: { 'Ocp-Apim-Subscription-Key': cle, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'mission-ceb' },
      body: ssml,
    });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    console.log(`  ${voix} : HTTP ${r.status} ${await r.text().catch(() => '')} (essai ${essaiN})`);
    await new Promise((ok) => setTimeout(ok, (r.status === 429 ? 15000 : 3000) * essaiN)); // 429 : trop de demandes (offre gratuite : 20 par minute)
  }
  throw new Error('Synthèse impossible');
}
// Un silence MP3 de la même qualité : on synthétise une pause SSML une seule fois.
const silences = {};
const SILENCE_EN_PLUS = await readFile('scripts/audio/silence-en-plus.mp3');
async function silence(ms) {
  if (!silences[ms]) {
    const ssml = `<speak version="1.0" xml:lang="fr-BE"><voice name="${VOIX[1]}"><break time="${ms}ms"/></voice></speak>`;
    const r = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, { method: 'POST', headers: { 'Ocp-Apim-Subscription-Key': cle, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'mission-ceb' }, body: ssml });
    silences[ms] = r.ok ? Buffer.from(await r.arrayBuffer()) : Buffer.alloc(0);
  }
  return silences[ms];
}

// Mode « comparer » : le début d'un même texte avec plusieurs paires de voix, pour choisir à l'oreille.
if (commande.mode === 'comparer') {
  await mkdir('audio-essais', { recursive: true });
  const d = JSON.parse(await readFile(`data/examens/${commande.examen ?? 'ceb-2024'}.json`, 'utf8'));
  const docs = Array.isArray(d.documents) ? d.documents : Object.values(d.documents ?? {});
  const segs = docs.find((x) => x.segments?.length).segments.slice(0, commande.nbSegments ?? 2);
  for (const e of commande.essais) {
    try {
      const morceaux = [];
      for (const [i, s] of segs.entries()) {
        if (i > 0) morceaux.push(await silence(segs[i - 1].lecteur !== s.lecteur ? pauseLecteur : 350));
        morceaux.push(await synthese(s.texte, e.voix[s.lecteur ?? 1] ?? e.voix[1]));
      }
      await writeFile(`audio-essais/comparer-${e.nom}.mp3`, Buffer.concat(morceaux));
      console.log(`comparer-${e.nom} : ok (${Object.values(e.voix).join(', ')})`);
    } catch (err) { console.log(`comparer-${e.nom} : impossible (${err.message})`); }
  }
  process.exit(0);
}

// Mode « maths » : textes des leçons de Mission Maths (data/maths/audio-textes.json, produit par
// scripts/maths-audio-textes.py sur la branche maths). Un fichier par bloc ; seuls les textes nouveaux ou changés
// (empreinte différente) sont refaits. commande.notions : liste de « annee/id » (facultatif, sinon tout).
if (commande.mode === 'maths') {
  const textes = JSON.parse(await readFile('data/maths/audio-textes.json', 'utf8'));
  await mkdir('assets/audio/maths', { recursive: true });
  const idx = JSON.parse(await readFile('assets/audio/maths/index.json', 'utf8').catch(() => '{"fichiers":{}}'));
  const voix = commande.voix?.[1] ?? VOIX[1];
  const debut = commande.debut ?? 400;
  const avant = { voix: idx.voix, vitesse: idx.vitesse, debut: idx.debut }; // réglages des fichiers déjà faits
  let n = 0, car = 0;
  for (const [cle, { h, t }] of Object.entries(textes)) {
    if (commande.notions && !commande.notions.some((x) => cle.startsWith(`${x}/`))) continue;
    // commande.refaire : « annee/id » à réenregistrer avec les pauses, même si le texte n'a pas changé.
    const refaire = commande.refaire?.some((x) => cle.startsWith(`${x}/`)) && idx.fichiers[cle]?.p !== PAUSES;
    if (!refaire && idx.fichiers[cle]?.h === h && avant.voix === voix && avant.vitesse === vitesse && avant.debut === debut) continue;
    const nom = `${cle.replace(/\//g, '-')}.mp3`;
    const t0 = Date.now();
    // + 1 s de silence MP3 fait sur place (aucun caractère Azure) : avec les 0,4 s du SSML, environ 1,5 s avant la voix.
    await writeFile(`assets/audio/maths/${nom}`, Buffer.concat([SILENCE_EN_PLUS, await synthese(t, voix, debut, true)]));
    idx.fichiers[cle] = { h, f: nom, p: PAUSES };
    n++; car += t.length;
    console.log(`${cle} : ok (${t.length} caractères)`);
    // Index enregistré à chaque fichier : si la génération s'arrête, ce qui est fait est gardé.
    idx.voix = voix; idx.vitesse = vitesse; idx.debut = debut;
    await writeFile('assets/audio/maths/index.json', JSON.stringify(idx, null, 1) + '\n');
    await new Promise((ok) => setTimeout(ok, Math.max(0, 3200 - (Date.now() - t0)))); // au plus ~19 demandes par minute
  }
  idx.voix = voix; idx.vitesse = vitesse; idx.debut = debut;
  await writeFile('assets/audio/maths/index.json', JSON.stringify(idx, null, 1) + '\n');
  console.log(`Terminé : ${n} fichiers, ${car} caractères.`);
  process.exit(0);
}

const fichiers = (await readdir('data/examens')).filter((f) => /^ceb-.*\.json$/.test(f)).sort();
const dejaFait = new Map(); // même texte (2026 socles / tronc commun) : un seul fichier
const sortie = essai ? 'audio-essais' : 'assets/audio';
await mkdir(sortie, { recursive: true });
const index = {};
for (const f of fichiers) {
  const ex = f.replace('.json', '');
  if (commande.examens && !commande.examens.includes(ex)) continue;
  const d = JSON.parse(await readFile(`data/examens/${f}`, 'utf8'));
  const docs = Array.isArray(d.documents) ? d.documents : Object.values(d.documents ?? {});
  for (const doc of docs.filter((x) => x.segments?.length)) {
    const cleTexte = doc.segments.map((s) => s.texte).join('|');
    if (dejaFait.has(cleTexte)) { index[`${ex}/${doc.id}`] = dejaFait.get(cleTexte); continue; }
    const segments = essai ? doc.segments.slice(0, 2) : doc.segments;
    console.log(`${ex} / ${doc.id} : ${segments.length} segments`);
    const morceaux = [];
    for (const [i, s] of segments.entries()) {
      if (i > 0) morceaux.push(await silence(segments[i - 1].lecteur !== s.lecteur ? pauseLecteur : 350));
      morceaux.push(await synthese(s.texte, VOIX[s.lecteur ?? 1] ?? VOIX[1]));
    }
    const nom = `${ex}-${doc.id}.mp3`;
    await writeFile(`${sortie}/${nom}`, Buffer.concat(morceaux));
    dejaFait.set(cleTexte, nom);
    index[`${ex}/${doc.id}`] = nom;
  }
}
await writeFile(`${sortie}/index.json`, JSON.stringify({ voix: VOIX, vitesse, fichiers: index }, null, 1) + '\n');
console.log('Terminé :', Object.keys(index).length, 'textes');
