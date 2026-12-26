// ============================================================
//  Cinc — guarda las notas en el dispositivo y pinta la página
//  (los textos salen de textos.js con t('clave'))
// ============================================================

// Versión de la app (sale en «Acerca de Cinc»)
const VERSION = '5.0';

// Enlace para donar (PayPal.me). Vacío = el enlace del pie no se ve.
const ENLACE_DONAR = 'https://paypal.me/cristianmazilumoya';

// Dónde se guardan los datos (localStorage del navegador)
const CLAVE = 'cinc-datos';

// datos = { cursos: [{ id, nombre }], cursoActual: id del curso o «ciclo»,
//           modulos: [{ id, cursoId, nombre, sigla }]   ← asignaturas (nombre y abreviatura)
//           (trimestres y cuatrimestres: curso.division, curso.finales, nota.periodo y
//           modulo.notasPeriodo; se explican en calculos.js)
//           notas: [{ id, moduloId, actividad, tipo, nota, comentario }],
//           nota: texto libre («8,5», «B+», «Apto»), un número (copias antiguas) o null
//           (las copias de versiones anteriores pueden traer reparto, horas, mínimos
//           y porcentajes: se guardan tal cual pero ya no se usan)
//           fecha: «2026-11-04» o null · recuperaDe: id de la nota que recupera, o null
//           ultimaCopia: fecha ISO o null }
let datos = { cursos: [], cursoActual: null, modulos: [], notas: [], ultimaCopia: null };
const CICLO = 'ciclo';   // valor de «cursoActual» en la vista «Todos»
let modulos = [];            // asignaturas con sus notas (se calcula)
let idSeleccionado = null;   // asignatura que se ve en el detalle
let idEditando = null;       // nota o asignatura abierta en un formulario (null = nueva)


// ---------- Utilidades ----------

function nuevoId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Fecha de hoy como «2026-11-04» (hora local)
function hoyISO() {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
}

// «2026-11-04» → «4 nov 2026» (o «4 nov» si es de este año)
function formatearFecha(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  const fecha = new Date(a, m - 1, d);
  const opciones = { day: 'numeric', month: 'short' };
  if (a !== new Date().getFullYear()) opciones.year = 'numeric';
  return fecha.toLocaleDateString(locale(), opciones).replace('.', '');
}

// Días que faltan hasta una fecha: «hoy», «mañana», «en 5 días»
function cuandoEs(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  const [ah, mh, dh] = hoyISO().split('-').map(Number);
  const dias = Math.round((new Date(a, m - 1, d) - new Date(ah, mh - 1, dh)) / 86400000);
  if (dias === 0) return t('cuando.hoy');
  if (dias === 1) return t('cuando.manana');
  return t('cuando.dias', { n: dias });
}

// Evita que un texto escrito por el usuario se interprete como HTML
function escapar(texto) {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}


// ---------- Guardar y cargar ----------

// Guarda en el dispositivo y avisa a la sincronización (sync.js) de que hay
// cambios. «avisar = false» cuando los datos llegan de la nube.
function guardar(avisar = true) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(datos));
  } catch (e) {
    mostrarAviso(t('error.guardar'), true);
  }
  // Pide al navegador que no borre los datos aunque necesite espacio
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist();
  }
  if (avisar) window.dispatchEvent(new Event('cinc:guardado'));
}

// Lo que usa sync.js para leer y cambiar los datos. El curso que se está
// viendo no se sincroniza: cada dispositivo puede estar mirando uno distinto.
window.cinc = {
  datosParaSubir() {
    const { cursoActual, ...resto } = datos;
    return resto;
  },
  hayDatos() {
    return datos.modulos.length > 0 || datos.notas.length > 0;
  },
  aplicarDatosRemotos(remotos) {
    const visto = datos.cursoActual;
    datos = completarNotas({ ...remotos, cursoActual: visto });
    guardar(false);
    pintarTodo();
  },
  mostrarAviso
};

function esCopiaValida(objeto) {
  return objeto && Array.isArray(objeto.modulos) && Array.isArray(objeto.notas);
}

// «Bases de dades (0484)» → «Bases de dades». Quita el código oficial del
// final del nombre (uno o varios de 4 cifras: «(0485+0487)»).
function quitarCodigo(nombre) {
  return String(nombre).replace(/\s*\(\d{4}(\s*\+\s*\d{4})*\)\s*$/, '').trim();
}

// Asignatura con todos sus campos (los que falten, vacíos)
function completarModulo(modulo) {
  return {
    ...modulo,
    id: modulo.id || nuevoId(),
    cursoId: modulo.cursoId ?? null
  };
}

// Pone al día datos guardados con versiones anteriores:
// sin «peso», el tipo «Práctica» ahora es «Actividad» y una nota vacía es null
function completarNotas(objeto) {
  objeto.modulos = objeto.modulos.map(completarModulo);

  // Cursos: las versiones anteriores no tenían; todo va a un primer curso
  if (!Array.isArray(objeto.cursos) || objeto.cursos.length === 0) {
    objeto.cursos = [{ id: nuevoId(), nombre: t('curso.porDefecto') }];
  }
  for (const m of objeto.modulos) {
    if (!objeto.cursos.some(c => c.id === m.cursoId)) m.cursoId = objeto.cursos[0].id;
  }
  // Una sola vez: los nombres de las asignaturas pierden el código oficial del final.
  // Después se respeta lo que escriba cada persona.
  if (!objeto.nombresSinCodigo) {
    for (const m of objeto.modulos) m.nombre = quitarCodigo(m.nombre) || m.nombre;
    objeto.nombresSinCodigo = true;
  }

  if (objeto.cursoActual !== CICLO && !objeto.cursos.some(c => c.id === objeto.cursoActual)) {
    objeto.cursoActual = objeto.cursos[0].id;
  }

  for (const nota of objeto.notas) {
    if (nota.fecha === undefined) nota.fecha = null;
    if (nota.recuperaDe === undefined) nota.recuperaDe = null;
    delete nota.peso;
    if (nota.tipo !== 'Examen') nota.tipo = 'Actividad';
    if (nota.nota === undefined || (typeof nota.nota === 'string' && nota.nota.trim() === '')) nota.nota = null;
  }
  return objeto;
}

function cargarDatos() {
  try {
    const guardados = JSON.parse(localStorage.getItem(CLAVE));
    if (esCopiaValida(guardados)) return completarNotas(guardados);
  } catch (e) { /* nada guardado */ }
  return completarNotas({ modulos: [], notas: [], ultimaCopia: null });
}


// ---------- Asignaturas con sus notas ----------

// Junta cada asignatura con sus notas y enlaza las recuperaciones
function calcularTodo() {
  modulos = datos.modulos.map(m => ({
    ...m,
    // Copias: aplicarRecuperaciones añade datos que no se guardan
    actividades: datos.notas.filter(n => n.moduloId === m.id).map(n => ({ ...n }))
  }));
  modulos.forEach(m => aplicarRecuperaciones(m.actividades));
}

// ---------- Cursos ----------

function enCiclo() {
  return datos.cursoActual === CICLO;
}

// Curso que se está viendo (en la vista «Todos», el primero)
function cursoActivo() {
  return datos.cursos.find(c => c.id === datos.cursoActual) || datos.cursos[0];
}

// Curso de una asignatura
function cursoDe(modulo) {
  return datos.cursos.find(c => c.id === modulo.cursoId);
}

// Asignaturas del curso que se está viendo (en «Todos», todas)
function modulosVisibles() {
  return enCiclo() ? modulos : modulos.filter(m => m.cursoId === cursoActivo().id);
}


// ---------- Movimiento ----------

// Si el sistema pide «Reducir movimiento», no se espera a ninguna animación
const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

// Pone data-saliendo (el CSS anima la salida) y, cuando acaba la animación del
// propio elemento (o pasado «espera», por si no llega), llama a «fin».
// Si se vuelve a mostrar antes, cancelarSalida() lo deja como estaba.
function animarSalida(elemento, fin, espera = 300) {
  cancelarSalida(elemento);
  if (sinMovimiento.matches) { fin(); return; }
  let activo = true;
  const terminar = evento => {
    // Las animaciones de los hijos y de ::before, ::after o ::backdrop no cuentan
    if (!activo || (evento && (evento.target !== elemento || evento.pseudoElement))) return;
    limpiar();
    fin();
  };
  const reloj = setTimeout(terminar, espera);
  const limpiar = () => {
    activo = false;
    clearTimeout(reloj);
    elemento.removeEventListener('animationend', terminar);
    delete elemento.dataset.saliendo;
    elemento.cancelarSalida = null;
  };
  elemento.cancelarSalida = limpiar;
  elemento.dataset.saliendo = '';
  elemento.addEventListener('animationend', terminar);
}

function cancelarSalida(elemento) {
  if (elemento.cancelarSalida) elemento.cancelarSalida();
}

// Cierra un diálogo con su animación de salida
function cerrarDialogo(dialogo) {
  if (!dialogo.open || 'saliendo' in dialogo.dataset) return;
  animarSalida(dialogo, () => dialogo.close());
}


