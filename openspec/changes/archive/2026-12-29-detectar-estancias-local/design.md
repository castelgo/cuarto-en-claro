# Design

## Context

Los planos de promotora suelen ser PDF vectoriales con los rótulos como texto. Se ha comprobado con un plano real: sus ocho estancias y superficies se extraen con su posición, y las interiores suman exactamente la superficie útil declarada.

## Goals / Non-Goals

**Goals:** cero tokens, cero envíos de datos y un resultado que el usuario pueda verificar.

**Non-Goals:** deducir el contorno o el ancho y largo de las estancias, y entender letra manuscrita.

## Decisions

- **Texto del PDF con `pdfjs-dist`.** Es exacto e inmediato. Frente a visión con IA, no tiene coste ni inventa cifras.
- **OCR local con `tesseract.js`** solo si no hay texto útil. Motor e idioma se sirven con la app, no desde una CDN.
- **Rótulos aislados.** Si la suma no cuadra tras leer la página, `src/reforzar.ts` separa las letras del dibujo por tamaño, engrosa los trazos y lee cada renglón por separado.
- **Reglas y no un modelo.** `src/estancias.ts` busca superficies, les asocia el rótulo cercano y descarta totales. Es una función pura con tests.
- **Plugins descartados.** Los de Claude funcionan dentro de Claude y consumen tokens. Los modelos libres como CubiCasa5k requieren Python y pesos, demasiado para leer texto que ya está en el archivo.
- **Sin servidor.** Todo ocurre en el navegador; Vite solo sirve la app.
- **Contexto para las siglas.** En texto de OCR, una cifra confundida con una letra solo se deduce si es la que falta en la serie; si no, se conserva el tipo sin número.
- **Interfaz mínima.** Fondo claro, una sola letra (Hanken Grotesk, servida con la app) y un único color de acento, el amarillo, para la luz y lo activo: la habitación de la portada, la estancia elegida, el número del plano bajo el ratón y el botón principal al pasar el ratón. Se descartó una versión con mosaicos por recargada.
- **Logo en SVG.** Retícula de 8 unidades: muros de 8, puerta de radio 28 apoyada en el muro. `public/logo.svg` es el símbolo, `public/icono.svg` la versión con fondo para la pestaña y `src/Logo.tsx` el componente.

## Risks / Trade-offs

- Rótulos girados o siglas desconocidas → la suma avisa de lo que falta y todo es editable.
- Un PDF escaneado con el plano en otra página que la primera no se lee → se puede subir solo esa página.
- Una terraza añadida a mano suma como interior → limitación conocida, pendiente de decidir.
- OCR impreciso con fotos o manuscritos → se pide revisión. Si no basta, más adelante se puede valorar IA solo para esos casos.
