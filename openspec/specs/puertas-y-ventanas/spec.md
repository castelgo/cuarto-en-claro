# puertas-y-ventanas Specification

## Purpose

Saber dónde están las puertas y ventanas de cada estancia a partir del dibujo del plano, para tenerlas en cuenta en su diseño.

## Requirements

### Requirement: Detección en el dibujo
El sistema SHALL encontrar las puertas y ventanas en los huecos de los muros reconocidos, sin IA ni envío de datos. SHALL considerar ventana el hueco que varias líneas cruzan de lado a lado, y puerta el de ancho de paso que no cruza ninguna.

#### Scenario: Plano acotado
- **WHEN** se lee el plano acotado de prueba
- **THEN** se encuentran sus cinco ventanas y sus siete puertas, incluidas la de entrada y las dos correderas

#### Scenario: Plano sin cotas
- **WHEN** se lee el plano comercial de la misma vivienda, con muros grises y sin cotas
- **THEN** se encuentran las mismas puertas y ventanas

#### Scenario: Puerta corredera
- **WHEN** la hoja de una corredera ocupa parte del hueco del muro
- **THEN** el ancho de la puerta es solo el del paso libre

#### Scenario: Espacio que no es una puerta
- **WHEN** dos muros alineados están separados por el interior de una estancia, o pertenecen al logo o al mapa de situación
- **THEN** no se señala ninguna puerta ni ventana

#### Scenario: Superficies mal leídas
- **WHEN** el plano no tiene cotas y alguna superficie leída es errónea, de modo que la escala estimada no es buena
- **THEN** se siguen reconociendo las puertas por su arco

#### Scenario: Muros que no se reconocen
- **WHEN** los muros están dibujados solo con líneas
- **THEN** no se señala ninguna y todo lo demás funciona igual

#### Scenario: Otras viviendas
- **WHEN** se leen los planos de prueba de uno, dos y tres dormitorios
- **THEN** se encuentran sus 9, 13 y 15 puertas y ventanas, con anchos a menos de 5 cm de los que indica cada plano, y el armario no cuenta como puerta

### Requirement: Sentido de apertura
El sistema SHALL reconocer en qué extremo tiene las bisagras cada puerta abatible y hacia qué lado abre, a partir del arco dibujado. SHALL distinguir las correderas. Si no puede saberlo, MUST NOT inventarlo.

#### Scenario: Puertas abatibles
- **WHEN** se lee el plano acotado de prueba
- **THEN** las puertas de los tres dormitorios abren hacia dentro de su dormitorio, la del baño 2 hacia el baño y la de entrada hacia el distribuidor, cada una con las bisagras en el extremo dibujado

#### Scenario: Puertas correderas
- **WHEN** el plano muestra la hoja de una puerta a lo largo del muro y ningún arco
- **THEN** se señala como corredera, sin lado de apertura

#### Scenario: Puerta sin hoja dibujada
- **WHEN** el hueco de una puerta no tiene arco ni hoja
- **THEN** se muestra como puerta, sin indicar cómo abre

### Requirement: Puertas y ventanas en la ficha
La ficha SHALL mostrar sobre el plano las puertas y ventanas de la estancia marcada, con un símbolo y un color distintos para cada tipo: azul las ventanas y teja las puertas. Una leyenda junto al dibujo SHALL explicarlos. El de una puerta abatible SHALL mostrar su hoja y su arco en el sentido en que abre. Los símbolos MUST NOT tapar los puntos de ajuste ni las herramientas.

#### Scenario: Dormitorio con baño
- **WHEN** el usuario abre «Dormitorio 1» en el plano acotado
- **THEN** ve su ventana, la puerta de entrada y la del baño 2

#### Scenario: Estancia sin marcar
- **WHEN** no se conoce la zona de la estancia en el plano
- **THEN** no se muestra ninguna hasta que el usuario la marque

#### Scenario: Ajustar la forma
- **WHEN** el usuario ajusta la estancia en el plano
- **THEN** los símbolos no se mueven de su muro ni se pueden pulsar hasta que termine

#### Scenario: Leyenda
- **WHEN** la estancia tiene puertas y ventanas
- **THEN** debajo del dibujo se ve el símbolo de cada tipo, con su color y su nombre, sin tapar el plano

#### Scenario: Leyenda de lo que hay
- **WHEN** la estancia solo tiene puertas, o no tiene ni puertas ni ventanas
- **THEN** la leyenda nombra solo las puertas, o no aparece

#### Scenario: Sin distinguir colores
- **WHEN** el usuario no distingue el azul del teja
- **THEN** reconoce cada tipo por su símbolo, que es el mismo en el plano y en la leyenda

### Requirement: Corrección de puertas y ventanas
El usuario SHALL poder pulsar una puerta o ventana, con el ratón, el dedo o el teclado, para ver su tipo y su ancho aproximado, cambiar el tipo, cambiar cómo abre una puerta o quitarla.

#### Scenario: Cambiar el tipo
- **WHEN** el usuario pulsa una ventana e indica que es una puerta
- **THEN** su símbolo cambia al momento

#### Scenario: Cambiar cómo abre
- **WHEN** el usuario elige otro sentido de apertura para una puerta
- **THEN** su hoja y su arco se dibujan así en las dos estancias que une

#### Scenario: Quitar una equivocada
- **WHEN** el usuario quita una puerta que no existe
- **THEN** desaparece de esta estancia y de la que está al otro lado

#### Scenario: Recuperar una quitada
- **WHEN** el usuario ha quitado una puerta o ventana de la estancia
- **THEN** la ficha lo indica bajo el plano y permite recuperarla

#### Scenario: Conservar lo corregido
- **WHEN** el usuario recarga la página, o el plano se vuelve a analizar en una versión posterior
- **THEN** se mantienen los tipos y sentidos cambiados y las quitadas

#### Scenario: Plano guardado antes
- **WHEN** el usuario abre un trabajo guardado sin este análisis
- **THEN** se buscan en la imagen guardada, sin cambiar sus medidas ni lo escrito para el diseño
