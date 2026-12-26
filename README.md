# Cinc

Cinc es una app web (PWA) para que cualquier estudiante (instituto, bachillerato, FP, universidad…, de cualquier país) apunte sus notas de clase y las tenga siempre a mano. Cada persona crea sus cursos y asignaturas y añade sus notas. **No calcula medias:** los criterios de evaluación cambian en cada clase y en cada centro. Está en castellano, catalán e inglés. Los datos se guardan en el dispositivo (`localStorage`) y, si se quiere, en la cuenta de Google para sincronizarlos.

Web: https://cristianvalentinmazilu.github.io/Cinc/

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Estructura de la página y los formularios (`<dialog>`). Los textos fijos llevan `data-t…` |
| `styles.css` | Diseño (modo claro y oscuro) |
| `textos.js` | Todos los textos en `es`, `ca` y `en`, la función `t()` y el cambio de idioma |
| `app.js` | Guarda los datos, pinta la página y gestiona los formularios |
| `calculos.js` | Notas libres, recuperaciones, trimestres y comprobación de archivos (sin tocar la página) |
| `sync.js` | Sincronización con la cuenta de Google (Firebase) |
| `pruebas.html` + `pruebas.js` | Pruebas automáticas de `calculos.js` y `textos.js`: ábrela y todo debe salir en verde |
| `manifest.webmanifest` + `sw.js` | Lo que hace que la web se pueda instalar y abra sin conexión |
| `icons/` | Iconos (favicon, PWA, iPhone, Mac) |

## Cómo se usa

1. **Pantalla:** arriba, el logo, el menú «⋯» (Sincronizar, Copia de seguridad, Idioma y Acerca de Cinc) y «+ Nota» (en el móvil, un botón redondo flotante abajo a la derecha). En el ordenador, la lista de asignaturas va a la izquierda y las notas de la elegida a la derecha; en el móvil (menos de 900 px) se ve la lista y, al tocar una asignatura, sus notas a pantalla completa con «← Asignaturas» (el «atrás» del navegador también vuelve).
2. **Cursos:** arriba hay un botón por curso y «+ Curso» para crear otro. Cada curso tiene sus propias asignaturas; «Editar curso» cambia el nombre o, con «Eliminar curso», lo borra con sus asignaturas y notas (si era el único, queda un curso vacío). Con dos o más cursos aparece «Todos»: una tarjeta por curso con las abreviaturas de sus asignaturas.
3. **Asignaturas:** «Crear una asignatura» (la primera vez) o «+ Asignatura» al final de la lista. Cada una tiene nombre, abreviatura y curso. En la lista se ve cuántas notas tiene y cuántas quedan por llegar.
4. **Notas:** «+ Nota» arriba, o «+ Añadir nota de …» en el detalle. Las notas se ven en dos grupos, «Con nota» y «Por llegar», cada una con su fecha en una cajita y la nota grande a la derecha. La nota es **libre**: se escribe tal como la den (`8,5`, `B+`, `17/20`, `Apto`…), hasta 20 caracteres. Vacía = pendiente. Toca una nota para editarla o borrarla.
5. **Trimestres y cuatrimestres:** en «Editar curso» → «Dividir el curso en». Se ponen las fechas de fin de cada periodo y las notas se reparten según su fecha (se puede cambiar en cada nota). El detalle muestra cada periodo con sus notas, que se puede plegar, y al lado la nota del boletín, que se escribe a mano, igual que la «Nota final». La última aparece también en la lista de asignaturas. Si se quita la división, no se borra nada.
6. **Fechas:** cada nota puede tener fecha. Las que aún no tienen nota salen en «Próximas fechas» (las 5 más cercanas). «Añadir al calendario» descarga un `.ics` con aviso el día antes a las 9:00.
7. **Recuperaciones:** en «Recuperación de» se elige la nota que se recupera. Cuando la recuperación tiene nota, la original sale tachada.
8. **Copia de seguridad:** menú «⋯» → «Copia de seguridad». Descargar, compartir (en el móvil) o cargar una copia. «Descargar asignaturas sin notas» sirve para pasar las asignaturas a un compañero.
9. **Deshacer:** al borrar una nota, una asignatura o un curso sale «Deshacer» durante 8 segundos.
10. **Idioma:** en el menú «⋯», Castellano / Català / English. La primera vez se elige según el idioma del dispositivo (catalán → ca; castellano, gallego o euskera → es; el resto → en). Se guarda en `cinc-idioma`, por dispositivo.
11. **Tema:** en el menú «⋯», Automático (el del sistema), Claro u Oscuro. Se guarda en `cinc-tema`, por dispositivo.

