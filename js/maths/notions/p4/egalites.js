// P4 · Nombres et calculs · « Égalités et fausses égalités ; parenthèses »
// (référentiel FWB, 4e primaire, bloc 3.2, p. 75 : égalité en termes d'équivalence jusqu'à 200 ; ajuster les fausses
// égalités ; parenthèses). Les calculs avec plusieurs opérations sont toujours écrits avec des parenthèses
// (les règles de priorité ne sont pas au programme de P4).
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, choisirType } from '../../outils.js';
import { prenom, deuxPrenoms, probleme, explicationProbleme } from '../../contextes.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Additions jusqu\'à 100, une parenthèse', emoji: '1f331' },
  { nom: 'Entrainement', detail: '+, −, × jusqu\'à 200', emoji: '1f680' },
  { nom: 'Défi', detail: 'Corriger et placer les parenthèses', emoji: '1f3c6' },
];

// Une expression simple a op b, avec sa valeur ; valeur cible v (≤ 200).
function expression(v, ops, rnd) {
  const op = choisir(rnd, ops);
  if (op === '+') { const a = entre(rnd, 1, v - 1); return { txt: `${a} + ${v - a}`, a, b: v - a, op, v }; }
  if (op === '−' && v >= 200) return expression(v, ['+'], rnd);
  if (op === '−') { const b = entre(rnd, 1, Math.min(99, 200 - v)); return { txt: `${v + b} − ${b}`, a: v + b, b, op, v }; }
  const div = [2, 3, 4, 5, 6, 7, 8, 9, 10].filter((d) => v % d === 0 && v / d <= 20 && v / d >= 2);
  if (!div.length) return expression(v, ['+', '−'], rnd);
  const d = choisir(rnd, div);
  return { txt: `${d} × ${v / d}`, a: d, b: v / d, op, v };
}


