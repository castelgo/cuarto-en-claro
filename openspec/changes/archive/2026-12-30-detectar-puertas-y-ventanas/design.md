## Context

Los muros se guardan como rectángulos. Entre dos muros alineados queda un vano, que puede ser una puerta, una ventana o simplemente el espacio de una estancia. Se ha medido en los dos planos de prueba, el acotado y el comercial, cuántas líneas cruzan cada vano de lado a lado:

| Vano | Ancho | Líneas de lado a lado |
|---|---|---|
| Cinco ventanas | 0,99 a 2,40 m | 3 o 4 |
| Cinco puertas abatibles, con la de entrada | 0,79 a 0,91 m | 0 |
| Corredera entre salón y distribuidor | 0,92 m | hoja a un lado |
| Corredera del baño 1 | 1,49 m con su cajón, unos 0,85 m de paso | hoja en parte del vano |
| Espacio entre paredes de una estancia | desde 1,04 m | 0 a 2 |

También se ha buscado el arco de cada puerta abatible en sus cuatro posiciones posibles (dos extremos y dos lados). En las cinco puertas de ambos planos, la correcta coincide con el dibujo entre un 93 y un 100 %, y la segunda, como mucho un 50 %. En las correderas ninguna pasa del 45 %.

## Goals / Non-Goals

**Goals:** encontrar sin intervención las puertas y ventanas de los planos con muros rellenos, saber cómo abre cada puerta y poder corregir una equivocación con dos clics.

**Non-Goals:** añadirlas a mano, los pasos anchos sin puerta, los muros inclinados o dibujados solo con líneas, y usarlas todavía en el diseño.

## Decisions

- **Se clasifica por las líneas que cruzan el vano, no por el arco de la puerta.** El arco falta en las correderas y se confunde con sillas y sanitarios. Las líneas separan los dos tipos sin ningún caso dudoso en los planos medidos.
- **Ventana:** al menos tres líneas de lado a lado, o dos en un muro de 20 cm o más, y entre 0,4 y 4 m. En una imagen, dos líneas juntas pueden fundirse en una. **Puerta:** con arco, o sin ninguna línea; entre 0,55 y 1,25 m, descontado el cajón de una corredera.
- **El sentido de apertura se lee del arco, junto a cada vano con ancho de puerta.** Se compara el dibujo con un cuarto de círculo en las cuatro posiciones y se acepta la mejor si coincide al menos un 75 % y a sus lados el dibujo está casi limpio; así no cuenta una mancha, como las plantas de la terraza. Como solo se busca junto a un vano, sillas y sanitarios no confunden.
- **Una puerta sin arco es corredera** si se ve su hoja a lo largo del muro; si no, queda sin sentido conocido y se dibuja solo su paso.
- **Solo cuentan los vanos en la pared de una estancia.** Los dos muros deben ser las dos partes de una misma pared, con las caras alineadas. Así se descartan los vanos que en realidad son el interior de una estancia, y los del logo, los textos y el mapa de situación.
- **Se guardan en el plano, no en cada estancia.** Una puerta es de las dos estancias que une. La ficha muestra las que tocan el contorno de la suya, así que siguen en su sitio aunque se ajuste la forma.
- **La escala sale de las cotas o, sin ellas, de la estimación por los rótulos que ya existe.** Sin ninguna de las dos no se busca nada. La estimada falla si el OCR lee mal alguna superficie, así que se prueban también otras cercanas y vale la que reconoce más arcos.
- **Lo corregido se conserva.** Al repetir el análisis, un tipo o un sentido cambiados, o un hueco quitado, se reconoce por su posición.
- **Quitar se puede deshacer.** Como no se pueden añadir a mano, una quitada por error no tendría vuelta atrás: bajo el plano se ofrece recuperarla.
- **El popup se abre a un lado del hueco**, para ver cómo cambia la hoja mientras se corrige.
- **Sin lista ni añadir a mano.** La ficha acaba de simplificarse; todo se hace sobre el plano. Si faltara alguna con frecuencia, se plantearía después.
- **Una ventana de suelo a techo cuenta como ventana.** En planta se dibujan igual; quien quiera puede cambiarle el tipo.

## Resultados

| Plano | Encontradas | Observaciones |
|---|---|---|
| Acotado (PDF) | 12 de 12 | sentido correcto en las cinco abatibles |
| Comercial (PDF) | 12 de 12 | igual |
| Comercial con muros finos (PDF) | 12 de 12 | igual |
| Imagen JPG | 12 de 12 | igual |
| Escaneado de baja calidad | 11 de 12 | falta la corredera del baño 1; las plantas de la terraza dan falsas, fuera de las paredes de las estancias |

El paso libre de la corredera del salón mide 0,69 m, no los 0,92 m medidos al principio, que incluían parte del cajón.

## Risks / Trade-offs

- [Solo se han medido dos planos, de la misma vivienda] → los límites son amplios, se puede corregir, y conviene probar pronto otro plano distinto.
- [Un mueble pegado al hueco puede añadir líneas] → las líneas deben cruzar todo el ancho y estar dentro del grosor del muro.
- [Demasiados elementos sobre el plano] → al ajustar la forma, los símbolos se ven pero no se pueden pulsar.
