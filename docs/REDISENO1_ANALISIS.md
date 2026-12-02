# Rediseño 1 — acabado premium

_Inicio: 1-dic-2026. Estado: las cuatro pantallas cerradas en prototipo
(`docs/prototipos/semana-acabado.html`, `compra-acabado.html`,
`platos-acabado.html` y `variedad-acabado.html`, 1-dic-2026). Hoja de ruta
confirmada; las cinco fases hechas en código el 1-dic-2026 (commits
b99bb9c a a576569), sin publicar._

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
| Cabecera | En todas las pestañas, un antetítulo con contenido encima del título (12 px, peso 600, `--texto-suave`); en Semana, la fecha («Jueves, 4 de diciembre», 12 px, peso 600, `--texto-suave`) encima del título; fuera el subtítulo de conteo |
| Carga | Siluetas con la forma de la pantalla: el bloque en `--principal-suave` con sus líneas dentro, y filas con círculo de momento, línea y círculo de etiqueta |
| Casillas | Redondas: círculo de 24 px con borde de 2 px en `--texto-suave` al 70 %; marcada, relleno `--principal` con ✓ de 16 px en `--sobre-principal` |
| Cifras protagonistas | Manrope 34 px, peso 700, interlineado 1, cifras tabulares; cuentan de 0 a su valor en 700 ms (salida cúbica) al abrir la pantalla |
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

### Compra

- **Cabecera**: antetítulo «Para esta semana» encima de «Compra», con
  «Nueva compra» a la derecha. Desaparece «De la semana actual».
- **Cuánto llevas**: bloque suave (como «Hoy», radio 20 px, relleno
  16 × 18 px) con la cifra grande que cuenta, «de 18 en el carro», el % en
  `--principal` peso 600 a la derecha, barra de 6 px que crece (fondo negro
  al 7 %, blanco al 8 % en oscuro) y «Faltan 14». Con todo cogido: círculo
  de 40 px tomate con ✓ y «Todo en el carro» (Manrope 19 px).
- **Casillas redondas** (ver sistema).
- **Origen**: «Tortilla de calabacín y 2 más» en lugar de «3 platos: …».
  Lo añadido a mano sigue con su ficha.
- **Al marcar**: el ✓ salta, la fila se aparta 16 px a la derecha
  fundiéndose (260 ms) y pasa a «En el carro»; `navigator.vibrate(10)`.
- **Cargando**: silueta del bloque y filas con la casilla redonda.
- Secciones sin icono.

### Platos

- **Cabecera**: antetítulo «15 en el recetario» encima de «Platos».
- **Comidas y cenas**: segmentado en pastilla arriba («Comidas · 10 |
  Cenas · 7», debajo de los filtros) y una sola lista; desaparecen los
  títulos «Comidas · 10» y «Cenas · 7». Los platos de «las dos» salen en
  las dos. Con búsqueda o filtro, el segmentado sigue mandando.
- **Filas**: etiquetas en círculo y nombre en dos líneas (sistema).
- **Editar plato**: las etiquetas elegidas llevan ✓ (16 px) al final y
  saltan al tocarlas; `navigator.vibrate(10)` al guardar.
- **Cargando**: silueta del buscador, de los filtros y filas con círculos.

### Variedad

- **Cabecera**: antetítulo «Esta semana» encima de «Variedad». Desaparecen
  «De la semana actual» y el título de sección «Esta semana».
- **Verduras, protagonista**: bloque suave arriba con «Verduras» (icono
  `eco`, 13 px, peso 600, `--principal`), la cifra grande que cuenta y
  «distintas esta semana», y dentro las fichas con los nombres (fondo
  `--superficie`; en oscuro, blanco al 7 %). Desaparece la sección
  «Verduras de la semana».