// Los elementos que ya estaban se deslizan de su sitio anterior al nuevo, los
// nuevos aparecen y los borrados se desvanecen. Se mide antes y después de
// pintar («FLIP»), siempre respecto a su caja: [id de la caja, piezas].
const CURVA = 'cubic-bezier(.2, .8, .2, 1)';
const PIEZAS = [
  ['cursos', '.curso'],
  ['lista-proximas', '[data-clave]'],
  ['lista-cursos', '.tarjeta'],
  ['modulos', '.asig'],
  ['detalle', '[data-clave]']
];
const claveDe = el => el.dataset.clave || el.dataset.id || el.dataset.curso || el.dataset.accion;

// Posición en la página (no en la ventana, para que el scroll no cuente)
function cajaDe(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + scrollX, y: r.top + scrollY, ancho: r.width, alto: r.height };
}

function medirPiezas() {
  const foto = { curso: cursoPintado, asignatura: ultimaPintada, cajas: {}, marcas: {} };
  for (const [id, selector] of PIEZAS) {
    const caja = document.getElementById(id);
    const origen = cajaDe(caja);
    const piezas = new Map();
    for (const el of caja.querySelectorAll(selector)) {
      const c = cajaDe(el);
      if (c.ancho > 0) piezas.set(claveDe(el), { el, ...c, x: c.x - origen.x, y: c.y - origen.y });
    }
    foto.cajas[id] = piezas;
    const marcada = caja.querySelector('.seleccionada, .activo');
    if (marcada) foto.marcas[id] = piezas.get(claveDe(marcada));
  }
  foto.enDetalle = document.body.classList.contains('ver-detalle');
  foto.seccion = cajaDe(document.getElementById('seccion-modulos'));
  foto.altoDetalle = document.getElementById('detalle').offsetHeight;
  return foto;
}

let cursoPintado = null;    // curso que se ve («datos.cursoActual» cambia antes de pintar)
let animacionAlto = null;   // la del alto del detalle, para no encadenar dos

function conMovimiento(pintar) {
  if (sinMovimiento.matches) { pintar(); return; }
  const antes = medirPiezas();
  pintar();
  if (animacionAlto) { animacionAlto.cancel(); animacionAlto = null; }
  const ahora = medirPiezas();

  // Si hay un diálogo cerrándose encima, se espera un poco para que se vea
  const delay = document.querySelector('dialog[open]') ? 120 : 0;
  const opciones = { duration: 350, easing: CURVA, delay, fill: 'backwards' };
  const mismoCurso = antes.curso === ahora.curso;
  const mismaAsignatura = antes.asignatura === ahora.asignatura;

  for (const [id] of PIEZAS) {
    if (id === 'detalle' && !mismaAsignatura) continue;   // lo anima el CSS (.entrando)
    const viejas = antes.cajas[id];
    const nuevas = ahora.cajas[id];
    let orden = 0;
    for (const [clave, pieza] of nuevas) {
      const vieja = viejas.get(clave);
      if (!vieja) {
        pieza.el.animate([{ opacity: 0, translate: '0 10px' }, {}],
          { ...opciones, delay: delay + Math.min(orden++, 10) * 25 });
        continue;
      }
      const dx = vieja.x - pieza.x;
      const dy = vieja.y - pieza.y;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        pieza.el.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], opciones);
      }
    }
    // Lo borrado se desvanece donde estaba
    const caja = document.getElementById(id);
    if (caja.offsetWidth > 0 && (mismoCurso || id === 'lista-proximas')) {
      for (const [clave, vieja] of viejas) {
        if (!nuevas.has(clave) && !vieja.el.isConnected) desvanecer(vieja, cajaDe(caja), delay);
      }
    }
    moverMarca(id, antes.marcas[id], ahora.marcas[id], opciones);
  }

  // Si aparece o desaparece algo encima (próximas fechas), el bloque se desliza.
  // Al abrir una asignatura en el móvil no: ahí ya entra desde la derecha.
  const salto = antes.seccion.y - ahora.seccion.y;
  if (antes.enDetalle === ahora.enDetalle && antes.seccion.ancho > 0 && ahora.seccion.ancho > 0 && Math.abs(salto) > 1) {
    document.getElementById('seccion-modulos')
      .animate([{ translate: `0 ${salto}px` }, { translate: '0 0' }], opciones);
  }

  // El bloque del detalle crece o encoge en lugar de saltar
  if (antes.altoDetalle > 0 && ahora.altoDetalle > 0 && Math.abs(antes.altoDetalle - ahora.altoDetalle) > 1) {
    animacionAlto = document.getElementById('detalle').animate([
      { height: `${antes.altoDetalle}px`, overflow: 'clip' },
      { height: `${ahora.altoDetalle}px`, overflow: 'clip' }
    ], opciones);
  }
}

// Copia de un elemento borrado que se desvanece y se quita sola
function desvanecer(vieja, caja, delay) {
  const copia = vieja.el.cloneNode(true);
  copia.classList.add('fantasma');
  copia.classList.remove('aparece');
  copia.setAttribute('aria-hidden', 'true');
  copia.inert = true;
  Object.assign(copia.style, {
    left: `${caja.x + vieja.x}px`, top: `${caja.y + vieja.y}px`, width: `${vieja.ancho}px`, height: `${vieja.alto}px`
  });
  document.body.appendChild(copia);
  const animacion = copia.animate([{}, { opacity: 0, scale: .96 }], { duration: 110, easing: 'ease-out', delay, fill: 'forwards' });
  animacion.onfinish = animacion.oncancel = () => copia.remove();
}

// El marco de la asignatura elegida y la pastilla del curso (su ::before) van
// del elemento anterior al nuevo
function moverMarca(id, vieja, nueva, opciones) {
  if (!vieja || !nueva || claveDe(vieja.el) === claveDe(nueva.el)) return;
  nueva.el.animate([{
    top: `${vieja.y - nueva.y - 1}px`,
    left: `${vieja.x - nueva.x - 1}px`,
    right: `${nueva.x + nueva.ancho - vieja.x - vieja.ancho - 1}px`,
    bottom: `${nueva.y + nueva.alto - vieja.y - vieja.alto - 1}px`
  }, { top: '-1px', left: '-1px', right: '-1px', bottom: '-1px' }], { ...opciones, pseudoElement: '::before' });
  if (id === 'cursos') nueva.el.animate([{ color: 'var(--texto-suave)' }, {}], { ...opciones, duration: 200 });
}

// Sacude un campo con un error (y el mensaje sale debajo)
function avisarError(mensaje, texto, campo) {
  mensaje.textContent = texto;
  if (sinMovimiento.matches) return;
  campo.closest('.campo').animate(
    { translate: ['0', '-6px', '5px', '-3px', '2px', '0'] }, { duration: 320, easing: 'ease-out' });
}


// ---------- Pintar la página ----------

// Debajo del título, siempre el lema
function pintarResumen() {
  document.getElementById('resumen').textContent = t('lema');
}

// Orden de las notas que ya tienen nota: 1) las que no tienen fecha;
// 2) las que tienen fecha, de la más antigua a la más nueva.
// Si empatan, en el orden en que se añadieron.
function ordenarNotas(notas) {
  const grupo = a => a.fecha ? 1 : (a.nota !== null ? 0 : 2);
  return notas
    .map((a, i) => ({ a, i }))
    .sort((x, y) => grupo(x.a) - grupo(y.a) || (x.a.fecha || '').localeCompare(y.a.fecha || '') || x.i - y.i)
    .map(x => x.a);
}

// Las que aún no tienen nota: primero las que tienen fecha (la más cercana
// primero) y después las que no tienen fecha, en el orden en que se añadieron
function ordenarPorLlegar(notas) {
  return notas
    .map((a, i) => ({ a, i }))
    .sort((x, y) => (x.a.fecha ? 0 : 1) - (y.a.fecha ? 0 : 1) || (x.a.fecha || '').localeCompare(y.a.fecha || '') || x.i - y.i)
    .map(x => x.a);
}

// ¿Se ve la pantalla estrecha (móvil)? Ahí la lista y el detalle van por separado
const pantallaEstrecha = window.matchMedia('(max-width: 899px)');
let detalleAbierto = false;   // en el móvil: se está viendo el detalle (no la lista)

// Lista de asignaturas del curso: abreviatura, nombre y cuántas notas tiene
function pintarLista() {
  const contenedor = document.getElementById('modulos');
  contenedor.innerHTML = '';

  for (const m of modulosVisibles()) {
    const puestas = m.actividades.filter(a => a.nota !== null).length;
    const porLlegar = m.actividades.length - puestas;
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'asig';
    boton.dataset.id = m.id;
    boton.draggable = true;   // se puede arrastrar para cambiar el orden
    const elegida = m.id === idSeleccionado;
    const boletin = ultimaNotaPeriodo(m, cursoDe(m));
    if (elegida) boton.classList.add('seleccionada');
    boton.setAttribute('aria-current', elegida ? 'true' : 'false');

    boton.innerHTML = `
      <span class="asig-abrev">${escapar(m.sigla)}</span>
      <span class="asig-texto">
        <span class="asig-nombre">${escapar(m.nombre)}</span>
        <span class="asig-cuenta">${t('asig.cuenta', { notas: puestas, porLlegar })}</span>
      </span>
      ${boletin ? `<span class="asig-boletin"><span class="asig-boletin-nota">${escapar(textoNota(boletin.nota))}</span>
        <span class="asig-boletin-periodo">${t('periodo.corto.' + boletin.clave)}</span></span>` : ''}
      <span class="asig-flecha" aria-hidden="true">›</span>`;

    contenedor.appendChild(boton);
  }

  // Botón para crear una asignatura nueva
  const nueva = document.createElement('button');
  nueva.type = 'button';
  nueva.className = 'asig asig-nueva';
  nueva.dataset.accion = 'nuevo-modulo';
  nueva.innerHTML = `<span class="asig-abrev" aria-hidden="true">+</span> ${t('tarjeta.nueva')}`;
  contenedor.appendChild(nueva);
}

