# Tasks

## 1. Base

- [x] 1.1 Apartar propuestas y servidor, y actualizar `README.md`; verificar con `npm run typecheck`, `npm run build` y `npm run specs`

## 2. Detección

- [x] 2.1 Detectar estancias, totales y siglas a partir del texto; verificar con `tests/estancias.test.ts`
- [x] 2.2 Leer PDF con texto; verificar con un plano real en el navegador
- [x] 2.3 Reconocer imágenes y PDF escaneados en local; verificar en el navegador con la red externa bloqueada
- [x] 2.4 Leer planos de CAD con letras de trazo fino; verificar con un plano equivalente en el navegador
- [x] 2.5 Deducir cifras confundidas con letras según la serie; verificar con `tests/estancias.test.ts`

## 3. Interfaz

- [x] 3.1 Mostrar plano señalado, lista editable y contraste de superficie; verificar en el navegador, también en móvil
- [x] 3.2 Aplicar un diseño minimalista con la estancia activa destacada en plano y lista; verificar en el navegador a tamaño de escritorio y móvil
- [x] 3.3 Crear el logo vectorial y usarlo en portada, cabecera y pestaña; verificar en el navegador y a 16 px
- [x] 3.4 Mostrar al pasar el ratón que los números del plano se pueden pulsar; verificar en el navegador

## Workflow follow-up

- La confirmación de 2.4 con el PDF acotado real continúa en el cambio `confirmar-plano-cad`.
