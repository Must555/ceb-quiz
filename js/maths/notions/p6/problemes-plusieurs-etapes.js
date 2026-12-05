// P6 · Nombres et calculs · « Problèmes en plusieurs étapes (3 calculs au plus) »
// (référentiel FWB, 6e primaire, bloc 3.2, p. 106 : résoudre des problèmes à plusieurs opérations successives ; traduire,
// estimer, calculer, communiquer le résultat avec précision, vérifier la plausibilité ; associer un énoncé à des
// calculs, au maximum trois calculs consécutifs). Montants en centimes entiers.
import { entre, choisir, melanger, sansDoublon, lireNombre, fmt, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme, elider } from '../../contextes.js';
import { espacer } from '../../lettres.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Deux étapes, la question intermédiaire', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Trois étapes, les données utiles', emoji: '1f680' },
  { nom: 'Défi', detail: 'Ranger les étapes, le bon calcul, l\'énoncé d\'un calcul', emoji: '1f3c6' },
];
const eur = (c) => fmt(c, 2); // centimes → « 2,40 »
const m = (c) => (c % 100 ? eur(c) : espacer(c / 100)); // un montant : « 2,40 » ou « 156 »
const nb = (c) => fmt(c, 2).replace(/,?0+$/, ''); // centimes → « 2,4 » (dans les calculs)
const maj = (s) => s[0].toUpperCase() + s.slice(1);

