## ADDED Requirements

### Requirement: Rótulos de otros planos
El sistema SHALL leer una sola vez los textos repetidos en el mismo sitio, SHALL unir los rótulos de varias líneas y MUST NOT mezclar con ellos las cotas cercanas. SHALL mostrar el nombre que da el plano, con mayúscula solo al principio, y traducir únicamente siglas, abreviaturas y otros idiomas.

#### Scenario: Nombre en dos líneas
- **WHEN** el plano rotula «DORMITORIO», debajo «PRINCIPAL» y debajo «11,47 m²»
- **THEN** aparece «Dormitorio principal» con 11,47 m²

#### Scenario: Letras con contorno
- **WHEN** el PDF escribe cada rótulo dos veces en el mismo sitio
- **THEN** cada estancia aparece una vez y con su nombre correcto

#### Scenario: Cota junto al rótulo
- **WHEN** la cota «3,70» queda pegada a «SALÓN-COMEDOR»
- **THEN** la estancia se llama «Salón-comedor» y conserva los m² de su rótulo

#### Scenario: Medidas en el rótulo
- **WHEN** el plano rotula «TERRAZA» y debajo «5,20 × 1,40 m · 7,28 m²»
- **THEN** aparece «Terraza», exterior, con 7,28 m²

#### Scenario: Armario
- **WHEN** el plano rotula «ARM. 1,62 m²»
- **THEN** aparece «Armario» con 1,62 m² y se suma a la superficie interior

### Requirement: Estancias numeradas
Cuando el dibujo identifica las estancias con un número y el cuadro de superficies da el nombre de cada uno, el sistema SHALL usar ese nombre y señalar la estancia donde está su número.

#### Scenario: Número y cuadro
- **WHEN** el dibujo tiene «03» sobre «12,16 m²» y el cuadro dice «03 Cocina, 12,16 m²»
- **THEN** aparece «Cocina» con 12,16 m² en ese sitio del plano

#### Scenario: Número que no está en el cuadro
- **WHEN** un número del dibujo no coincide con ninguna fila del cuadro
- **THEN** no da nombre a ninguna estancia
