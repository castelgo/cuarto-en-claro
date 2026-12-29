# Proposal

## Why

Conocemos los m² de cada estancia, pero no su ancho ni su largo, y de eso depende qué muebles caben. Hace falta antes de poder dibujarla en 3D, y se puede deducir del propio plano sin cotas ni IA.

## What Changes

- Marcar la estancia con un rectángulo sobre el plano y calcular su ancho y su largo a partir de sus m².
- Tratar aparte las estancias con forma de L o con entrantes, con la escala que dan las demás.
- Avisar si una estancia no encaja con la escala del resto.
- Escribir o corregir las medidas a mano.
- Señalar puertas y ventanas en las paredes, con su ancho.

Fuera de alcance: detectar paredes, puertas o ventanas automáticamente, leer cotas, alturas, el contorno exacto de estancias irregulares, la vista 3D y guardar datos al recargar la página.

## Capabilities

### New Capabilities

- `medidas-estancia`: ancho y largo de cada estancia, y posición de sus puertas y ventanas.

### Modified Capabilities

- `identidad-visual`: el amarillo señala también la estancia marcada sobre el plano.

## Impact

- Interfaz: la ficha (`src/Ficha.tsx`), la lista (`src/App.tsx`) y `src/styles.css`.
- Sin dependencias nuevas, sin servidor y sin coste por uso.
- Las medidas servirán de base a la futura vista 3D.
