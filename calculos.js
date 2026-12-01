// ============================================================
//  Cinc — utilidades de las notas
//  Funciones que no tocan la página ni los datos guardados: reciben
//  asignaturas y notas y devuelven resultados. Las usan app.js y la página
//  de pruebas. Los textos salen de textos.js (función t).
// ============================================================

// Una nota puede tener como mucho estos caracteres («8,5», «B+», «17/20», «Apto»…)
const MAX_NOTA = 20;


// ---------- Notas ----------

// Cinc no valida la escala: cada persona escribe la nota tal como se la dan.
// Las copias antiguas guardaban números (8.17); se muestran con el formato del
// idioma («8,17» o «8.17»). Sin nota → «—».
function textoNota(nota) {
  if (nota === null || nota === undefined || nota === '') return '—';
  if (typeof nota === 'number') {
    return new Intl.NumberFormat(locale(), { maximumFractionDigits: 2 }).format(nota);
  }
  return String(nota);
}

// Lo que se escribe en el campo «Nota»: recortado; vacío → null (pendiente)
function limpiarNota(texto) {
  const limpio = String(texto ?? '').trim();
  return limpio === '' ? null : limpio;
}

// Una nota guardada es válida si es null, un número o un texto de hasta MAX_NOTA caracteres
function notaValida(nota) {
  if (nota === null || nota === undefined) return true;
  if (typeof nota === 'number') return Number.isFinite(nota);
  return typeof nota === 'string' && nota.trim() !== '' && nota.length <= MAX_NOTA;
}


// ---------- Recuperaciones ----------

// Cinc no calcula medias: los criterios de evaluación dependen de cada clase y
// de cada centro. Solo enlaza las recuperaciones con su nota original.
// Una recuperación usa el tipo de la original; cuando tiene nota, la original
// sale tachada («Recuperada con …»).
function aplicarRecuperaciones(notas) {
  const porId = new Map(notas.map(a => [a.id, a]));
  for (const a of notas) {
    const original = a.recuperaDe ? porId.get(a.recuperaDe) : null;
    if (!original || original.recuperaDe || original === a) continue;   // enlace roto: nota normal

    a.esRecuperacion = true;
    a.nombreOriginal = original.actividad;
    a.tipo = original.tipo;
    if (a.nota !== null) original.recuperadaCon = a.actividad;
  }
  return notas;
}


// ---------- Comprobar archivos que se cargan ----------

// Devuelve la lista de problemas de una copia o de un archivo de asignaturas
// (vacía si todo está bien). Así un archivo dañado o editado a mano no puede
// estropear los datos: se rechaza y se dice qué le pasa.
// (En los datos, las asignaturas se siguen llamando «modulos» y la abreviatura
// «sigla», para que las copias de versiones anteriores sigan valiendo.)
function problemasArchivo(contenido, soloModulos = false) {
  const problemas = [];
  const esTexto = v => typeof v === 'string' && v.trim() !== '';
  const vacio = v => v === null || v === undefined;

  if (!Array.isArray(contenido.modulos)) return [t('archivo.sinAsignaturas')];
  if (!soloModulos && !Array.isArray(contenido.notas)) return [t('archivo.sinNotas')];

  if (!vacio(contenido.cursos)) {
    if (!Array.isArray(contenido.cursos)) problemas.push(t('archivo.cursos'));
    else contenido.cursos.forEach((c, i) => {
      if (!c || !esTexto(c.id) || !esTexto(c.nombre)) problemas.push(t('archivo.cursoSinNombre', { n: i + 1 }));
    });
  }

  contenido.modulos.forEach((m, i) => {
    if (!m || typeof m !== 'object') { problemas.push(t('archivo.asigInvalida', { n: i + 1 })); return; }
    const quien = t('archivo.asig', { quien: esTexto(m.sigla) ? m.sigla : i + 1 });
    if (!soloModulos && !esTexto(m.id)) problemas.push(t('archivo.asigSinId', { quien }));
    if (!esTexto(m.nombre)) problemas.push(t('archivo.asigSinNombre', { quien }));
    if (!esTexto(m.sigla)) problemas.push(t('archivo.asigSinAbrev', { n: i + 1 }));
  });

  if (!soloModulos) {
    const ids = new Set(contenido.modulos.map(m => m && m.id));
    contenido.notas.forEach((n, i) => {
      if (!n || typeof n !== 'object') { problemas.push(t('archivo.notaInvalida', { n: i + 1 })); return; }
      const quien = t('archivo.nota', { quien: esTexto(n.actividad) ? `«${n.actividad}»` : i + 1 });
      if (!esTexto(n.id)) problemas.push(t('archivo.notaSinId', { quien }));
      if (!ids.has(n.moduloId)) problemas.push(t('archivo.notaSinAsig', { quien }));
      if (!esTexto(n.actividad)) problemas.push(t('archivo.notaSinNombre', { n: i + 1 }));
      if (!esTexto(n.tipo)) problemas.push(t('archivo.notaSinTipo', { quien }));
      if (!notaValida(n.nota)) problemas.push(t('archivo.notaMal', { quien }));
      if (!vacio(n.fecha) && !/^\d{4}-\d{2}-\d{2}$/.test(n.fecha)) problemas.push(t('archivo.notaFecha', { quien }));
      if (!vacio(n.recuperaDe) && typeof n.recuperaDe !== 'string') problemas.push(t('archivo.notaRecuperacion', { quien }));
    });
  }

  return problemas;
}
