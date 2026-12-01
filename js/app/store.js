// Sauvegarde des joueurs sur l'appareil (localStorage).
// Zéro compte : un joueur = un pseudo + un avatar, stocké dans ce navigateur uniquement.
// Toutes les lectures/écritures sont protégées : si le stockage est bloqué (navigation privée…),
// l'application fonctionne quand même, la progression est simplement perdue à la fermeture.

const CLE = 'missionceb.v1';
const MAX_HISTORIQUE = 4000; // ids de questions déjà vues (préférence anti-répétition entre sessions)

let memoire = null; // copie en mémoire, source de vérité pendant la visite

// Plusieurs onglets (application + pages Mission Maths) : quand un autre onglet enregistre,
// on relit le stockage à la prochaine lecture au lieu d'écraser ses changements.
if (typeof addEventListener === 'function') addEventListener('storage', (e) => { if (e.key === CLE || e.key === null) memoire = null; });
export function recharger() { memoire = null; }

function lire() {
  if (memoire) return memoire;
  try { memoire = JSON.parse(localStorage.getItem(CLE)) || null; } catch { memoire = null; }
  if (!memoire || typeof memoire !== 'object') memoire = { actif: null, joueurs: {} };
  return memoire;
}

function ecrire() {
  try { localStorage.setItem(CLE, JSON.stringify(memoire)); return true; } catch { return false; }
}

export function stockageDisponible() {
  try { localStorage.setItem('__test', '1'); localStorage.removeItem('__test'); return true; } catch { return false; }
}