- **«Cuántas veces esta semana»**: una tarjeta con una fila por grupo de
  etiqueta (Fabio, 1-dic-2026: quiere legumbre, verdura, proteína, cereales
  y pescado): Legumbre, Pescado, Huevo, Carne, Verdura y Cereales. Cada
  fila: círculo de 32 px con el icono del grupo sobre su fondo suave,
  nombre (peso 500), veces a la derecha (Manrope 20 px, peso 700, cuenta)
  con «vez/veces» debajo, y 7 puntos de 10 px (L M X J V S D, letra de
  10 px debajo) rellenos del color del grupo los días que aparece; cada
  punto entra con escala desde 0 (320 ms, escalonados 40 ms). Un cero se
  queda con los puntos vacíos y la cifra en `--texto-suave`.
  Se cuenta cada comida o cena que tiene alguna etiqueta del grupo (dos
  platos del mismo grupo en una comida cuentan una vez). Sustituye a
  legumbre, pescado azul e integral.
- **De temporada**: una tarjeta con segmentado «Fruta | Verdura», el mes
  con sus flechas en el título y las fichas dentro (fondo
  `--superficie-alta`). **Verdura de temporada es nueva**: tabla por meses
  del Levante, orientativa como la de fruta (diciembre: acelga, alcachofa,
  apio, boniato, brócoli, calabaza, col, coliflor, escarola, espinaca,
  lechuga, puerro, romanesco, zanahoria).
- **Cargando**: silueta del bloque con fichas y filas con círculo.

### Comida, cena y cenas de cada uno (1-dic-2026, `comida-cena.html`)

- **Comida y cena**: en la lista de la semana, la palabra «Comida» o «Cena»
  (12 px, peso 600, `--texto-suave`) en una columna de 46 px a la
  izquierda, en lugar del sol y la luna. En «Hoy» desaparecen los iconos;
  ya pone «Comida» y «Cena» encima.
- **Cena de cada uno** (Fabio: a veces cada uno cena una cosa; solo cenas):
  en la hoja de la cena, segmentado «Juntos | Cada uno la suya». Con
  «Cada uno», una ficha por persona (inicial en su círculo, nombre y su
  plato) para elegir de quién es el plato; tocar un plato se lo pone a esa
  persona (uno cada uno). Se puede dejar sin platos.
- **En la semana**: si hay platos, una línea por persona con su inicial en
  su círculo de color, el plato y sus etiquetas; si no, «Cada uno la suya»
  en cursiva y `--texto-suave`. Los platos de cada uno van a la compra y a
  Variedad.
- Descartes: palabra encima (más alto), hora (no siempre coméis a esa
  hora), raya de color (hay que aprenderla), nombre delante del plato
  (ocupa más que la inicial).

### Lote y congelador (2-dic-2026, `congelador.html`)

Cómo coméis: cocináis dos o tres días a la semana; algunos platos se hacen
para dos días (una comida esa semana y la otra al congelador), otros no. No
repetís plato en la misma semana. A veces se cocina el día antes.

- **Tres formas por plato en cada comida o cena**: «Solo este día»,
  «Doble: mitad al congelador» o «Del congelador». Con dos platos en una
  comida, cada uno tiene la suya.
- **Plato**: interruptor «Se hace para dos días» en Editar plato. Solo
  sirve para que al ponerlo en la semana venga marcado «Doble»; se cambia
  en cada comida.
- **Hoja de elegir**: arriba «En el congelador» (copo azul, «Del 18 nov ·
  No va a la compra»), debajo «Para cocinar». Al marcar un plato para
  cocinar sale debajo un segmentado «Solo este día | Doble: mitad al
  congelador» con una línea de ayuda.
- **Semana**: lo del congelador lleva un copo azul (`ac_unit`) delante
  del nombre, solo icono; las etiquetas siguen a la derecha. Lo doble lleva
  una ficha «×2» azul. Si lo del congelador no queda: «No queda» en color
  de aviso con icono, y el nombre en `--texto-suave`.
- **Hoy**: en un plato doble, botón «Cocinado: la mitad al congelador»
  (copo); al pulsarlo pasa a «La mitad está en el congelador» y se puede
  deshacer tocándolo otra vez. Si al día siguiente no se marcó, sale
  «Ayer: Alubias con calabaza» con el mismo botón. En un plato del
  congelador: «Del congelador: sacadlo la noche antes».