// «4» y «dic» para la cajita de fecha de una nota (con el año si no es este)
function partesFecha(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  const fecha = new Date(a, m - 1, d);
  let mes = fecha.toLocaleDateString(locale(), { month: 'short' }).replace('.', '');
  if (a !== new Date().getFullYear()) mes += ` ${a}`;
  return { dia: d, mes };
}

// Orden de aparición de cada elemento del detalle (para el escalonado)
let ordenAparicion = 0;
const aparece = () => `aparece" style="--i: ${Math.min(ordenAparicion++, 10)}`;

// Nota recién guardada: su fila hace un destello al pintarse
let notaDestacada = null;

// Una nota como fila: fecha a la izquierda, nombre y detalles en medio y la nota a la derecha
function htmlFilaNota(a) {
  const fecha = a.fecha
    ? (({ dia, mes }) => `<span class="fecha-caja"><span class="fecha-dia">${dia}</span><span class="fecha-mes">${escapar(mes)}</span></span>`)(partesFecha(a.fecha))
    : `<span class="fecha-caja sin-fecha" title="${t('fila.sinFecha')}"><span class="fecha-dia">—</span></span>`;

  const meta = [t('tipo.' + a.tipo)];
  if (a.nota === null && a.fecha && a.fecha >= hoyISO()) meta.push(cuandoEs(a.fecha));
  if (a.esRecuperacion) meta.push(t('detalle.recuperacionDe', { nombre: a.nombreOriginal }));
  if (a.recuperadaCon) meta.push(t('detalle.recuperadaCon', { nombre: a.recuperadaCon }));
  if (a.comentario) meta.push(a.comentario);

  return `
    <li data-clave="${a.id}" class="${aparece()}">
      <button type="button" class="fila-nota ${a.nota === null ? 'sin-nota' : ''} ${a.recuperadaCon ? 'recuperada' : ''} ${a.id === notaDestacada ? 'destacada' : ''}"
              data-id="${a.id}">
        ${fecha}
        <span class="fila-texto">
          <span class="fila-nombre">${escapar(a.actividad)}</span>
          <span class="fila-meta"><span class="${a.tipo === 'Examen' ? 'examen' : ''}">${escapar(meta[0])}</span>${meta.slice(1).map(x => ` · ${escapar(x)}`).join('')}</span>
        </span>
        <span class="fila-valor ${a.recuperadaCon ? 'tachada' : ''}">${escapar(textoNota(a.nota))}</span>
      </button>
    </li>`;
}

function htmlGrupoNotas(clave, notas) {
  if (notas.length === 0) return '';
  return `
    <h3 data-clave="${clave}" class="grupo-titulo ${aparece()}">${t(clave)} <span class="grupo-cuenta">${notas.length}</span></h3>
    <ul class="lista-notas">${notas.map(htmlFilaNota).join('')}</ul>`;
}

// Periodos plegados en este dispositivo: «idCurso:t1» (vale para todas las asignaturas del curso)
const CLAVE_PLEGADOS = 'cinc-plegados';
let plegados = new Set();
try { plegados = new Set(JSON.parse(localStorage.getItem(CLAVE_PLEGADOS)) || []); } catch (e) { /* ninguno */ }

function plegarPeriodo(cursoId, clave, plegar) {
  plegados[plegar ? 'add' : 'delete'](`${cursoId}:${clave}`);
  try { localStorage.setItem(CLAVE_PLEGADOS, JSON.stringify([...plegados])); } catch (e) { /* solo esta visita */ }
}

// Nota del boletín, como botón para ponerla o cambiarla
function htmlNotaPeriodo(m, clave) {
  const nota = limpiarNota((m.notasPeriodo || {})[clave]);
  const destacada = notaDestacada === clave ? 'destacada' : '';
  return `<button type="button" class="nota-periodo ${nota === null ? 'sin-poner' : ''} ${destacada}" data-accion="nota-periodo" data-periodo="${clave}"
      aria-label="${escapar(t('periodo.aria', { periodo: t('periodo.' + clave), nota: textoNota(nota) }))}">${
      nota === null ? t('periodo.poner') : escapar(textoNota(nota))}</button>`;
}

// Un trimestre o cuatrimestre: título (se pliega), nota del boletín y sus notas,
// primero las que ya tienen nota
function htmlPeriodo(m, clave, notas) {
  const plegado = notas.length > 0 && plegados.has(`${m.cursoId}:${clave}`);
  return `
    <div data-clave="periodo-${clave}" class="periodo-cabecera ${aparece()}">
      <h3><button type="button" class="periodo-plegar" data-accion="plegar" data-periodo="${clave}"
          aria-expanded="${!plegado}" ${notas.length === 0 ? 'disabled' : ''}>
        <span class="periodo-flecha" aria-hidden="true">›</span>${t('periodo.' + clave)}
        <span class="grupo-cuenta">${notas.length}</span></button></h3>
      ${htmlNotaPeriodo(m, clave)}
    </div>
    ${notas.length > 0 && !plegado ? `<ul class="lista-notas">${notas.map(htmlFilaNota).join('')}</ul>` : ''}`;
}

function htmlPeriodos(m, notas) {
  const curso = cursoDe(m);
  const hoy = hoyISO();
  return periodosDe(curso)
    .map(clave => htmlPeriodo(m, clave, notas.filter(a => periodoDeNota(a, curso, hoy) === clave))).join('') + `
    <div data-clave="periodo-final" class="periodo-cabecera periodo-final ${aparece()}">
      <h3>${t('periodo.final')}</h3>
      ${htmlNotaPeriodo(m, 'final')}
    </div>`;
}

let ultimaPintada = null;   // última asignatura pintada en el detalle
let ultimaPosicion = 0;     // y su sitio en la lista

function pintarDetalle() {
  const detalle = document.getElementById('detalle');
  const m = modulos.find(x => x.id === idSeleccionado);
  if (!m) detalleAbierto = false;   // la asignatura se ha borrado o se ha cambiado de curso
  document.body.classList.toggle('ver-detalle', detalleAbierto && pantallaEstrecha.matches);

  if (!m) {
    detalle.hidden = true;
    ultimaPintada = null;
    return;
  }
  detalle.hidden = false;

  // Solo se anima la entrada al cambiar de asignatura, no al repintar la misma
  detalle.classList.toggle('entrando', m.id !== ultimaPintada);
  ultimaPintada = m.id;
  ordenAparicion = 0;

  const porLlegar = ordenarPorLlegar(m.actividades.filter(a => a.nota === null));
  const conNota = ordenarNotas(m.actividades.filter(a => a.nota !== null));

  const dividido = periodosDe(cursoDe(m)).length > 0;

  // Posición de la asignatura en la lista, para desactivar las flechas en los extremos
  const visibles = modulosVisibles();
  const posicion = visibles.findIndex(x => x.id === m.id);

  // Si se baja en la lista, las notas entran desde abajo; si se sube, desde arriba
  detalle.style.setProperty('--desde', posicion < ultimaPosicion ? '-14px' : '14px');
  ultimaPosicion = posicion;

  detalle.innerHTML = `
    <button type="button" class="boton-volver" data-accion="volver">
      <span aria-hidden="true">←</span> ${t('detalle.volver')}
    </button>
    <div class="detalle-cabecera ${aparece()}">
      <div class="detalle-titulo">
        <span class="sigla">${escapar(m.sigla)}</span>
        <h2>${escapar(m.nombre)}</h2>
      </div>
      <div class="detalle-botones">
        <button type="button" class="boton boton-icono solo-ancho" data-accion="modulo-anterior"
                aria-label="${t('detalle.anterior')}" title="${t('detalle.anteriorCorto')}"
                ${posicion === 0 ? 'disabled' : ''}>←</button>
        <button type="button" class="boton boton-icono solo-ancho" data-accion="modulo-siguiente"
                aria-label="${t('detalle.siguiente')}" title="${t('detalle.siguienteCorto')}"
                ${posicion === visibles.length - 1 ? 'disabled' : ''}>→</button>
        <button type="button" class="boton" data-accion="editar-modulo">${t('detalle.editar')}</button>
      </div>
    </div>
    ${dividido
      ? htmlPeriodos(m, [...conNota, ...porLlegar])
      : htmlGrupoNotas('grupo.conNota', conNota) + htmlGrupoNotas('grupo.porLlegar', porLlegar)}
    ${!dividido && m.actividades.length === 0 ? `<p data-clave="vacio" class="detalle-vacio ${aparece()}">${t('detalle.vacio')}</p>` : ''}
    <button type="button" data-clave="anadir" class="boton boton-primario anadir-en-modulo ${aparece()}" data-accion="nueva-nota-modulo">
      ${t('detalle.anadir', { abrev: escapar(m.sigla) })}
    </button>`;

  // La nota recién guardada: destello y, si no se ve, se lleva a la vista
  if (notaDestacada) {
    const fila = detalle.querySelector('.destacada');
    notaDestacada = null;
    if (fila) {
      const caja = fila.getBoundingClientRect();
      if (caja.top < 0 || caja.bottom > window.innerHeight) {
        fila.scrollIntoView({ block: 'nearest', behavior: sinMovimiento.matches ? 'auto' : 'smooth' });
      }
    }
  }
}

