# Maths Mythology

Aplicación educativa en español con tres desafíos matemáticos. Se ejecuta en el navegador con HTML, CSS, JavaScript y Vite.

| Desafío | Contenido |
| --- | --- |
| Polifemo | Aprender los números. Cuenta ovejas individuales, decenas o centenas y elige una de tres respuestas. |
| Medusa | Sumas y restas. Resuelve operaciones con las serpientes de Medusa y elige una de tres respuestas. |
| Minotauro | Mayor, menor o igual. Compara dos números y selecciona >, < o =. |

Cada desafío tiene tres niveles seleccionables y un enlace de regreso al menú. En escritorio, el ejercicio ocupa 3/8 del tablero y el espacio del personaje 5/8. En pantallas estrechas los paneles se apilan. El panel del personaje muestra una escena estática con el personaje superpuesto.

## Desarrollo

Requiere Node.js 22.12 o posterior. GitHub Actions utiliza Node.js 24.

```sh
npm ci
npm run dev
npm test
npm run build
```

Para las pruebas de navegación, teclado y dispositivos táctiles con Playwright:

```sh
npx playwright install chromium
npm run test:e2e
```

Con Chromium instalado en el sistema, puedes usar `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e`. Playwright utiliza el puerto 4173 y gestiona su propio servidor Vite.

## GitHub Pages

El workflow `.github/workflows/deploy.yml` instala las dependencias, ejecuta las pruebas unitarias, compila y publica `dist/` desde `main`. En el repositorio de GitHub, selecciona **Settings → Pages → Build and deployment → Source → GitHub Actions** para habilitarlo.

Vite utiliza rutas relativas y la navegación usa el fragmento de la URL. Se pueden abrir o recargar las pantallas desde el subdirectorio de GitHub Pages sin configurar reescrituras en el servidor.

## Progreso y medallas

Al abrir un desafío se inicia una partida en Fácil. Cambiar de nivel o pulsar **Nueva partida** después de una victoria reinicia el contador. Cinco aciertos en la misma partida otorgan una medalla acumulable. Los errores conservan el progreso. **Mis medallas** muestra los totales históricos y el desglose por personaje.

Para conectar un ejercicio, usa la instancia `game` de `src/main.js` o inyecta una instancia creada con `createGame()` en `src/game.js`:

- `startGame(character, difficulty)` inicia una partida con el identificador de personaje y el nivel `facil`, `medio` o `dificil`.
- `getProgress()` devuelve la partida activa, con `gameId`, `correct` y `won`, o `null`.
- `recordAnswer({ gameId, questionId, correct })` recibe el ID de la partida en la que se presentó la pregunta, un ID de pregunta único dentro de esa partida y un resultado booleano. Conserva ambos identificadores al evaluar la respuesta. Los reenvíos y las respuestas de partidas anteriores se descartan.
- `getInventory()` devuelve copias de los conteos `earned` (histórico) y `balance` (saldo disponible). Ambos se guardan bajo `maths-mythology.v2.medals`. Si el almacenamiento está bloqueado, los conteos quedan en memoria durante la sesión.

En Polifemo, Fácil muestra de 1 a 10 ovejas individuales, Medio muestra grupos de 10 y Difícil muestra grupos de 100. Tras responder, **Siguiente** permite avanzar cuando el jugador esté listo. Al ganar, **Nueva partida** vuelve a empezar en el nivel seleccionado.

Medusa alterna sumas y restas. Fácil usa operandos de una cifra, Medio de dos y Difícil de tres. Las restas pueden dar cero.

Minotauro compara dos números de una, dos o tres cifras según el nivel. Cada bloque de tres preguntas incluye los casos mayor, menor e igual en orden aleatorio.

Los canjes se incorporarán en próximos PR.

## Arte de V2

Los PNG originales se conservan en `public/assets/`. Cada escenario se carga como una capa independiente y el personaje RGBA se coloca encima sin recortarlo. Las tarjetas del menú reutilizan los personajes sobre fondos de sus paletas regionales.

| Archivo | Dimensiones | Uso |
| --- | --- | --- |
| `polifemo-cueva.png` | 1200 × 1200 | Escenario de Polifemo |
| `polifemo.png` | 1200 × 1200 | Personaje transparente |
| `medusa-templo.png` | 1254 × 1254 | Escenario de Medusa |
| `medusa.png` | 1200 × 1200 | Personaje transparente |
| `minotauro-laberinto.png` | 1200 × 1200 | Escenario del Minotauro |
| `minotauro.png` | 1254 × 1254 | Personaje transparente |

El archivo entregado como `minitauro-laberinto.png` se guarda como `minotauro-laberinto.png`. Su contenido se conserva byte por byte.
