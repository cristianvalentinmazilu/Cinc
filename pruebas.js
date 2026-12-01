// ============================================================
//  Cinc — pruebas automáticas de calculos.js y textos.js
//  Abre pruebas.html: cada caso sale en verde si da lo esperado y en rojo si no.
//  Si cambias algo de calculos.js, vuelve a abrir esta página para comprobar que no se ha roto nada.
// ============================================================

// Las pruebas se hacen en castellano, sea cual sea el idioma del navegador
idioma = 'es';

// ---------- Ayudantes para escribir los casos ----------

let contador = 0;

// Una nota: tipo, nota (null = pendiente)
function nota(tipo, valor, extra = {}) {
  contador++;
  return {
    id: 'n' + contador,
    tipo,
    nota: valor,
    actividad: extra.nombre || 'Nota ' + contador,
    recuperaDe: extra.recuperaDe || null
  };
}
const examen = (valor, extra) => nota('Examen', valor, extra);
const actividad = (valor, extra) => nota('Actividad', valor, extra);

// Cada caso: [grupo, descripción, valor obtenido, valor esperado]
const casos = [];
function caso(grupo, descripcion, obtenido, esperado) {
  casos.push({ grupo, descripcion, obtenido, esperado });
}


// ---------- Notas libres ----------

caso('Notas', 'número de una copia antigua: con coma', textoNota(8.17), '8,17');
caso('Notas', 'número entero', textoNota(9), '9');
caso('Notas', 'texto: tal cual', textoNota('B+'), 'B+');
caso('Notas', 'sin nota: raya', textoNota(null), '—');
idioma = 'en';
caso('Notas', 'en inglés, número con punto', textoNota(8.17), '8.17');
idioma = 'es';
caso('Notas', 'se recorta lo escrito', limpiarNota('  17/20 '), '17/20');
caso('Notas', 'vacía = pendiente', limpiarNota('   '), null);
caso('Notas', '«Apto» es válida', notaValida('Apto'), true);
caso('Notas', 'número antiguo es válido', notaValida(7.5), true);
caso('Notas', 'texto vacío no es válido', notaValida(''), false);
caso('Notas', 'más de 20 caracteres no es válida', notaValida('x'.repeat(21)), false);


// ---------- Recuperaciones ----------

{
  const original = examen(3, { nombre: 'Prova 1' });
  const recu = actividad(6, { recuperaDe: original.id });
  aplicarRecuperaciones([original, recu]);
  caso('Recuperaciones', 'con nota: la original sale como recuperada', original.recuperadaCon, recu.actividad);
  caso('Recuperaciones', 'usa el tipo de la original', recu.tipo, 'Examen');
  caso('Recuperaciones', 'sabe de qué nota es', recu.nombreOriginal, 'Prova 1');
}
{
  const original = examen(3);
  aplicarRecuperaciones([original, examen(null, { recuperaDe: original.id })]);
  caso('Recuperaciones', 'sin nota: la original no se tacha', original.recuperadaCon, undefined);
}
{
  const a = examen(4);
  const b = examen(6, { recuperaDe: a.id });
  const c = examen(9, { recuperaDe: b.id });
  aplicarRecuperaciones([a, b, c]);
  caso('Recuperaciones', 'recuperación de una recuperación: cuenta como nota normal', c.esRecuperacion, undefined);
}


// ---------- Textos ----------

{
  const claves = idioma => Object.keys(TEXTOS[idioma]).sort().join('|');
  caso('Textos', 'el catalán tiene las mismas claves que el castellano', claves('ca'), claves('es'));
  caso('Textos', 'el inglés tiene las mismas claves que el castellano', claves('en'), claves('es'));
  caso('Textos', 'texto con número', t('curso.nAsignaturas', { n: 3 }), '3 asignaturas');
  caso('Textos', 'singular', t('curso.nAsignaturas', { n: 1 }), '1 asignatura');
  idioma = 'ca';
  caso('Textos', 'en catalán', t('lema'), 'Les teves notes, sempre a mà.');
  idioma = 'es';
  caso('Textos', 'clave que no existe: se ve la clave', t('no.existe'), 'no.existe');
  const ca = TEXTOS.ca;
  const guardado = ca.lema;
  delete ca.lema;
  idioma = 'ca';
  caso('Textos', 'si falta en un idioma, sale en castellano', t('lema'), 'Tus notas, siempre a mano.');
  ca.lema = guardado;
  idioma = 'es';
}


