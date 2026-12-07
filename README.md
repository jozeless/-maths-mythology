# Maths Mythology

Aplicación educativa en español con tres desafíos matemáticos. Se ejecuta en el navegador con HTML, CSS, JavaScript y Vite.

| Desafío | Contenido provisional |
| --- | --- |
| Polifemo | Aprender los números. Espacios para ovejas, una pregunta y tres respuestas. |
| Medusa | Sumas y restas. Espacios para un enunciado matemático y tres respuestas. |
| Minotauro | Mayor, menor o igual. Dos casillas para números y un selector de signo. |

Cada desafío tiene tres niveles seleccionables y un enlace de regreso al menú. En escritorio, el ejercicio ocupa 3/8 del tablero y el espacio del personaje 5/8. En pantallas estrechas los paneles se apilan. Los espacios reservados preparan la interfaz para incorporar ilustraciones, ejercicios, corrección y medallas en próximos PR. **Mis medallas** abre una pantalla vacía.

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
