"""Mission Maths : textes lus par le bouton 🔊 des blocs 1 à 4 de chaque leçon (Je découvre, Je retiens, Exemples,
Pièges), extraits des pages générées avec le même code que la page (aDire de js/maths/voix.js), pour les enregistrer
avec Azure Speech (branche « audio »). Sortie : data/maths/audio-textes.json  { "p2/id/t2": { "h": empreinte, "t": texte } }.
La page ne joue un fichier que si l'empreinte du texte affiché est la même (sinon : voix de l'appareil).
Usage : python3 scripts/maths-audio-textes.py [annee/id ...]   (sans argument : toutes les leçons prêtes)
"""
import asyncio, json, mimetypes, pathlib, sys
from playwright.async_api import async_playwright

R = pathlib.Path(__file__).resolve().parent.parent
BASE = 'http://site.test/'
mimetypes.add_type('image/webp', '.webp')
mimetypes.add_type('text/javascript', '.js')
mimetypes.add_type('text/javascript', '.mjs')

# Même calcul que texteBloc() de js/maths/page-notion.js, et même empreinte que empreinte() (FNV-1a 32 bits).
JS = """async () => {
  const { aDire } = await import('/js/maths/voix.js');
  const out = {};
  for (const id of ['t1', 't2', 't3', 't4']) {
    const h = document.getElementById(id); if (!h) continue;
    const c = h.closest('.bloc').cloneNode(true);
    c.querySelectorAll('h2, .manip, .manip-barre, .btn-voix, svg, noscript').forEach((x) => x.remove());
    c.querySelectorAll('dt').forEach((x) => x.append(' : '));
    c.querySelectorAll('li, p, dd, .res, .pas > li > b, .pieges li > b').forEach((x) => x.append('. '));
    out[id] = aDire(c.innerHTML).replace(/([.:;!?])\\s*\\./g, '$1').replace(/\\.\\s*\\./g, '.');
  }
  return out;
}"""

def empreinte(s):
    h = 0x811c9dc5
    for ch in s:
        h ^= ord(ch)
        h = (h * 0x01000193) & 0xffffffff
    return format(h, '08x')

async def servir(route):
    c = route.request.url[len(BASE):].split('?')[0].split('#')[0]
    f = R / c
    if not f.is_file():
        return await route.fulfill(status=404, body='')
    await route.fulfill(status=200, body=f.read_bytes(), content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream')

async def main():
    plan = json.loads((R / 'data/maths/plan.json').read_text())
    toutes = [f"{a['id']}/{n['id']}" for a in plan['annees'] for d in a['domaines'] for n in d['notions'] if n.get('statut') == 'pret']
    cles = sys.argv[1:] or toutes
    sortie = R / 'data/maths/audio-textes.json'
    res = json.loads(sortie.read_text()) if sortie.exists() else {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx = await b.new_context()
        await ctx.route(BASE + '**', servir)
        pg = await ctx.new_page()
        for cle in cles:
            await pg.goto(f'{BASE}maths/{cle}.html')
            for t, texte in (await pg.evaluate(JS)).items():
                res[f'{cle}/{t}'] = {'h': empreinte(texte), 't': texte}
        await b.close()
    sortie.write_text(json.dumps(dict(sorted(res.items())), ensure_ascii=False, indent=1) + '\n')
    print(len(cles), 'leçons,', len(res), 'textes')

asyncio.run(main())
