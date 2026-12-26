// ============================================================
//  Cinc — textos en castellano, catalán e inglés
//  t('clave') devuelve el texto en el idioma elegido. Los textos que dependen
//  de un número o de un nombre son funciones: t('clave', { n: 3 }).
//  Si a un idioma le falta una clave, se usa la de castellano.
// ============================================================

const IDIOMAS = {
  es: { nombre: 'Castellano', locale: 'es-ES' },
  ca: { nombre: 'Català', locale: 'ca-ES' },
  en: { nombre: 'English', locale: 'en-GB' }
};

const CLAVE_IDIOMA = 'cinc-idioma';

const TEXTOS = {
  // ---------------------------------------------------------- Castellano
  es: {
    'lema': 'Tus notas, siempre a mano.',
    'cargando': 'Cargando notas…',
    'cerrar': 'Cerrar',
    'cancelar': 'Cancelar',
    'guardar': 'Guardar',
    'borrar': 'Borrar',
    'deshacer': 'Deshacer',
    'opcionalParen': '(opcional)',

    'boton.sync': 'Sincronizar',
    'boton.nuevaNota': 'Añadir nota',
    'cursos.aria': 'Cursos',
    'aviso.cerrar': 'Cerrar el aviso',

    'bienvenida.titulo': 'Empieza creando tus asignaturas',
    'bienvenida.texto': 'Cada asignatura agrupa las notas de sus exámenes y actividades. Después podrás añadir sus notas y consultarlas cuando quieras.',
    'bienvenida.crear': 'Crear una asignatura',
    'bienvenida.cargar': 'Cargar una copia o unas asignaturas',

    'proximas.titulo': 'Próximas fechas',
    'proximas.calendario': 'Añadir al calendario',
    'cuando.hoy': 'hoy',
    'cuando.manana': 'mañana',
    'cuando.dias': v => `en ${v.n} días`,

    'todos.titulo': 'Cursos',
    'asignaturas.titulo': 'Asignaturas',
    'curso.editarBoton': 'Editar curso',
    'curso.nuevoBoton': '+ Curso',
    'curso.todos': 'Todos',
    'curso.porDefecto': 'Mi curso',
    'curso.nAsignaturas': v => v.n === 1 ? '1 asignatura' : `${v.n} asignaturas`,

    'pie.acerca': 'Acerca de Cinc',
    'pie.idioma': 'Idioma',
    'pie.creditos': 'Web hecha por',
    'pie.donar': 'Invítame a un café',

    'tarjeta.nueva': 'Asignatura',

    'detalle.anterior': 'Ver la asignatura anterior',
    'detalle.anteriorCorto': 'Asignatura anterior',
    'detalle.siguiente': 'Ver la asignatura siguiente',
    'detalle.siguienteCorto': 'Asignatura siguiente',
    'detalle.editar': 'Editar asignatura',
    'detalle.vacio': 'Aún no hay notas en esta asignatura.',
    'detalle.anadir': v => `+ Añadir nota de ${v.abrev}`,
    'detalle.recuperadaCon': v => `Recuperada con «${v.nombre}»`,
    'detalle.recuperacionDe': v => `Recuperación de «${v.nombre}»`,

    'menu.aria': 'Más opciones',
    'menu.copia': 'Copia de seguridad',
    'menu.tema': 'Tema',
    'tema.auto': 'Automático',
    'tema.claro': 'Claro',
    'tema.oscuro': 'Oscuro',
    'boton.nota': 'Nota',
    'asig.cuenta': v => v.notas + v.porLlegar === 0 ? 'Sin notas aún'
      : [v.notas > 0 ? `${v.notas} ${v.notas === 1 ? 'nota' : 'notas'}` : '', v.porLlegar > 0 ? `${v.porLlegar} por llegar` : ''].filter(Boolean).join(' · '),
    'detalle.volver': 'Asignaturas',
    'grupo.porLlegar': 'Por llegar',
    'grupo.conNota': 'Con nota',
    'periodo.t1': '1.er trimestre',
    'periodo.t2': '2.º trimestre',
    'periodo.t3': '3.er trimestre',
    'periodo.c1': '1.er cuatrimestre',
    'periodo.c2': '2.º cuatrimestre',
    'periodo.final': 'Nota final',
    'periodo.corto.t1': '1.er trim.',
    'periodo.corto.t2': '2.º trim.',
    'periodo.corto.t3': '3.er trim.',
    'periodo.corto.c1': '1.er cuatr.',
    'periodo.corto.c2': '2.º cuatr.',
    'periodo.corto.final': 'Final',
    'periodo.poner': 'Poner nota',
    'periodo.aria': v => `${v.periodo}: ${v.nota}. Cambiar la nota`,
    'periodo.ayuda': 'La nota del boletín, tal como te la den. Déjala vacía si aún no la tienes.',
    'campo.periodo.trimestres': 'Trimestre',
    'campo.periodo.cuatrimestres': 'Cuatrimestre',
    'campo.division': 'Dividir el curso en',
    'division.no': 'Sin dividir',
    'division.trimestres': 'Trimestres',
    'division.cuatrimestres': 'Cuatrimestres',
    'division.fin': v => `Fin del ${v.periodo}`,
    'division.ayuda': 'Las fechas son aproximadas: pon las de tu centro. Tus notas se reparten según su fecha y luego puedes cambiar el periodo de cada una.',
    'error.finales': 'Revisa las fechas: tienen que estar todas y cada una después de la anterior.',
    'archivo.cursoPeriodos': v => `El curso ${v.n} tiene una división que no es válida.`,
    'archivo.asigPeriodos': v => `${v.quien} tiene notas de boletín que no son válidas.`,
    'fila.sinFecha': 'Sin fecha',

    'tipo.Examen': 'Examen',
    'tipo.Actividad': 'Actividad',

    'nota.nueva': 'Nueva nota',
    'nota.editar': 'Editar nota',
    'campo.asignatura': 'Asignatura',
    'campo.nombre': 'Nombre',
    'campo.tipo': 'Tipo',
    'campo.nota': 'Nota',
    'campo.fecha': 'Fecha',
    'campo.recuperacion': 'Recuperación de',
    'campo.comentario': 'Comentario',
    'campo.abreviatura': 'Abreviatura',
    'campo.curso': 'Curso',
    'nota.nombrePh': 'Ej.: Examen 1, Práctica 2…',
    'nota.notaPh': 'Ej.: 8,5 · B+ · Apto',
    'nota.ayuda': '<strong>Nota:</strong> escríbela tal como te la den (8,5, B+, 17/20, Apto…). Si aún no la tienes, déjala vacía y saldrá como pendiente.',
    'nota.recuperacionNo': 'No',
    'nota.recuperacionAyuda': v => `Cuando tenga nota, «${v.nombre}» saldrá tachada como recuperada.`,
    'error.nombreNota': 'Escribe un nombre (por ejemplo, Examen 1).',
    'error.notaLarga': 'La nota puede tener como mucho 20 caracteres.',
    'error.fecha': 'La fecha no es válida.',
    'borrada.nota': v => `Nota «${v.nombre}» borrada.`,

    'asig.nueva': 'Nueva asignatura',
    'asig.editar': 'Editar asignatura',
    'asig.nombrePh': 'Ej.: Matemáticas',
    'asig.abrevPh': 'MAT',
    'error.asig': 'Escribe el nombre y la abreviatura de la asignatura.',
    'error.abrevRepetida': v => `Ya tienes una asignatura con la abreviatura ${v.abrev} en ese curso.`,
    'confirmar.borrarAsig': v => v.n === 0 ? `¿Borrar ${v.abrev}?`
      : v.n === 1 ? `¿Borrar ${v.abrev}? También se borrará su nota.`
      : `¿Borrar ${v.abrev}? También se borrarán sus ${v.n} notas.`,
    'borrada.asig': v => `Asignatura ${v.abrev} borrada.`,

    'curso.nuevo': 'Nuevo curso',
    'curso.editar': 'Editar curso',
    'curso.eliminar': 'Eliminar curso',
    'curso.nombrePh': 'Ej.: 1.º de bachillerato',
    'curso.ayuda': 'Cada curso tiene sus propias asignaturas. Con dos o más cursos, en «Todos» se ven juntos.',
    'error.curso': 'Escribe un nombre para el curso (por ejemplo, 1.º de bachillerato).',
    'error.cursoRepetido': v => `Ya tienes un curso llamado «${v.nombre}».`,
    'confirmar.borrarCurso': v => v.asignaturas === 0 ? `¿Borrar ${v.nombre}?`
      : `¿Borrar ${v.nombre}? También se borrarán sus ${v.asignaturas} ${v.asignaturas === 1 ? 'asignatura' : 'asignaturas'} y ${v.notas} ${v.notas === 1 ? 'nota' : 'notas'}.`,
    'borrado.curso': v => `Curso ${v.nombre} borrado.`,

    'elegir.titulo': '¿Qué notas quieres usar?',
    'elegir.texto': 'Tu cuenta y este dispositivo tienen notas distintas. Elige con cuáles te quedas: se usarán en todos tus dispositivos.',
    'elegir.cuenta': 'En tu cuenta:',
    'elegir.dispositivo': 'En este dispositivo:',
    'elegir.ayuda': 'Las que no elijas se guardan aparte en este dispositivo, por si las necesitas. Si cierras esta ventana, se usan las de tu cuenta.',
    'elegir.usarDispositivo': 'Usar las de este dispositivo',
    'elegir.usarCuenta': 'Usar las de mi cuenta',
    'elegir.describir': v => `${v.puestas} ${v.puestas === 1 ? 'nota puesta' : 'notas puestas'} (${v.total} en total)`,
    'elegir.cambio': v => `último cambio: ${v.fecha}`,

    'acerca.version': 'Versión',
    'acerca.texto': 'Cinc sirve para apuntar tus notas de clase (instituto, FP, universidad…) y tenerlas siempre a mano. No calcula medias: los criterios de evaluación cambian en cada clase y en cada centro.',
    'acerca.datosTitulo': 'Tus datos',
    'acerca.datosTexto': 'Se guardan en este dispositivo, en el navegador. Si inicias sesión en «Sincronizar» (menú ⋯), también se guardan en tu cuenta para verlas en tus otros dispositivos. Nadie más puede verlas. Haz una copia de seguridad de vez en cuando desde el menú ⋯.',
    'acerca.pruebas': '<a href="pruebas.html" target="_blank" rel="noopener">Comprobar el funcionamiento</a> (página de pruebas automáticas).',

    'sync.texto': 'Inicia sesión con tu cuenta de Google en todos tus dispositivos y tus notas se sincronizarán solas: lo que cambies en uno aparece en los demás.',
    'sync.ayuda': 'Sin iniciar sesión, Cinc sigue funcionando como siempre, solo en este dispositivo. Solo tú puedes ver tus notas.',
    'sync.entrar': 'Iniciar sesión con Google',
    'sync.sesion': 'Sesión iniciada como',
    'sync.salir': 'Cerrar sesión',
    'sync.salirAyuda': 'Al cerrar sesión, las notas se quedan en este dispositivo, pero dejan de sincronizarse.',
    'sync.errorEntrar': 'No se ha podido iniciar sesión. Vuelve a intentarlo.',
    'sync.sinSincronizar': 'Sin sincronizar',
    'sync.alDia': 'Sincronizado',
    'sync.alDiaTexto': 'Tus notas están al día en todos tus dispositivos.',
    'sync.subiendo': 'Sincronizando…',
    'sync.subiendoTexto': 'Subiendo los últimos cambios…',
    'sync.sinConexion': 'Sin conexión',
    'sync.sinConexionTexto': 'Sin conexión: los cambios se subirán solos cuando vuelva la conexión.',
    'sync.error': 'Error al sincronizar',
    'sync.errorTexto': 'No se ha podido sincronizar. Las notas siguen guardadas en este dispositivo.',
    'sync.conectando': 'Conectando…',

    'copia.titulo': 'Copia de seguridad',
    'copia.texto': 'Descarga una copia de tus notas para no perderlas o para pasarlas a otro dispositivo.',
    'copia.ultima': 'Última copia:',
    'copia.nunca': 'nunca',
    'copia.hoy': 'hoy',
    'copia.compartir': 'Compartir copia…',
    'copia.descargar': 'Descargar copia',
    'copia.cargar': 'Cargar una copia…',
    'copia.ayuda': 'Una copia de seguridad sustituye las asignaturas y notas de este dispositivo. Un archivo de asignaturas compartidas solo añade o actualiza asignaturas.',
    'copia.compartirTitulo': 'Compartir asignaturas',
    'copia.compartirTexto': 'Descarga solo tus asignaturas (nombre y abreviatura), <strong>sin ninguna nota</strong>. Quien lo cargue con «Cargar una copia…» tendrá el curso preparado y sus notas no se tocan.',
    'copia.compartirBoton': 'Descargar asignaturas sin notas',
    'copia.tituloArchivo': 'Copia de Cinc',
    'copia.tituloAsignaturas': 'Asignaturas de Cinc',
    'copia.noEsCopia': 'Ese archivo no es una copia de Cinc.',
    'copia.invalido': v => `El archivo tiene datos que no son válidos y no se ha cargado: ${v.lista}`,
    'copia.yMas': v => ` …y ${v.n} más.`,
    'copia.sustituir': 'Esto sustituye todas las asignaturas y notas de este dispositivo por las de la copia. ¿Seguir?',
    'copia.cargada': v => `Copia cargada: ${v.asignaturas} ${v.asignaturas === 1 ? 'asignatura' : 'asignaturas'} y ${v.notas} ${v.notas === 1 ? 'nota' : 'notas'}.`,
    'copia.preguntaAsignaturas': v =>
      `Se añadirán ${v.nuevas} ${v.nuevas === 1 ? 'asignatura' : 'asignaturas'} a ${v.curso}` +
      (v.actualizadas > 0 ? ` y se actualizarán ${v.actualizadas} que ya tienes (misma abreviatura)` : '') +
      '. Tus notas no se tocan. ¿Seguir?',
    'copia.asignaturasCargadas': v => `Asignaturas cargadas en ${v.curso}: ${v.nuevas} ${v.nuevas === 1 ? 'nueva' : 'nuevas'} y ${v.actualizadas} ${v.actualizadas === 1 ? 'actualizada' : 'actualizadas'}.`,
    'copia.recordar': 'Haz una copia de seguridad de tus notas de vez en cuando (menú ⋯ → Copia de seguridad).',
    'error.guardar': 'No se han podido guardar los cambios en este dispositivo.',

    'ics.descripcion': v => `${v.asignatura}. Añadido desde Cinc.`,
    'ics.aviso': v => `Mañana: ${v.texto}`,

    'archivo.cursoSinNombre': v => `El curso ${v.n} no tiene nombre o identificador.`,
    'archivo.cursos': 'La lista de cursos no es válida.',
    'archivo.sinAsignaturas': 'No tiene una lista de asignaturas.',
    'archivo.sinNotas': 'No tiene una lista de notas.',
    'archivo.asig': v => `La asignatura ${v.quien}`,
    'archivo.asigInvalida': v => `La asignatura ${v.n} no es válida.`,
    'archivo.asigSinId': v => `${v.quien} no tiene identificador.`,
    'archivo.asigSinNombre': v => `${v.quien} no tiene nombre.`,
    'archivo.asigSinAbrev': v => `La asignatura ${v.n} no tiene abreviatura.`,
    'archivo.nota': v => `La nota ${v.quien}`,
    'archivo.notaInvalida': v => `La nota ${v.n} no es válida.`,
    'archivo.notaSinId': v => `${v.quien} no tiene identificador.`,
    'archivo.notaSinAsig': v => `${v.quien} es de una asignatura que no está en el archivo.`,
    'archivo.notaSinNombre': v => `La nota ${v.n} no tiene nombre.`,
    'archivo.notaSinTipo': v => `${v.quien} no tiene tipo (examen o actividad).`,
    'archivo.notaMal': v => `${v.quien} no es válida (como mucho 20 caracteres).`,
    'archivo.notaFecha': v => `${v.quien} tiene una fecha que no es válida.`,
    'archivo.notaRecuperacion': v => `${v.quien} tiene una recuperación que no es válida.`
  },

  // ---------------------------------------------------------- Català
  ca: {
    'lema': 'Les teves notes, sempre a mà.',
    'cargando': 'Carregant notes…',
    'cerrar': 'Tanca',
    'cancelar': 'Cancel·la',
    'guardar': 'Desa',
    'borrar': 'Esborra',
    'deshacer': 'Desfés',
    'opcionalParen': '(opcional)',

    'boton.sync': 'Sincronitza',
    'boton.nuevaNota': 'Afegeix una nota',
    'cursos.aria': 'Cursos',
    'aviso.cerrar': 'Tanca l’avís',

    'bienvenida.titulo': 'Comença creant les teves assignatures',
    'bienvenida.texto': 'Cada assignatura agrupa les notes dels seus exàmens i activitats. Després hi podràs afegir les notes i consultar-les quan vulguis.',
    'bienvenida.crear': 'Crea una assignatura',
    'bienvenida.cargar': 'Carrega una còpia o unes assignatures',

    'proximas.titulo': 'Properes dates',
    'proximas.calendario': 'Afegeix al calendari',
    'cuando.hoy': 'avui',
    'cuando.manana': 'demà',
    'cuando.dias': v => `d’aquí a ${v.n} dies`,

    'todos.titulo': 'Cursos',
    'asignaturas.titulo': 'Assignatures',
    'curso.editarBoton': 'Edita el curs',
    'curso.nuevoBoton': '+ Curs',
    'curso.todos': 'Tots',
    'curso.porDefecto': 'El meu curs',
    'curso.nAsignaturas': v => v.n === 1 ? '1 assignatura' : `${v.n} assignatures`,

    'pie.acerca': 'Quant a Cinc',
    'pie.idioma': 'Idioma',
    'pie.creditos': 'Web feta per',
    'pie.donar': 'Convida’m a un cafè',

    'tarjeta.nueva': 'Assignatura',

    'detalle.anterior': 'Mostra l’assignatura anterior',
    'detalle.anteriorCorto': 'Assignatura anterior',
    'detalle.siguiente': 'Mostra l’assignatura següent',
    'detalle.siguienteCorto': 'Assignatura següent',
    'detalle.editar': 'Edita l’assignatura',
    'detalle.vacio': 'Encara no hi ha notes en aquesta assignatura.',
    'detalle.anadir': v => `+ Afegeix una nota de ${v.abrev}`,
    'detalle.recuperadaCon': v => `Recuperada amb «${v.nombre}»`,
    'detalle.recuperacionDe': v => `Recuperació de «${v.nombre}»`,

    'menu.aria': 'Més opcions',
    'menu.copia': 'Còpia de seguretat',
    'menu.tema': 'Tema',
    'tema.auto': 'Automàtic',
    'tema.claro': 'Clar',
    'tema.oscuro': 'Fosc',
    'boton.nota': 'Nota',
    'asig.cuenta': v => v.notas + v.porLlegar === 0 ? 'Encara no hi ha notes'
      : [v.notas > 0 ? `${v.notas} ${v.notas === 1 ? 'nota' : 'notes'}` : '', v.porLlegar > 0 ? `${v.porLlegar} per arribar` : ''].filter(Boolean).join(' · '),
    'detalle.volver': 'Assignatures',
    'grupo.porLlegar': 'Per arribar',
    'grupo.conNota': 'Amb nota',
    'periodo.t1': '1r trimestre',
    'periodo.t2': '2n trimestre',
    'periodo.t3': '3r trimestre',
    'periodo.c1': '1r quadrimestre',
    'periodo.c2': '2n quadrimestre',
    'periodo.final': 'Nota final',
    'periodo.corto.t1': '1r trim.',
    'periodo.corto.t2': '2n trim.',
    'periodo.corto.t3': '3r trim.',
    'periodo.corto.c1': '1r quadr.',
    'periodo.corto.c2': '2n quadr.',
    'periodo.corto.final': 'Final',
    'periodo.poner': 'Posa la nota',
    'periodo.aria': v => `${v.periodo}: ${v.nota}. Canvia la nota`,
    'periodo.ayuda': 'La nota del butlletí, tal com te la donin. Deixa-la buida si encara no la tens.',
    'campo.periodo.trimestres': 'Trimestre',
    'campo.periodo.cuatrimestres': 'Quadrimestre',
    'campo.division': 'Divideix el curs en',
    'division.no': 'Sense dividir',
    'division.trimestres': 'Trimestres',
    'division.cuatrimestres': 'Quadrimestres',
    'division.fin': v => `Fi del ${v.periodo}`,
    'division.ayuda': 'Les dates són aproximades: posa les del teu centre. Les teves notes es reparteixen segons la data i després pots canviar el període de cadascuna.',
    'error.finales': 'Revisa les dates: hi han de ser totes i cadascuna després de l’anterior.',
    'archivo.cursoPeriodos': v => `El curs ${v.n} té una divisió que no és vàlida.`,
    'archivo.asigPeriodos': v => `${v.quien} té notes de butlletí que no són vàlides.`,
    'fila.sinFecha': 'Sense data',

    'tipo.Examen': 'Examen',
    'tipo.Actividad': 'Activitat',

    'nota.nueva': 'Nota nova',
    'nota.editar': 'Edita la nota',
    'campo.asignatura': 'Assignatura',
    'campo.nombre': 'Nom',
    'campo.tipo': 'Tipus',
    'campo.nota': 'Nota',
    'campo.fecha': 'Data',
    'campo.recuperacion': 'Recuperació de',
    'campo.comentario': 'Comentari',
    'campo.abreviatura': 'Abreviatura',
    'campo.curso': 'Curs',
    'nota.nombrePh': 'P. ex.: Examen 1, Pràctica 2…',
    'nota.notaPh': 'P. ex.: 8,5 · B+ · Apte',
    'nota.ayuda': '<strong>Nota:</strong> escriu-la tal com te la donin (8,5, B+, 17/20, Apte…). Si encara no la tens, deixa-la buida i sortirà com a pendent.',
    'nota.recuperacionNo': 'No',
    'nota.recuperacionAyuda': v => `Quan tingui nota, «${v.nombre}» sortirà ratllada com a recuperada.`,
    'error.nombreNota': 'Escriu un nom (per exemple, Examen 1).',
    'error.notaLarga': 'La nota pot tenir com a màxim 20 caràcters.',
    'error.fecha': 'La data no és vàlida.',
    'borrada.nota': v => `Nota «${v.nombre}» esborrada.`,

    'asig.nueva': 'Assignatura nova',
    'asig.editar': 'Edita l’assignatura',
    'asig.nombrePh': 'P. ex.: Matemàtiques',
    'asig.abrevPh': 'MAT',
    'error.asig': 'Escriu el nom i l’abreviatura de l’assignatura.',
    'error.abrevRepetida': v => `Ja tens una assignatura amb l’abreviatura ${v.abrev} en aquest curs.`,
    'confirmar.borrarAsig': v => v.n === 0 ? `Vols esborrar ${v.abrev}?`
      : v.n === 1 ? `Vols esborrar ${v.abrev}? També se n’esborrarà la nota.`
      : `Vols esborrar ${v.abrev}? També se n’esborraran les ${v.n} notes.`,
    'borrada.asig': v => `Assignatura ${v.abrev} esborrada.`,

    'curso.nuevo': 'Curs nou',
    'curso.editar': 'Edita el curs',
    'curso.eliminar': 'Elimina el curs',
    'curso.nombrePh': 'P. ex.: 1r de batxillerat',
    'curso.ayuda': 'Cada curs té les seves pròpies assignatures. Amb dos cursos o més, a «Tots» es veuen junts.',
    'error.curso': 'Escriu un nom per al curs (per exemple, 1r de batxillerat).',
    'error.cursoRepetido': v => `Ja tens un curs que es diu «${v.nombre}».`,
    'confirmar.borrarCurso': v => v.asignaturas === 0 ? `Vols esborrar ${v.nombre}?`
      : `Vols esborrar ${v.nombre}? També se n’esborraran ${v.asignaturas === 1 ? 'l’assignatura' : `les ${v.asignaturas} assignatures`} i ${v.notas === 1 ? '1 nota' : `${v.notas} notes`}.`,
    'borrado.curso': v => `Curs ${v.nombre} esborrat.`,

    'elegir.titulo': 'Quines notes vols fer servir?',
    'elegir.texto': 'El teu compte i aquest dispositiu tenen notes diferents. Tria amb quines et quedes: es faran servir a tots els teus dispositius.',
    'elegir.cuenta': 'Al teu compte:',
    'elegir.dispositivo': 'En aquest dispositiu:',
    'elegir.ayuda': 'Les que no triïs es desen a part en aquest dispositiu, per si les necessites. Si tanques aquesta finestra, es fan servir les del teu compte.',
    'elegir.usarDispositivo': 'Fes servir les d’aquest dispositiu',
    'elegir.usarCuenta': 'Fes servir les del meu compte',
    'elegir.describir': v => `${v.puestas} ${v.puestas === 1 ? 'nota posada' : 'notes posades'} (${v.total} en total)`,
    'elegir.cambio': v => `últim canvi: ${v.fecha}`,

    'acerca.version': 'Versió',
    'acerca.texto': 'Cinc serveix per apuntar les teves notes de classe (institut, FP, universitat…) i tenir-les sempre a mà. No calcula mitjanes: els criteris d’avaluació canvien a cada classe i a cada centre.',
    'acerca.datosTitulo': 'Les teves dades',
    'acerca.datosTexto': 'Es desen en aquest dispositiu, al navegador. Si inicies sessió a «Sincronitza» (menú ⋯), també es desen al teu compte per veure-les als teus altres dispositius. Ningú més les pot veure. Fes una còpia de seguretat de tant en tant des del menú ⋯.',
    'acerca.pruebas': '<a href="pruebas.html" target="_blank" rel="noopener">Comprova el funcionament</a> (pàgina de proves automàtiques).',

    'sync.texto': 'Inicia sessió amb el teu compte de Google a tots els teus dispositius i les notes se sincronitzaran soles: el que canviïs en un apareix als altres.',
    'sync.ayuda': 'Sense iniciar sessió, Cinc continua funcionant com sempre, només en aquest dispositiu. Només tu pots veure les teves notes.',
    'sync.entrar': 'Inicia sessió amb Google',
    'sync.sesion': 'Sessió iniciada com a',
    'sync.salir': 'Tanca la sessió',
    'sync.salirAyuda': 'En tancar la sessió, les notes es queden en aquest dispositiu, però deixen de sincronitzar-se.',
    'sync.errorEntrar': 'No s’ha pogut iniciar la sessió. Torna-ho a provar.',
    'sync.sinSincronizar': 'Sense sincronitzar',
    'sync.alDia': 'Sincronitzat',
    'sync.alDiaTexto': 'Les teves notes estan al dia a tots els teus dispositius.',
    'sync.subiendo': 'Sincronitzant…',
    'sync.subiendoTexto': 'Pujant els últims canvis…',
    'sync.sinConexion': 'Sense connexió',
    'sync.sinConexionTexto': 'Sense connexió: els canvis es pujaran sols quan torni la connexió.',
    'sync.error': 'Error en sincronitzar',
    'sync.errorTexto': 'No s’ha pogut sincronitzar. Les notes continuen desades en aquest dispositiu.',
    'sync.conectando': 'Connectant…',

    'copia.titulo': 'Còpia de seguretat',
    'copia.texto': 'Descarrega una còpia de les teves notes per no perdre-les o per passar-les a un altre dispositiu.',
    'copia.ultima': 'Última còpia:',
    'copia.nunca': 'mai',
    'copia.hoy': 'avui',
    'copia.compartir': 'Comparteix la còpia…',
    'copia.descargar': 'Descarrega la còpia',
    'copia.cargar': 'Carrega una còpia…',
    'copia.ayuda': 'Una còpia de seguretat substitueix les assignatures i notes d’aquest dispositiu. Un fitxer d’assignatures compartides només afegeix o actualitza assignatures.',
    'copia.compartirTitulo': 'Comparteix assignatures',
    'copia.compartirTexto': 'Descarrega només les teves assignatures (nom i abreviatura), <strong>sense cap nota</strong>. Qui el carregui amb «Carrega una còpia…» tindrà el curs preparat i no se li tocaran les notes.',
    'copia.compartirBoton': 'Descarrega les assignatures sense notes',
    'copia.tituloArchivo': 'Còpia de Cinc',
    'copia.tituloAsignaturas': 'Assignatures de Cinc',
    'copia.noEsCopia': 'Aquest fitxer no és una còpia de Cinc.',
    'copia.invalido': v => `El fitxer té dades que no són vàlides i no s’ha carregat: ${v.lista}`,
    'copia.yMas': v => ` …i ${v.n} més.`,
    'copia.sustituir': 'Això substitueix totes les assignatures i notes d’aquest dispositiu per les de la còpia. Vols continuar?',
    'copia.cargada': v => `Còpia carregada: ${v.asignaturas} ${v.asignaturas === 1 ? 'assignatura' : 'assignatures'} i ${v.notas} ${v.notas === 1 ? 'nota' : 'notes'}.`,
    'copia.preguntaAsignaturas': v =>
      `S’afegiran ${v.nuevas} ${v.nuevas === 1 ? 'assignatura' : 'assignatures'} a ${v.curso}` +
      (v.actualizadas > 0 ? ` i se n’actualitzaran ${v.actualizadas} que ja tens (mateixa abreviatura)` : '') +
      '. Les teves notes no es toquen. Vols continuar?',
    'copia.asignaturasCargadas': v => `Assignatures carregades a ${v.curso}: ${v.nuevas} ${v.nuevas === 1 ? 'nova' : 'noves'} i ${v.actualizadas} ${v.actualizadas === 1 ? 'actualitzada' : 'actualitzades'}.`,
    'copia.recordar': 'Fes una còpia de seguretat de les teves notes de tant en tant (menú ⋯ → Còpia de seguretat).',
    'error.guardar': 'No s’han pogut desar els canvis en aquest dispositiu.',

    'ics.descripcion': v => `${v.asignatura}. Afegit des de Cinc.`,
    'ics.aviso': v => `Demà: ${v.texto}`,

    'archivo.cursoSinNombre': v => `El curs ${v.n} no té nom o identificador.`,
    'archivo.cursos': 'La llista de cursos no és vàlida.',
    'archivo.sinAsignaturas': 'No té una llista d’assignatures.',
    'archivo.sinNotas': 'No té una llista de notes.',
    'archivo.asig': v => `L’assignatura ${v.quien}`,
    'archivo.asigInvalida': v => `L’assignatura ${v.n} no és vàlida.`,
    'archivo.asigSinId': v => `${v.quien} no té identificador.`,
    'archivo.asigSinNombre': v => `${v.quien} no té nom.`,
    'archivo.asigSinAbrev': v => `L’assignatura ${v.n} no té abreviatura.`,
    'archivo.nota': v => `La nota ${v.quien}`,
    'archivo.notaInvalida': v => `La nota ${v.n} no és vàlida.`,
    'archivo.notaSinId': v => `${v.quien} no té identificador.`,
    'archivo.notaSinAsig': v => `${v.quien} és d’una assignatura que no és al fitxer.`,
    'archivo.notaSinNombre': v => `La nota ${v.n} no té nom.`,
    'archivo.notaSinTipo': v => `${v.quien} no té tipus (examen o activitat).`,
    'archivo.notaMal': v => `${v.quien} no és vàlida (com a màxim 20 caràcters).`,
    'archivo.notaFecha': v => `${v.quien} té una data que no és vàlida.`,
    'archivo.notaRecuperacion': v => `${v.quien} té una recuperació que no és vàlida.`
  },

  // ---------------------------------------------------------- English
  en: {
    'lema': 'Your grades, always at hand.',
    'cargando': 'Loading grades…',
    'cerrar': 'Close',
    'cancelar': 'Cancel',
    'guardar': 'Save',
    'borrar': 'Delete',
    'deshacer': 'Undo',
    'opcionalParen': '(optional)',

    'boton.sync': 'Sync',
    'boton.nuevaNota': 'Add grade',
    'cursos.aria': 'Years',
    'aviso.cerrar': 'Close notice',

    'bienvenida.titulo': 'Start by creating your subjects',
    'bienvenida.texto': 'Each subject groups the grades of its exams and assignments. Then you can add your grades and check them whenever you like.',
    'bienvenida.crear': 'Create a subject',
    'bienvenida.cargar': 'Load a backup or shared subjects',

    'proximas.titulo': 'Upcoming dates',
    'proximas.calendario': 'Add to calendar',
    'cuando.hoy': 'today',
    'cuando.manana': 'tomorrow',
    'cuando.dias': v => `in ${v.n} days`,

    'todos.titulo': 'Years',
    'asignaturas.titulo': 'Subjects',
    'curso.editarBoton': 'Edit year',
    'curso.nuevoBoton': '+ Year',
    'curso.todos': 'All',
    'curso.porDefecto': 'My year',
    'curso.nAsignaturas': v => v.n === 1 ? '1 subject' : `${v.n} subjects`,

    'pie.acerca': 'About Cinc',
    'pie.idioma': 'Language',
    'pie.creditos': 'Made by',
    'pie.donar': 'Buy me a coffee',

    'tarjeta.nueva': 'Subject',

    'detalle.anterior': 'Show the previous subject',
    'detalle.anteriorCorto': 'Previous subject',
    'detalle.siguiente': 'Show the next subject',
    'detalle.siguienteCorto': 'Next subject',
    'detalle.editar': 'Edit subject',
    'detalle.vacio': 'No grades in this subject yet.',
    'detalle.anadir': v => `+ Add a ${v.abrev} grade`,
    'detalle.recuperadaCon': v => `Retaken with “${v.nombre}”`,
    'detalle.recuperacionDe': v => `Retake of “${v.nombre}”`,

    'menu.aria': 'More options',
    'menu.copia': 'Backup',
    'menu.tema': 'Theme',
    'tema.auto': 'Automatic',
    'tema.claro': 'Light',
    'tema.oscuro': 'Dark',
    'boton.nota': 'Grade',
    'asig.cuenta': v => v.notas + v.porLlegar === 0 ? 'No grades yet'
      : [v.notas > 0 ? `${v.notas} ${v.notas === 1 ? 'grade' : 'grades'}` : '', v.porLlegar > 0 ? `${v.porLlegar} to come` : ''].filter(Boolean).join(' · '),
    'detalle.volver': 'Subjects',
    'grupo.porLlegar': 'To come',
    'grupo.conNota': 'Graded',
    'periodo.t1': 'Term 1',
    'periodo.t2': 'Term 2',
    'periodo.t3': 'Term 3',
    'periodo.c1': 'Semester 1',
    'periodo.c2': 'Semester 2',
    'periodo.final': 'Final grade',
    'periodo.corto.t1': 'Term 1',
    'periodo.corto.t2': 'Term 2',
    'periodo.corto.t3': 'Term 3',
    'periodo.corto.c1': 'Sem. 1',
    'periodo.corto.c2': 'Sem. 2',
    'periodo.corto.final': 'Final',
    'periodo.poner': 'Add grade',
    'periodo.aria': v => `${v.periodo}: ${v.nota}. Change the grade`,
    'periodo.ayuda': 'The grade on your report card, exactly as you get it. Leave it empty if you don’t have it yet.',
    'campo.periodo.trimestres': 'Term',
    'campo.periodo.cuatrimestres': 'Semester',
    'campo.division': 'Split the year into',
    'division.no': 'Not split',
    'division.trimestres': 'Three terms',
    'division.cuatrimestres': 'Two semesters',
    'division.fin': v => `End of ${v.periodo}`,
    'division.ayuda': 'These dates are approximate: use your school’s. Your grades are sorted by date, and you can then change the period of each one.',
    'error.finales': 'Check the dates: they must all be filled in, each one after the previous one.',
    'archivo.cursoPeriodos': v => `Year ${v.n} is split in a way that isn’t valid.`,
    'archivo.asigPeriodos': v => `${v.quien} has report card grades that aren’t valid.`,
    'fila.sinFecha': 'No date',

    'tipo.Examen': 'Exam',
    'tipo.Actividad': 'Assignment',

    'nota.nueva': 'New grade',
    'nota.editar': 'Edit grade',
    'campo.asignatura': 'Subject',
    'campo.nombre': 'Name',
    'campo.tipo': 'Type',
    'campo.nota': 'Grade',
    'campo.fecha': 'Date',
    'campo.recuperacion': 'Retake of',
    'campo.comentario': 'Comment',
    'campo.abreviatura': 'Short name',
    'campo.curso': 'Year',
    'nota.nombrePh': 'E.g.: Exam 1, Lab 2…',
    'nota.notaPh': 'E.g.: 8.5 · B+ · Pass',
    'nota.ayuda': '<strong>Grade:</strong> write it exactly as you got it (8.5, B+, 17/20, Pass…). If you don’t have it yet, leave it empty and it will show as pending.',
    'nota.recuperacionNo': 'No',
    'nota.recuperacionAyuda': v => `Once it has a grade, “${v.nombre}” will be crossed out as retaken.`,
    'error.nombreNota': 'Write a name (for example, Exam 1).',
    'error.notaLarga': 'The grade can be at most 20 characters long.',
    'error.fecha': 'The date is not valid.',
    'borrada.nota': v => `Grade “${v.nombre}” deleted.`,

    'asig.nueva': 'New subject',
    'asig.editar': 'Edit subject',
    'asig.nombrePh': 'E.g.: Mathematics',
    'asig.abrevPh': 'MATH',
    'error.asig': 'Write the subject’s name and short name.',
    'error.abrevRepetida': v => `You already have a subject called ${v.abrev} in that year.`,
    'confirmar.borrarAsig': v => v.n === 0 ? `Delete ${v.abrev}?`
      : v.n === 1 ? `Delete ${v.abrev}? Its grade will be deleted too.`
      : `Delete ${v.abrev}? Its ${v.n} grades will be deleted too.`,
    'borrada.asig': v => `Subject ${v.abrev} deleted.`,

    'curso.nuevo': 'New year',
    'curso.editar': 'Edit year',
    'curso.eliminar': 'Delete year',
    'curso.nombrePh': 'E.g.: Year 12, 2nd semester',
    'curso.ayuda': 'Each year has its own subjects. With two or more years, “All” shows them together.',
    'error.curso': 'Write a name for the year (for example, Year 12).',
    'error.cursoRepetido': v => `You already have a year called “${v.nombre}”.`,
    'confirmar.borrarCurso': v => v.asignaturas === 0 ? `Delete ${v.nombre}?`
      : `Delete ${v.nombre}? Its ${v.asignaturas} ${v.asignaturas === 1 ? 'subject' : 'subjects'} and ${v.notas} ${v.notas === 1 ? 'grade' : 'grades'} will be deleted too.`,
    'borrado.curso': v => `Year ${v.nombre} deleted.`,

    'elegir.titulo': 'Which grades do you want to keep?',
    'elegir.texto': 'Your account and this device have different grades. Choose which ones to keep: they will be used on all your devices.',
    'elegir.cuenta': 'In your account:',
    'elegir.dispositivo': 'On this device:',
    'elegir.ayuda': 'The ones you don’t choose are saved separately on this device, just in case. If you close this window, your account’s grades are used.',
    'elegir.usarDispositivo': 'Use this device’s grades',
    'elegir.usarCuenta': 'Use my account’s grades',
    'elegir.describir': v => `${v.puestas} ${v.puestas === 1 ? 'grade entered' : 'grades entered'} (${v.total} in total)`,
    'elegir.cambio': v => `last change: ${v.fecha}`,

    'acerca.version': 'Version',
    'acerca.texto': 'Cinc lets you write down your grades (school, vocational training, university…) and keep them at hand. It doesn’t calculate averages: grading criteria are different in every class and every school.',
    'acerca.datosTitulo': 'Your data',
    'acerca.datosTexto': 'It is saved on this device, in the browser. If you sign in under “Sync” (⋯ menu), it is also saved in your account so you can see it on your other devices. Nobody else can see it. Make a backup from time to time from the ⋯ menu.',
    'acerca.pruebas': '<a href="pruebas.html" target="_blank" rel="noopener">Check that everything works</a> (automatic tests page).',

    'sync.texto': 'Sign in with your Google account on all your devices and your grades will sync on their own: what you change on one shows up on the others.',
    'sync.ayuda': 'Without signing in, Cinc works as always, only on this device. Only you can see your grades.',
    'sync.entrar': 'Sign in with Google',
    'sync.sesion': 'Signed in as',
    'sync.salir': 'Sign out',
    'sync.salirAyuda': 'When you sign out, your grades stay on this device but stop syncing.',
    'sync.errorEntrar': 'Couldn’t sign in. Please try again.',
    'sync.sinSincronizar': 'Not synced',
    'sync.alDia': 'Synced',
    'sync.alDiaTexto': 'Your grades are up to date on all your devices.',
    'sync.subiendo': 'Syncing…',
    'sync.subiendoTexto': 'Uploading the latest changes…',
    'sync.sinConexion': 'Offline',
    'sync.sinConexionTexto': 'Offline: changes will upload on their own when you’re back online.',
    'sync.error': 'Sync error',
    'sync.errorTexto': 'Couldn’t sync. Your grades are still saved on this device.',
    'sync.conectando': 'Connecting…',

    'copia.titulo': 'Backup',
    'copia.texto': 'Download a copy of your grades so you don’t lose them, or to move them to another device.',
    'copia.ultima': 'Last backup:',
    'copia.nunca': 'never',
    'copia.hoy': 'today',
    'copia.compartir': 'Share backup…',
    'copia.descargar': 'Download backup',
    'copia.cargar': 'Load a backup…',
    'copia.ayuda': 'A backup replaces the subjects and grades on this device. A shared subjects file only adds or updates subjects.',
    'copia.compartirTitulo': 'Share subjects',
    'copia.compartirTexto': 'Download only your subjects (name and short name), <strong>without any grades</strong>. Whoever loads it with “Load a backup…” gets the year set up, and their grades are left untouched.',
    'copia.compartirBoton': 'Download subjects without grades',
    'copia.tituloArchivo': 'Cinc backup',
    'copia.tituloAsignaturas': 'Cinc subjects',
    'copia.noEsCopia': 'That file is not a Cinc backup.',
    'copia.invalido': v => `The file has data that isn’t valid, so nothing was loaded: ${v.lista}`,
    'copia.yMas': v => ` …and ${v.n} more.`,
    'copia.sustituir': 'This replaces all the subjects and grades on this device with the ones in the backup. Continue?',
    'copia.cargada': v => `Backup loaded: ${v.asignaturas} ${v.asignaturas === 1 ? 'subject' : 'subjects'} and ${v.notas} ${v.notas === 1 ? 'grade' : 'grades'}.`,
    'copia.preguntaAsignaturas': v =>
      `${v.nuevas} ${v.nuevas === 1 ? 'subject' : 'subjects'} will be added to ${v.curso}` +
      (v.actualizadas > 0 ? ` and ${v.actualizadas} you already have will be updated (same short name)` : '') +
      '. Your grades won’t be touched. Continue?',
    'copia.asignaturasCargadas': v => `Subjects loaded into ${v.curso}: ${v.nuevas} new and ${v.actualizadas} updated.`,
    'copia.recordar': 'Make a backup of your grades from time to time (⋯ menu → Backup).',
    'error.guardar': 'Couldn’t save the changes on this device.',

    'ics.descripcion': v => `${v.asignatura}. Added from Cinc.`,
    'ics.aviso': v => `Tomorrow: ${v.texto}`,

    'archivo.cursoSinNombre': v => `Year ${v.n} has no name or identifier.`,
    'archivo.cursos': 'The list of years is not valid.',
    'archivo.sinAsignaturas': 'It has no list of subjects.',
    'archivo.sinNotas': 'It has no list of grades.',
    'archivo.asig': v => `Subject ${v.quien}`,
    'archivo.asigInvalida': v => `Subject ${v.n} is not valid.`,
    'archivo.asigSinId': v => `${v.quien} has no identifier.`,
    'archivo.asigSinNombre': v => `${v.quien} has no name.`,
    'archivo.asigSinAbrev': v => `Subject ${v.n} has no short name.`,
    'archivo.nota': v => `Grade ${v.quien}`,
    'archivo.notaInvalida': v => `Grade ${v.n} is not valid.`,
    'archivo.notaSinId': v => `${v.quien} has no identifier.`,
    'archivo.notaSinAsig': v => `${v.quien} belongs to a subject that isn’t in the file.`,
    'archivo.notaSinNombre': v => `Grade ${v.n} has no name.`,
    'archivo.notaSinTipo': v => `${v.quien} has no type (exam or assignment).`,
    'archivo.notaMal': v => `${v.quien} is not valid (20 characters at most).`,
    'archivo.notaFecha': v => `${v.quien} has a date that isn’t valid.`,
    'archivo.notaRecuperacion': v => `${v.quien} has a retake that isn’t valid.`
  }
};


