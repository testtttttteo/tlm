# TREELINE

Arena de héroes en pixel art. Este repo junta dos trabajos:

- **LOLASAVE V22.7:** el overhaul gráfico de todos los héroes, Asedio, mapas nuevos, música y ajustes.
- **lola_123 V18.8:** Tienda, Perfil, Logros, Tutorial, efectos, inglés completo y red más fluida.

`main` es la versión live. `index.html` es el juego completo en un archivo.

## Volver un héroe a su modelo anterior

1. Abre `src/modelos.js` y agrega su clave a la lista, por ejemplo `const MODELOS_BASE = ['kaio', 'rin'];`. Ahí mismo están las claves de los 54 héroes.
2. Arma el juego: `bash src/construir.sh "$PWD/index.html"`.

Solo cambia el dibujo; habilidades y números quedan iguales. Para probar rápido, la misma línea `const MODELOS_BASE = [];` está en `index.html`.
Takichi y Lire vuelven al modelo que tenían en lola_123; el resto, al de LOLASAVE.
Takichi tiene tres modelos: `TAKICHI_MODELO` en el mismo archivo vale `'ninja'` (el de lola_123 rehecho, hoy en uso) o `'encapuchado'` (el del overhaul, con dos sables). Los dibujos anteriores están en `src/render-anteriores.js`.

## Otros interruptores

| Constante | Archivo | Hoy | Qué hace |
|---|---|---|---|
| `TODO_LIBRE` | `src/config.js` | `true` | Libera héroes, skins y efectos. En `false`, se compran con oro en la Tienda |
| `DRAFT_BANEOS_ON`, `COMPETITIVO_ON` | `src/main.js` | `true` | Draft con baneos y Competitivo |
| `ROLES_EN_SALA` | `src/config.js` | `false` | Elegir roles en salas competitivas |

## Sin cuentas por ahora

El progreso se guarda en cada dispositivo. El login y el servidor siguen solo en lola_123. El código del juego que habla con el servidor quedó adentro, pero apagado.

## Archivos

- `src/orden.txt`: orden en que se unen los módulos.
- `src/sprites/`: programas en Python que generan los sprites (`exporta5`, `6`, `7` y `9` crean las tandas 1 a 4; correrlos desde esa carpeta).
- `src/pruebas/`: `node src/pruebas/todos.js index.html` juega partidas cortas con todos los héroes; `pantallas.js` recorre menús, mapas, tutorial y una sala online simulada (usan ruta completa y Playwright).

## Slocks

`slocks/` es otro juego, aparte de TREELINE: una máquina de slots en pixel art. Se abre en `/slocks/` del sitio y guarda su progreso por separado. Más detalle en `slocks/LEEME.md`.

Para subir una versión nueva: `bash src/slocks/publicar.sh /ruta/al/juego`. Copia el juego a `slocks/` y le pone un número de versión, así el celular la abre sola aunque tenga guardada la anterior.
