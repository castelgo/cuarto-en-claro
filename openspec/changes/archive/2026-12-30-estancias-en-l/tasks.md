# Tasks

## 1. Forma y cálculo

- [x] 1.1 Añadir `recorte`, el contorno y su superficie en `src/common-app/medidas`, y usarlos en la medición, la escala y los avisos; verificar con `src/common-app/medidas/medida.spec.ts`
- [x] 1.2 Deducir la L de las cotas y los m² en `src/common-app/planos/cota.business.ts`; verificar con las cotas reales en `src/common-app/planos/cota.spec.ts` que el salón da 1,05 × 4,02 m arriba a la izquierda y que las demás estancias no cambian
- [x] 1.3 Llevar puertas y ventanas a las seis paredes, incluido el cambio de forma; verificar con `src/common-app/medidas/medida.spec.ts`
- [x] 1.4 Abrir trabajos guardados sin `recorte`; verificar con `src/core/trabajo/guardado.spec.ts`

## 2. Plano y ficha

- [x] 2.1 Dibujar la L y mover sus lados y la esquina del entrante con ratón, dedo y teclado; verificar en el navegador
- [x] 2.2 Sustituir la casilla por la elección de forma, con la esquina y las medidas del entrante; verificar en el navegador
- [x] 2.3 Ofrecer las paredes del entrante para puertas y ventanas, en la lista y sobre el plano; verificar en el navegador
- [x] 2.4 Indicar «en L» junto a las medidas en la lista de estancias; verificar en el navegador

## 3. Presentación

- [x] 3.1 Aplicar el estilo a la L y a los controles nuevos; verificar con capturas en escritorio y a 390 y 320 px
- [x] 3.2 Actualizar `README.md`; verificar que coincide con la app

## 4. Muros

- [x] 4.1 Reconocer los muros en `src/common-app/planos/muro.business.ts` y ajustar a ellos el entrante; verificar con `src/common-app/planos/muro.spec.ts`
- [x] 4.2 No cubrir muros ni pilares en el plano y completar los trabajos guardados; verificar en el navegador midiendo el color sobre la pared y el pilar
- [x] 4.3 Completar con los muros la parte que las cotas no cubren; verificar con `src/common-app/planos/muro.spec.ts` y en el navegador con el dormitorio 1 del plano acotado
- [x] 4.4 Deducir de los muros las estancias sin cotas propias; verificar con `src/common-app/planos/muro.spec.ts` y en el navegador con el distribuidor del plano acotado

## 5. Integración

- [x] 5.1 Recorrer con el plano acotado: el salón aparece en L sin cubrir el dormitorio 3, se ajusta, admite una puerta en el entrante y se conserva al recargar; verificar en el navegador
- [x] 5.2 Marcar en L una estancia de un plano sin cotas; verificar en el navegador
- [x] 5.3 Comprobar que lo anterior sigue igual; verificar con `npm test`, `npm run typecheck`, `npm run build`, `npm run specs` y los recorridos en el navegador

## Workflow follow-up

- Archivar primero `guardar-y-navegar` y después este cambio, cuando el usuario dé el visto bueno.
