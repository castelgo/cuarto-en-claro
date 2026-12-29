# Design

## Context

`Medidas` guarda un rectángulo (`rect`) y la marca `irregular`. El ancho, el largo, las puertas y las ventanas se refieren a ese rectángulo. `asignarCotas` elige el cruce de cotas mayor y descarta las demás. El trabajo se guarda en el navegador con el cambio `guardar-y-navegar`, ya aplicado y pendiente de archivar.

## Goals / Non-Goals

**Goals:**

- Que el plano de prueba muestre bien el salón sin que el usuario marque nada.
- Dejar un contorno exacto que sirva después para la vista 3D.

**Non-Goals:**

- Un editor de polígonos libre.
- Deducir las estancias a partir de los muros en planos sin cotas.

## Decisions

### La L es un rectángulo menos una esquina

Se añade `recorte: { esquina, ancho, alto } | null`, con `ancho` y `alto` como fracción (0 a 1) del rectángulo. Una función `contorno` devuelve sus seis puntos para dibujar y calcular.

Así se mantienen el rectángulo, las cotas y el ajuste actuales. Un polígono libre cubriría más formas, pero exige colocar cada vértice, es difícil de usar con el dedo o el teclado y permite contornos imposibles.

La forma se deduce: con `recorte` es «En L»; sin él, `irregular` distingue «Otra forma» de «Rectángulo».

### Deducir la L con las cotas y los m²

Si el cruce mayor supera la superficie en más de un 5 %:

1. Se busca otra cota paralela y más corta, dentro del rectángulo y con un extremo en uno de sus lados. La diferencia con la mayor es un lado del entrante.
2. El otro lado sale de los m² que sobran.
3. Se prueban las dos esquinas posibles y se descarta la que haga que el entrante contenga el rótulo de la estancia, corte la cota mayor o no abarque la corta.
4. Solo se propone si queda una única opción válida.

En el salón: 4,39 − 3,34 = 1,05 m de ancho y (27,22 − 23,00) / 1,05 = 4,02 m de largo, arriba a la izquierda. La opción de abajo queda descartada porque cortaría la cota de 4,39 m. El resultado acaba a menos de 10 cm de la pared dibujada, por el redondeo de los m².

Si no hay una única opción, la estancia queda como «Otra forma», igual que ahora.

### Punto de partida al elegir «En L» a mano

Se usa la esquina más próxima al rótulo de otra estancia que esté dentro del rectángulo o pegado a él (hasta un 15 % de su tamaño) o, si no hay ninguno, la más alejada del rótulo propio. El tamaño se ajusta a los m² sobrantes si se conoce la escala; si no, un tercio de cada lado. La esquina se puede cambiar en la ficha.

### Escala y avisos con la superficie de la L

`medir`, el contraste y la comprobación de los m² usan la superficie del contorno. Una L sin cotas ya no necesita otra estancia marcada para calcularse. Al mover un lado exterior, el entrante no se desplaza en el plano; al escribir otro ancho o largo, conserva sus metros.

### Seis paredes

`Pared` añade las dos del entrante, y las dos exteriores que recorta se acortan. La posición de una puerta o ventana sigue siendo una fracción de su pared, así que las existentes no cambian de formato. Al volver a «Rectángulo», las que estaban en el entrante pasan a la pared exterior paralela de ese lado.

### Compatibilidad de lo guardado

`recorte` es opcional al leer y no cambia la versión. Las cotas secundarias no se guardaron en su día, así que un plano ya abierto no recibe la propuesta automática: hay que elegir «En L» o volver a leer el plano.

### Muros leídos del dibujo

Los m² redondeados dejaban el entrante unos 9 cm dentro de la pared, y un pilar quedaba cubierto. Al leer el plano se buscan en su imagen las manchas oscuras o en gris medio de al menos 6 cm de grosor (o un 0,3 % del ancho si no hay escala), lo que descarta letras, cotas y muebles. Se guardan como rectángulos junto al plano. Si ocupan más de un 35 % de la imagen se descartan, porque será una foto en sombra.

Con ellos, cada lado del entrante deducido pasa a la cara del muro más cercano, a menos de 25 cm. Además, la zona de color de cualquier estancia excluye los muros. Se usa la imagen y no los trazos del PDF para que sirva también con fotos y escaneos. Los planos ya guardados se completan con su imagen al abrirlos; un número de versión del análisis indica cuáles hay que repetir.

### Completar la parte sin acotar

En el dormitorio 1 las cotas dan 10,40 de 11,50 m²: falta el paso de entrada. Si las cotas quedan cortas, se busca a los cuatro lados un espacio pegado a una esquina, abierto hacia la estancia y cerrado por muros en los otros tres lados, cuya superficie cuadre con lo que falta (±5 % del total). Se admite que haya una puerta en el fondo. La unión es una L, así que no hace falta otra forma. Si hay varias opciones o ninguna, se mantiene el aviso de que falta una parte.

### Deducir estancias sin cotas

El distribuidor no tiene cotas, pero se conocen su rótulo, sus m², la escala y los muros. Se prueban los rectángulos formados por caras de muros alrededor del rótulo, sin muros ni rótulos ajenos dentro y con sus cuatro lados cerrados, salvo tramos de hasta 1,60 m, que son puertas o pasos. Si uno da los m² se propone; si se queda corto, se completa igual que las estancias acotadas a medias. Solo se acepta si hay una única forma, y ninguna pared puede cruzarla. La misma deducción aclara las estancias cuyas cotas dan de más sin que otra cota indique el entrante, como el baño 1.

Rellenar el espacio libre desde el rótulo es más simple, pero se escapa por cada puerta. Sin cotas no hay escala fiable, así que en esos planos se sigue marcando a mano.

## Risks / Trade-offs

- [Los m² del plano están redondeados] → El entrante se ajusta a los muros; si no se reconocen, puede desviarse unos centímetros.
- [Un mueble con relleno oscuro parece un muro] → Solo deja sin color esa zona; no cambia las medidas escritas ni las de las cotas.
- [Una cota ajena parece del entrante] → Debe apoyarse en un lado y dejar una sola opción válida; si no, no se propone.
- [Muchos tiradores en una estancia pequeña] → En las zonas ampliadas se separan, y el entrante también se ajusta escribiendo sus medidas.
