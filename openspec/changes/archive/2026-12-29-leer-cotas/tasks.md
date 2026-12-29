# Tasks

## 1. Cotas

- [x] 1.1 Crear `src/cotas.ts` para emparejar números y líneas, ajustar la escala y descartar las que no concuerdan; verificar con `tests/cotas.test.ts` y los datos del plano real
- [x] 1.2 Asignar cotas a estancias, con varias en la misma dirección, sin alguna de ellas y con dos estancias para un mismo cruce; verificar con `tests/cotas.test.ts`
- [x] 1.3 Extraer textos y segmentos del PDF y convertirlos a las coordenadas de la imagen; verificar en el navegador con el plano acotado y con el que no tiene cotas

## 2. Medidas

- [x] 2.1 Usar las cotas como fuente de medidas y de escala con la prioridad prevista; verificar con `tests/medidas.test.ts`
- [x] 2.2 Detectar la estancia no rectangular y la que no queda cubierta; verificar con `tests/medidas.test.ts`

## 3. Interfaz

- [x] 3.1 Mostrar en la ficha y en la lista las medidas propuestas, su origen y el rectángulo colocado, y permitir corregir y volver a las cotas; verificar en el navegador
- [x] 3.2 Encuadrar la ficha con la escala de las cotas; verificar en el navegador que cada estancia se ve entera
- [x] 3.3 Actualizar `README.md`; verificar que coincide con la app

## 4. Integración

- [x] 4.1 Comprobar con el plano acotado real las medidas de todas las estancias y el distribuidor marcado a mano; verificar en el navegador
- [x] 4.2 Comprobar que lo anterior sigue igual, incluidos los planos sin cotas; verificar con `npm test`, `npm run typecheck`, `npm run build`, `npm run specs` y los recorridos en el navegador

## Workflow follow-up

- Archivar el cambio cuando el usuario dé el visto bueno al resultado.