// Cambia la asignatura elegida sin volver a crear la lista (así la marca se desliza)
function marcarElegida() {
  for (const fila of document.querySelectorAll('#modulos .asig[data-id]')) {
    const elegida = fila.dataset.id === idSeleccionado;
    fila.classList.toggle('seleccionada', elegida);
    fila.setAttribute('aria-current', String(elegida));
  }
}

function pintarElegida() {
  conMovimiento(() => { marcarElegida(); pintarDetalle(); });
}

// Abre una asignatura. En el móvil, el detalle ocupa la pantalla y el «atrás»
// del navegador vuelve a la lista.
function abrirAsignatura(id) {
  cancelarSalida(document.getElementById('detalle'));
  idSeleccionado = id;
  if (pantallaEstrecha.matches) {
    if (!detalleAbierto) history.pushState({ cincDetalle: true }, '');
    detalleAbierto = true;
    window.scrollTo(0, 0);
  }
  pintarElegida();
}

function cerrarAsignatura() {
  if (history.state && history.state.cincDetalle) { history.back(); return; }   // el popstate lo cierra
  const detalle = document.getElementById('detalle');
  animarSalida(detalle, () => { detalleAbierto = false; pintarDetalle(); }, 250);
}

window.addEventListener('popstate', () => {
  if (!detalleAbierto) return;
  const detalle = document.getElementById('detalle');
  const cerrar = () => { detalleAbierto = false; pintarDetalle(); };
  // En el móvil, el detalle sale hacia la derecha antes de volver a la lista
  if (pantallaEstrecha.matches && !detalle.hidden) animarSalida(detalle, cerrar, 250);
  else cerrar();
});

// Al pasar de móvil a ancho (girar la tableta, cambiar el tamaño), se ven las dos columnas
pantallaEstrecha.addEventListener('change', () => pintarDetalle());

// Notas con fecha de hoy en adelante que aún no tienen nota (de todos los cursos)
function notasProximas() {
  const hoy = hoyISO();
  return modulos
    .flatMap(m => m.actividades.map(a => ({ a, m })))
    .filter(({ a }) => a.fecha && a.fecha >= hoy && a.nota === null)
    .sort((x, y) => x.a.fecha.localeCompare(y.a.fecha));
}

// Calendario (.ics): un evento de día completo por cada próxima fecha, con un
// aviso el día antes a las 9:00. Lo abren Calendario de Apple, Google Calendar y Outlook.
function archivoCalendario() {
  // En .ics, las comas, puntos y comas y barras se escriben con «\» delante
  const textoIcs = t => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const dia = iso => iso.replaceAll('-', '');
  const diaSiguiente = iso => {
    const [a, m, d] = iso.split('-').map(Number);
    const f = new Date(a, m - 1, d + 1);
    return `${f.getFullYear()}${String(f.getMonth() + 1).padStart(2, '0')}${String(f.getDate()).padStart(2, '0')}`;
  };
  const ahora = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');

  const lineas = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Cinc//Notas//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const { a, m } of notasProximas()) {
    lineas.push(
      'BEGIN:VEVENT',
      `UID:${a.id}@cinc`,
      `DTSTAMP:${ahora}`,
      `DTSTART;VALUE=DATE:${dia(a.fecha)}`,
      `DTEND;VALUE=DATE:${diaSiguiente(a.fecha)}`,
      `SUMMARY:${textoIcs(`${m.sigla} · ${a.actividad} (${t('tipo.' + a.tipo).toLowerCase()})`)}`,
      `DESCRIPTION:${textoIcs(t('ics.descripcion', { asignatura: m.nombre }))}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${textoIcs(t('ics.aviso', { texto: `${m.sigla} · ${a.actividad}` }))}`,
      'TRIGGER:-PT15H',
      'END:VALARM',
      'END:VEVENT'
    );
  }
  lineas.push('END:VCALENDAR');
  return new File([lineas.join('\r\n') + '\r\n'], 'cinc-fechas.ics', { type: 'text/calendar' });
}

// Próximas fechas: notas con fecha de hoy en adelante que aún no tienen nota
function pintarProximas() {
  const proximas = notasProximas().slice(0, 5);

  document.getElementById('proximas').hidden = proximas.length === 0;
  document.getElementById('lista-proximas').innerHTML = proximas.map(({ a, m }) => `
    <li data-clave="${a.id}">
      <button type="button" class="proxima" data-modulo="${m.id}">
        <span class="proxima-fecha">${escapar(formatearFecha(a.fecha))}</span>
        <span class="proxima-nombre"><strong>${escapar(m.sigla)}</strong> · ${escapar(a.actividad)}
          <span class="${a.tipo === 'Examen' ? 'examen' : ''}">(${t('tipo.' + a.tipo).toLowerCase()})</span></span>
        <span class="proxima-cuando">${cuandoEs(a.fecha)}</span>
      </button>
    </li>`).join('');
}

// Aviso de arriba. «tipo» sirve para saber qué aviso es al cerrarlo.
function mostrarAviso(texto, esError, tipo = null) {
  const aviso = document.getElementById('aviso');
  document.getElementById('aviso-texto').textContent = texto;
  aviso.classList.toggle('error', esError);
  aviso.dataset.tipo = tipo || '';
  cancelarSalida(aviso);
  if (aviso.hidden) conMovimiento(() => { aviso.hidden = false; });   // lo de debajo baja sin saltar
}

// Al cerrar el recordatorio de la copia, no vuelve a salir en una semana
const CLAVE_AVISO_COPIA = 'cinc-aviso-copia-cerrado';

document.getElementById('cerrar-aviso').addEventListener('click', () => {
  const aviso = document.getElementById('aviso');
  if (aviso.dataset.tipo === 'copia') {
    try { localStorage.setItem(CLAVE_AVISO_COPIA, String(Date.now())); } catch (e) { /* sin almacenamiento */ }
  }
  animarSalida(aviso, () => conMovimiento(() => { aviso.hidden = true; }), 250);
});

// Vuelve a calcular y pintar todo después de cualquier cambio
function pintarTodo() {
  conMovimiento(pintarTodoYa);
}

function pintarTodoYa() {
  cursoPintado = datos.cursoActual;
  calcularTodo();
  const visibles = modulosVisibles();

  if (!visibles.some(m => m.id === idSeleccionado)) {
    idSeleccionado = visibles.length > 0 ? visibles[0].id : null;
  }

  const ciclo = enCiclo();
  const hayModulos = visibles.length > 0;
  document.getElementById('bienvenida').hidden = hayModulos || ciclo;
  document.getElementById('seccion-modulos').hidden = !hayModulos || ciclo;
  document.getElementById('seccion-ciclo').hidden = !ciclo;
  document.getElementById('boton-nueva-nota').hidden = !hayModulos || ciclo;

  pintarCursos();
  pintarResumen();
  pintarProximas();
  if (ciclo) {
    pintarCiclo();
    document.getElementById('detalle').hidden = true;
  } else {
    pintarLista();
    pintarDetalle();
  }
}

// Barra de cursos: uno por curso, «Todos» (si hay más de uno) y «+ Curso»
function pintarCursos() {
  const barra = document.getElementById('cursos');
  const botones = datos.cursos.map(c => `
    <button type="button" class="curso ${c.id === datos.cursoActual ? 'activo' : ''}" data-curso="${c.id}"
            aria-pressed="${c.id === datos.cursoActual}">${escapar(c.nombre)}</button>`);
  if (datos.cursos.length > 1) {
    botones.push(`<button type="button" class="curso ${enCiclo() ? 'activo' : ''}" data-curso="${CICLO}"
            aria-pressed="${enCiclo()}">${t('curso.todos')}</button>`);
  }
  botones.push(`<button type="button" class="curso curso-nuevo" data-accion="nuevo-curso">${t('curso.nuevoBoton')}</button>`);
  barra.innerHTML = botones.join('');
}

// Vista «Todos»: una tarjeta por curso con las abreviaturas de sus asignaturas
function pintarCiclo() {
  document.getElementById('lista-cursos').innerHTML = datos.cursos.map(c => {
    const suyos = modulos.filter(m => m.cursoId === c.id);
    return `
      <button type="button" class="tarjeta" data-curso="${c.id}">
        <div class="tarjeta-arriba">
          <span class="sigla">${escapar(c.nombre)}</span>
        </div>
        <div class="nombre-modulo">${t('curso.nAsignaturas', { n: suyos.length })}</div>
        ${suyos.length > 0
          ? `<ul class="fichas">${suyos.map(m => `<li class="ficha ficha-sigla">${escapar(m.sigla)}</li>`).join('')}</ul>`
          : ''}
      </button>`;
  }).join('');
}


// ---------- Orden de las asignaturas ----------

