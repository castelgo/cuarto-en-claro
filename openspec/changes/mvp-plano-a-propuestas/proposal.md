# Proposal

> **Aparcado.** La lectura del plano se ha separado en la spec `lectura-plano` y se hace sin IA. Antes de retomar este cambio hay que actualizar sus artefactos. El código está en `aparcado/propuestas/`.

## Why

Quien compra una vivienda sobre plano recibe un dibujo acotado, pero no sabe qué cabe en cada estancia ni cómo decorarla. Queremos que, a partir de ese plano (o de uno hecho a mano), un agente experto en interiorismo proponga diseños que de verdad quepan.

## What Changes

- Partir de las estancias detectadas por `lectura-plano`, a las que faltan ancho, largo, puertas y ventanas.
- Pedir para una estancia tres propuestas distintas: muebles, luces, textiles, plantas, decoración, paleta y presupuesto orientativo.
- Ver cada propuesta dibujada a escala en planta, con avisos si algo no cabe.
- Pedir cambios a una propuesta en lenguaje natural.
- Modo demo con datos de ejemplo para probar la web sin credenciales.

Fuera de alcance: publicación en internet, cuentas de usuario, imágenes fotorrealistas, 3D, enlaces a tiendas y estancias no rectangulares con su contorno exacto.

## Capabilities

### New Capabilities

- `propuestas-diseno`: generación y ajuste de propuestas de interiorismo por estancia.
- `vista-distribucion`: dibujo a escala de la propuesta y comprobación de que los muebles caben.

### Modified Capabilities

Ninguna.

## Impact

Proyecto nuevo. Requiere Node.js y, fuera del modo demo, credenciales de la API de Claude (uso de pago). Las medidas y preferencias se enviarían a la API de Anthropic; el plano, no.
