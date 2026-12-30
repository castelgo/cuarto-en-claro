## MODIFIED Requirements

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