// Las flechas del detalle abren la asignatura anterior (-1) o la siguiente (+1)
function irAModuloVecino(direccion) {
  const visibles = modulosVisibles();
  const posicion = visibles.findIndex(m => m.id === idSeleccionado);
  const vecino = visibles[posicion + direccion];
  if (!vecino) return;   // ya es el primero o el último

  idSeleccionado = vecino.id;
  pintarElegida();
}

// Al soltar una tarjeta sobre otra, la asignatura arrastrada pasa al sitio de la otra
function moverModuloA(idOrigen, idDestino) {
  if (idOrigen === idDestino) return;
  const origen = datos.modulos.find(m => m.id === idOrigen);
  const destino = datos.modulos.find(m => m.id === idDestino);
  if (!origen || !destino) return;

  const ibaAntes = datos.modulos.indexOf(origen) < datos.modulos.indexOf(destino);
  datos.modulos.splice(datos.modulos.indexOf(origen), 1);   // quitarlo de su sitio
  // Si se arrastra hacia delante, queda detrás del destino; si es hacia atrás, delante
  const nuevoSitio = datos.modulos.indexOf(destino) + (ibaAntes ? 1 : 0);
  datos.modulos.splice(nuevoSitio, 0, origen);
  guardar();
  pintarTodo();
}


// ---------- Deshacer ----------

// Después de borrar, sale un aviso abajo con «Deshacer» durante unos segundos.
// Se guarda una copia de los datos de antes de borrar.
let copiaParaDeshacer = null;
let temporizadorDeshacer = null;

function ofrecerDeshacer(texto, antes) {
  copiaParaDeshacer = antes;
  document.getElementById('deshacer-texto').textContent = texto;
  const aviso = document.getElementById('deshacer');
  cancelarSalida(aviso);
  aviso.hidden = true;
  void aviso.offsetWidth;   // si ya se veía, la entrada y la barra de tiempo empiezan de cero
  aviso.hidden = false;
  clearTimeout(temporizadorDeshacer);
  temporizadorDeshacer = setTimeout(ocultarDeshacer, 8000);
}

function ocultarDeshacer() {
  copiaParaDeshacer = null;
  clearTimeout(temporizadorDeshacer);
  const aviso = document.getElementById('deshacer');
  if (!aviso.hidden) animarSalida(aviso, () => { aviso.hidden = true; }, 250);
}

document.getElementById('boton-deshacer').addEventListener('click', () => {
  if (!copiaParaDeshacer) return;
  datos = JSON.parse(copiaParaDeshacer);
  guardar();
  pintarTodo();
  ocultarDeshacer();
});


// ---------- Formulario de notas ----------

const dialogoNota = document.getElementById('dialogo-nota');
const formNota = document.getElementById('form-nota');

function abrirNota(idNota, idModulo) {
  if (modulos.length === 0) return;
  idEditando = idNota;
  const nota = datos.notas.find(n => n.id === idNota);

  // Lista de asignaturas del desplegable
  formNota.modulo.innerHTML = datos.modulos
    .filter(m => m.cursoId === cursoActivo().id || (nota && m.id === nota.moduloId))
    .map(m => `<option value="${m.id}">${escapar(m.sigla)} · ${escapar(m.nombre)}</option>`)
    .join('');

  document.getElementById('titulo-nota').textContent = nota ? t('nota.editar') : t('nota.nueva');
  formNota.modulo.value = nota ? nota.moduloId : (idModulo || idSeleccionado);
  formNota.actividad.value = nota ? nota.actividad : '';
  formNota.tipo.value = nota ? nota.tipo : 'Actividad';
  formNota.nota.value = nota && nota.nota !== null ? textoNota(nota.nota) : '';
  formNota.comentario.value = nota ? nota.comentario : '';
  formNota.fecha.value = nota && nota.fecha ? nota.fecha : '';
  rellenarRecuperaciones(nota ? nota.recuperaDe : null);
  rellenarPeriodos(nota);
  document.getElementById('borrar-nota').hidden = !nota;
  document.getElementById('error-nota').textContent = '';

  dialogoNota.showModal();
  formNota.actividad.focus();
}

// Desplegable del trimestre o cuatrimestre (oculto si el curso no se divide).
// Mientras no se elija a mano, sigue a la fecha.
let periodoAMano = false;

function cursoDelFormulario() {
  return cursoDe(datos.modulos.find(m => m.id === formNota.modulo.value));
}

function rellenarPeriodos(nota) {
  const curso = cursoDelFormulario();
  const claves = periodosDe(curso);
  document.getElementById('campo-periodo').hidden = claves.length === 0;
  formNota.periodo.innerHTML = claves.map(c => `<option value="${c}">${t('periodo.' + c)}</option>`).join('');
  periodoAMano = false;
  if (claves.length === 0) return;
  document.getElementById('etiqueta-periodo').textContent = t('campo.periodo.' + curso.division);
  const porFecha = periodoPorFecha(curso, formNota.fecha.value || hoyISO());
  formNota.periodo.value = nota ? periodoDeNota(nota, curso, hoyISO()) : porFecha;
  periodoAMano = Boolean(nota) && formNota.periodo.value !== porFecha;
}

formNota.periodo.addEventListener('change', () => { periodoAMano = true; });
formNota.fecha.addEventListener('change', () => {
  const curso = cursoDelFormulario();
  if (periodoAMano || !esFecha(formNota.fecha.value) || periodosDe(curso).length === 0) return;
  formNota.periodo.value = periodoPorFecha(curso, formNota.fecha.value);
});

// Desplegable «Recuperación de»: notas de la asignatura elegida que no son a su vez
// recuperaciones (ni la propia nota)
function rellenarRecuperaciones(seleccionada) {
  const opciones = datos.notas.filter(n =>
    n.moduloId === formNota.modulo.value && n.id !== idEditando && !n.recuperaDe);
  formNota.recuperaDe.innerHTML = `<option value="">${t('nota.recuperacionNo')}</option>` + opciones
    .map(n => `<option value="${n.id}">${escapar(n.actividad)}</option>`).join('');
  formNota.recuperaDe.value = opciones.some(n => n.id === seleccionada) ? seleccionada : '';
  aplicarRecuperacionEnFormulario();
}

// Una recuperación usa el tipo de la nota original: se rellena y no se puede cambiar
function aplicarRecuperacionEnFormulario() {
  const original = datos.notas.find(n => n.id === formNota.recuperaDe.value);
  const ayuda = document.getElementById('ayuda-recuperacion');
  formNota.tipo.disabled = Boolean(original);

  if (original) {
    formNota.tipo.value = original.tipo;
    ayuda.textContent = t('nota.recuperacionAyuda', { nombre: original.actividad });
    ayuda.hidden = false;
  } else {
    ayuda.hidden = true;
  }
}

formNota.recuperaDe.addEventListener('change', aplicarRecuperacionEnFormulario);
formNota.modulo.addEventListener('change', () => {
  rellenarRecuperaciones(null);
  rellenarPeriodos(null);
});

formNota.addEventListener('submit', evento => {
  evento.preventDefault();
  const error = document.getElementById('error-nota');

  const actividad = formNota.actividad.value.trim();
  // La nota se guarda tal como se escribe («8,5», «B+», «Apto»); vacía = pendiente
  const nota = limpiarNota(formNota.nota.value);

  if (actividad === '') {
    avisarError(error, t('error.nombreNota'), formNota.actividad);
    return;
  }
  if (nota !== null && nota.length > MAX_NOTA) {
    avisarError(error, t('error.notaLarga'), formNota.nota);
    return;
  }
  const fecha = formNota.fecha.value;   // el campo de fecha da «2026-11-04» o vacío
  if (fecha !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    avisarError(error, t('error.fecha'), formNota.fecha);
    return;
  }

  const valores = {
    moduloId: formNota.modulo.value,
    actividad: actividad,
    tipo: formNota.tipo.value,
    nota: nota,
    comentario: formNota.comentario.value.trim(),
    fecha: fecha || null,
    recuperaDe: formNota.recuperaDe.value || null
  };

  // Si el curso no se divide, no se toca el periodo que pudiera tener la nota
  if (formNota.periodo.value) {
    valores.periodo = formNota.periodo.value;
    plegarPeriodo(cursoDelFormulario().id, valores.periodo, false);   // que se vea la nota guardada
  }

  if (idEditando) {
    Object.assign(datos.notas.find(n => n.id === idEditando), valores);
    notaDestacada = idEditando;
  } else {
    const nueva = { id: nuevoId(), ...valores };
    datos.notas.push(nueva);
    notaDestacada = nueva.id;
  }

  idSeleccionado = valores.moduloId;
  guardar();
  pintarTodo();
  cerrarDialogo(dialogoNota);
  recordarCopia();
});

document.getElementById('borrar-nota').addEventListener('click', () => {
  const nota = datos.notas.find(n => n.id === idEditando);
  const antes = JSON.stringify(datos);   // para poder deshacer

  datos.notas = datos.notas.filter(n => n.id !== idEditando);
  for (const n of datos.notas) {
    if (n.recuperaDe === idEditando) n.recuperaDe = null;   // su recuperación pasa a ser una nota normal
  }
  guardar();
  pintarTodo();
  cerrarDialogo(dialogoNota);
  ofrecerDeshacer(t('borrada.nota', { nombre: nota.actividad }), antes);
});