// Scénarios : chacun donne l'énoncé, les étapes (question, calcul, résultat), le calcul en une ligne, une donnée inutile.
function scenario(rnd, etapes3) {
  const qui = prenom(rnd), s = choisir(rnd, etapes3 ? ['courses', 'sortie3', 'recette'] : ['bus', 'cartes', 'trajet']), S = scenario0(rnd, s, qui);
  return S && { ...S, histoire: elider(S.histoire) }; // « l'école d'Emma »
}
function scenario0(rnd, s, qui) {
  if (s === 'courses') { // 3 cahiers à 2,40 € et un stylo à 1,30 € ; billet de 20 €
    const n = entre(rnd, 2, 5), pc = 10 * entre(rnd, 12, 35), ps = 10 * entre(rnd, 6, 25), b = choisir(rnd, [2000, 5000]), t1 = n * pc, t = t1 + ps;
    if (t >= b) return null;
    return { s, qui, histoire: `${qui} achète ${n} cahiers à ${m(pc)} € et un stylo à ${m(ps)} €. ${maj(il(qui))} paie avec un billet de ${b / 100} €. Sa sœur a 12 ans.`, inutile: '12', question: `Combien rend-on à ${qui}, en euros ?`,
      etapes: [['Combien coutent les cahiers ?', `${n} × ${m(pc)}`, t1], ['Combien coute tout l\'achat ?', `${m(t1)} + ${m(ps)}`, t], ['Combien lui rend-on ?', `${b / 100} − ${m(t)}`, b - t]],
      calcul: `${b / 100} − ((${n} × ${m(pc)}) + ${m(ps)})`, faux: [`((${b / 100} − ${n}) × ${m(pc)}) + ${m(ps)}`, `${b / 100} − (${n} × ${m(pc)})`], r: b - t, unite: '€', phrase: `On rend ${eur(b - t)} € à ${qui}.` };
  }
  if (s === 'sortie3') { // car + entrées + partage
    const e = choisir(rnd, [20, 24, 25]), car = 100 * choisir(rnd, [120, 150, 180, 200, 240]), ent = 50 * entre(rnd, 4, 12), adultes = 2;
    if ((car + ent * e) % e) return null;
    const t = car + ent * e, part = t / e;
    if (part % 10) return null;
    return { s, qui, histoire: `Les ${e} élèves de la classe de ${qui} vont au zoo avec ${adultes} enseignants, qui entrent gratuitement. Le car coute ${car / 100} € en tout et l'entrée ${m(ent)} € par élève. Les élèves partagent tous les frais.`, inutile: String(adultes), question: 'Combien chaque élève paie-t-il, en euros ?',
      etapes: [['Combien coutent les entrées ?', `${e} × ${m(ent)}`, ent * e], ['Combien coute toute la sortie ?', `${car / 100} + ${m(ent * e)}`, t], ['Combien paie chaque élève ?', `${m(t)} : ${e}`, part]],
      calcul: `(${car / 100} + (${e} × ${m(ent)})) : ${e}`, faux: [`${car / 100} + (${e} × ${m(ent)})`, `(${car / 100} : ${e}) × ${m(ent)}`], r: part, unite: '€', phrase: `Chaque élève paie ${eur(part)} €.` };
  }
  if (s === 'recette') { // une recette pour 4, pour n personnes, avec un paquet de farine
    const g = 50 * entre(rnd, 4, 8), n = choisir(rnd, [8, 12]), paquet = 1000;
    if ((g * n) / 4 > paquet) return null;
    const besoin = (g * n) / 4;
    return { s, qui, histoire: `Une recette de crêpes pour 4 personnes demande ${g} g de farine. ${qui} veut faire des crêpes pour ${n} personnes. ${maj(il(qui))} a un paquet de ${espacer(paquet)} g de farine et 6 œufs.`, inutile: '6', question: 'Combien de grammes de farine restera-t-il dans le paquet ?',
      etapes: [['Combien de fois la recette ?', `${n} : 4`, n / 4], ['Combien de farine faut-il ?', `${g} × ${n / 4}`, besoin], ['Combien en restera-t-il ?', `${espacer(paquet)} − ${besoin}`, paquet - besoin]],
      calcul: `${paquet} − (${g} × (${n} : 4))`, faux: [`${paquet} − (${g} × ${n})`, `(${paquet} − ${g}) × (${n} : 4)`], r: paquet - besoin, unite: 'g', phrase: `Il restera ${espacer(paquet - besoin)} g de farine.`, entier: true, implicites: [4] };
  }
  if (s === 'bus') { // 2 étapes : partager le bus, ajouter l'entrée
    const e = choisir(rnd, [12, 15, 20, 24]), bus = e * 50 * entre(rnd, 8, 20), ent = 50 * entre(rnd, 4, 12), part = bus / e;
    return { s, qui, histoire: `${e} élèves vont au musée. Le bus coute ${m(bus)} € pour tout le groupe, et l'entrée ${m(ent)} € par élève. Le musée ouvre à 9 h.`, inutile: '9', question: 'Combien chaque élève paie-t-il, en euros ?',
      etapes: [['Combien coute le bus pour un élève ?', `${m(bus)} : ${e}`, part], ['Combien paie chaque élève ?', `${m(part)} + ${m(ent)}`, part + ent]],
      calcul: `(${m(bus)} : ${e}) + ${m(ent)}`, faux: [`${m(bus)} : (${e} + ${m(ent)})`, `(${m(bus)} + ${m(ent)}) × ${e}`], r: part + ent, unite: '€', phrase: `Chaque élève paie ${eur(part + ent)} €.` };
  }
  if (s === 'cartes') { // 2 étapes : des paquets achetés, des cartes données
    const p = entre(rnd, 3, 8), c = choisir(rnd, [6, 8, 10, 12]), don = entre(rnd, 5, 15);
    if (p * c <= don) return null;
    return { s, qui, histoire: `${qui} achète ${p} paquets de ${c} cartes à 2 € le paquet. ${maj(il(qui))} donne ${don} cartes à son frère.`, inutile: '2', question: `Combien de cartes lui reste-t-il ?`,
      etapes: [['Combien de cartes a-t-' + il(qui) + ' achetées ?', `${p} × ${c}`, p * c], ['Combien lui en reste-t-il ?', `${p * c} − ${don}`, p * c - don]],
      calcul: `(${p} × ${c}) − ${don}`, faux: [`${p} × (${c} − ${don})`, `(${p} + ${c}) − ${don}`], r: p * c - don, unite: 'cartes', phrase: `Il lui reste ${p * c - don} cartes.`, entier: true };
  }
  // trajet : aller-retour, kilomètres par jour
  const d = 10 * entre(rnd, 12, 48), j = entre(rnd, 3, 5);
  if (d === 200) return null; // (2 + 2) × j = (2 × 2) × j : deux calculs justes
  return { s, qui, histoire: `L'école de ${qui} est à ${nb(d)} km de sa maison. ${maj(il(qui))} fait l'aller et le retour à vélo, ${j} jours par semaine. Son vélo a 7 vitesses.`, inutile: '7', question: 'Combien de kilomètres fait-' + il(qui) + ' en une semaine ?',
    etapes: [['Combien de kilomètres par jour ?', `${nb(d)} × 2`, 2 * d], ['Combien en une semaine ?', `${nb(2 * d)} × ${j}`, 2 * d * j]],
    calcul: `(${nb(d)} × 2) × ${j}`, faux: [`(${nb(d)} + 2) × ${j}`, `${nb(d)} × ${j}`], r: 2 * d * j, unite: 'km', phrase: `${maj(il(qui))} fait ${nb(2 * d * j)} km en une semaine.`, implicites: [2] };
}
const valeur = (S, c) => (S.entier ? String(c) : S.unite === '€' ? m(c) : nb(c));

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['probleme', 'intermediaire', 'probleme', 'inutile'], ['probleme', 'probleme', 'inutile', 'intermediaire', 'calcul'], ['probleme', 'ordre', 'calcul', 'enonce', 'probleme', 'inutile']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), S = scenario(rnd, niveau > 0 && (type === 'probleme' || type === 'ordre' ? rnd() < 0.7 : rnd() < 0.5));
    if (!S) return null;
    const idS = `${S.s}-${S.histoire.replace(/\D+/g, '.')}`;
    if (type === 'probleme') {
      return probleme({ id: `pb-${idS}`, histoire: S.histoire, question: S.question, calcul: S.calcul, implicites: S.implicites, bonne: valeur(S, S.r), cherche: `la réponse en ${S.etapes.length} étapes (une question, un calcul, un résultat pour chacune).`, etapes: S.etapes.map(([q, c, r]) => `${q} ${c} = ${valeur(S, r)}`), phrase: S.phrase });
    }
    if (type === 'intermediaire') { // quelle question se poser d'abord ?
      const bonne = S.etapes[0][0], autres = [S.etapes.at(-1)[0], choisir(rnd, ['Quelle heure est-il ?', 'Quel temps fait-il ?', 'Combien de jours y a-t-il dans un mois ?'])];
      return { type, S, id: `q-${idS}`, enonce: `<span class="histoire">${S.histoire}</span> <b>${S.question}</b><br>Quelle question faut-il se poser <b>d'abord</b> ?`, choix: melanger([bonne, ...autres], rnd), bonne };
    }
    if (type === 'inutile') {
      const nums = [...new Set(S.histoire.match(/\d+(?:[ \u00a0]\d{3})*(?:,\d+)?/g))];
      if (!nums.includes(S.inutile) || nums.length < 3) return null;
      if (S.etapes.some(([, c, r]) => valeur(S, r) === S.inutile || c.includes(S.inutile))) return null; // le nombre inutile ne doit apparaitre dans aucune étape
      const autres = melanger(nums.filter((x) => x !== S.inutile), rnd).slice(0, 2);
      return { type, S, id: `u-${idS}`, enonce: `<span class="histoire">${S.histoire}</span> <b>${S.question}</b><br>Quel nombre <b>ne sert pas</b> pour répondre ?`, choix: melanger([S.inutile, ...autres], rnd), bonne: S.inutile };
    }
    if (type === 'ordre') { // ranger les étapes
      if (S.etapes.length < 3) return null;
      const q = S.etapes.map((e) => e[0]), bon = q.join(' → '), faux = [[q[1], q[0], q[2]], [q[2], q[1], q[0]], [q[0], q[2], q[1]]].map((t) => t.join(' → '));
      return { type, S, id: `o-${idS}`, enonce: `<span class="histoire">${S.histoire}</span> <b>${S.question}</b><br>Dans quel ordre faut-il chercher ?`, choix: melanger([bon, ...melanger(faux, rnd).slice(0, 2)], rnd), bonne: bon };
    }
    if (type === 'calcul') { // le calcul en une ligne (avec des parenthèses)
      const choix = [...new Set([S.calcul, ...S.faux])];
      if (choix.length < 3) return null;
      return { type, S, id: `c-${idS}`, enonce: `<span class="histoire">${S.histoire}</span> <b>${S.question}</b><br>Quel calcul donne la réponse ?`, choix: melanger(choix, rnd), bonne: S.calcul };
    }
    // L'énoncé d'un calcul : quel problème se résout avec ce calcul ?
    const n = entre(rnd, 3, 6), p = 10 * entre(rnd, 12, 35), x = 10 * entre(rnd, 6, 11), qui = S.qui; // boisson moins chère que le gâteau : un seul énoncé juste
    const bon = `${qui} achète ${n} gâteaux à ${eur(p)} € et une boisson à ${eur(x)} €. Combien paie-t-${il(qui)} ?`;
    const autres = [`${qui} achète un gâteau à ${eur(p)} € et ${n} boissons à ${eur(x)} €. Combien paie-t-${il(qui)} ?`, `${qui} a ${n} gâteaux. ${maj(il(qui))} en mange un. Combien lui en reste-t-il ?`];
    return { type, n, p, x, id: `e-${n}-${p}-${x}`, enonce: `Quel problème se résout avec ce calcul ?<span class="grand">(${n} × ${eur(p)}) + ${eur(x)}</span>`, choix: melanger([bon, ...autres], rnd), bonne: bon };
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  return lireNombre(r, 2) === lireNombre(q.bonne, 2);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'enonce') return `<p>(${q.n} × ${eur(q.p)}) veut dire ${q.n} articles à ${eur(q.p)} €. « + ${eur(q.x)} » ajoute un seul article à ${eur(q.x)} €. C'est le problème des <b>${q.n} gâteaux et d'une boisson</b>.</p>`;
  const S = q.S, liste = `<ol class="etapes-calc">${S.etapes.map(([qq, c, r]) => `<li>${qq} ${c} = ${valeur(S, r)}</li>`).join('')}</ol>`;
  if (q.type === 'inutile') return `<p>Les calculs utiles sont ${S.etapes.map((e) => e[1]).join(', puis ')}. Le nombre <b>${q.bonne}</b> n'est dans aucun calcul : il ne sert pas.</p>${liste}`;
  if (q.type === 'calcul') return `<p>J'écris les étapes dans l'ordre, puis en une seule ligne, avec des parenthèses pour ce qui se calcule d'abord : <b>${q.bonne}</b>.</p>${liste}`;
  return `<p>Chaque étape donne un nombre dont la suivante a besoin :</p>${liste}`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
