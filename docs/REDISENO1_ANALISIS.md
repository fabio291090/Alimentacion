# Rediseño 1 — acabado premium

_Inicio: 1-dic-2026. Estado: Semana cerrada en prototipo
(`docs/prototipos/semana-acabado.html`, 1-dic-2026); faltan Compra, Platos
y Variedad. La app aún no se ha tocado._

## 1. Punto de partida

La app ya tiene buena parte del acabado de Contabilidapp: sombra suave en
claro, siluetas al cargar, pulsación (escala 0,97), barra de progreso en
Compra, hoja que sube, Atrás que no sale y `theme_color` tomate. Lo que le
falta, visto en el modo demo a 375 px (1-dic-2026):

- **Bloque «Hoy» demasiado pesado**: rojo plano y mucho texto blanco
  grande. En oscuro es un salmón chillón con letra marrón.
- **Etiquetas difíciles de leer**: en «Hoy» y en la lista son iconos
  sueltos y pequeños, sin nombre ni fondo. Cuesta saber qué es cada uno.
- **Nombres cortados** en la lista («Macarrones integrales con a…»).
- **Cabeceras que repiten la pestaña** («Semana», «Platos», «Compra»,
  «Variedad») con subtítulos que no dicen mucho («13 comidas y cenas»).
- **Compra parece un formulario**: casillas cuadradas y textos de origen
  largos y cortados.
- **Casi sin movimiento** que enseñe algo: las cifras de Variedad no
  cuentan y la hoja no rebota.

Nivel de movimiento: **como Contabilidapp** (Fabio, 1-dic-2026).

Orden de pantallas: Semana (la más usada, con las decisiones del sistema),
Compra, Platos, Variedad.

## 2. Decisiones del sistema

| Área | Decisión |
|---|---|
| Color principal | Sigue tomate #B4492F (oscuro #FFB4A0) |
| Bloque destacado | Suave: fondo `--principal-suave` (#F8E1DA / #3A2A25), letra `--texto`, sin brillo; etiqueta del bloque y momentos en `--principal` peso 600; iconos de momento en `--principal` |
| Etiquetas con sitio (Hoy, hojas) | Ficha con icono y nombre. Sobre el bloque suave: fondo `--superficie`, texto `--texto`, icono en el color de su grupo |
| Etiquetas en listas | Icono de 15 px en un círculo de 24 px con el fondo suave del grupo (`--leg-f`…) y el icono en su color; 4 px entre círculos |
| Nombres largos | Hasta dos líneas (`line-clamp: 2`, interlineado 1,3) en lugar de cortarlos en una |
| Cabecera | Antetítulo con la fecha («Jueves, 4 de diciembre», 12 px, peso 600, `--texto-suave`) encima del título; fuera el subtítulo de conteo |
| Carga | Siluetas con la forma de la pantalla: el bloque en `--principal-suave` con sus líneas dentro, y filas con círculo de momento, línea y círculo de etiqueta |
| Movimiento | Nivel Contabilidapp. Hoja con rebote (420 ms: sube, se pasa 6 px y vuelve); el número de orden salta al marcar (escala 0,6 → 1,15 → 1 en 320 ms); el bloque «Hoy» aparece una vez al abrir la app (opacidad 0 → 1, 8 px y escala 0,985 en 420 ms), no al cambiar de pestaña; `navigator.vibrate(10)` al pulsar «Hecho» |

## 3. Pantallas

### Semana

- **Cabecera**: «Jueves, 4 de diciembre» encima de «Semana». Desaparece
  «13 comidas y cenas».
- **Bloque «Hoy»**: suave (ver sistema). Dice solo «Hoy» (la fecha ya está
  arriba). Las etiquetas pasan de fila de iconos a fichas con nombre. Línea
  fina entre comida y cena (1 px, color del texto al 14 %, 14 px de aire).
- **Resto de la semana**: etiquetas en círculo; nombres en dos líneas; el día
  sigue encima de sus platos.
- **Elegir plato**: igual, con el rebote de la hoja, el salto del 1 y el 2 y
  la vibración en «Hecho».

## 4. Descartes

- Bloque «Hoy» hondo (degradado oscuro con brillo): Fabio prefiere el suave.
- Bloque «Hoy» lleno (actual): rojo plano demasiado pesado.
- Etiquetas como puntos con leyenda: obliga a mirar la leyenda.
- Día a la izquierda en columna: quita ancho a los nombres.
- Cabecera compacta: la fecha da más información.

## 5. Pendiente de prototipar

- Compra, Platos y Variedad, con lo decidido en Semana.

## 6. Ideas para más adelante

Ninguna todavía.
