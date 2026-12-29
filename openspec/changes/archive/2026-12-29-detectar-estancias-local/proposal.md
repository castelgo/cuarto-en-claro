# Proposal

## Why

El primer paso útil es saber qué estancias tiene la vivienda y cuánto mide cada una. Los planos de promotora ya traen esos datos como texto, así que se pueden leer sin IA, sin coste y sin enviar el plano a nadie.

## What Changes

- Elegir un PDF o una imagen con el plano.
- Detectar las estancias con su nombre y superficie, y señalarlas sobre el plano.
- Contrastar la suma con la superficie útil declarada.
- Corregir, añadir o quitar estancias a mano.
- Leer también fotos, PDF escaneados y planos de CAD con letras dibujadas, con aviso para revisarlos.
- Dar a la app una imagen moderna y minimalista, con logo propio.
- Todo el proceso ocurre en el navegador, sin IA generativa ni credenciales.

Fuera de alcance: ancho y largo de cada estancia, contornos, puertas y ventanas, propuestas de diseño y lectura fiable de texto manuscrito.

## Capabilities

### New Capabilities

- `lectura-plano`: elección del plano, detección local de estancias y corrección por el usuario.
- `identidad-visual`: estilo de la interfaz, color de acento y logo.

### Modified Capabilities

Ninguna.

## Impact

La app pasa a ser solo de navegador. El código de propuestas se aparta en `aparcado/propuestas/`. Se añaden un lector de PDF y un OCR locales.
