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

1. Si el PDF contiene texto, lee los rótulos y las superficies tal como están escritos. Si las estancias van numeradas, toma su nombre del cuadro de superficies.
2. Si es una foto, un PDF escaneado o un plano de CAD con letras dibujadas, reconoce el texto en el propio equipo. Es menos preciso: revisa el resultado.
3. Compara la suma con la superficie útil declarada, si aparece.

Todavía no lee bien la letra manuscrita, ni las cotas de fotos y PDF escaneados. Los datos se pueden corregir a mano.

## Elegir una estancia

El plano muestra el nombre de cada estancia. Al pasar por encima ves sus datos y puedes corregirlos; al hacer clic, abres su diseño. En una pantalla táctil, el primer toque muestra los datos y «Diseñar».

En la ficha de cada estancia puedes indicar su uso, su estilo y tus notas. Todo es opcional. La app todavía no genera el diseño.

## Medir una estancia

Si el PDF lleva las cotas como texto, las estancias acotadas aparecen ya medidas y con su rectángulo colocado. Puedes corregirlas y volver a las cotas.

Si el plano escribe el ancho y el largo de una estancia («5,20 × 1,40 m»), en su rótulo o en el cuadro, también se usan.

Si no, o si a una estancia le faltan cotas:

En la ficha, pulsa «Marcar en el plano» y ajusta el rectángulo a las paredes interiores. El ancho y el largo se calculan con los m² y son aproximados; también puedes escribirlos.

- Si el plano no tiene cotas, empieza por una estancia rectangular. Sirve de referencia para comprobar las demás.
- Si las cotas, los muros y los m² indican que una estancia es una L, aparece ya sin esa esquina.
- Los pilares y bloques macizos de los rincones también se descuentan solos. Puede faltar una esquina en cada rincón: con «Ajustar en el plano» las mueves, las añades con «+» y las quitas con «×». Mientras ajustas puedes deshacer y rehacer cada paso, con sus iconos o con Ctrl+Z y Ctrl+Y.
- Los muros y pilares con relleno oscuro o gris se reconocen en el dibujo y no se cubren. También sirven para completar una estancia cuando sus cotas no la cubren entera, o para deducirla si no tiene cotas y el resto del plano sí.

## Puertas y ventanas

La app las busca en los huecos de los muros y las muestra en la ficha de cada estancia. Es ventana si varias líneas cruzan el hueco de lado a lado, y puerta si queda libre. De las puertas lee también hacia dónde abren, por su arco, o si son correderas. En el plano, las ventanas van en azul y las puertas en teja, como indica su leyenda.

Pulsa una para cambiar su tipo o cómo abre, o para quitarla. Una puerta entre dos estancias es la misma en las dos. Hace falta que los muros estén dibujados con relleno; todavía no se pueden añadir a mano.

## Tu trabajo

El plano y lo que haces con él se guardan solos en tu navegador, y al recargar vuelves al mismo punto. Se guarda un único plano: al leer otro se sustituye, con aviso previo si habías hecho cambios. Desde «Inicio» puedes continuar, elegir otro o borrarlo.

Si borras los datos del navegador o usas el modo privado, se pierde.

## Créditos

El vídeo de la portada es [Empty room with a window](https://coverr.co/videos/empty-room-with-a-window-peegts0hp9), de Coverr, recortado y ralentizado.

## Specs

Las specs de [OpenSpec](https://github.com/Fission-AI/OpenSpec) son la fuente de la verdad:

- `openspec/specs`: lo que hace la app ahora.
- `openspec/changes`: los cambios en curso y, en `archive`, los ya aplicados.

## Estructura del código

Sigue la [guía de Lemoncode](https://github.com/Lemoncode/lemon-front-estructura/blob/main/guia/guia-lemon-front.md), sin las capas que todavía no hacen falta.

```
src/
  app.tsx        elige la pantalla
  core/          lo que comparte toda la app: fases (router), plano y guardado (trabajo), confirmaciones, estilos base (theme)
  common-app/    el dominio y sus piezas: estancias, encargos, medidas, planos y componentes comunes
  layout/        armazones: portada, y cabecera con ruta
  pods/          una carpeta por pantalla: portada, estancias y ficha
```

- Los archivos se llaman `dominio.tipo.ts`: `.model` (tipos), `.business` (lógica sin React), `.api` (almacenamiento), `.container` (conecta con el estado), `.component` (pinta) y `.spec` (pruebas, junto a lo que prueban).
- Los imports entre carpetas usan `@/` y pasan por su `index.ts`.
- `pods` y `layout` usan `core` y `common-app`; `core` usa `common-app`; `common-app` no usa a ninguno.
- No hay `scenes/` ni `common/`: se crearán cuando haya más rutas o código genérico que compartir.

## Comprobaciones

```bash
npm test
npm run typecheck
npm run specs
npm run build
```
