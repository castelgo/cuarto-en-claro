# Design

## Context

La ficha muestra una zona fija del plano centrada en el rótulo. `Estancia` guarda superficie y posición, y `App.tsx` conserva los encargos en un mapa por `id` que se vacía al leer otro plano. El plano no suele traer cotas, pero está dibujado a escala.

Se ha comprobado con un plano real, midiendo sobre la imagen. La escala que resulta de dividir superficie entre píxeles es casi igual en tres estancias rectangulares: dormitorio 2 (2,00 × 4,00 m), dormitorio 3 (1,99 × 3,97 m) y baño 2 (1,59 × 1,89 m), con menos de un 1 % de diferencia. Con ella, la cama individual dibujada mide unos 0,80 × 1,90 m. El dormitorio 1, en forma de L, sale un 5 % más pequeño si se trata como un rectángulo.

## Goals / Non-Goals

**Goals:** un modelo de medidas en metros, independiente de la interfaz, que la vista 3D pueda usar tal cual.

**Non-Goals:** visión por ordenador, contornos poligonales y precisión de obra.

## Decisions

- **Rectángulo y superficie en lugar de cotas.** Escala = √(m² ÷ área del rectángulo). Funciona con cualquier plano a escala del que se conozcan los m². Leer las cotas por OCR es menos fiable y muchos planos no las traen; detectar paredes automáticamente queda para más adelante.
- **Rectángulo ya colocado que se ajusta,** en vez de dibujarlo desde cero. Se maneja igual con ratón, dedo y teclado, y no choca con el desplazamiento de la página en móvil. Tamaño inicial: un cuadrado con la superficie de la estancia si ya se conoce la escala del plano, o una parte fija de la vista si no.
- **Escala de referencia** = mediana de las estancias rectangulares marcadas, sin contar la que se está midiendo. Sirve para las irregulares y para el contraste. La mediana aguanta una estancia mal marcada.
- **El usuario indica si la estancia es irregular.** No se puede deducir con seguridad: una escala distinta también puede deberse a un rectángulo mal ajustado. El aviso ofrece las dos explicaciones.
- **Margen del 4 % en la escala.** Está por encima del error observado en estancias rectangulares y por debajo del 5 % del dormitorio en L.
- **Se guarda el rectángulo y no el resultado.** Las medidas se derivan, y así se actualizan al corregir los m². Lo escrito a mano se guarda aparte y tiene prioridad hasta que se mueve el rectángulo o se descarta.
- **Puertas y ventanas por pared y fracción.** Cada una guarda pared, posición del centro de 0 a 1 y ancho en metros; la distancia a la esquina se calcula. Mantienen su sitio relativo si cambian las medidas. Paredes: arriba, derecha, abajo e izquierda, según se ve el plano. Anchos iniciales: puerta 0,80 m y ventana 1,20 m.
- **Lógica en `src/medidas.ts`,** sin React y con tests. La edición sobre el plano va en un componente propio con eventos de puntero, sin biblioteca de arrastre.
- **Las medidas son opcionales.** No bloquean el encargo ni la vuelta al plano.
- **Modo de ajuste explícito.** El rectángulo solo se puede mover tras pulsar «Marcar» o «Ajustar en el plano» y hasta «Listo». Así, en móvil se puede desplazar la página por encima sin moverlo por error.

## Risks / Trade-offs

- [Un plano deformado o fotografiado en ángulo no conserva la escala] → el contraste avisa y se puede escribir a mano.
- [Una estancia irregular se guarda como su rectángulo máximo] → se indica que son medidas máximas; el contorno exacto sería otro cambio.
- [Tiradores pequeños en móvil] → zona táctil mayor que el dibujo; se revisa a 390 y 320 px.
- [La ficha crece] → las medidas van junto al plano y no se mezclan con el uso y el estilo.