// ---------- Notas del boletín ----------

const dialogoPeriodo = document.getElementById('dialogo-periodo');
const formPeriodo = document.getElementById('form-periodo');
let periodoEditando = null;   // { moduloId, clave }

function abrirNotaPeriodo(clave) {
  const modulo = datos.modulos.find(m => m.id === idSeleccionado);
  periodoEditando = { moduloId: modulo.id, clave };
  document.getElementById('titulo-periodo').textContent = `${modulo.sigla} · ${t('periodo.' + clave)}`;
  const nota = limpiarNota((modulo.notasPeriodo || {})[clave]);
  formPeriodo.nota.value = nota === null ? '' : textoNota(nota);
  dialogoPeriodo.showModal();
  formPeriodo.nota.select();
}

formPeriodo.addEventListener('submit', evento => {
  evento.preventDefault();
  const modulo = datos.modulos.find(m => m.id === periodoEditando.moduloId);
  if (modulo) {   // puede haberse borrado desde otro dispositivo
    const nota = limpiarNota(formPeriodo.nota.value);   // el campo ya limita a 20 caracteres
    const notas = { ...modulo.notasPeriodo };
    if (nota === null) delete notas[periodoEditando.clave];
    else notas[periodoEditando.clave] = nota;
    modulo.notasPeriodo = notas;
    if (nota !== null) notaDestacada = periodoEditando.clave;
    guardar();
    pintarTodo();
  }
  cerrarDialogo(dialogoPeriodo);
});


// ---------- Formulario de asignaturas ----------

const dialogoModulo = document.getElementById('dialogo-modulo');
const formModulo = document.getElementById('form-modulo');

function abrirModulo(idModulo) {
  idEditando = idModulo;
  const modulo = datos.modulos.find(m => m.id === idModulo);

  document.getElementById('titulo-modulo').textContent = modulo ? t('asig.editar') : t('asig.nueva');
  formModulo.nombre.value = modulo ? modulo.nombre : '';
  formModulo.sigla.value = modulo ? modulo.sigla : '';
  formModulo.curso.innerHTML = datos.cursos
    .map(c => `<option value="${c.id}">${escapar(c.nombre)}</option>`).join('');
  formModulo.curso.value = modulo ? modulo.cursoId : cursoActivo().id;
  document.getElementById('borrar-modulo').hidden = !modulo;
  document.getElementById('error-modulo').textContent = '';

  dialogoModulo.showModal();
  formModulo.nombre.focus();
}

formModulo.addEventListener('submit', evento => {
  evento.preventDefault();
  const error = document.getElementById('error-modulo');

  const nombre = formModulo.nombre.value.trim();
  const sigla = formModulo.sigla.value.trim();   // la abreviatura

  if (nombre === '' || sigla === '') {
    avisarError(error, t('error.asig'), nombre === '' ? formModulo.nombre : formModulo.sigla);
    return;
  }
  // La abreviatura no se puede repetir dentro de un mismo curso (sin distinguir mayúsculas)
  const misma = m => m.sigla.toLowerCase() === sigla.toLowerCase();
  if (datos.modulos.some(m => misma(m) && m.cursoId === formModulo.curso.value && m.id !== idEditando)) {
    avisarError(error, t('error.abrevRepetida', { abrev: sigla }), formModulo.sigla);
    return;
  }
  const valores = { nombre, sigla, cursoId: formModulo.curso.value };
  if (idEditando) {
    Object.assign(datos.modulos.find(m => m.id === idEditando), valores);
  } else {
    const nuevo = completarModulo(valores);
    datos.modulos.push(nuevo);
    idSeleccionado = nuevo.id;
  }

  // Se pasa a ver el curso de la asignatura (por si se ha cambiado de curso)
  datos.cursoActual = valores.cursoId;
  guardar();
  pintarTodo();
  cerrarDialogo(dialogoModulo);
});

document.getElementById('borrar-modulo').addEventListener('click', () => {
  const modulo = datos.modulos.find(m => m.id === idEditando);
  const cuantas = datos.notas.filter(n => n.moduloId === idEditando).length;
  if (!confirm(t('confirmar.borrarAsig', { abrev: modulo.sigla, n: cuantas }))) return;
  const antes = JSON.stringify(datos);

  datos.modulos = datos.modulos.filter(m => m.id !== idEditando);
  datos.notas = datos.notas.filter(n => n.moduloId !== idEditando);
  guardar();
  pintarTodo();
  cerrarDialogo(dialogoModulo);
  ofrecerDeshacer(t('borrada.asig', { abrev: modulo.sigla }), antes);
});


// ---------- Formulario de cursos ----------

const dialogoCurso = document.getElementById('dialogo-curso');
const formCurso = document.getElementById('form-curso');
let idCursoEditando = null;

function abrirCurso(idCurso) {
  idCursoEditando = idCurso;
  const curso = datos.cursos.find(c => c.id === idCurso);
  document.getElementById('titulo-curso').textContent = curso ? t('curso.editar') : t('curso.nuevo');
  formCurso.nombre.value = curso ? curso.nombre : '';
  // «Eliminar curso» sale siempre al editar (también si es el único)
  document.getElementById('borrar-curso').hidden = !curso;
  formCurso.division.value = periodosDe(curso).length > 0 ? curso.division : '';
  pintarFinales();
  document.getElementById('error-curso').textContent = '';
  dialogoCurso.showModal();
  formCurso.nombre.focus();
}

// Notas de un curso
function notasDelCurso(idCurso) {
  const suyos = new Set(datos.modulos.filter(m => m.cursoId === idCurso).map(m => m.id));
  return datos.notas.filter(n => suyos.has(n.moduloId));
}

// Fechas de fin de cada periodo menos el último: las guardadas o unas aproximadas
function pintarFinales() {
  const division = formCurso.division.value;
  const curso = datos.cursos.find(c => c.id === idCursoEditando);
  document.getElementById('division-fechas').hidden = !division;
  const guardadas = curso && finalesValidos(division, curso.finales);
  const primera = notasDelCurso(idCursoEditando).map(n => n.fecha).filter(Boolean).sort()[0];
  const finales = guardadas ? curso.finales : finalesPorDefecto(division, primera || hoyISO());
  document.getElementById('division-finales').innerHTML = finales.map((fecha, i) => `
    <label class="campo">
      <span>${t('division.fin', { periodo: t('periodo.' + DIVISIONES[division][i]) })}</span>
      <input type="date" class="final-periodo" value="${escapar(fecha)}">
    </label>`).join('');
}

formCurso.division.addEventListener('change', pintarFinales);

formCurso.addEventListener('submit', evento => {
  evento.preventDefault();
  const nombre = formCurso.nombre.value.trim();
  const error = document.getElementById('error-curso');
  if (nombre === '') {
    avisarError(error, t('error.curso'), formCurso.nombre);
    return;
  }
  if (datos.cursos.some(c => c.nombre.toLowerCase() === nombre.toLowerCase() && c.id !== idCursoEditando)) {
    avisarError(error, t('error.cursoRepetido', { nombre }), formCurso.nombre);
    return;
  }

  const division = formCurso.division.value;
  const campos = [...formCurso.querySelectorAll('.final-periodo')];
  const finales = campos.map(c => c.value);
  if (division && !finalesValidos(division, finales)) {
    const malo = campos.find((c, i) => !esFecha(c.value) || (i > 0 && c.value <= finales[i - 1])) || campos[0];
    avisarError(error, t('error.finales'), malo);
    return;
  }

  if (idCursoEditando) {
    const curso = datos.cursos.find(c => c.id === idCursoEditando);
    const antes = { ...curso };
    curso.nombre = nombre;
    // Sin dividir no se borra nada: si se vuelve a dividir, todo sigue en su sitio
    if (division) Object.assign(curso, { division, finales });
    else delete curso.division;
    repartirNotas(notasDelCurso(curso.id), antes, curso, hoyISO());
  } else {
    const nuevo = { id: nuevoId(), nombre, ...(division ? { division, finales } : {}) };
    datos.cursos.push(nuevo);
    datos.cursoActual = nuevo.id;
  }
  guardar();
  pintarTodo();
  cerrarDialogo(dialogoCurso);
});

document.getElementById('borrar-curso').addEventListener('click', () => {
  const curso = datos.cursos.find(c => c.id === idCursoEditando);
  const suyos = datos.modulos.filter(m => m.cursoId === curso.id);
  const notas = datos.notas.filter(n => suyos.some(m => m.id === n.moduloId)).length;
  if (!confirm(t('confirmar.borrarCurso', { nombre: curso.nombre, asignaturas: suyos.length, notas }))) return;
  const antes = JSON.stringify(datos);

  datos.notas = datos.notas.filter(n => !suyos.some(m => m.id === n.moduloId));
  datos.modulos = datos.modulos.filter(m => m.cursoId !== curso.id);
  datos.cursos = datos.cursos.filter(c => c.id !== curso.id);
  // Siempre tiene que haber un curso: si era el último, queda uno vacío
  if (datos.cursos.length === 0) datos.cursos.push({ id: nuevoId(), nombre: t('curso.porDefecto') });
  datos.cursoActual = datos.cursos[0].id;
  guardar();
  pintarTodo();
  cerrarDialogo(dialogoCurso);
  ofrecerDeshacer(t('borrado.curso', { nombre: curso.nombre }), antes);
});

