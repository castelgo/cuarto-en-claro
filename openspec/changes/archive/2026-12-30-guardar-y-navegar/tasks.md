# Tasks

## 1. Guardado

- [x] 1.1 Crear `src/core/trabajo/guardado.api.ts` y `guardado.business.ts` para guardar, recuperar y borrar, con versión y comprobación de los datos; verificar con `src/core/trabajo/guardado.spec.ts` la validación y en el navegador el almacenamiento
- [x] 1.2 Guardar al cambiar y recuperar al abrir, en el mismo punto; verificar en el navegador recargando en cada fase, justo tras escribir y al abrir de nuevo
- [x] 1.3 Confirmar antes de sustituir un plano con cambios y conservar el anterior si falla la lectura; verificar en el navegador
- [x] 1.4 Avisar si no se puede guardar o recuperar; verificar en el navegador simulando ambos fallos

## 2. Navegación

- [x] 2.1 Llevar las tres fases al historial, incluidas las que ya no existen; verificar en el navegador con Atrás y Adelante
- [x] 2.2 Añadir la ruta y retirar el botón superior de la ficha; verificar en el navegador con ratón y teclado
- [x] 2.3 Ofrecer en el inicio continuar, elegir otro plano y borrar; verificar en el navegador

## 3. Presentación

- [x] 3.1 Aplicar el estilo a la ruta y al inicio y actualizar el texto de la ficha sobre la recarga; verificar con capturas en escritorio y a 390 y 320 px
- [x] 3.2 Actualizar `README.md`; verificar que coincide con la app

## 4. Integración

- [x] 4.1 Recorrer con el plano acotado: leer, medir, indicar, recargar, navegar, sustituir y borrar; verificar en el navegador
- [x] 4.2 Comprobar que lo anterior sigue igual; verificar con `npm test`, `npm run typecheck`, `npm run build`, `npm run specs` y los recorridos en el navegador

## Workflow follow-up

- Archivar el cambio cuando el usuario dé el visto bueno al resultado.
