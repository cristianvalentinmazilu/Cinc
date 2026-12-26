# Cinc — estado del proyecto

PWA sin servidor (localStorage) para apuntar notas de clase. Ver README.md para el uso y los archivos.
Web: GitHub Pages en https://cristianvalentinmazilu.github.io/Cinc/ (repo renombrado de `Cinc.` a `Cinc` el 2026-12-02; se decidió seguir en GitHub Pages y no pasar a Cloudflare porque cambiar de dominio borra el localStorage).

## Enfoque actual (2026-12-26, v5.0)
- Para **cualquier estudiante del mundo** (bachillerato, FP, universidad…). **Cinc no calcula medias**: solo registra y muestra notas.
- Vocabulario: «asignatura» (en los datos sigue siendo `modulos`/`sigla` = abreviatura, por compatibilidad); vista «Todos» (antes «Ciclo»). Sin plantilla de DAW.
- **Nota libre**: texto de hasta 20 caracteres («8,5», «B+», «Apto»), sin escala ni colores. Números de copias antiguas se muestran con `textoNota()` según el idioma.
- **Trimestres / cuatrimestres** (v5.0), opcional por curso: «Editar curso» → «Dividir el curso en». `curso.division` + `curso.finales` (último día de cada periodo menos el último), `nota.periodo` (`t1`…`t3`, `c1`, `c2`) y `modulo.notasPeriodo` (`{ t1: '8', final: '9' }`). La nota del boletín **se escribe a mano**, no se calcula (decidido con Cristian: cada profe pondera distinto). Lógica en `calculos.js` (`repartirNotas()` reparte por fecha y respeta lo puesto a mano). El detalle se agrupa por periodo (plegables, `cinc-plegados` por dispositivo) + «Nota final»; la lista muestra la última nota del boletín. Quitar la división no borra nada.
- **Idiomas** es/ca/en en `textos.js` (`t()`, `traducirPagina()`, `cambiarIdioma()`, evento `cinc:idioma`). HTML con `data-t`, `data-t-html`, `data-t-placeholder`, `data-t-aria`, `data-t-title`. Selector en el pie; se guarda en `cinc-idioma`.
- Diseño (v4.1–4.2): cabecera con logo + lema, menú «⋯» (sync, copia, idioma, acerca) y «+ Nota» (flotante en móvil ≤600 px). Asignaturas en **lista a la izquierda + detalle a la derecha** (≥900 px), en bloques: la lista con la altura de su contenido y el detalle que se estira hasta ella solo si es más bajo (grid `align-items: start` + `.detalle { align-self: stretch }`, sin scroll interno); en estrecho, lista o detalle a pantalla completa (`detalleAbierto`, `body.ver-detalle`, `history.pushState`). Detalle sin tabla: grupos «Con nota» (primero) y «Por llegar», fila = cajita de fecha + nombre/meta + nota grande en serif. Pie: solo créditos. Vista «Todos»: tarjetas de curso con fichas de abreviaturas.
- Probar en el puerto 8041 (`cinc-pruebas` en launch.json), que no tiene sesión de sync.
- «Editar curso» → «Eliminar curso» siempre visible; si se borra el último curso, queda uno vacío («Mi curso»). Se puede deshacer.
- Tema (v4.3): menú ⋯ → Tema: Automático / Claro / Oscuro. Se guarda en `cinc-tema`; un `<script>` en el `<head>` pone `data-tema` en `<html>` antes de pintar. CSS: colores oscuros en `@media (prefers-color-scheme: dark) :root:not([data-tema="claro"])` y en `:root[data-tema="oscuro"]`. En claro, fondo `#EDF1F5` y bloques blancos con `--sombra`.
- Movimiento (v4.6): al final de `styles.css` (variables `--dur*`, `--curva`, keyframes con `translate`/`scale` para no pisar `transform`). Notas escalonadas al cambiar de asignatura (`.detalle.entrando .aparece`, `--i`), detalle desde la derecha en móvil, diálogos/menú/«Deshacer» con entrada y salida (`animarSalida()` + `data-saliendo`, `cerrarDialogo()`, Esc vía evento `cancel`), destello de la nota guardada (`notaDestacada`), hover/pulsación. Todo se apaga con `prefers-reduced-motion`.
- Movimiento (v4.8): `conMovimiento(pintar)` en `app.js` mide antes y después de pintar (FLIP): lo que cambia de sitio se desliza, lo nuevo aparece, lo borrado se desvanece (`.fantasma`), el alto del detalle se anima y la marca de asignatura/curso (`::before`) va de una a otra. `pintarTodo()` ya pasa por ahí; las piezas se reconocen por `data-clave`/`data-id`/`data-curso`. Elegir asignatura no vuelve a crear la lista (`marcarElegida()`). También: `avisarError()` sacude el campo, barra de tiempo en «Deshacer» (8 s en CSS y JS) y fundido al cambiar de tema (View Transitions).
- Pie con créditos: «Web hecha por Cristian Mazilu» + Instagram (solo él).
- Donaciones (v4.7): «Invítame a un café» en el pie, con PayPal.me. El enlace va en `ENLACE_DONAR` (al principio de `app.js`); vacío = no se ve. Enlace: https://paypal.me/cristianmazilumoya.
- Quitado antes: medias, reparto, %, mínimos, horas, «¿Cuánto necesito?», «Calcular media».

## Al cambiar algo
- Subir `CACHE` en sw.js y `VERSION` en app.js. Texto nuevo → clave en los tres idiomas de `textos.js`.
- Abrir pruebas.html: todo en verde.

## Cuidado con la sincronización
- 2026-11-27: el panel de pruebas, con datos viejos, se conectó a la cuenta y sustituyó las notas. Se restauraron desde Chrome (copia en `cinc-copia-rescate-2026-11-27.json`, ignorada por git).
- Arreglado (v3.2): al conectar un dispositivo con notas distintas, sale `#dialogo-elegir-notas` (no `confirm`) con cuántas notas hay en cada lado. Cerrar o Esc = usar las de la cuenta. Las dos versiones se guardan en localStorage (`cinc-datos-antes-sync` y `cinc-datos-cuenta-antes-sync`).
- No probar guardados en el panel si está «Sincronizado» (sube a la cuenta real).
