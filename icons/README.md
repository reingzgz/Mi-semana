# Mi Semana

App personal de planificación (plan frente a real, objetivos, entreno, medidas y balance semanal).
Es una PWA: se instala en el móvil desde el navegador y funciona sin conexión.

**Uso diario:** en *Hoy*, pulsa **Ajustar mi día**: dime a qué hora te acostaste y te levantaste, cómo estás, a qué hora llegas a casa y si vas a buscar a tu novia. La app recoloca el resto del día (ejercicio, estudio, casa, lectura) y te dice qué toca en cada momento.

**Planificar a mano:** en *Semana → Día*, pulsa **Añadir plan** (o toca un hueco) y elige día, franja *Desde–Hasta* y una plantilla, o crea un plan nuevo. Marca **Repetir cada semana** para dejarlo fijo o **Guardar como plantilla** para reutilizarlo. Se gestionan en *Ajustes → Planes fijos y plantillas*.

## Publicarla en GitHub Pages (desde el ordenador, sin instalar nada)

1. Entra en <https://github.com> con tu cuenta.
2. Arriba a la derecha: **+ → New repository**.
   - Repository name: `mi-semana`
   - **Public** (GitHub Pages gratis solo funciona con repositorios públicos).
   - No marques «Add a README».
   - Pulsa **Create repository**.
3. En la página del repositorio vacío, pulsa el enlace **uploading an existing file**.
4. Descomprime `mi-semana.zip` en tu ordenador. Abre la carpeta y **arrastra todo su contenido** (los archivos `index.html`, `manifest.json`, `sw.js`, `README.md` y las carpetas `css`, `js`, `icons`) a la ventana de GitHub.
   Arrastra el contenido, no la carpeta que lo contiene: `index.html` tiene que quedar en la raíz del repositorio.
5. Abajo, en «Commit changes», pulsa **Commit changes**.
6. Ve a **Settings → Pages** (menú de la izquierda).
   - Source: **Deploy from a branch**.
   - Branch: **main** y carpeta **/ (root)** → **Save**.
7. Espera 1-2 minutos y recarga esa página: aparecerá «Your site is live at»
   `https://TU-USUARIO.github.io/mi-semana/`. Esa es la dirección de la app.

## Instalarla en el móvil

**Android (Chrome)**
1. Abre `https://TU-USUARIO.github.io/mi-semana/` en Chrome.
2. Menú **⋮ → Instalar aplicación** (o «Añadir a pantalla de inicio»). También puedes usar el botón **Instalar** de *Ajustes → App*.
3. Ábrela siempre desde el icono de la pantalla de inicio.

**iPhone (Safari)**
1. Abre la dirección en **Safari** (no en Chrome: en iPhone solo Safari instala apps web).
2. Botón **Compartir** (cuadrado con flecha) → **Añadir a pantalla de inicio** → **Añadir**.
3. Ábrela siempre desde el icono, no desde Safari: el icono y Safari guardan los datos por separado.

## Dónde se guardan tus datos

- Todo se guarda **solo en tu móvil**, dentro de la app (IndexedDB). **Nada se sube a GitHub** ni a ningún servidor: el repositorio solo tiene el código.
- Los datos van ligados a **la dirección de la app y al navegador**. Si cambias el nombre del repositorio o de usuario, o abres la app en otro navegador o móvil, empezarás vacío: usa Exportar/Importar para llevártelos.
- Copias automáticas: la app guarda una copia al día de los últimos 7 días (*Ajustes → App*). Sirven si te equivocas, pero viven en el mismo móvil.
- **Copia de verdad**: *Ajustes → Datos → Exportar JSON* cada semana (la app te lo recuerda). En el móvil se descarga a *Descargas* (Android) o a *Archivos* (iPhone); súbela a Google Drive o iCloud. Para recuperarla: *Importar JSON*.
- Lo que borra tus datos: borrar los datos del navegador o del sitio, desinstalar la app (en iPhone, quitar el icono de la pantalla de inicio) o «Borrar todo» en Ajustes.
- En iPhone, si usas la web desde Safari sin instalarla, Safari puede borrar los datos tras unos días sin abrirla. Instalada en la pantalla de inicio no ocurre.

## Actualizar la app más adelante

1. Sube los archivos modificados al repositorio igual que antes (*Add file → Upload files*): los de mismo nombre se sustituyen.
2. Cambia siempre el número de versión en `sw.js` (`const VERSION='mi-semana-v2.4.0'` → `v2.4.1`, etc.).
3. En el móvil aparecerá «Nueva versión disponible · Actualizar». Tus datos se conservan.

## Estructura

```
index.html  manifest.json  sw.js
css/styles.css
js/store.js (IndexedDB) · core.js · planner.js · training.js · balance.js · demo.js
   ui.js · views.js · import.js · sheets.js · actions.js · guide.js · daily.js · plan.js · pwa.js · main.js
icons/
```
