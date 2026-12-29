# Design

## Context

`src/App.tsx` guarda en memoria el plano leído y la estancia activa, y elige entre portada y plano según haya plano o no. No hay rutas ni almacenamiento. En la lista, la estancia activa cambia al pasar el ratón. `Estancia` no guarda el tipo: solo el nombre, que el usuario puede editar.

## Goals / Non-Goals

**Goals:** que el encargo sea un dato claro e independiente de la interfaz, para que la generación de diseños pueda usarlo tal cual.

**Non-Goals:** añadir un sistema de rutas, de formularios o de persistencia.

## Decisions

- **«Diseñar» en cada fila.** Un botón único para la estancia activa fallaría, porque al llevar el ratón hasta él se activarían otras filas. Se muestra siempre, con aspecto discreto, porque en móvil no se puede pasar el ratón por encima.
- **El número del plano no abre la ficha.** Sigue sirviendo para localizar la estancia; abrirla directamente impediría consultar el plano sin cambiar de pantalla.
- **Ficha a pantalla completa y no ventana emergente.** Hay tres grupos de datos y un plano ampliado, que en móvil no caben en una ventana. En escritorio, plano a la izquierda y opciones a la derecha, como en la vista actual.
- **Encargos en un mapa por `id` de estancia,** separados de `Estancia`, que sigue describiendo solo lo leído del plano. Los `id` se repiten entre planos, así que el mapa se vacía al leer uno nuevo. Al quitar una estancia se borra su encargo.
- **Lógica en `src/encargo.ts`,** sin React y con tests: catálogos, usos por nombre, datos que faltan y resumen. El tipo se deduce del nombre al abrir la ficha, reutilizando las reglas de `src/estancias.ts`, de modo que corregir el nombre corrige los usos.
- **Botones de opción nativos.** Casillas para usos y botones de radio para el estilo, con apariencia propia. Dan teclado y lector de pantalla sin código adicional.
- **Todo opcional y sin botón de guardar.** Cada cambio se guarda al momento en memoria. Obligar a responder antes de que exista el diseño solo añadiría fricción.
- **Catálogo inicial.** Estilos: Nórdico, Mediterráneo, Minimalista, Industrial, Rústico moderno y Clásico renovado, más «Aún no lo sé». Son valores de partida y se cambian en un solo sitio.
- **Sin presupuesto por ahora.** Pedirlo daría a entender que el diseño se ajustará a él, y sin una fuente de precios no se puede cumplir. Se añadirá cuando exista esa fuente.
- **Ampliación con la imagen ya cargada.** Se recorta con CSS alrededor de `posicion`. No se conoce el contorno, así que se muestra una zona de tamaño fijo respecto al plano y no se afirma que sea el límite de la estancia.
- **Atrás con la API de historial.** Abrir la ficha añade una entrada y `popstate` la cierra; «Volver al plano» usa el mismo camino. Evita que Atrás abandone la página y pierda el trabajo, sin añadir un enrutador. Cada entrada recuerda a qué lectura pertenece, para que Adelante no abra una ficha de un plano anterior.
- **La lista reacciona al movimiento del ratón,** no a su mera presencia. Así, al volver de la ficha sigue destacada la estancia que se estaba diseñando aunque el cursor haya quedado sobre otra fila.

## Risks / Trade-offs

- [La fila se recarga con otra acción y un resumen] → acción discreta y resumen breve, que agrupa los usos si son más de dos; se revisa en escritorio y a 320 px.
- [La zona ampliada puede cortar una estancia grande o incluir otras] → se presenta como los alrededores del rótulo y el número marca su posición.
- [Recargar pierde lo indicado] → se mantiene el comportamiento actual; guardar el trabajo sería un cambio aparte que cubriría también el plano.
- [La ficha puede dar a entender que habrá un diseño inmediato] → la propia ficha aclara que todavía no se genera.
