## Why

La página de diseño de una estancia medía entre 1,8 y 2,3 veces la altura de la ventana: para corregir una medida o elegir un estilo se perdía de vista el plano. Con el mismo contenido mejor agrupado cabe entera en una pantalla de escritorio.

## What Changes

- La ficha pasa a dos columnas en escritorio: el plano, grande, y un panel con dos pestañas, «Tu idea» y «Medidas». En móvil, una columna.
- La pestaña «Medidas» avisa si hay algo que revisar. Se abre sola al ajustar en el plano.
- «Ver plano completo», «Acercar», «Marcar», «Ajustar en el plano» y «Listo» son ahora iconos sobre el plano.
- El nombre, los m² y el ancho por el largo comparten línea con «Volver al plano». Desaparece el aviso de que la app todavía no genera el diseño.
- El nombre de la estancia se centra en ella sobre el plano.
- Las medidas llevan el nombre encima del valor, de dos en dos.
- Los estilos y los usos se alinean en las mismas columnas, y la explicación del señalado o elegido, debajo.
- **BREAKING**: se quitan de la ficha la elección de la forma y las puertas y ventanas puestas a mano. La forma la deduce la app, y las puertas y ventanas se detectarán en el plano en un cambio posterior.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `encargo-estancia`: ficha a la vista sin desplazar la página, pestañas, nombre centrado, explicación de los estilos, lugar de «Volver al plano» y retirada del aviso de alcance.
- `medidas-estancia`: herramientas sobre el plano, y retirada de las puertas y ventanas y de la elección de la forma.
- `identidad-visual`: medidas con el nombre encima e iconos sobre el plano como acción secundaria.

## Impact

La presentación de `src/pods/ficha` y una comprobación nueva en `src/common-app/medidas`. No cambian los datos guardados ni los cálculos, ni hay dependencias nuevas.
