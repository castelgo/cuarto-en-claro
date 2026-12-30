# Design

## Context

El popup se apoya en `popup.hook.ts` (abrir, cerrar, foco) y en `situar` (colocación). El modal usa el `<dialog>` del navegador. Los dos funcionan y tienen recorridos de prueba en el navegador.

## Goals / Non-Goals

**Goals:** dejar de mantener a mano lo más delicado y fijar una base para los controles que vengan.

**Non-Goals:** que se note un cambio, o migrar lo que ya es HTML sencillo.

## Decisions

**Base UI, frente a otras.** La app ya tiene identidad y CSS propios.
- MUI y Mantine traen aspecto propio, que habría que deshacer.
- React Aria es muy buena, pero pide montar más piezas por control.
- Radix ofrece menos controles de formulario.
- gluestack está pensada para React Native.

**Popup con `Popover`, no modal y controlado por la app.** El clic en el nombre abre el diseño, no el popup, así que la app sigue decidiendo cuándo se abre: al señalar, con el foco o con el dedo. Base UI se encarga de colocarlo, del foco, de Escape y de pulsar fuera. Se conservan las esperas actuales y que no se cierre mientras se escribe.

**Componentes genéricos.** `Popup` y `Modal` envuelven Base UI en `common-app/components` y son los únicos que lo importan. Se muestran mientras están montados y avisan al cerrarse; quien los usa decide cuándo. `Confirmacion` es un `Modal` con dos botones, y el popup de una estancia, un `Popup` con su formulario.

**Modal con `Dialog`.** `AlertDialog` no permite cerrar al pulsar fuera, que aquí cancela. Se usa `Dialog` para todo y la opción `urgente` lo anuncia como alerta a los lectores de pantalla. En la confirmación, el foco empieza en «Cancelar».

**El popup se inserta junto a su ancla,** no al final de la página, para que el tabulador pase de la etiqueta a sus campos.

**Estilos.** Las hojas `.styles.css` actuales siguen valiendo: se aplican con `className`. Los estados se leen de los atributos `data-*` de Base UI.

**`separar` se queda.** Reparte los nombres sobre el plano, algo que ninguna biblioteca hace.

## Risks / Trade-offs

- [El popup no admite alguna regla actual, como no cerrarse al escribir] → se prueba lo primero; si obliga a tanto código como ahora, se deja el actual y se consulta.
- [Más peso] → se mide antes y después, y se importa solo lo usado.
- [Dos maneras de hacer controles] → la skill dice cuándo usar cada una: HTML si basta, Base UI si no.