- **Acceso**: copo con el número en la cabecera de Semana, junto a
  compartir.
- **Pantalla Congelador**: aviso arriba si la semana pide algo que no
  queda; lista con nombre, «Del 18 nov · Para la comida del viernes» o
  «Libre», X para quitar; «Añadir a mano».
- **Reparto**: lo congelado va a los huecos «del congelador» en el orden
  de la semana desde hoy (lo más antiguo primero); al pasar el día, la
  ración usada se borra sola. Nada entra solo: solo con «Cocinado» o
  «Añadir a mano».
- **Color frío**: azul del grupo Pescado (`--pes` / `--pes-f`), ya
  comprobado; el copo y el «×2» siempre van con forma, no solo color.
- Descartes: ficha «Congelador» en la semana (ocupa el sitio de las
  etiquetas); acceso desde Platos (el congelador se mira al planificar la
  semana); «para dos días» fijo en el plato (no todas las veces se hace
  el doble).

## 4. Descartes

- Bloque «Hoy» hondo (degradado oscuro con brillo): Fabio prefiere el suave.
- Bloque «Hoy» lleno (actual): rojo plano demasiado pesado.
- Etiquetas como puntos con leyenda: obliga a mirar la leyenda.
- Día a la izquierda en columna: quita ancho a los nombres.
- Cabecera compacta: la fecha da más información.
- Compra con aro de progreso: la barra se lee igual y ocupa menos.
- Origen sin texto: no se sabe para qué plato es cada cosa.
- Icono en los títulos de sección de Compra: adorno que no hace falta.
- Días de la semana debajo de cada plato: más texto en cada fila.
- Variedad en cuatro tarjetas 2×2: con seis grupos no caben y no enseñan
  los días.
- Filas de Variedad con barra: los puntos enseñan qué días, no solo
  cuántos.
- Seguir contando pescado azul e integral aparte: Fabio prefiere contar
  los grupos de etiqueta.

## 5. Pendiente de prototipar

Nada.

## 6. Ideas para más adelante

Ninguna todavía.

## 7. Hoja de ruta (confirmada y hecha el 1-dic-2026)

1. **Sistema y piezas comunes**: tokens nuevos en `tokens.css` (cifra
   34 px, casilla, antetítulo, rebote, salto); `Cabecera` con antetítulo;
   iconos de etiqueta en círculo (pieza común para Semana y Platos);
   nombres en dos líneas; hoja con rebote; ayuda `vibrar()`; cifras que
   cuentan (`useContar`), solo la primera vez y sin movimiento con
   «reducir movimiento».
2. **Semana** (`semana-acabado.html`, sección Semana): fecha en la
   cabecera, «Hoy» suave con fichas y línea, siluetas con forma, «Hoy»
   aparece al abrir, salto del 1 y el 2 y vibración en «Hecho».
3. **Compra** (`compra-acabado.html`): bloque con cifra, casillas
   redondas, «… y 2 más», fila que se desliza y vibración.
4. **Platos** (`platos-acabado.html`): segmentado Comidas | Cenas, ✓ en
   las etiquetas elegidas y vibración al guardar.
5. **Variedad** (`variedad-acabado.html`): `variedad.js` cuenta por grupo
   con sus días; bloque de verduras; filas con 7 puntos; tabla nueva de
   verdura de temporada en `temporada.js` y tarjeta Fruta | Verdura.

Cada fase: lint, build, prueba en el modo demo a 375 px en claro y en
oscuro, y un commit. Publicar y subir solo con el sí de Fabio, al final.

Cambios respecto al plan: el icono de Verdura en las filas de Variedad es
`eco` (el de `GRUPOS`), no `potted_plant`. Se quitaron los tokens y estilos
viejos (`--hoy-ficha`, `--hoy-brillo`, `--t-cifra`, `.progreso`,
`.rejilla-variedad`…) y `SiluetaFilas`.

No visto en vivo (solo se comprueba en el móvil): la vibración, el rebote
de la hoja con el dedo, y «Hoy» que aparece solo al abrir la app.
