# Spec Delta

## Purpose

Permite comprobar de un vistazo si una propuesta cabe en la estancia, dibujándola a escala y avisando de los problemas de espacio detectados.

## ADDED Requirements

### Requirement: Planta a escala
El sistema SHALL dibujar la estancia con sus puertas, ventanas y elementos en su posición, todos a la misma escala.

#### Scenario: Ver una propuesta
- **WHEN** el usuario abre una propuesta
- **THEN** ve la planta con cada elemento numerado igual que en la lista

### Requirement: Comprobación de espacio
El sistema SHALL comprobar, sin depender del criterio de la IA, que ningún elemento se sale de la estancia, que los muebles de suelo no se solapan y que las puertas quedan despejadas.

#### Scenario: Mueble fuera de la estancia
- **WHEN** un sofá de 240 cm se coloca en una estancia de 200 cm de ancho
- **THEN** se detecta que se sale de la estancia

#### Scenario: Puerta bloqueada
- **WHEN** un mueble ocupa el espacio de paso de una puerta
- **THEN** se detecta que la puerta no queda despejada

#### Scenario: Elementos compatibles
- **WHEN** una mesa está sobre una alfombra, o una silla queda parcialmente bajo la mesa
- **THEN** no se considera un problema

### Requirement: Corrección y aviso
El sistema SHALL pedir al agente una corrección cuando detecte problemas y MUST mostrar los que persistan.

#### Scenario: Problema que persiste
- **WHEN** tras la corrección un mueble sigue bloqueando una puerta
- **THEN** la propuesta se muestra con un aviso que nombra el mueble y la puerta