export function aujourdhui(d = new Date()) {
  // Date locale AAAA-MM-JJ (pas UTC : la série doit suivre les jours de l'enfant)
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function nouveauJoueur(pseudo, avatar, couleur) {
  return {
    id: 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    pseudo, avatar, couleur,
    theme: 'cahier',
    creeLe: new Date().toISOString(),
    xp: 0,
    gemmes: 0,
    serie: { jours: 0, dernierJour: null, record: 0 },
    parMatiere: {},     // { ma: { posees, bonnes } }
    parDomaine: {},     // { 'ma.grandeurs': { posees, bonnes } }
    jours: {},          // { '2026-09-28': { questions, bonnes, sessions, meilleurPct, meilleureSerie, defis: [] } }
    badges: {},         // { id: dateObtention }
    sessions: [],       // résumé des 50 dernières sessions
    historique: [],     // ids des questions déjà vues
    notions: {},        // coach : { idFiche: { r: [1, 0, 0.5…], vu } }
    aRevoir: {},        // coach : { 'm:idModele' | 'q:idQuestion': { notion, boite, due } }
    totalQuestions: 0,
    totalBonnes: 0,
  };
}

export function listeJoueurs() {
  return Object.values(lire().joueurs).sort((a, b) => (b.derniereVisite || '').localeCompare(a.derniereVisite || ''));
}

export function joueurActif() {
  const s = lire();
  const j = s.actif ? s.joueurs[s.actif] ?? null : null;
  if (j) { j.notions ??= {}; j.aRevoir ??= {}; } // joueurs créés avant le coach
  return j;
}

export function pseudoPris(pseudo) {
  return listeJoueurs().some((j) => j.pseudo.toLowerCase() === pseudo.toLowerCase());
}

export function creerJoueur(pseudo, avatar, couleur) {
  const s = lire();
  const j = nouveauJoueur(pseudo, avatar, couleur);
  j.derniereVisite = new Date().toISOString();
  s.joueurs[j.id] = j;
  s.actif = j.id;
  ecrire();
  return j;
}

export function choisirJoueur(id) {
  const s = lire();
  if (!s.joueurs[id]) return null;
  s.actif = id;
  s.joueurs[id].derniereVisite = new Date().toISOString();
  ecrire();
  return s.joueurs[id];
}

export function deconnecter() { lire().actif = null; ecrire(); }

export function supprimerJoueur(id) {
  const s = lire();
  delete s.joueurs[id];
  if (s.actif === id) s.actif = null;
  ecrire();
}

// Modifie le joueur actif via une fonction, puis sauvegarde.
export function modifier(fn) {
  const j = joueurActif();
  if (!j) return null;
  fn(j);
  if (j.historique.length > MAX_HISTORIQUE) j.historique = j.historique.slice(-MAX_HISTORIQUE);
  if (j.sessions.length > 50) j.sessions = j.sessions.slice(-50);
  ecrire();
  return j;
}

// Code de sauvegarde : permet de recopier sa progression sur un autre appareil.
export function exporterJoueur(j) {
  const brut = JSON.stringify(j);
  return btoa(unescape(encodeURIComponent(brut)));
}

// Installe un joueur reçu (code copié ou QR code). Si ce joueur existe déjà sur l'appareil et que le code
// ne contient pas l'historique des questions vues (code compact), on garde celui de l'appareil.
export function installerJoueur(recu) {
  if (!recu || typeof recu !== 'object' || !recu.id || !recu.pseudo) throw new Error('Code invalide');
  const { _qr, ...j } = recu;
  const s = lire();
  const local = s.joueurs[j.id];
  // Ce que le code n'apporte pas (QR code allégé) reste tel quel sur l'appareil.
  const maths = local?.maths && j.maths ? { ...local.maths, ...j.maths, notions: { ...local.maths.notions, ...j.maths.notions }, jours: j.maths.jours ?? local.maths.jours, vus: { ...local.maths.vus, ...j.maths.vus } } : j.maths ?? local?.maths;
  s.joueurs[j.id] = { ...nouveauJoueur(j.pseudo, j.avatar, j.couleur), ...local, ...j, ...(maths ? { maths } : {}), historique: j.historique?.length ? j.historique : local?.historique ?? [] };
  s.actif = j.id;
  ecrire();
  return s.joueurs[j.id];
}

export function importerJoueur(code) {
  return installerJoueur(JSON.parse(decodeURIComponent(escape(atob(code.trim())))));
}

// ---- Code compact (QR code) : profil allégé, compressé (deflate), en base64 « URL ».
// Allégé : sans l'historique des questions vues (CEB et Maths), 5 dernières sessions, 21 derniers jours (assez pour le bilan parents).
const PREFIXE_COMPACT = 'z1.';
const derniers = (o, n) => Object.fromEntries(Object.entries(o ?? {}).sort(([a], [b]) => a.localeCompare(b)).slice(-n));
export function profilAllege(j) {
  const a = { ...j, historique: [], sessions: (j.sessions ?? []).slice(-5), jours: derniers(j.jours, 21) };
  if (j.maths) a.maths = { ...j.maths, jours: derniers(j.maths.jours, 21), vus: {} }; // exercices vus : restent sur l'appareil
  return a;
}
async function transformer(octets, Flux) {
  const flux = new Blob([octets]).stream().pipeThrough(new Flux('deflate-raw'));
  return new Uint8Array(await new Response(flux).arrayBuffer());
}
function versB64url(octets) {
  let bin = '';
  for (let i = 0; i < octets.length; i += 0x8000) bin += String.fromCharCode(...octets.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function depuisB64url(t) {
  const bin = atob(t.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
// QR code par paliers : on emporte le plus de progression possible dans la taille permise.
//   palier 0 : profil allégé (ci-dessus) ;
//   palier 1 : sans jours ni sessions, coach résumé (5 derniers résultats par notion) ;
//   palier 2 : l'essentiel — joueur, niveau (XP), gemmes, badges, série, étoiles Mission Maths.
const ESSENTIEL = ['id', 'pseudo', 'avatar', 'couleur', 'theme', 'confort', 'creeLe', 'xp', 'gemmes', 'serie', 'badges', 'totalQuestions', 'totalBonnes'];
export function profilPalier(j, palier) {
  if (palier === 0) return profilAllege(j);
  const maths = j.maths ? { notions: j.maths.notions ?? {} } : undefined;
  if (palier === 1) {
    const notions = Object.fromEntries(Object.entries(j.notions ?? {}).map(([k, n]) => [k, { ...n, r: (n.r ?? []).slice(-5) }]));
    const { historique, sessions, jours, ...reste } = j;
    void historique; void sessions; void jours;
    return { ...reste, notions, maths, _qr: 1 };
  }
  return { ...Object.fromEntries(ESSENTIEL.filter((k) => k in j).map((k) => [k, j[k]])), maths, _qr: 2 };
}
async function compacter(objet) {
  return PREFIXE_COMPACT + versB64url(await transformer(new TextEncoder().encode(JSON.stringify(objet)), CompressionStream));
}
export async function exporterPourQR(j, longueurMax) {
  for (const palier of [0, 1, 2]) {
    const code = await compacter(profilPalier(j, palier));
    if (code.length <= longueurMax || palier === 2) return { code, palier, tient: code.length <= longueurMax };
  }
  return null;
}

export const compactDisponible = () => typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
export async function exporterCompact(j) {
  return compacter(profilAllege(j));
}
// Lit un code (compact « z1.… » ou ancien code complet) sans rien installer.
export async function lireCode(code) {
  const c = String(code ?? '').trim();
  if (c.startsWith(PREFIXE_COMPACT)) return JSON.parse(new TextDecoder().decode(await transformer(depuisB64url(c.slice(PREFIXE_COMPACT.length)), DecompressionStream)));
  return JSON.parse(decodeURIComponent(escape(atob(c))));
}

// Réglages de l'espace parents (communs à l'appareil) : PIN haché, limites de temps, bonus du jour.
export function reglagesParents() {
  const s = lire();
  s.parents ??= { pinHash: null, limites: {}, bonus: {} };
  return s.parents;
}

export function modifierParents(fn) {
  const p = reglagesParents();
  fn(p);
  ecrire();
  return p;
}

export function joueurParId(id) {
  const j = lire().joueurs[id] ?? null;
  if (j) { j.notions ??= {}; j.aRevoir ??= {}; }
  return j;
}