// Cambiar de curso (barra de arriba y tarjetas de la vista «Todos»)
function irACurso(idCurso) {
  datos.cursoActual = idCurso;
  guardar();
  pintarTodo();
}

document.getElementById('cursos').addEventListener('click', evento => {
  const boton = evento.target.closest('button');
  if (!boton) return;
  if (boton.dataset.accion === 'nuevo-curso') abrirCurso(null);
  else irACurso(boton.dataset.curso);
});

document.getElementById('lista-cursos').addEventListener('click', evento => {
  const tarjeta = evento.target.closest('[data-curso]');
  if (tarjeta) irACurso(tarjeta.dataset.curso);
});

document.querySelector('[data-accion="editar-curso"]').addEventListener('click', () => abrirCurso(cursoActivo().id));


// ---------- Copia de seguridad ----------

const dialogoCopia = document.getElementById('dialogo-copia');

function abrirCopia() {
  const fecha = datos.ultimaCopia
    ? new Date(datos.ultimaCopia).toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' })
    : t('copia.nunca');
  document.getElementById('ultima-copia').textContent = fecha;
  document.getElementById('error-copia').textContent = '';
  // «Compartir» solo si el navegador puede compartir archivos (sobre todo en el móvil)
  document.getElementById('boton-compartir-copia').hidden = !puedeCompartirArchivos();
  dialogoCopia.showModal();
}

function crearArchivo(contenido, nombreArchivo) {
  return new File([JSON.stringify(contenido, null, 2)], nombreArchivo, { type: 'application/json' });
}

function puedeCompartirArchivos() {
  try {
    return Boolean(navigator.canShare) && navigator.canShare({ files: [crearArchivo({}, 'prueba.json')] });
  } catch (e) {
    return false;
  }
}

function descargarArchivo(archivo) {
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(archivo);
  enlace.download = archivo.name;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}

// Abre el menú «Compartir» del sistema (WhatsApp, AirDrop, Drive, correo…).
// Devuelve true si se compartió; si la persona lo cancela, false.
async function compartirArchivo(archivo, titulo) {
  try {
    await navigator.share({ files: [archivo], title: titulo });
    return true;
  } catch (e) {
    if (e.name === 'AbortError') return false;   // cerró el menú sin elegir nada
    descargarArchivo(archivo);                     // no se pudo compartir: se descarga
    return true;
  }
}

// Solo las asignaturas (del curso que se ve), sin notas, para pasárselas a otra persona
async function exportarModulos() {
  const modulosSinNotas = datos.modulos
    .filter(m => enCiclo() || m.cursoId === cursoActivo().id)
    .map(({ nombre, sigla }) => ({ nombre, sigla }));
  const archivo = crearArchivo(
    { app: 'Cinc', tipo: 'modulos', version: 1, exportado: new Date().toISOString(), modulos: modulosSinNotas },
    `cinc-modulos-${hoyISO()}.json`
  );
  if (puedeCompartirArchivos()) await compartirArchivo(archivo, t('copia.tituloAsignaturas'));
  else descargarArchivo(archivo);
}

// Añade asignaturas compartidas al curso que se ve: las de una abreviatura que ya
// existe en ese curso se actualizan (sin tocar sus notas) y las demás se añaden
function cargarModulos(lista) {
  const curso = cursoActivo();
  const delCurso = datos.modulos.filter(m => m.cursoId === curso.id);
  const nuevos = lista.filter(m => !delCurso.some(x => x.sigla === m.sigla)).length;
  const actualizados = lista.length - nuevos;
  if (!confirm(t('copia.preguntaAsignaturas', { nuevas: nuevos, actualizadas: actualizados, curso: curso.nombre }))) return;
  const antes = JSON.stringify(datos);   // para poder deshacer

  for (const m of lista) {
    const existente = delCurso.find(x => x.sigla === m.sigla);
    const valores = completarModulo({ ...m, id: null, cursoId: curso.id });
    if (existente) {
      existente.nombre = valores.nombre;
    } else {
      datos.modulos.push(valores);
    }
  }
  datos.cursoActual = curso.id;
  guardar();
  pintarTodo();
  cerrarDialogo(dialogoCopia);
  ofrecerDeshacer(t('copia.asignaturasCargadas', { nuevas: nuevos, actualizadas: actualizados, curso: curso.nombre }), antes);
}

// Copia completa: cursos, asignaturas y notas
function archivoCopia() {
  return crearArchivo({
    app: 'Cinc',
    version: 2,
    exportado: new Date().toISOString(),
    cursos: datos.cursos,
    cursoActual: datos.cursoActual,
    nombresSinCodigo: true,
    modulos: datos.modulos,
    notas: datos.notas
  }, `cinc-copia-${hoyISO()}.json`);
}

function copiaHecha() {
  datos.ultimaCopia = new Date().toISOString();
  guardar();
  document.getElementById('aviso').hidden = true;
  document.getElementById('ultima-copia').textContent = t('copia.hoy');
}

async function compartirCopia() {
  if (await compartirArchivo(archivoCopia(), t('copia.tituloArchivo'))) copiaHecha();
}

function exportar() {
  descargarArchivo(archivoCopia());
  copiaHecha();
}

async function importar(archivo) {
  const error = document.getElementById('error-copia');
  // Los errores se muestran en el diálogo de copia (aunque se importe desde la bienvenida)
  const fallo = texto => {
    if (!dialogoCopia.open) abrirCopia();
    error.textContent = texto;
  };

  let contenido;
  try {
    contenido = JSON.parse(await archivo.text());
  } catch (e) {
    fallo(t('copia.noEsCopia'));
    return;
  }
  if (!contenido || typeof contenido !== 'object') {
    fallo(t('copia.noEsCopia'));
    return;
  }

  // Si el archivo tiene datos que no son válidos, no se carga nada y se dice qué pasa
  const rechazar = problemas => {
    const mas = problemas.length > 3 ? t('copia.yMas', { n: problemas.length - 3 }) : '';
    fallo(t('copia.invalido', { lista: problemas.slice(0, 3).join(' ') + mas }));
  };

  // Asignaturas compartidas (sin notas): se añaden a las que ya hay
  if (contenido.tipo === 'modulos') {
    const problemas = problemasArchivo(contenido, true);
    if (problemas.length > 0) { rechazar(problemas); return; }
    cargarModulos(contenido.modulos);
    return;
  }

  let nuevos;
  if (esCopiaValida(contenido)) {
    const problemas = problemasArchivo(contenido);
    if (problemas.length > 0) { rechazar(problemas); return; }
    nuevos = completarNotas({
      cursos: contenido.cursos, cursoActual: contenido.cursoActual, nombresSinCodigo: contenido.nombresSinCodigo,
      modulos: contenido.modulos, notas: contenido.notas, ultimaCopia: contenido.exportado || null
    });
  } else {
    fallo(t('copia.noEsCopia'));
    return;
  }

  const hayDatos = datos.modulos.length > 0;
  if (hayDatos && !confirm(t('copia.sustituir'))) {
    return;
  }

  const antes = JSON.stringify(datos);   // para poder deshacer
  datos = nuevos;
  idSeleccionado = null;
  guardar();
  pintarTodo();
  cerrarDialogo(dialogoCopia);
  ofrecerDeshacer(t('copia.cargada', { asignaturas: datos.modulos.length, notas: datos.notas.length }), antes);
}

// Aviso si hay bastantes notas y hace más de un mes (o nunca) que no se hace copia
function recordarCopia() {
  const unMes = 30 * 24 * 60 * 60 * 1000;
  const sinCopiaReciente = !datos.ultimaCopia || Date.now() - new Date(datos.ultimaCopia) > unMes;
  let cerradoHace = Infinity;
  try { cerradoHace = Date.now() - Number(localStorage.getItem(CLAVE_AVISO_COPIA) || 0); } catch (e) { /* sin almacenamiento */ }
  const unaSemana = 7 * 24 * 60 * 60 * 1000;
  if (datos.notas.length >= 5 && sinCopiaReciente && cerradoHace > unaSemana) {
    mostrarAviso(t('copia.recordar'), false, 'copia');
  }
}


// ---------- Eventos ----------

document.getElementById('boton-nueva-nota').addEventListener('click', () => abrirNota(null));
document.getElementById('boton-copia').addEventListener('click', abrirCopia);
document.getElementById('boton-acerca').addEventListener('click', () => {
  document.getElementById('version').textContent = VERSION;
  document.getElementById('dialogo-acerca').showModal();
});
document.getElementById('boton-primer-modulo').addEventListener('click', () => abrirModulo(null));
document.getElementById('boton-exportar').addEventListener('click', exportar);
document.getElementById('boton-compartir-copia').addEventListener('click', compartirCopia);
document.getElementById('boton-compartir').addEventListener('click', exportarModulos);

// Los dos botones de importar (bienvenida y diálogo) usan el mismo selector de archivo
const entradaArchivo = document.getElementById('archivo-copia');
document.querySelectorAll('[data-accion="importar"]').forEach(boton => {
  boton.addEventListener('click', () => entradaArchivo.click());
});
entradaArchivo.addEventListener('change', () => {
  if (entradaArchivo.files.length > 0) importar(entradaArchivo.files[0]);
  entradaArchivo.value = '';   // para poder elegir el mismo archivo otra vez
});

