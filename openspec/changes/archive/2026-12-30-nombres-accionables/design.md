# Diseño

## Context

La etiqueta ya abre la ficha con el ratón y el teclado. El contenedor conoce la zona de cada estancia (`medidas[id].rect` y su entrante si es una L), que la ficha ya dibuja en su marcador.

## Goals / Non-Goals

**Goals:** que se entienda que los nombres se pulsan y qué estancia es cada uno.

**Non-Goals:** iluminar al señalar la habitación en vez del nombre, cambiar la ficha, rehacer la detección.

## Decisions

- **Flecha,** elegida por el usuario frente a lápiz (parece «cambiar el nombre») y sillón (ilegible en pequeño). Es decorativa para los lectores de pantalla: el botón ya se llama «Diseñar …».
- **Zona iluminada como SVG** dentro de la hoja del plano y mezclada con el dibujo, para que los trazos se sigan leyendo. Se reutiliza el cálculo del contorno de la ficha; si está en su pod, sube a `common-app`.
- **Aro plano y claro,** no una sombra. Se probó en pistacho translúcido y se confundía con la estancia iluminada.
- **Relieve solo en los nombres,** no en el resto de botones: son la acción principal de la página y flotan sobre el dibujo. Se hace con sombras de CSS; al señalar no hay movimiento, solo al pulsar.
- **Transparencia solo en el fondo** (nogal al 75 %): el texto y el borde siguen opacos. Sobre la zona más clara del plano, el contraste del texto no baja de 4,7:1, contando el brillo del relieve.
- **Centro de una L:** el de su parte más grande; el centro del rectángulo podría caer fuera. El foco del teclado conserva su contorno, por fuera del aro.
- **Segundo toque:** con el popup abierto, tocar el nombre va al diseño en vez de cerrarlo. Para cerrarlo se toca fuera.
- **Indicación solo en táctil:** «Toca otra vez el nombre para diseñarla».
- **Se borra el código de quitar** que queda sin uso, también en el `Popup` genérico.

## Risks / Trade-offs

- [Una estancia mal leída no se puede eliminar y cuenta en la suma] → decisión del usuario; se puede corregir su nombre y sus m², o volver a leer el plano.
- [Una estancia que la app no detecte no se puede añadir] → decisión del usuario; se puede probar con otro archivo del plano.
- [El nombre centrado puede tapar el rótulo original] → el fondo transparente lo deja entrever.
- [La flecha ensancha los nombres y puede haber solapes en móvil] → el reparto actual ya mide el ancho real; se comprueba a 390 y 320 px.
