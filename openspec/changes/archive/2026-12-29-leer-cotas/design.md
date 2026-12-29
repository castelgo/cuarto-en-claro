# Design

## Context

Hoy la escala se deduce de los m² y de lo que marca el usuario. Se ha analizado un plano acotado real: los rótulos de las estancias están dibujados con trazos y necesitan OCR, pero las 15 cotas son texto. Cada una interrumpe una línea horizontal o vertical, y las 15 líneas se localizan en los trazos del PDF. Sus longitudes dan una escala 1:50, con un error máximo de 0,32 cm una vez sumado el largo de las flechas.

## Goals / Non-Goals

**Goals:** usar una cota solo cuando el propio plano la confirma.

**Non-Goals:** interpretar cotas por OCR y reconstruir la geometría de los muros.

## Decisions

- **Texto y trazos del PDF, no OCR.** Es exacto y casi inmediato. El OCR de cifras tan pequeñas fallaría a menudo y una medida errónea es peor que ninguna.
- **Una cota es un número con una línea a cada lado,** en su misma dirección. El texto no está girado en las cotas verticales, así que la dirección la da la línea.
- **Ajuste conjunto de escala y flecha.** Valor = escala × (longitud del trazo + flechas). Las flechas son un tamaño constante, unos 6 puntos por extremo en el plano analizado. Se descartan las cotas que se apartan más de un 2 % o de 3 cm, y se exige un mínimo de tres.
- **Una estancia es el cruce de una cota horizontal y otra vertical** con el rótulo dentro del rectángulo que forman. Si hay varias, se toma la mayor en cada dirección. Si dos estancias reclaman el mismo cruce, se queda con la que tiene el rótulo más cerca.
- **Orden de prioridad:** lo escrito por el usuario, su rectángulo, las cotas y, por último, el cálculo con los m².
- **La escala de las cotas sustituye a la de referencia** en todo el plano, también para el encuadre.
- **Coordenadas en las de la imagen.** Cuando los rótulos vienen del OCR, el plano usa píxeles y no puntos; las cotas se convierten al leer la misma página.
- **Lógica en `src/cotas.ts`,** con funciones puras y tests con los datos del plano real.

## Risks / Trade-offs

- [Planos con cotas entre ejes o de muro a muro exterior] → el contraste con los m² avisa.
- [Una cota parcial, como los 3,25 m del dormitorio 1] → se avisa de que falta una parte y, al ampliar el rectángulo, la escala de las cotas da la medida.
- [PDF con miles de trazos] → solo se conservan segmentos horizontales y verticales; se comprueba que la lectura no se alarga de forma apreciable.
- [Cotas convertidas en trazos] → no se leen; se sigue marcando a mano.