// Lista: abrir una asignatura o crear una nueva
document.getElementById('modulos').addEventListener('click', evento => {
  const fila = evento.target.closest('.asig');
  if (!fila) return;
  if (fila.dataset.accion === 'nuevo-modulo') abrirModulo(null);
  else abrirAsignatura(fila.dataset.id);
});

// Arrastrar una asignatura sobre otra para cambiar el orden
const rejillaModulos = document.getElementById('modulos');
let idArrastrado = null;

rejillaModulos.addEventListener('dragstart', evento => {
  const tarjeta = evento.target.closest('.asig[data-id]');
  if (!tarjeta) return;
  idArrastrado = tarjeta.dataset.id;
  evento.dataTransfer.effectAllowed = 'move';
  evento.dataTransfer.setData('text/plain', idArrastrado);   // Firefox lo necesita para arrastrar
  tarjeta.classList.add('arrastrando');
});

rejillaModulos.addEventListener('dragover', evento => {
  const tarjeta = evento.target.closest('.asig[data-id]');
  if (!tarjeta || !idArrastrado) return;
  evento.preventDefault();   // sin esto no se puede soltar aquí
  rejillaModulos.querySelectorAll('.destino').forEach(t => t.classList.remove('destino'));
  if (tarjeta.dataset.id !== idArrastrado) tarjeta.classList.add('destino');
});

rejillaModulos.addEventListener('drop', evento => {
  const tarjeta = evento.target.closest('.asig[data-id]');
  if (!tarjeta || !idArrastrado) return;
  evento.preventDefault();
  moverModuloA(idArrastrado, tarjeta.dataset.id);
});

rejillaModulos.addEventListener('dragend', () => {
  idArrastrado = null;
  rejillaModulos.querySelectorAll('.arrastrando, .destino')
    .forEach(t => t.classList.remove('arrastrando', 'destino'));
});

// Detalle: editar la asignatura, añadir una nota o editar una fila
const detalle = document.getElementById('detalle');

detalle.addEventListener('click', evento => {
  const boton = evento.target.closest('[data-accion]');
  const fila = evento.target.closest('.fila-nota');

  if (boton && boton.dataset.accion === 'volver') cerrarAsignatura();
  else if (boton && boton.dataset.accion === 'editar-modulo') abrirModulo(idSeleccionado);
  else if (boton && boton.dataset.accion === 'modulo-anterior') irAModuloVecino(-1);
  else if (boton && boton.dataset.accion === 'modulo-siguiente') irAModuloVecino(1);
  else if (boton && boton.dataset.accion === 'nota-periodo') abrirNotaPeriodo(boton.dataset.periodo);
  else if (boton && boton.dataset.accion === 'plegar') {
    const { periodo } = boton.dataset;
    plegarPeriodo(datos.modulos.find(m => m.id === idSeleccionado).cursoId, periodo, boton.getAttribute('aria-expanded') === 'true');
    conMovimiento(pintarDetalle);
    detalle.querySelector(`.periodo-plegar[data-periodo="${periodo}"]`).focus();   // el botón se ha vuelto a crear
  }
  else if (boton && boton.dataset.accion === 'nueva-nota-modulo') abrirNota(null, idSeleccionado);
  else if (fila) abrirNota(fila.dataset.id);
});

// Añadir todas las próximas fechas al calendario
document.getElementById('boton-calendario').addEventListener('click', () => {
  descargarArchivo(archivoCalendario());
});

// Próximas fechas: al tocar una, se abre su asignatura
document.getElementById('lista-proximas').addEventListener('click', evento => {
  const boton = evento.target.closest('.proxima');
  if (!boton) return;
  abrirAsignatura(boton.dataset.modulo);
  if (!pantallaEstrecha.matches) detalle.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

// Menú «⋯» de la cabecera: se cierra al elegir una opción, con Esc o tocando fuera
const botonMenu = document.getElementById('boton-menu');
const menuOpciones = document.getElementById('menu-opciones');

function mostrarMenu(abrir) {
  botonMenu.setAttribute('aria-expanded', String(abrir));
  if (abrir) {
    cancelarSalida(menuOpciones);
    menuOpciones.hidden = false;
    menuOpciones.querySelector('button:not([hidden]), select').focus();
  } else if (!menuOpciones.hidden) {
    animarSalida(menuOpciones, () => { menuOpciones.hidden = true; }, 200);
  }
}

// Abierto = visible y sin estar cerrándose
const menuAbierto = () => !menuOpciones.hidden && !('saliendo' in menuOpciones.dataset);

botonMenu.addEventListener('click', () => mostrarMenu(!menuAbierto()));
menuOpciones.addEventListener('click', evento => {
  if (evento.target.closest('button')) mostrarMenu(false);
});
document.addEventListener('click', evento => {
  if (menuAbierto() && !evento.target.closest('.menu')) mostrarMenu(false);
});
document.addEventListener('keydown', evento => {
  if (evento.key === 'Escape' && menuAbierto()) {
    mostrarMenu(false);
    botonMenu.focus();
  }
});

// Botones «Cancelar» de los diálogos
document.querySelectorAll('[data-cerrar]').forEach(boton => {
  boton.addEventListener('click', () => cerrarDialogo(boton.closest('dialog')));
});

// Esc también cierra con la animación
document.querySelectorAll('dialog').forEach(dialogo => {
  dialogo.addEventListener('cancel', evento => {
    evento.preventDefault();
    cerrarDialogo(dialogo);
  });
});


// ---------- Idioma ----------

// Selector del menú: Castellano / Català / English
const selectorIdioma = document.getElementById('selector-idioma');
selectorIdioma.innerHTML = Object.entries(IDIOMAS)
  .map(([codigo, { nombre }]) => `<option value="${codigo}" lang="${codigo}">${nombre}</option>`).join('');
selectorIdioma.value = idioma;
selectorIdioma.addEventListener('change', () => cambiarIdioma(selectorIdioma.value));

// ---------- Tema (claro / oscuro) ----------

// «auto» sigue al sistema; «claro» u «oscuro» se guardan en este dispositivo.
// El <script> del <head> de index.html lo aplica antes de pintar la página.
const CLAVE_TEMA = 'cinc-tema';
const COLOR_BARRA = { claro: '#EDF1F5', oscuro: '#0F1722' };   // barra del navegador en el móvil
const selectorTema = document.getElementById('selector-tema');

function temaGuardado() {
  try {
    const tema = localStorage.getItem(CLAVE_TEMA);
    return tema === 'claro' || tema === 'oscuro' ? tema : 'auto';
  } catch (e) { return 'auto'; }
}

function aplicarTema(tema) {
  if (tema === 'auto') delete document.documentElement.dataset.tema;
  else document.documentElement.dataset.tema = tema;
  // Las dos etiquetas theme-color: las del sistema, o las dos con el color del tema elegido
  const [claro, oscuro] = document.querySelectorAll('meta[name="theme-color"]');
  claro.content = tema === 'oscuro' ? COLOR_BARRA.oscuro : COLOR_BARRA.claro;
  oscuro.content = tema === 'claro' ? COLOR_BARRA.claro : COLOR_BARRA.oscuro;
}

function pintarSelectorTema() {
  selectorTema.innerHTML = ['auto', 'claro', 'oscuro']
    .map(tema => `<option value="${tema}">${t('tema.' + tema)}</option>`).join('');
  selectorTema.value = temaGuardado();
}

selectorTema.addEventListener('change', () => {
  const tema = selectorTema.value;
  try {
    if (tema === 'auto') localStorage.removeItem(CLAVE_TEMA);
    else localStorage.setItem(CLAVE_TEMA, tema);
  } catch (e) { /* sin almacenamiento: solo para esta visita */ }
  // Fundido entre los dos temas, si el navegador sabe hacerlo
  if (document.startViewTransition && !sinMovimiento.matches) {
    document.startViewTransition(() => aplicarTema(tema)).ready.catch(() => { /* sin fundido */ });
  } else {
    aplicarTema(tema);
  }
});

aplicarTema(temaGuardado());
pintarSelectorTema();

// Al cambiar de idioma se vuelve a pintar todo lo que se genera desde aquí
window.addEventListener('cinc:idioma', () => {
  pintarTodo();
  pintarSelectorTema();
  if (dialogoNota.open) {   // título y desplegables del formulario abierto
    document.getElementById('titulo-nota').textContent = idEditando ? t('nota.editar') : t('nota.nueva');
    rellenarRecuperaciones(formNota.recuperaDe.value);
  }
  if (dialogoModulo.open) document.getElementById('titulo-modulo').textContent = idEditando ? t('asig.editar') : t('asig.nueva');
  if (dialogoCurso.open) document.getElementById('titulo-curso').textContent = idCursoEditando ? t('curso.editar') : t('curso.nuevo');
  if (dialogoCopia.open) abrirCopia();
});


// ---------- Arranque ----------

// Enlace «Invítame a un café» del pie
if (ENLACE_DONAR) {
  document.getElementById('enlace-donar').href = ENLACE_DONAR;
  document.getElementById('donar').hidden = false;
}

traducirPagina();
datos = cargarDatos();
pintarTodo();

// Service worker para que la app se pueda instalar
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}
