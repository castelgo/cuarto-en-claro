## Why

En la ficha, el plano y la configuración comparten fondo y nada marca dónde acaba uno y empieza la otra. En pantallas grandes, además, el plano se corta en el aire y deja huecos a los lados.

Además, las ventanas llevan el mismo verde que la estancia marcada y las puertas el color del fondo, así que cuesta verlas y nada explica qué son.

## What Changes

- El plano y la configuración van cada uno en su tarjeta, de la misma altura en escritorio.
- Se distinguen por su función: el plano, sobre el lino de la página con borde fino; la configuración, sobre un tono más oscuro de la misma paleta.
- El dibujo llena su tarjeta sea cual sea la ventana, en vez de tener una proporción fija.
- Las ventanas pasan a azul y las puertas a teja, con una leyenda debajo del dibujo.
- La identidad visual admite tarjetas en este caso, sin sombras.
- Se corrige en la spec dónde va el nombre de cada medida: a su lado, como ya se ve en la ficha.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `identidad-visual`: cuándo se usan tarjetas y con qué aspecto, y los dos colores del plano.
- `puertas-y-ventanas`: un color para cada tipo y su leyenda.
- `encargo-estancia`: el plano y la configuración, en tarjetas.

## Impact

- `src/pods/ficha`: estilos de la ficha y encuadre del plano.
- Los trabajos guardados no cambian.
