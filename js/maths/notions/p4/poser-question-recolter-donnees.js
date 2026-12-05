// P4 · Données et logique · « Poser une question et récolter des données »
// (référentiel FWB, 4e primaire, bloc 4.1, p. 77 : formuler une question exigeant une réponse par oui ou par non ;
// collecter des informations à partir d'une question qui permet un classement ; représenter les résultats).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { batonnets } from '../../dessins-geo4.js';
import { tableau2 } from '../../dessins-geo.js';
import { dessin, situation, estJuste } from './geo.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Question oui ou non, compter les bâtonnets', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Classer, total, combien de plus', emoji: '1f680' },
  { nom: 'Défi', detail: 'Vérifier un relevé', emoji: '1f3c6' },
];
const SONDAGES = [
  ['Quel est ton fruit préféré ?', ['pomme', 'banane', 'fraise', 'orange']],
  ['Comment viens-tu à l\'école ?', ['à pied', 'à vélo', 'en voiture', 'en bus']],
  ['Quel est ton sport préféré ?', ['football', 'natation', 'danse', 'judo']],
  ['Quel est ton animal préféré ?', ['le chat', 'le chien', 'le lapin', 'le poisson']],
  ['Quelle est ta saison préférée ?', ['le printemps', 'l\'été', 'l\'automne', 'l\'hiver']],
];
const OUI_NON = ['As-tu un animal à la maison ?', 'Sais-tu nager ?', 'Viens-tu à l\'école à vélo ?', 'Aimes-tu les épinards ?', 'As-tu déjà pris le train ?', 'Fais-tu du sport le mercredi ?'];
const OUVERTES = ['Pourquoi aimes-tu le chocolat ?', 'Que fais-tu le dimanche ?', 'Raconte ton dernier anniversaire.', 'Que penses-tu de la cantine ?', 'Comment s\'appelle ton meilleur ami ?'];
const CLASSER = ['Comment viens-tu à l\'école : à pied, à vélo, en voiture ou en bus ?', 'Quel est ton fruit préféré : pomme, banane, fraise ou orange ?', 'Quelle est ta saison préférée : printemps, été, automne ou hiver ?', 'Quel sport préfères-tu : football, natation, danse ou judo ?'];
const releve = (opts, ns) => tableau2(opts, ['réponses'], ns.map((n) => [batonnets(n)]), { coin: 'choix' });

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['ouinon', 'batonnets', 'plus', 'batonnets'], ['classer', 'total', 'ecart', 'batonnets'], ['total', 'ecart', 'verif', 'classer']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'ouinon') {
      const bon = choisir(rnd, OUI_NON), faux = [choisir(rnd, OUVERTES), choisir(rnd, SONDAGES)[0]];
      return situation({ id: `on-${bon}-${[...faux].sort().join('')}`, question: 'Quelle question se répond par oui ou par non ?', choix: melanger([bon, ...faux], rnd), bonne: bon, pourquoi: `« ${bon} » n'a que deux réponses possibles : oui ou non. Les autres questions ont beaucoup de réponses possibles.` });
    }
    if (type === 'classer') {
      const bon = choisir(rnd, CLASSER), faux = melanger([...OUVERTES], rnd).slice(0, 2);
      return situation({ id: `cl-${bon}`, question: 'On veut ranger les réponses de la classe en quelques groupes. Quelle question faut-il poser ?', choix: melanger([bon, ...faux], rnd), bonne: bon, pourquoi: `« ${bon} » propose quelques réponses possibles : on peut compter combien d'élèves ont donné chaque réponse. Aux autres questions, chacun répond quelque chose de différent.` });
    }
    const [qu, opts] = choisir(rnd, SONDAGES);
    if (type === 'batonnets') {
      const n = entre(rnd, niveau === 0 ? 6 : 8, niveau === 0 ? 14 : 24), o = choisir(rnd, opts);
      return { type, n, id: `b-${n}-${o}`, enonce: `Au sondage « ${qu} », voici les bâtonnets de la réponse « <b>${o}</b> ». Combien d'élèves ont répondu « ${o} » ?${dessin(batonnets(n))}`, saisie: true, bonne: String(n) };
    }
    const k = niveau === 0 ? 3 : 4, os = opts.slice(0, k), ns = os.map(() => entre(rnd, 2, 12)), somme = ns.reduce((x, y) => x + y, 0);
    if (somme < (k === 3 ? 12 : 15) || somme > 28) return null; // une vraie classe : 12 à 28 élèves
    if (type === 'plus') {
      const max = Math.max(...ns);
      if (ns.filter((x) => x === max).length > 1) return null;
      return { type, ns, os, id: `p-${qu}-${ns.join('.')}`, enonce: `Voici les réponses de la classe à la question « ${qu} ». Quelle réponse a été donnée le plus souvent ?${dessin(releve(os, ns))}`, choix: os, bonne: os[ns.indexOf(max)] };
    }
    if (type === 'total') return { type, ns, os, id: `t-${qu}-${ns.join('.')}`, enonce: `Voici les réponses de la classe à la question « ${qu} ». Chaque élève a répondu une fois. Combien d'élèves ont répondu ?${dessin(releve(os, ns))}`, saisie: true, bonne: String(ns.reduce((a, b) => a + b, 0)) };
    if (type === 'ecart') {
      const [i, j] = melanger([...os.keys()], rnd);
      if (ns[i] <= ns[j]) return null;
      return { type, ns, os, i, j, id: `e-${qu}-${ns.join('.')}-${i}${j}`, enonce: `Voici les réponses à la question « ${qu} ». Combien d'élèves de plus ont répondu « ${os[i]} » que « ${os[j]} » ?${dessin(releve(os, ns))}`, saisie: true, bonne: String(ns[i] - ns[j]) };
    }
    // Vérifier un relevé : le total des bâtonnets doit être le nombre d'élèves.
    const t = ns.reduce((a, b) => a + b, 0), d = choisir(rnd, [-2, -1, 0, 1, 2]), eleves = t - d;
    const choix = ['Tout est juste.', 'Il y a trop de bâtonnets.', 'Il manque des bâtonnets.'], bonne = d === 0 ? choix[0] : d > 0 ? choix[1] : choix[2];
    return situation({ id: `v-${qu}-${ns.join('.')}-${d}`, histoire: `${eleves} élèves ont répondu à la question « ${qu} ». Voici le relevé :${dessin(releve(os, ns))}`, question: 'Que peut-on dire de ce relevé ?', choix, bonne, pourquoi: `Il y a ${ns.join(' + ')} = ${t} bâtonnets pour ${eleves} élèves. ${d === 0 ? 'Autant de bâtonnets que d\'élèves : tout est juste.' : d > 0 ? `${d} bâtonnet${d > 1 ? 's' : ''} de trop : ${d > 1 ? 'des élèves ont été comptés' : 'un élève a été compté'} deux fois.` : `${-d} bâtonnet${d < -1 ? 's' : ''} de moins que d'élèves : il manque ${d < -1 ? 'des réponses' : 'une réponse'}.`}` });
  });
}

