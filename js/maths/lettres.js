// Mission Maths : écrire les nombres en lettres (français de Belgique, orthographe rectifiée).
// Belgique : septante (70), nonante (90) ; 80 = quatre-vingts.
// Orthographe rectifiée (1990) : traits d'union entre tous les mots du nombre (« deux-cent-trois-mille-un »).
// « cent » prend un s s'il est multiplié et termine le nombre (deux-cents, mais deux-cent-un et deux-cent-mille) ;
// « vingt » de quatre-vingts suit la même règle ; « mille » est invariable.

const UNITES = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const DIZAINES = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'septante', 'quatre-vingt', 'nonante'];

function moins100(n, final) {
  if (n < 20) return UNITES[n];
  const d = Math.floor(n / 10), u = n % 10;
  if (d === 8) return u === 0 ? (final ? 'quatre-vingts' : 'quatre-vingt') : `quatre-vingt-${UNITES[u]}`;
  if (u === 0) return DIZAINES[d];
  return DIZAINES[d] + (u === 1 ? '-et-un' : `-${UNITES[u]}`);
}

function moins1000(n, final) {
  const c = Math.floor(n / 100), r = n % 100;
  const morceaux = [];
  if (c === 1) morceaux.push('cent');
  else if (c > 1) morceaux.push(`${UNITES[c]}-cent${r === 0 && final ? 's' : ''}`);
  if (r > 0) morceaux.push(moins100(r, final));
  return morceaux.join('-');
}

// Nombres entiers de 0 à 999 999 999 999. « million » et « milliard » sont des noms : ils prennent un s au pluriel et
// ne sont pas reliés par des traits d'union (« deux millions trois-cent-mille ») ; devant eux, cent et vingt gardent
// leur s (« quatre-vingts millions », « deux-cents milliards »).
export function enLettres(n) {
  if (Number.isInteger(n) && n >= 1000000 && n <= 999999999999) {
    const md = Math.floor(n / 1e9), mi = Math.floor(n / 1e6) % 1000, r = n % 1e6, nom = (k, mot) => `${k === 1 ? 'un' : moins1000(k, true)} ${mot}${k > 1 ? 's' : ''}`;
    return [md ? nom(md, 'milliard') : '', mi ? nom(mi, 'million') : '', r ? enLettres(r) : ''].filter(Boolean).join(' ');
  }
  if (!Number.isInteger(n) || n < 0 || n > 999999) throw new RangeError(`enLettres : ${n} hors limites`);
  if (n === 0) return 'zéro';
  const m = Math.floor(n / 1000), r = n % 1000;
  const morceaux = [];
  if (m === 1) morceaux.push('mille');
  else if (m > 1) morceaux.push(`${moins1000(m, false)}-mille`);
  if (r > 0) morceaux.push(moins1000(r, true));
  return morceaux.join('-');
}

// 45302 → « 45 302 » (espace insécable entre les classes, comme on l'écrit en classe).
export const espacer = (n, sep = ' ') => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);

// Chiffre du rang r (0 = unités, 1 = dizaines…).
export const chiffre = (n, r) => Math.floor(n / 10 ** r) % 10;

export const RANGS = ['unités', 'dizaines', 'centaines', 'unités de mille', 'dizaines de mille', 'centaines de mille', 'unités de millions', 'dizaines de millions', 'centaines de millions', 'unités de milliards', 'dizaines de milliards', 'centaines de milliards'];
export const SIGLES = ['U', 'D', 'C', 'UM', 'DM', 'CM', 'UMi', 'DMi', 'CMi', 'UMd', 'DMd', 'CMd'];
export const singulier = (rang) => rang.replace(/s\b/g, '');
