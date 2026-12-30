# Diseño

## Context

Casi todos los colores salen de las variables de `theme.styles.css`. Los únicos fijados aparte son los del logo y el icono.

## Goals / Non-Goals

**Goals:** una imagen cálida y moderna, con el plano como protagonista y el contraste actual o mejor.

**Non-Goals:** modo oscuro, elegir paleta desde la app, cambiar tipografía o disposición.

## Decisions

| Uso | Variable actual | Variable nueva | Color |
|---|---|---|---|
| Textos, líneas y fondos oscuros | `--tinta` | `--tinta` | `#3f2a1d` nogal |
| Fondo de la página | `--cal` | `--cal` | `#f8f4ed` lino |
| Fondo suave | `--bruma` | `--bruma` | `#ece4d8` |
| Popups y líneas suaves | `--salvia` | `--arena` | `#e0d2be` arena |
| Borde de campos | `--borde` | `--borde` | `#8f7c6b` |
| Texto secundario | `--musgo` | `--corteza` | `#69533f` |
| Activo | `--luz` | `--luz` | `#c5d86d` pistacho |
| Avisos | `--aviso`, `--aviso-fondo` | iguales | `#8f2416` sobre `#f7d9cf` |

**Lino más claro que en la primera prueba** (`#f8f4ed` en vez de `#f1ebe1`), para que el plano conserve contraste y el conjunto no resulte anticuado.

**Se renombran `--salvia` y `--musgo`,** porque nombran colores que dejan de existir. El resto de nombres sigue valiendo.

**Botones con radio de `0.5rem`,** en la clase común `.boton`, algo menor que el de los popups (`0.875rem`) para que encajen dentro. Los nombres del plano siguen rectos: son rótulos sobre el dibujo y así no se confunden con los botones de acción. Los enlaces subrayados no tienen caja y no cambian.

**Contraste calculado:** texto sobre lino 12,3:1; secundario 6,6:1; texto sobre popup 9,1:1; texto sobre pistacho 8,6:1; avisos 6,5:1; bordes de campos 3,6:1.

## Risks / Trade-offs

- [El pistacho evoca menos la luz que el amarillo] → la idea del logo queda en su forma, la puerta abierta.
- [Un verde para lo activo puede leerse como «correcto»] → los mensajes de éxito siguen en texto secundario, sin verde.
- [El beige puede resultar anticuado] → fondos lisos, lino muy claro, sin texturas ni letra con remates.
