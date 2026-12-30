# Proposal

## Why

El popup de las estancias y el modal de confirmación están hechos a mano, y son las piezas más delicadas: foco, teclado, ratón, dedo y colocación en la ventana. Las próximas fases traerán más controles de ese tipo. [Base UI](https://base-ui.com/) resuelve ese comportamiento sin imponer aspecto, así que la app conserva su identidad y su CSS.

## What Changes

- **Popup de las estancias y modal de confirmación** pasan a Base UI, con el mismo comportamiento. El modal conserva su aspecto; el popup pasa a fondo verde salvia y esquinas redondeadas, para no confundirse con la página.
- **Componentes reutilizables:** `Popup` y `Modal` genéricos en `common-app/components`. La confirmación y los datos de una estancia solo ponen su contenido, sin repetir foco, teclado ni colocación.
- **Los controles nuevos** que necesiten algo más que un elemento HTML (menús, pestañas, deslizadores, desplegables a medida) se harán con Base UI. La skill de buenas prácticas lo recogerá.
- **Se elimina** el código propio que deja de hacer falta.

Los botones, campos, casillas, opciones, desplegables y avisos se quedan como están: son elementos HTML normales y ya funcionan bien. No cambian las pantallas, los textos, los pasos ni lo guardado.

**Fuera de alcance:** rehacer los controles actuales y cambiar el diseño.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `identidad-visual`: los controles son coherentes en toda la app y mantienen la identidad visual.

## Impact

- Dependencia nueva: `@base-ui/react`, con licencia MIT y servida desde la propia app.
- `src/pods/estancias`: el popup, su apertura y su colocación.
- `src/common-app/components`: `Popup` y `Modal` nuevos, y la confirmación sobre `Modal`. `useConfirmar` no cambia para quien lo usa.
- `.claude/skills/buenas-practicas/SKILL.md`.
