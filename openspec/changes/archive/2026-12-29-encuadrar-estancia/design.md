# Design

## Context

Antes de marcar nada no se conoce la escala del plano, así que la ampliación era un 40 % fijo de la página.

## Goals / Non-Goals

**Goals:** que la estancia no quede cortada al abrir la ficha.

**Non-Goals:** detectar sus paredes.

## Decisions

- **Escala estimada con los rótulos.** Compara la zona que ocupan con la suma de superficies. En el plano real se aparta menos de un 10 % de la escala medida. Descarta las superficies disparatadas, que suelen ser errores de OCR. Solo sirve para encuadrar y para el tamaño inicial del rectángulo, nunca para las medidas. Si ya hay estancias marcadas, se usa su escala.
- **Margen hacia todos los lados,** porque el rótulo puede estar en un extremo de la estancia.
- **Plano completo ante la duda,** si la zona no cabe en la página o hay menos de tres rótulos.
- **Con la estancia ya marcada,** la vista se ciñe al rectángulo.

## Risks / Trade-offs

- [Las estancias grandes se ven menos ampliadas] → tras marcarlas, «Acercar» se ciñe al rectángulo.