const nombres = (t) => t.split(/\D+/).filter(Boolean).map(Number);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const ops = niveau === 0 ? ['+'] : ['+', '−', '×'];
  const max = niveau === 0 ? 100 : 200;
  const types = [['vraifaux', 'trou', 'trou', 'parentheses'], ['vraifaux', 'trou', 'corriger', 'parentheses', 'probleme'], ['vraifaux', 'trou', 'corriger', 'placer', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const v = entre(rnd, 20, max);
    if (type === 'probleme') {
      const [x, y] = deuxPrenoms(rnd);
      if (rnd() < 0.5) {
        // Autant des deux côtés : (a + b) = c + … ; tout reste ≤ 200.
        const a = entre(rnd, 20, 99), b = entre(rnd, 10, 99), c = entre(rnd, 10, a + b - 5);
        if (a + b > 200) return null;
        return probleme({ id: `pb-e-${a}-${b}-${c}`, histoire: `${x} a ${a} billes et en gagne ${b}. ${y} a ${c} billes.`, question: `Combien de billes manque-t-il à ${y} pour en avoir autant que ${x} ?`, calcul: `(${a} + ${b}) − ${c}`, bonne: String(a + b - c),
          cherche: `le nombre qui manque dans ${a} + ${b} = ${c} + …`, etapes: [`${x} : ${a} + ${b} = ${a + b} billes.`, `${y} : ${c} + … = ${a + b}, donc … = ${a + b} − ${c} = ${a + b - c}.`], phrase: `il manque ${a + b - c} billes à ${y}.` });
      }
      // Quel calcul convient ? Paquets de a + b autocollants, c paquets (toujours avec des parenthèses).
      const a = entre(rnd, 4, 15), b = entre(rnd, 2, 10), c = entre(rnd, 2, 6);
      if ((a + b) * c > 200) return null;
      const t = [`(${a} + ${b}) × ${c}`, `${a} + (${b} × ${c})`, `(${a} × ${b}) + ${c}`, `${a} × (${b} + ${c})`];
      if (new Set(t).size < 4) return null;
      return probleme({ id: `pb-c-${a}-${b}-${c}`, histoire: `Un paquet contient ${a} autocollants rouges et ${b} autocollants bleus. ${x} achète ${c} paquets.`, question: 'Quel calcul donne le nombre d\'autocollants achetés ?', choix: melanger([...t], rnd), bonne: t[0], calcul: t[0],
        cherche: 'le nombre d\'autocollants dans 1 paquet, puis dans tous les paquets.', etapes: [`Dans 1 paquet : (${a} + ${b}) = ${a + b} autocollants.`, `Pour ${c} paquets : (${a} + ${b}) × ${c} = ${a + b} × ${c} = ${(a + b) * c}.`], phrase: `(${a} + ${b}) × ${c} = ${(a + b) * c} autocollants.` });
    }
    if (type === 'vraifaux') {
      const g = expression(v, ops, rnd);
      const vrai = rnd() < 0.5;
      const vd = vrai ? v : v + choisir(rnd, [-10, -2, -1, 1, 2, 10]);
      if (vd < 2 || vd > max) return null;
      const d = expression(vd, ops, rnd);
      if (d.txt === g.txt) return null;
      return { type, id: `vf-${g.txt}=${d.txt}`, g, d, enonce: `Cette égalité est-elle vraie ?${grand(`${g.txt} = ${d.txt}`)}`, choix: ['Vraie', 'Fausse'], bonne: vrai ? 'Vraie' : 'Fausse' };
    }
    if (type === 'trou') {
      const g = expression(v, ops, rnd);
      const op = choisir(rnd, ops.filter((o) => o !== '×'));
      // Le trou est à droite : g.txt = c op … ; on cherche le nombre manquant.
      if (op === '−' && v >= 199) return null;
      const c = op === '+' ? entre(rnd, 1, v - 1) : entre(rnd, v + 1, Math.min(v + 99, 200));
      const x = op === '+' ? v - c : c - v;
      if (x <= 0 || c < 5 || nombres(g.txt).includes(c)) return null; // pas d'exercice trop évident
      return { type, id: `tr-${g.txt}-${c}${op}`, g, c, op, x, enonce: `Quel nombre manque ?${grand(`${g.txt} = ${c} ${op} …`)}`, saisie: true, bonne: String(x) };
    }
    if (type === 'corriger') {
      const g = expression(v, ops, rnd);
      const faux = v + choisir(rnd, [-10, -3, -2, -1, 1, 2, 3, 10]);
      // Le nombre à remplacer ne doit apparaitre qu'une fois (sinon une autre correction serait aussi juste).
      if (faux <= 0 || faux > 200 || nombres(g.txt).includes(faux)) return null;
      if (niveau === 1) return { type, id: `co-${g.txt}-${faux}`, g, v, faux, enonce: `Cette égalité est fausse :${grand(`${g.txt} = ${faux}`)}Quel nombre faut-il écrire à la place de ${faux} ?`, saisie: true, bonne: String(v) };
      // Défi : on corrige le dernier nombre d'un calcul à droite.
      const c = entre(rnd, 1, v - 1);
      const mauvais = v - c + choisir(rnd, [-3, -2, -1, 1, 2, 3]);
      if (mauvais <= 0 || mauvais === c || nombres(g.txt).includes(mauvais)) return null;
      return { type: 'corriger2', id: `co2-${g.txt}-${c}-${mauvais}`, g, v, c, mauvais, enonce: `Cette égalité est fausse :${grand(`${g.txt} = ${c} + ${mauvais}`)}Par quel nombre faut-il remplacer ${mauvais} pour qu'elle soit vraie ?`, saisie: true, bonne: String(v - c) };
    }
    if (type === 'parentheses') {
      // (a + b) × c ou a − (b + c) ou (a − b) × c : on calcule d'abord la parenthèse.
      const sorte = niveau === 0 ? '−(+)' : choisir(rnd, ['(+)×', '−(+)', '(−)×']);
      if (sorte === '(+)×') { const a = entre(rnd, 2, 15), b = entre(rnd, 2, 15), c = entre(rnd, 2, 9); if ((a + b) * c > 200) return null; return { type, id: `pa-${sorte}-${a}-${b}-${c}`, txt: `(${a} + ${b}) × ${c}`, etape: `${a} + ${b} = ${a + b}`, fin: `${a + b} × ${c}`, r: (a + b) * c, enonce: `Calcule :${grand(`(${a} + ${b}) × ${c}`)}`, saisie: true, bonne: String((a + b) * c) }; }
      if (sorte === '−(+)') { const a = entre(rnd, 50, niveau === 0 ? 100 : 200), b = entre(rnd, 5, 40), c = entre(rnd, 5, 40); if (b + c >= a) return null; return { type, id: `pa-${sorte}-${a}-${b}-${c}`, txt: `${a} − (${b} + ${c})`, etape: `${b} + ${c} = ${b + c}`, fin: `${a} − ${b + c}`, r: a - b - c, enonce: `Calcule :${grand(`${a} − (${b} + ${c})`)}`, saisie: true, bonne: String(a - b - c) }; }
      const a = entre(rnd, 10, 40), b = entre(rnd, 2, 9), c = entre(rnd, 2, 9); if (a - b <= 0 || (a - b) * c > 200) return null;
      return { type, id: `pa-${sorte}-${a}-${b}-${c}`, txt: `(${a} − ${b}) × ${c}`, etape: `${a} − ${b} = ${a - b}`, fin: `${a - b} × ${c}`, r: (a - b) * c, enonce: `Calcule :${grand(`(${a} − ${b}) × ${c}`)}`, saisie: true, bonne: String((a - b) * c) };
    }
    // placer : quel calcul donne le résultat ? (les 4 calculs ont des parenthèses ; un seul donne la cible)
    const a = entre(rnd, 2, 9), b = entre(rnd, 2, 9), c = entre(rnd, 2, 9);
    const t = [[`(${a} + ${b}) × ${c}`, (a + b) * c], [`${a} + (${b} × ${c})`, a + b * c], [`(${a} × ${b}) + ${c}`, a * b + c], [`${a} × (${b} + ${c})`, a * (b + c)]];
    const k = entre(rnd, 0, 3);
    const cible = t[k][1];
    if (t.filter(([, x]) => x === cible).length !== 1) return null;
    return { type, id: `pl-${a}-${b}-${c}-${k}`, t, cible, enonce: `Quel calcul donne ${grand(`${cible} ?`)}`, choix: melanger(t.map(([x]) => x), rnd), bonne: t[k][0] };
  });
}

