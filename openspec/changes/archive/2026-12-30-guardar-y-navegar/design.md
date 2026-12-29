# Design

## Context

Al empezar este cambio todo el estado vivía en un único componente; ahora está en `src/core/trabajo` y la fase, en `src/core/router`: plano, encargos y medidas por `id` de estancia. La ficha abierta va en el historial con una marca de lectura para descartar las de planos anteriores. La imagen de los dos planos reales ocupa 0,5 y 0,7 MB.

## Goals / Non-Goals

**Goals:** recuperar el trabajo sin repetir la lectura, que con OCR tarda unos segundos, y dejar sitio en la ruta para la futura fase de diseño.

**Non-Goals:** un enrutador, direcciones compartibles y mezclar cambios hechos en dos pestañas.

## Decisions

- **IndexedDB y no `localStorage`.** `localStorage` admite unos 5 MB en total y bloquea la página al escribir; una imagen grande podría no caber. Se usa directamente, con un módulo pequeño y sin biblioteca.
- **Se guarda el resultado de la lectura y no el archivo original.** Ocupa menos y se recupera al instante.
- **Imagen y datos por separado.** La imagen se escribe una vez por plano; los datos, en cada cambio. Ambos llevan la marca de lectura para no mezclar planos.
- **Escritura en cuanto cambia algo,** agrupando las pulsaciones muy seguidas, y al ocultarse la página. Como una escritura asíncrona puede no terminar al recargar, los datos pequeños se copian además en `sessionStorage` en ese momento.
- **Versión del formato.** Si no coincide o faltan datos, se descarta y se avisa. No se escriben conversiones entre versiones mientras la app sea local.
- **La fase va en el historial:** inicio, estancias o ficha. Las fases de la ruta añaden una entrada, igual que un enlace. Al recargar, el navegador conserva la entrada y con ella el punto exacto; en una visita nueva se abre la lista.
- **Confirmación con el diálogo del navegador.** Es accesible y suficiente para dos preguntas poco frecuentes.
- **«Hay cambios» se marca al editar,** no comparando con la lectura original: deshacer a mano una corrección seguirá pidiendo confirmación, que es el lado seguro.
- **Ruta bajo la cabecera,** con texto pequeño y separadores dibujados, sin fondo ni cajas, en línea con el estilo minimalista. En la portada no aparece.

## Risks / Trade-offs

- [El plano queda en el navegador de un equipo compartido] → se explica en el inicio y se puede borrar.
- [El navegador puede borrar los datos por falta de espacio o en modo privado] → se avisa si no se puede guardar; exportar sería otro cambio.
- [Dos pestañas abiertas] → prevalece la última que guarda; las marcas de lectura evitan mezclar planos.