// ---------- Elegir el idioma ----------

// Lo guardado en este dispositivo; si no, el idioma del sistema
// (catalán → ca; castellano, gallego o euskera → es; el resto → en)
function idiomaInicial() {
  try {
    const guardado = localStorage.getItem(CLAVE_IDIOMA);
    if (IDIOMAS[guardado]) return guardado;
  } catch (e) { /* sin almacenamiento */ }
  const preferidos = (typeof navigator !== 'undefined' && navigator.languages) || ['es'];
  for (const codigo of preferidos) {
    const base = String(codigo).toLowerCase().split('-')[0];
    if (base === 'ca') return 'ca';
    if (['es', 'gl', 'eu'].includes(base)) return 'es';
    if (base === 'en') return 'en';
  }
  return 'en';
}

let idioma = idiomaInicial();

// Texto de una clave en el idioma elegido (o en castellano si falta)
function t(clave, variables = {}) {
  const valor = TEXTOS[idioma][clave] ?? TEXTOS.es[clave];
  if (valor === undefined) return clave;
  return typeof valor === 'function' ? valor(variables) : valor;
}

// Configuración regional para fechas y números: «es-ES», «ca-ES», «en-GB»
function locale() {
  return IDIOMAS[idioma].locale;
}

// Traduce los textos fijos de la página: data-t (texto), data-t-html (con
// etiquetas), data-t-placeholder, data-t-aria (aria-label) y data-t-title
function traducirPagina(raiz = document) {
  if (raiz === document) document.documentElement.lang = idioma;
  raiz.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  raiz.querySelectorAll('[data-t-html]').forEach(el => { el.innerHTML = t(el.dataset.tHtml); });
  raiz.querySelectorAll('[data-t-placeholder]').forEach(el => { el.placeholder = t(el.dataset.tPlaceholder); });
  raiz.querySelectorAll('[data-t-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.tAria)); });
  raiz.querySelectorAll('[data-t-title]').forEach(el => { el.title = t(el.dataset.tTitle); });
}

// Cambia el idioma, lo recuerda en este dispositivo y avisa a la página
function cambiarIdioma(nuevo) {
  if (!IDIOMAS[nuevo]) return;
  idioma = nuevo;
  try { localStorage.setItem(CLAVE_IDIOMA, nuevo); } catch (e) { /* sin almacenamiento */ }
  traducirPagina();
  window.dispatchEvent(new Event('cinc:idioma'));
}