export function estJuste(q, reponse) {
  if (q.choix) return reponse === q.bonne;
  return lireNombre(reponse) === Number(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'vraifaux') return `<p>Je calcule chaque côté : ${q.g.txt} = ${q.g.v} et ${q.d.txt} = ${q.d.v}.</p><p>${q.g.v === q.d.v ? `Les deux côtés valent ${q.g.v} : l'égalité est <b>vraie</b>.` : `${q.g.v} ≠ ${q.d.v} : l'égalité est <b>fausse</b>.`}</p>`;
  if (q.type === 'trou') return `<p>Le côté gauche vaut ${q.g.txt} = <b>${q.g.v}</b>. Le côté droit doit valoir ${q.g.v} aussi.</p><p>${q.op === '+' ? `${q.c} + … = ${q.g.v}, donc … = ${q.g.v} − ${q.c} = <b>${q.x}</b>.` : `${q.c} − … = ${q.g.v}, donc … = ${q.c} − ${q.g.v} = <b>${q.x}</b>.`}</p>`;
  if (q.type === 'corriger') return `<p>${q.g.txt} = ${q.v}, pas ${q.faux}.</p><p>L'égalité vraie est : ${q.g.txt} = <b>${q.v}</b>.</p>`;
  if (q.type === 'corriger2') return `<p>Le côté gauche vaut ${q.g.txt} = ${q.v}. À droite, ${q.c} + ${q.mauvais} = ${q.c + q.mauvais} : ce n'est pas ${q.v}.</p><p>Il faut ${q.c} + <b>${q.v - q.c}</b> = ${q.v}.</p>`;
  if (q.type === 'parentheses') return `<p>On calcule d'abord ce qui est <b>entre parenthèses</b> : ${q.etape}.</p><p>Puis : ${q.fin} = <b>${q.r}</b>.</p>`;
  return `<p>Je calcule chaque proposition, en commençant par la parenthèse :</p><ul>${q.t.map(([x, r]) => `<li>${x} = ${r}${r === q.cible ? ' ✔' : ''}</li>`).join('')}</ul>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'parentheses' ? `${q.txt} = ${q.r}.` : q.type === 'trou' ? `${q.g.txt} = ${q.c} ${q.op} ${q.x}.` : '');
