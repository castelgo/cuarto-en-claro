# Cuarto en Claro

Web local que detecta las estancias de una vivienda y su superficie a partir del plano, y recoge qué quieres para cada una. Funciona en el navegador, sin IA generativa, sin claves y sin enviar el archivo a ningún sitio.

## Arranque

Necesitas Node.js 22.20 o posterior.

```bash
npm install
npm run dev
```

Abre <http://127.0.0.1:5173> y elige un PDF, JPG, PNG o WebP.

## Cómo detecta

1. Si el PDF contiene texto, lee los rótulos y las superficies tal como están escritos.
2. Si es una foto, un PDF escaneado o un plano de CAD con letras dibujadas, reconoce el texto en el propio equipo. Es menos preciso: revisa el resultado.
3. Compara la suma con la superficie útil declarada, si aparece.

Todavía no lee bien la letra manuscrita, ni las cotas de fotos y PDF escaneados. Los datos se pueden corregir a mano, pero no se guardan al recargar.

## Elegir una estancia

Pulsa «Diseñar» en una estancia para indicar su uso, su estilo y tus notas. Todo es opcional y se conserva hasta que recargas la página o cambias de plano. La app todavía no genera el diseño.

## Medir una estancia

Si el PDF lleva las cotas como texto, las estancias acotadas aparecen ya medidas y con su rectángulo colocado. Puedes corregirlas y volver a las cotas.

Si no, o si a una estancia le faltan cotas:

En la ficha, pulsa «Marcar en el plano» y ajusta el rectángulo a las paredes interiores. El ancho y el largo se calculan con los m² y son aproximados; también puedes escribirlos.

- Si el plano no tiene cotas, empieza por una estancia rectangular. Si otra tiene forma de L, indícalo y se medirá con la escala de las que ya hayas marcado.
- Las puertas y ventanas se arrastran por el borde o se colocan desde la lista.

## Specs

Las specs de [OpenSpec](https://github.com/Fission-AI/OpenSpec) son la fuente de la verdad:

- `openspec/specs`: lo que hace la app ahora.
- `openspec/changes/mvp-plano-a-propuestas`: propuestas de diseño, aparcadas. Su código está en `aparcado/propuestas/`.

## Comprobaciones

```bash
npm test
npm run typecheck
npm run specs
npm run build
```
