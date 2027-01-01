#!/usr/bin/env python3
"""Regroupe tous les scripts du site en un seul fichier minifié (bundle.js).

À lancer après chaque modification d'un fichier .js :  python3 build.py
Utilise esbuild s'il est disponible (npx esbuild, ou variable ESBUILD), sinon concatène simplement.
"""
import hashlib, os, re, shutil, subprocess, sys

ORDER = ['config.js', 'live.js', 'app.js', 'extra.js', 'ski.js', 'world.js', 'nature.js', 'plus.js', 'fiche.js', 'globe.js',
         'hero.js', 'look.js', 'account.js', 'share.js', 'extras.js', 'plus2.js', 'plus3.js', 'plus4.js', 'plus5.js', 'plus6.js', 'risk.js', 'poll.js', 'guide.js', 'anim.js']
here = os.path.dirname(os.path.abspath(__file__))
src = '\n;\n'.join(f'/* {f} */\n' + open(os.path.join(here, f), encoding='utf-8').read() for f in ORDER)

def esbuild():
    cand = [os.environ.get('ESBUILD'), shutil.which('esbuild'), '/home/claude/tools/eb/node_modules/.bin/esbuild']
    for c in cand:
        if c and os.path.exists(c):
            return [c]
    if shutil.which('npx'):
        return ['npx', '--yes', 'esbuild@0.24']
    return None

out = src
eb = esbuild()
if eb:
    try:
        r = subprocess.run(eb + ['--loader=js', '--minify', '--target=es2020', '--charset=utf8', '--legal-comments=none'],
                           input=src.encode('utf-8'), capture_output=True, timeout=120)
        if r.returncode == 0:
            out = r.stdout.decode('utf-8')
        else:
            sys.exit('esbuild a échoué :\n' + r.stderr.decode('utf-8', 'replace'))
    except Exception as e:
        print('esbuild indisponible, concaténation simple :', e)
open(os.path.join(here, 'bundle.js'), 'w', encoding='utf-8').write(out)
v = hashlib.sha1(out.encode('utf-8')).hexdigest()[:10]

h = open(os.path.join(here, 'index.html'), encoding='utf-8').read()
m = re.search(r"fetch\('dest\.json\?v=(\d+)'", open(os.path.join(here, 'app.js'), encoding='utf-8').read())
pre = f'<link rel="preload" href="dest.json?v={m.group(1)}" as="fetch" crossorigin="anonymous">\n' if m else ''
block = f'<!--js-->\n<script src="bundle.js?v={v}"></script>\n<!--/js-->'
if '<!--js-->' in h:
    h = re.sub(r'<!--js-->.*?<!--/js-->', block, h, flags=re.S)
else:
    h = re.sub(r'(<script src="(?:' + '|'.join(re.escape(f) for f in ORDER) + r')\?v=\d+"></script>\n?)+', block + '\n', h)
h = re.sub(r'<link rel="preload" href="dest\.json\?v=\d+" as="fetch" crossorigin="anonymous">\n?', '', h)
h = h.replace('<link rel="preconnect" href="https://fonts.googleapis.com"', pre + '<link rel="preconnect" href="https://fonts.googleapis.com"', 1)
open(os.path.join(here, 'index.html'), 'w', encoding='utf-8').write(h)

sw = open(os.path.join(here, 'sw.js'), encoding='utf-8').read()
sw = re.sub(r"const C='nv-[^']*'", f"const C='nv-{v}'", sw)
open(os.path.join(here, 'sw.js'), 'w', encoding='utf-8').write(sw)
print(f'bundle.js : {len(src)//1024} Ko -> {len(out)//1024} Ko (v={v})')

# garde-fou : vidéos des activités (règles dans README.md, « Vidéos des activités »)
import json
bad = [(d['id'], a[0]) for d in json.load(open('dest.json', encoding='utf8')) for a in d['a']
       if len(a) > 4 and a[4] and not re.fullmatch(r'https://www\.tiktok\.com/@[\w.-]+/video/\d+', a[4]) or len(a) > 5 and a[5]]
if bad:
    print('VIDÉOS À CORRIGER :', bad)
print('Rappel : chaque vidéo TikTok ajoutée doit montrer une visite du lieu, pas un homonyme (README, « Vidéos des activités »).')

