#!/bin/bash
# Arma index.html con los módulos de esta carpeta. Uso: ./construir.sh salida.html
cd "$(dirname "$0")"
python3 - "$1" <<'PY'
import sys
r=lambda f: open(f,encoding='utf8').read()
h=r('_head.html').replace('/*OVERHAUL*/', r('overhaul.css'))
mods=r('orden.txt').split(); k=mods.index('main')
arma=lambda l: ''.join(f'// ===== {m}.js =====\n'+r(m+'.js') for m in l)
a,b=r('main.js').split('</script>',1)   # lo que va después de main entra antes de cerrar su script
o=h+arma(mods[:k])+'// ===== main.js =====\n'+a+arma(mods[k+1:])+'</script>'+b
open(sys.argv[1],'w',encoding='utf8').write(o)
PY
