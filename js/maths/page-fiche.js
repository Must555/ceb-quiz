// Fiche à imprimer d'une notion Mission Maths : 12 exercices (4 par niveau) puis le corrigé sur une nouvelle page.
// maths/fiche.html?notion=p4/decomposer&code=48213 : même code = même fiche (graine du tirage).
const params = new URL(location.href).searchParams;
const notion = params.get('notion') ?? '';
let code = Number(params.get('code'));
if (!Number.isInteger(code) || code <= 0) {
  code = 10000 + Math.floor(Math.random() * 90000);
  history.replaceState(null, '', `?notion=${encodeURIComponent(notion)}&code=${code}`);
}
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Générateur pseudo-aléatoire reproductible (mulberry32).
function graine(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

async function construire() {
  const [annee, id] = notion.split('/');
  if (!/^p[1-6]$/.test(annee ?? '') || !/^[a-z0-9-]+$/.test(id ?? '')) throw new Error('notion');
  const plan = await (await fetch('../data/maths/plan.json')).json();
  const a = plan.annees.find((x) => x.id === annee);
  const n = a?.domaines.flatMap((d) => d.notions).find((x) => x.id === id && x.statut === 'pret');
  if (!n) throw new Error('notion');
  const mod = await import(`./notions/${annee}/${id}.js`);
  const rnd = graine(code);
  const deja = new Set();
  const questions = [0, 1, 2].flatMap((niveau) => Array.from({ length: 4 }, () => ({ niveau, q: mod.creerQuestion(niveau, deja, rnd) })));
  document.title = `Fiche – ${n.titre} – ${a.nom}`;
  $('#titre').textContent = n.titre;
  $('#sous-titre').textContent = `Mission Maths · ${a.nom} · fiche n° ${code}`;
  $('#retour').href = `${annee}/${id}.html`;
  const enonce = (q) => (mod.texte ? mod.texte(q) : q.enonce);
  $('#exercices').innerHTML = questions.map(({ niveau, q }, i) => `<li class="ex">
<span class="niv">${mod.NIVEAUX[niveau].nom}</span>
<div class="enonce">${enonce(q)}</div>
${q.choix ? `<ul class="cases">${q.choix.map((c) => `<li><span class="case"></span>${typeof c === 'object' ? c.html : esc(c)}</li>`).join('')}</ul>` : '<p class="ligne-rep">Réponse : <span></span></p>'}</li>`).join('');
  $('#corrige').innerHTML = questions.map(({ q }, i) => `<li><b>${i + 1}.</b> ${esc(q.bonneTexte ?? q.bonne)}<div class="expl">${mod.explication(q)}</div></li>`).join('');
}

construire().catch(() => { $('#exercices').innerHTML = '<li>Cette fiche n\'existe pas. Reviens à la notion et clique sur « Imprimer une fiche ».</li>'; });
$('#imprimer').addEventListener('click', () => print());
$('#autre').addEventListener('click', () => { location.search = `?notion=${encodeURIComponent(notion)}`; });
