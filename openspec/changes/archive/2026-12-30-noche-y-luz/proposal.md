# Proposal

## Why

La app es clara y ordenada, pero su aspecto es genérico: blanco, grises y cajas redondeadas. Se quiere una imagen con más carácter, inspirada en el estudio [dsgn interior](https://dsgninterior.se/sv) (tipografía grande, dos colores, líneas finas y una portada en movimiento), sin copiar sus colores, su marca ni su material. Conviene hacerlo antes de la vista 3D, para que esta nazca ya con el estilo definitivo.

## What Changes

- **Paleta propia:** verde pino para textos, líneas y fondos oscuros, y un blanco verdoso para el fondo claro. El amarillo sigue siendo la luz y lo que está activo.
- **Portada a pantalla completa** con el logo y el nombre en una misma línea, sobre un vídeo de fondo: una habitación vacía en la que entra la luz. Se puede pausar, y no arranca solo si el equipo pide menos movimiento.
- **La planta animada se reserva para la lectura de un plano,** para que no se confunda con el fondo: solo aparece cuando la app está trabajando.
- **Líneas en lugar de cajas:** esquinas rectas, sin recuadros ni sombras; las acciones secundarias pasan a ser texto subrayado.
- **Tipografía** geométrica y libre, con pocos tamaños y muy distintos entre sí.
- **Cabecera** en una franja, con el logo, la ruta y «Cambiar de plano» sobre una línea.
- **Lista de estancias** en filas separadas por líneas. La propia línea hace de barra y muestra el tamaño de cada estancia.
- **Ficha** con el nombre de la estancia en grande y las medidas en una tabla editable.
- **Plano** sin marco y fundido con el fondo.
- **Confirmaciones** en un modal propio, en lugar del aviso del navegador, al borrar el plano y al sustituirlo con cambios hechos.
- **Logo e icono** con los colores nuevos y la misma forma.

No cambian la detección, las medidas, el guardado, los textos ni los pasos para usar la app.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `identidad-visual`: el fondo de la portada deja de ser blanco, y se añaden la paleta, la portada con vídeo, las líneas en lugar de cajas y la legibilidad mínima.
- `trabajo-guardado`: cómo se piden las confirmaciones.

## Impact

- Estilos de `src/core/theme`, `src/layout`, `src/pods` y `src/common-app/components`.
- `src/core/confirmacion` (nuevo), que usa el estado del trabajo para preguntar.
- Marcado de la portada, la cabecera, la fila de la lista y el panel de medidas.
- `public/icono.svg` y `public/logo.svg`.
- `src/pods/portada/assets`: vídeo (unos 2 MB) e imagen fija, de [Coverr](https://coverr.co/videos/empty-room-with-a-window-peegts0hp9), con licencia de uso libre en webs.
- Dependencias: `@fontsource-variable/figtree` (licencia OFL, servida desde la propia app) sustituye a Hanken Grotesk.
