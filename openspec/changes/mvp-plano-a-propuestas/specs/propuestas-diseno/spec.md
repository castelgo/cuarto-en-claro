# Spec Delta

## Purpose

Ofrece al usuario ideas de interiorismo concretas y distintas entre sí para la estancia elegida, y le permite ajustarlas conversando con el agente.

## ADDED Requirements

### Requirement: Tres propuestas por estancia
El sistema SHALL generar, para la estancia elegida, tres propuestas con estilos y distribuciones diferentes.

#### Scenario: Propuestas para el salón
- **WHEN** el usuario elige el salón y pide propuestas
- **THEN** recibe tres propuestas de estilos distintos para ese salón

### Requirement: Contenido de una propuesta
Cada propuesta SHALL incluir concepto, paleta de colores y una lista de elementos con medidas, material, motivo y rango de precio, que cubra mobiliario, iluminación, textiles, plantas y decoración.

#### Scenario: Detalle de la propuesta
- **WHEN** el usuario abre una propuesta
- **THEN** ve su concepto, su paleta, sus elementos por categoría y consejos de aplicación

#### Scenario: Presupuesto
- **WHEN** se muestra una propuesta
- **THEN** su total es la suma de los rangos de sus elementos y se identifica como orientativo

### Requirement: Preferencias del usuario
El sistema SHALL tener en cuenta un texto opcional con gustos, necesidades y presupuesto.

#### Scenario: Con preferencias
- **WHEN** el usuario indica que tiene dos gatos y un presupuesto de 3000 €
- **THEN** esas preferencias forman parte del encargo que recibe el agente

### Requirement: Ajuste conversado
El sistema SHALL permitir pedir cambios sobre una propuesta en lenguaje natural, sin alterar las demás.

#### Scenario: Cambio de un mueble
- **WHEN** el usuario pide "cambia el sofá por uno más pequeño" en la segunda propuesta
- **THEN** la segunda propuesta se actualiza y las otras dos permanecen iguales

### Requirement: Modo demo
Sin credenciales, o si así se configura, el sistema SHALL funcionar con datos de ejemplo y MUST indicar de forma visible que no se ha analizado el plano del usuario.

#### Scenario: Arranque sin credenciales
- **WHEN** se inicia la web sin credenciales de la API
- **THEN** un aviso permanente indica el modo demo y cómo activar el agente

#### Scenario: Plano propio en modo demo
- **WHEN** el usuario quiere usar su propio plano en modo demo
- **THEN** la web no permite subirlo, explica qué falta para analizarlo y ofrece una vivienda de ejemplo identificada como tal

### Requirement: Errores comprensibles
El sistema SHALL explicar en español los fallos del servicio de IA y MUST conservar el trabajo del usuario para poder reintentar.

#### Scenario: Fallo al generar
- **WHEN** el servicio de IA falla durante la generación
- **THEN** se muestra el motivo y se mantienen las estancias, preferencias y propuestas anteriores

### Requirement: Credenciales protegidas
El sistema MUST mantener las credenciales de la API fuera del navegador y SHALL atender solo conexiones del propio equipo.

#### Scenario: Consulta del estado
- **WHEN** el navegador consulta el estado de la aplicación
- **THEN** solo recibe el modo de funcionamiento, sin credenciales