Cinc tiene animaciones cortas (al cambiar de asignatura, abrir ventanas, guardar una nota…) que se desactivan solas si el sistema tiene activado «Reducir movimiento».

En el ordenador, las flechas ← → del detalle pasan de una asignatura a otra. Para cambiar el orden, arrastra una asignatura de la lista sobre otra.

Al cargar una copia se comprueba cada dato (notas de hasta 20 caracteres, fechas, asignaturas que existen…). Si algo no es válido, no se carga nada y se dice qué falla.

### Datos y compatibilidad

- En `localStorage`, clave `cinc-datos`. En los datos, las asignaturas se siguen llamando `modulos` y la abreviatura `sigla`, para que las copias y la sincronización de versiones anteriores sigan valiendo.
- `nota` es texto, `null` (pendiente) o un número (copias antiguas, que se muestran con el formato del idioma).
- Periodos: `curso.division`, `curso.finales`, `nota.periodo` y `notasPeriodo` en cada asignatura (explicados en `calculos.js`).
- Las copias antiguas con reparto, horas, mínimos o porcentajes se cargan igual; esos campos se guardan pero no se usan.

### Añadir un idioma

En `textos.js`, añade el código a `IDIOMAS` (nombre y configuración regional) y un bloque en `TEXTOS` con las mismas claves que `es`. La página de pruebas avisa si falta alguna clave.

## Sincronización (Firebase)

Con la sesión de Google iniciada (botón «Sincronizar»), los datos se guardan también en Firestore, en el documento `usuarios/{uid}`, y los demás dispositivos con la misma cuenta los reciben al momento. Sin sesión, Cinc funciona solo en local.

- `sync.js` (módulo aparte): carga Firebase desde el CDN solo si está configurado. Si no hay conexión, la app funciona igual.
- `firebase-config.js`: la configuración del proyecto. Es pública; la seguridad la ponen las reglas.
- `firestore.rules`: cada persona solo puede leer y escribir su propio documento.
- El curso que se está viendo no se sincroniza: cada dispositivo puede mirar uno distinto.
- La primera vez que se inicia sesión en un dispositivo con notas distintas de las de la cuenta, sale «¿Qué notas quieres usar?» con cuántas hay en cada lado. Si se cierra sin elegir, se usan las de la cuenta. Las dos versiones se guardan en `cinc-datos-antes-sync` y `cinc-datos-cuenta-antes-sync`.
- Si dos dispositivos cambian cosas a la vez sin conexión, se queda el último que sube.

### Crear el proyecto de Firebase

1. En https://console.firebase.google.com, «Crear un proyecto» (sin Google Analytics).
2. **Authentication → Método de acceso → Google → Habilitar.**
3. **Authentication → Configuración → Dominios autorizados → Añadir dominio:** `cristianvalentinmazilu.github.io`.
4. **Firestore Database → Crear base de datos** (ubicación `europe-west`, modo producción). En **Reglas**, pega el contenido de `firestore.rules` y publica.
5. **Configuración del proyecto → Tus apps → Web (`</>`)**: registra la app «Cinc» y copia el objeto `firebaseConfig` en `firebase-config.js`.

## Pruebas

Abre `pruebas.html` (en local o en la web publicada). Cada caso sale en verde si da lo esperado y en rojo si no. Si cambias `calculos.js` o `textos.js`, vuelve a abrirla.

## Probar en el Mac

El service worker no funciona abriendo el archivo con doble clic; hace falta un servidor local. Desde la carpeta del proyecto:

```bash
python3 -m http.server 8000
```

Y abre http://localhost:8000. Para pararlo: `Ctrl + C`.

## Publicar cambios

La web se publica con GitHub Pages desde la rama `main`. Al hacer push a `main`, en un minuto está en línea.

Si modificas cualquier archivo de la app, sube el número de `CACHE` en `sw.js` (`cinc-v40` → `cinc-v41`). Las apps instaladas se actualizan solas la próxima vez que se abren con conexión.

## Instalarla

- **Mac con Safari:** abre la web → menú **Archivo → Añadir al Dock**.
- **Mac con Chrome:** icono de instalar a la derecha de la barra de direcciones.
- **iPhone (Safari):** botón Compartir → **Añadir a pantalla de inicio**.
- **Android (Chrome):** menú ⋮ → **Instalar aplicación**.
