# Slocks (MVP)
Juego web en canvas, sin build: abrir `index.html`.
- `js/niveles.js`: metas, rolls, frutas y chances de los elementos raros. Es el archivo para afinar.
- `js/motor.js`: reglas (sorteo, grupos, pagos y elementos raros).
- `js/juego.js`: pantallas, palanca, tienda, avatares y vidas (5, una cada 30 min). La compra de diamantes es simulada.
- `js/arte.js`: frutas y bonus de la grilla, descritos con formas y convertidos a pixeles del tamano justo de cada pantalla.
- `js/sprites.js` y `js/fondos.js`: pixel art.
- `node herramientas/calibrar.js 4000` recalcula `pega` y `POR_CASCADAS` despues de cambiar chances o pesos.
- `node herramientas/grupos.js` mide cada cuántos rolls salen grupos grandes.
- `node herramientas/simular.js nada` (o `bien`) mide la dificultad; `node herramientas/validar.js` revisa los dibujos.
- Antes de lanzar: quitar los botones rojos que dicen Demo.
- Antes de lanzar: quitar tambien el truco del mago (buscar `DEMO` en `js/juego.js`).