// ---------- Comprobar archivos ----------

const copiaBuena = () => ({
  cursos: [{ id: 'c1', nombre: '1.º DAW' }],
  modulos: [{ id: 'm1', cursoId: 'c1', nombre: 'Bases de dades', sigla: 'BBDD', reparto: { examenes: 60, practicas: 40 }, horas: 165, minimos: { examenes: 5, practicas: null } }],
  notas: [{ id: 'n1', moduloId: 'm1', actividad: 'Prova 1', tipo: 'Examen', nota: 7.5, porcentaje: 50, comentario: '', fecha: '2026-11-04', recuperaDe: null }]
});
caso('Archivos', 'copia correcta: sin problemas', problemasArchivo(copiaBuena()).length, 0);
caso('Archivos', 'copia antigua (sin cursos, fechas ni horas): sin problemas',
  problemasArchivo({ modulos: [{ id: 'm1', nombre: 'BBDD', sigla: 'BBDD', reparto: null }],
    notas: [{ id: 'n1', moduloId: 'm1', actividad: 'Prova', tipo: 'Examen', nota: 9, peso: 1 }] }).length, 0);
{
  const c = copiaBuena(); c.notas[0].nota = 'B+';
  caso('Archivos', 'nota escrita como texto: se acepta', problemasArchivo(c).length, 0);
}
{
  const c = copiaBuena(); c.notas[0].nota = 17;
  caso('Archivos', 'nota de 17 (otra escala): se acepta', problemasArchivo(c).length, 0);
}
{
  const c = copiaBuena(); c.notas[0].nota = 'x'.repeat(25);
  caso('Archivos', 'nota de 25 caracteres: se rechaza', problemasArchivo(c).length, 1);
}
{
  const c = copiaBuena(); c.notas[0].nota = { valor: 8 };
  caso('Archivos', 'nota que no es texto ni número: se rechaza', problemasArchivo(c).length, 1);
}
{
  const c = copiaBuena(); c.notas[0].moduloId = 'otro';
  caso('Archivos', 'nota de un módulo que no existe: se rechaza', problemasArchivo(c).length, 1);
}
{
  const c = copiaBuena(); c.modulos[0].reparto = { examenes: 80, practicas: 40 };
  caso('Archivos', 'criterios de versiones anteriores: se ignoran', problemasArchivo(c).length, 0);
}
caso('Archivos', 'módulos compartidos sin id: sin problemas',
  problemasArchivo({ tipo: 'modulos', modulos: [{ nombre: 'BBDD', sigla: 'BBDD', reparto: null, horas: null }] }, true).length, 0);


// ---------- Pintar el resultado ----------

const iguales = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fallos = casos.filter(c => !iguales(c.obtenido, c.esperado));

document.getElementById('resumen').textContent = fallos.length === 0
  ? `Todo correcto: ${casos.length} de ${casos.length} pruebas.`
  : `${fallos.length} de ${casos.length} pruebas fallan.`;
document.getElementById('resumen').className = fallos.length === 0 ? 'resumen ok' : 'resumen falla';

document.getElementById('casos').innerHTML = casos.map(c => {
  const ok = iguales(c.obtenido, c.esperado);
  return `<tr class="${ok ? 'ok' : 'falla'}">
      <td>${ok ? '✓' : '✗'}</td>
      <td>${c.grupo}</td>
      <td>${c.descripcion}</td>
      <td class="num">${JSON.stringify(c.obtenido)}</td>
      <td class="num">${JSON.stringify(c.esperado)}</td>
    </tr>`;
}).join('');
