# Paleta lino, nogal y pistacho, y botones redondeados

## Why

La paleta actual, de verdes grisáceos, resulta apagada y no convence. Tras comparar ocho alternativas sobre el plano de prueba, se elige la de tonos de madera y tela, más cálida y cercana a la decoración de una casa.

## What Changes

- **Colores nuevos en toda la app:** nogal para textos, líneas y fondos oscuros; lino para los fondos claros; arena para los popups; verde pistacho para lo activo, en lugar del amarillo.
- **Avisos:** un rojo teja algo más intenso, para que destaquen sobre el lino.
- **Logo e icono** con los colores nuevos, sin cambiar el dibujo.
- **Botones con fondo** con las esquinas redondeadas en toda la app, a juego con los popups.
- **Modal de confirmación** con las mismas esquinas redondeadas que el popup.
- **Portada:** el velo del vídeo pasa a nogal. El vídeo es el mismo.

Salvo las esquinas de los botones y del modal, no cambian la tipografía, la disposición ni el comportamiento.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `identidad-visual`: colores de la paleta, del acento, del logo, del velo de la portada y de los popups, y esquinas de los botones y del modal.

## Impact

- `src/core/theme/theme.styles.css`: valores y nombres de las variables, y las hojas de estilo que las usan.
- `public/logo.svg` y `public/icono.svg`.
- Skill de buenas prácticas: descripción de las variables de color.
- Se aplica después de archivar `componentes-base-ui`, que introduce el popup con fondo propio.
