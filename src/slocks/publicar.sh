#!/bin/bash
# Copia Slocks a slocks/ y le pone un número de versión, para que el celular no muestre una versión guardada.
# Uso: bash src/slocks/publicar.sh /ruta/al/juego   (la carpeta con index.html, js/ y style.css)
set -euo pipefail
origen=$(cd "$1" && pwd); raiz=$(cd "$(dirname "$0")/../.." && pwd); destino=$raiz/slocks
[ "$origen" != "$destino" ] && [ -f "$origen/js/juego.js" ] || { echo "Falta la carpeta original del juego"; exit 1; }
rm -rf "$destino"; mkdir "$destino"; cp -r "$origen/." "$destino/"
python3 - "$destino" "$raiz/src/slocks/actualizar.js" <<'P'
import hashlib, pathlib, re, sys
d = pathlib.Path(sys.argv[1]); script = pathlib.Path(sys.argv[2]).read_text()
h = hashlib.sha256(script.encode())
for f in [d/'index.html', d/'style.css', *sorted((d/'js').glob('*.js'))]: h.update(f.read_bytes())
v = h.hexdigest()[:10]
html, n = re.subn(r'((?:src|href)=")((?:js/)?[\w.-]+\.(?:js|css))"', rf'\1\2?v={v}"', (d/'index.html').read_text())
assert n == len(list((d/'js').glob('*.js'))) + 1, 'index.html no pide los archivos que hay en js/'
assert html.count('</head>') == 1
html = html.replace('</head>', '<script>\n' + script.replace('__VERSION__', v) + '</script>\n</head>')
(d/'index.html').write_text(html); (d/'version.txt').write_text(v + '\n'); print('version', v)
P
