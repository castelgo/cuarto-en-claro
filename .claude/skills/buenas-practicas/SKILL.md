---
name: buenas-practicas
description: Buenas prácticas de código de Cuarto en Claro. Úsala siempre antes de crear, mover, dividir o modificar código en src/ (componentes, hooks, lógica, estilos o pruebas), también al implementar un cambio de OpenSpec, y al revisar código.
---

# Buenas prácticas de Cuarto en Claro

Cada sección es un tema. Para ampliar la skill, añade una sección nueva o una regla a la que corresponda.

## Estructura

Sigue la [guía de Lemoncode](https://github.com/Lemoncode/lemon-front-estructura/blob/main/guia/guia-lemon-front.md), con las excepciones acordadas que se indican abajo.

| Carpeta | Qué va dentro | Puede importar de |
|---|---|---|
| `src/app.tsx` | Proveedores y elección de pantalla | todas |
| `src/pods/<pantalla>/` | Una pantalla, con sus piezas en `components/` | `core`, `common-app` |
| `src/layout/` | Armazones: cabecera, ruta, portada | `core`, `common-app` |
| `src/core/` | Lo transversal con estado: `router`, `trabajo`, `confirmacion`, `theme` | `common-app` |
| `src/common-app/` | El dominio (`estancias`, `encargos`, `medidas`, `planos`) y componentes que usan varias pantallas | solo `common-app`, sin ciclos |

- Un pod no importa de otro. Si dos necesitan lo mismo, súbelo a `common-app`.
- Lo nuevo nace en el pod que lo usa y solo sube cuando lo necesita alguien más.
- Entre carpetas se importa con `@/` y a través de su `index.ts`. Dentro de la misma carpeta, con ruta relativa. Los `.css` se importan directamente.
- El `index.ts` exporta solo lo que se usa desde fuera.

Excepciones a la guía:

- No hay `scenes/`: `app.tsx` elige la pantalla. Créala si aparecen más rutas o combinaciones de layout y pods.
- No hay `common/`: créala cuando haya código genérico, ajeno al dominio, que compartir.
- Un `.container` solo se crea si aporta algo (foco, navegación, adaptar datos). Si solo pasaría props, el componente usa los hooks directamente, como en `pods/portada`.

## Nombres

- Carpetas y archivos en minúsculas y con guiones: `dominio.tipo.ts`, en singular.
- Tipos: `.model.ts` (tipos y constantes del dominio), `.vm.ts` (tipos propios de una pantalla), `.business.ts` (lógica sin React), `.api.ts` (almacenamiento o red), `.hook.ts`, `.context.tsx`, `.layout.tsx`, `.container.tsx`, `.component.tsx`, `.styles.css`, `.spec.ts`.
- Código y textos en español. Los identificadores van sin tildes ni eñes (`anadirHueco`).
- Las funciones locales que atienden eventos se llaman `handleX` y las props que los comunican, `onX`.

## Componentes y lógica

- Los cálculos y las reglas van en `.business.ts`, como funciones puras y sin React.
- Un `.component` pinta y avisa por props; el estado compartido se lee con `useTrabajo` y `useRouter`.
- Si un archivo mezcla responsabilidades, divídelo por responsabilidad, no por número de líneas.

## Interacción

- No se usan `alert`, `confirm` ni `prompt`. Para confirmar, `useConfirmar` de `@/core/confirmacion`, con un botón que nombre la acción.
- Solo se pide confirmación si se va a perder algo que no se puede recuperar.

## Controles

- Si basta un elemento HTML (`button`, `input`, `select`, casillas), se usa ese, con las clases de la app.
- Lo que flota o tiene un comportamiento complejo (menús, pestañas, deslizadores) se hace con [Base UI](https://base-ui.com/), que no trae estilos.
- Antes de crear uno, mira si ya existe en `common-app/components`: `Popup` (junto a un elemento, sin bloquear), `Modal` (bloquea la página) y `Confirmacion` (a través de `useConfirmar`).
- Base UI solo se importa en los componentes genéricos de `common-app/components`. Los pods usan esos componentes y ponen el contenido.

## Estilos

- Cada componente importa su `.styles.css`. En `core/theme` solo van las variables, los estilos base y las clases que usa toda la app (`.boton`, `.aviso`).
- Los colores y los tamaños de letra salen siempre de las variables de `core/theme/theme.styles.css`:
  - `--tinta` (nogal): textos, líneas principales y fondo de la portada. `--corteza`: texto secundario.
  - `--cal` (lino): fondo claro y texto sobre `--tinta`. `--bruma`: fondo suave al pasar el ratón.
  - `--borde`: borde de campos y casillas. `--arena`: fondo de los popups, líneas suaves y texto secundario sobre `--tinta`.
  - `--luz` (pistacho): solo lo activo y la luz. Sobre fondo claro va siempre con texto o borde `--tinta`.
  - `--texto-s`, `--texto-m` y `--texto-l`; los títulos tienen su propio tamaño fluido.
- Se separa con líneas y espacio: esquinas rectas salvo en popups, modales, botones con fondo y nombres del plano, sin sombras ni tarjetas. Solo lo que flota (popups y modales) lleva fondo y borde propios. Los círculos son solo para puntos de ajuste y opciones excluyentes.
- Un nombre sobre el plano que se pulsa es un `button.etiqueta` con su flecha y relieve de tecla, el único relieve de la app, y se destaca al señalarlo; si no lleva a ningún sitio, es un `span.etiqueta`.
- Una acción principal lleva `.boton`; las secundarias, `.boton claro` o `.enlace` (texto subrayado).
- Contraste mínimo: 4,5:1 en textos y 3:1 en controles y foco. Un fondo oscuro cambia `--foco` a `--luz`.
- Toda animación respeta «reducir movimiento», y su estado sin animar es el final. Si dura más de 5 segundos, se puede pausar.
- Las reglas `@media` van al final de su archivo, para que ganen a las anteriores.

## Pruebas y cierre

- La lógica nueva o corregida lleva su prueba en un `.spec.ts` junto al código.
- Todo cambio de comportamiento o de aspecto se refleja en las specs de OpenSpec en el mismo trabajo.
- Antes de dar algo por terminado: `npm run typecheck`, `npm test`, `npm run specs` y `npm run build`. Si cambia la interfaz, compruébala también en el navegador.
- Si cambia la estructura, actualiza esta skill y el apartado «Estructura del código» de `README.md`.