export { estJuste };

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'batonnets') { const k = Math.floor(q.n / 5), r = q.n % 5; return `<p>Je compte par paquets de 5 (le 5<sup>e</sup> bâtonnet barre les 4 autres) : ${k} paquet${k > 1 ? 's' : ''} de 5${r ? ` et ${r} bâtonnet${r > 1 ? 's' : ''} seul${r > 1 ? 's' : ''}` : ''}. ${k > 1 ? `${k} × 5` : '5'}${r ? ` + ${r}` : ''} = <b>${q.n}</b>.</p>`; }
  if (q.type === 'plus') return `<p>Je compte les bâtonnets : ${q.os.map((o, i) => `${o} : ${q.ns[i]}`).join(' ; ')}. La réponse la plus donnée est « <b>${q.bonne}</b> ».</p>`;
  if (q.type === 'total') return `<p>Chaque élève a répondu une fois : j'additionne tous les bâtonnets. ${q.ns.join(' + ')} = <b>${q.bonne}</b> élèves.</p>`;
  return `<p>« ${q.os[q.i]} » : ${q.ns[q.i]} ; « ${q.os[q.j]} » : ${q.ns[q.j]}. ${q.ns[q.i]} − ${q.ns[q.j]} = <b>${q.bonne}</b> élève${q.bonne > 1 ? 's' : ''} de plus.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
