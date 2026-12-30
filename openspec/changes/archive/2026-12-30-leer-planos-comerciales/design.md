## Context

Lo que se ve hoy con los tres planos, y lo que dicen ellos:

| | Piso A | Piso B | Piso C |
|---|---|---|---|
| Estancias, con armario y terraza | 7 de 7, tres mal nombradas | 2 de 10 | 12 en vez de 11 |
| Suma interior | 62,32 en vez de 55,04 m² | 9,27 en vez de 72,22 m² | 95,65 en vez de 85,55 m² |
| Estancias con medidas | 0 | 0 | 0 |
| Puertas y ventanas | 9 de 9 | 0 de 13 | 15 de 15 |

Causas:

- **Cotas.** Solo se reconocen si el número interrumpe la línea. En estos planos la línea es continua y el número va encima. Sin cotas no hay escala, y sin ella tampoco formas por muros.
- **Contorno de las letras.** Cada rótulo está dos veces en el mismo sitio.
- **Piso B.** Los rótulos son números («01») y el nombre está en el cuadro. Al no reconocer estancias, no se estima la escala y no se buscan puertas ni ventanas.
- **Terraza.** «5,20 × 1,40 m · 7,28 m²» se toma como nombre y, al no reconocerla, se suma al interior.

## Goals / Non-Goals

**Goals:** que los tres planos den sus estancias, superficies, medidas, puertas y ventanas, y que los de prueba anteriores no cambien.

**Non-Goals:**

- Cotas y muros gris claro en imágenes. Se verá más adelante, con imágenes de buena calidad.
- Usar las tablas de puertas y ventanas del Piso C. Sirven para comprobar el resultado.
- Medir estancias con una sola cota y sin muros que las cierren, como el vestíbulo del Piso C, abierto al paso. Tampoco los armarios sin medidas escritas.
- Situar la terraza en el plano si no tiene muros ni cotas propias.

## Decisions

- **Una cota es un número y una línea paralela a él, cercana, que pasa por delante de su centro.** Se añade a la forma actual, no la sustituye. Las falsas parejas se descartan como hasta ahora: solo quedan las que comparten escala.
- **La escala es la mediana de las cotas que concuerdan.** Las generales del exterior tienen líneas que sobresalen y la desviarían. Las cadenas dibujadas sobre una sola línea no se leen: no hacen falta para medir estancias.
- **Con líneas continuas se exigen más coincidencias**, al menos cuatro y una de cada cuatro, porque cualquier número puede tener una línea cerca.
- **El número se empareja con el cuadro solo si coinciden también los m².** Así un número suelto, como una referencia de puerta, no se confunde con una estancia.
- **Las medidas del rótulo o del cuadro se usan si dan sus m²** y no hay cotas ni muros que la midan. No sitúan la estancia: se podrá marcar en el plano.
- **El armario cuenta como estancia**, porque el plano lo suma en la superficie útil.
- **El nombre del plano manda.** Solo se traducen siglas, abreviaturas y catalán.

## Risks / Trade-offs

- [Más líneas candidatas a cota, como muebles o ventanas] → deben tener el número al lado y concordar con la escala común.
- [Las cifras de ancho de puerta, como «0,82», no tienen línea] → no concuerdan con ninguna y se descartan.
- [Cambiar «Recibidor» por «Vestíbulo» afecta a los usos que se proponen] → se conservan los mismos usos para ambos nombres.
