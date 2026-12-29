# Tasks

> Aparcado: hay una primera implementación en `aparcado/propuestas/`, pendiente de reintegrar.

## 1. Base

- [ ] 1.1 Configurar proyecto y OpenSpec; verificar con `npm run typecheck` y `npm run specs`
- [ ] 1.2 Documentar arranque, credenciales y privacidad en `README.md`; verificar que `npm run dev` arranca

## 2. Espacio

- [ ] 2.1 Definir los esquemas compartidos; verificar que los datos de demo los cumplen
- [ ] 2.2 Comprobar límites, solapes, puertas y huecos; verificar con `tests/geometry.test.ts`

## 3. Agente

- [ ] 3.1 Implementar lectura, propuestas, ajuste y corrección única; verificar con cliente simulado en `tests/agente.test.ts`
- [ ] 3.2 Exponer la API local con modo demo y errores en español; verificar con `tests/app.test.ts`

## 4. Interfaz

- [ ] 4.1 Subida, selección y corrección de estancias; verificar en el navegador
- [ ] 4.2 Propuestas, planta a escala, avisos y ajuste conversado; verificar en el navegador

## 5. Integración

- [ ] 5.1 Recorrer el flujo completo en modo demo en el navegador
- [ ] 5.2 Recorrer el flujo con un plano real y credenciales de la API, y revisar la calidad de medidas y propuestas

## Workflow follow-up

- Archivar el cambio tras completar 5.2 para que las specs pasen a `openspec/specs/`.
