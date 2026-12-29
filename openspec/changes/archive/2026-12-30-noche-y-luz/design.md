# Design

## Context

Los colores y la tipografía ya salen de variables en `src/core/theme`, y cada componente tiene su hoja de estilos. La planta de la portada es un SVG propio con los rectángulos y huecos escritos a mano. Las clases compartidas (`.boton`, `.aviso`, `.suma`) están en el tema.

## Goals / Non-Goals

**Goals:** cambiar el aspecto completo sin tocar la lógica, y que la portada tenga vida sin confundirse con una carga.

**Non-Goals:** modo oscuro, más fotos o vídeos, cambios en los textos y nuevas funciones.

## Decisions

**Paleta.** El verde pino hace de noche y el amarillo de luz que entra, la misma idea del logo.

| Variable | Color | Uso | Contraste |
|---|---|---|---|
| `--tinta` | `#17392f` | texto, líneas principales, fondo de portada | 11,6 sobre cal |
| `--blanco` → `--cal` | `#f3f6f1` | fondo claro, texto sobre pino | 11,6 sobre pino |
| `--gris` → `--musgo` | `#52665c` | texto secundario | 5,6 sobre cal |
| `--borde` | `#7b8d83` | borde de campos y casillas | 3,2 sobre cal |
| `--linea` → `--salvia` | `#c3cfc6` | líneas suaves, texto secundario en la portada | 7,9 sobre pino |
| `--luz` | `#ffdd57` | luz y elemento activo | 9,5 sobre pino; 1,2 sobre cal |
| `--bruma` | `#e4ebe3` | fondo suave al pasar el ratón | — |

Alternativas: el marrón de la web de referencia, descartado a petición del usuario; negro con amarillo, más duro y propio de una señal. El color de los avisos no cambia.

**Tipografía: Figtree.** Es geométrica, libre y legible en tamaños pequeños. Tamaños: 0,95 / 1,1 / 1,5 rem y dos de título fluidos (`clamp`): ficha hasta 5 rem y portada hasta 4,4 rem, para que el logo y el nombre quepan en una línea también a 320 px. Las cifras van con ancho fijo para que alineen los m². Se instala como paquete, sin pedir nada a internet. Alternativa: mantener Hanken Grotesk, correcta pero con menos carácter en grande.

**Portada con vídeo de fondo.** La primera versión animaba una planta en reposo, pero se confundía con la de lectura. Ahora el fondo es un vídeo y la planta solo aparece al leer.

- **Contenido:** una habitación vacía con el sol entrando y una puerta que se abre, la idea del logo. Al estar vacía no promete un resultado que la app todavía no da.
- **Archivo:** 1600 px, sin sonido, a 24 fotogramas, de ida y vuelta para que el bucle no salte. Se sirve desde la app: nada sale a internet. Origen: Coverr, licencia libre para webs, sin obligación de citar.
- **Legibilidad:** un velo verde pino, denso bajo el texto (92 %) y ligero en el lado de la ventana; en pantallas estrechas, uniforme (86 %).
- **Pausa** visible siempre, porque el movimiento dura más de 5 segundos (WCAG 2.2.2). Con movimiento reducido, el mismo botón permite reproducirlo.
- **Al leer un plano** el vídeo se detiene y se oscurece; así también se deja libre el procesador para el reconocimiento de texto. En el móvil la planta ocupa el sitio de las notas, para que quede a la vista.
- **Si no arranca solo** (ahorro de batería, por ejemplo) queda la imagen fija.

**Lista.** La línea inferior de cada fila es la barra de tamaño: línea fina de lado a lado y tramo grueso proporcional, amarillo con borde pino en la activa. Así se conserva el dato sin un elemento más.

**Ficha.** El nombre ocupa todo el ancho sobre las dos columnas. Las medidas siguen siendo los mismos campos, ahora en filas de nombre y valor; no se añade una tabla de solo lectura que los repita.

**Plano fundido** con `mix-blend-mode: multiply`: el blanco del dibujo toma el color de la página y los trazos no cambian. Los números y la zona marcada quedan fuera de la mezcla, para que sus colores sean exactos.

**Confirmaciones con `<dialog>`.** El navegador ya resuelve el foco, Escape y el bloqueo del fondo, así que no hace falta biblioteca. `useConfirmar` devuelve una promesa, y quien pregunta se lee igual que con `confirm`. «Cancelar» va primero y recibe el foco, porque lo que se confirma no se puede deshacer. Sustituye a la decisión anterior de usar el diálogo del navegador.

**Lo que se conserva:** tamaño y posición de los números del plano, que no se mueven al pasar el ratón; la zona amarilla translúcida con su contorno; las zonas táctiles; los textos.

## Risks / Trade-offs

- [El amarillo apenas se ve sobre el fondo claro] → nunca va solo, según el requisito de legibilidad; se mide en las pruebas.
- [Los planos escaneados tienen fondo gris o amarillento y se verá su borde] → se acepta: se ve como un papel, sin marco añadido.
- [Nombres largos en letra grande] → tamaño fluido y corte de palabra; se prueba con «Salón-comedor-cocina» a 320 px.
- [El vídeo pesa unos 2 MB y gasta batería] → la app es local, la portada se usa mientras carga, y se puede pausar.
- [Al cambiar todos los estilos se puede romper algo] → se repiten todos los recorridos y se revisan capturas de cada pantalla a 1300, 390 y 320 px.
