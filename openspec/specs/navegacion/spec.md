# navegacion Specification

## Purpose

Permite al usuario saber en qué fase está y moverse entre ellas, desde la elección del plano hasta cada estancia, sin perder nada.

## Requirements

### Requirement: Ruta de navegación
El sistema SHALL mostrar, cuando hay un plano leído, la ruta «Inicio», «Estancias» y el nombre de la estancia abierta, con acceso directo a las fases anteriores.

#### Scenario: En la página de estancias
- **WHEN** el usuario ve el plano con sus estancias
- **THEN** la ruta muestra «Inicio» como enlace y «Estancias» como fase actual

#### Scenario: En una ficha
- **WHEN** el usuario abre la ficha de «Dormitorio 1»
- **THEN** la ruta muestra «Inicio» y «Estancias» como enlaces y «Dormitorio 1» como fase actual

#### Scenario: Ir a una fase anterior
- **WHEN** el usuario pulsa una fase anterior
- **THEN** va a ella y conserva todo lo que ha hecho

#### Scenario: Nombre largo en móvil
- **WHEN** la ruta no cabe en el ancho de la pantalla
- **THEN** el nombre de la estancia se recorta con puntos suspensivos y las fases anteriores siguen a la vista

### Requirement: Inicio con un plano guardado
El sistema SHALL permitir, desde el inicio, continuar con el plano guardado o elegir otro.

#### Scenario: Continuar
- **WHEN** el usuario vuelve al inicio con un plano guardado y pulsa «Continuar con tu plano»
- **THEN** ve su plano con las estancias

#### Scenario: Primera visita
- **WHEN** no hay ningún plano guardado
- **THEN** el inicio solo ofrece elegir un plano

### Requirement: Historial del navegador
El sistema SHALL recorrer las fases visitadas con los botones Atrás y Adelante del navegador.

#### Scenario: Atrás
- **WHEN** el usuario abre una ficha y pulsa Atrás dos veces
- **THEN** pasa a la página de estancias y después al inicio, sin salir de la app

#### Scenario: Fase que ya no existe
- **WHEN** Atrás o Adelante llevan a la ficha de una estancia quitada o de un plano sustituido
- **THEN** se muestra la página de estancias actual

### Requirement: Navegación accesible
La ruta SHALL poder usarse con teclado y lector de pantalla, e indicar cuál es la fase actual sin depender solo del color.

#### Scenario: Lector de pantalla
- **WHEN** un lector de pantalla recorre la ruta
- **THEN** la anuncia como navegación e identifica la fase actual
