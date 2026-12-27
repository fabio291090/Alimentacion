# Diseño de la app — decisiones

_Inicio: 30-nov-2026. Estado: fase 1 cerrada en `docs/prototipos/app.html`
(30-nov-2026) y Variedad cerrada en `docs/prototipos/variedad.html`
(1-dic-2026). Platos rehecha con menos texto en `docs/prototipos/platos.html`
(1-dic-2026). Dos platos por comida, etiquetas nuevas y color tomate en
`docs/prototipos/semana-dos-platos.html` (1-dic-2026)._

## 1. Punto de partida
App nueva: no hay «Actual». En el prototipo, el móvil de la izquierda es la
recomendación (fija) y el de la derecha la versión que Fabio prueba con los
interruptores. Dirección de `convenciones-pwa`: MD3, pastel desaturado,
claro/oscuro automático, sin emojis, en español, móvil primero.

## 2. Decisiones del sistema (cerradas el 30-nov-2026)

| Área | Decisión |
|---|---|
| (Aspecto) | **Desde el 27-dic-2026 manda `REDISENO2_CALMA.md`** en color, letra y superficies |
| Color principal | Tomate #B4492F (oscuro #FFB4A0, letra encima #3A1208); suave #F8E1DA (oscuro #3A2A25). Cambiado el 1-dic-2026: la tinta era demasiado sobria para una app de comida |
| Etiquetas | 6 grupos con icono y color; nombre al lado, salvo en las listas (Semana y Platos), donde van solo los iconos y el nombre está en un sitio fijo de la pantalla (filtros de Platos) |
| Tipografía | Manrope 700 títulos (22 px), Inter 15 px texto, 13 px secundario |
| Superficies | Fondo cálido #F6F5F1, tarjetas blancas con sombra suave solo en claro, radio 16 px |
| Protagonista | Un bloque «Hoy» en el color principal, radio 20 px, solo en Semana |
| Navegación | Barra inferior: Semana, Platos, Compra y Variedad (icono `nutrition`). Deslizar a los lados cambia de pestaña sin fin (el contenido sigue al dedo, sale por su lado y el nuevo entra por el otro, 27-dic-2026); Atrás vuelve a Semana y cierra Hogar o Editar plato, como en Contabilidapp (1-dic-2026) |
| Movimiento | Moderado: pulsación .97 en 120 ms, hoja que sube en 280 ms, casilla que salta al marcar, barra que crece en 700 ms, vibración 10 ms al marcar |
| Carga | Siluetas con brillo cada 1,3 s; nada de «Cargando…» |

Colores de grupo comprobados con `comprobar-colores.mjs` (contraste del icono
sobre la superficie y sobre su fondo; distancia OKLab ×100):

| Grupo | Claro icono / fondo | Oscuro icono / fondo | Contraste claro / oscuro |
|---|---|---|---|
| Legumbre | #8A5A00 / #F5E8CC | #E8C06A / #3A2F17 | 5,93 / 9,73 |
| Pescado | #1F5F8F / #DBE9F5 | #8FC2EC / #1B2F40 | 6,79 / 8,86 |
| Verdura | #2F6B3A / #DCEFDC | #8FD49C / #1F3323 | 6,39 / 9,64 |
| Integral (Cereales) | #8A3F7A / #F3DFEE | #E6A8D8 / #3A2236 | 6,83 / 8,75 |
| Huevo | #0F6B6B / #D5ECEA | #7FD1CC / #173331 | 6,30 / 9,50 |
| Carne | #A3333D / #F6DCDE | #F4A7AD / #3A2124 | 6,78 / 8,77 |

- Visión normal: los 4 entre sí ≥ 11,9 (bien).
- Daltonismo: parejas flojas Pescado–Verdura (tritanopia 2,7–3,3),
  Legumbre–Integral (tritanopia 3,8–4,0), Pescado–Integral (protanopia 4,0).
  Con 4 colores no se llega a 8 en todas: el color es solo una pista; la
  identidad va en el icono y el nombre.
- Principal: terracota se confunde con Legumbre (2,0 con deuteranopia) y
  oliva con Verdura (6,3 en visión normal).
- Con 6 grupos (1-dic-2026, Pescado y Huevo separados y Carne nueva), las
  parejas más flojas en visión normal son Huevo–Verdura 7,4 y
  Pescado–Huevo 7,9; con daltonismo, Huevo–Integral 1,9 (deuteranopia) y
  Pescado–Huevo 1,8 (tritanopia). El color es solo una pista.
- Tomate frente a los grupos: Carne 6,7 y Legumbre 9,7 en visión normal;
  frente al rojo de aviso, 4,8 (borrar siempre lleva icono y texto).

Iconos de etiqueta (Material Symbols), por grupo:
- Legumbre: legumbre `grain`, tofu y soja `deployed_code`.
- Pescado: pescado azul y blanco `set_meal`.
- Huevo: huevo `egg`.
- Carne: carne `kebab_dining`.
- Verdura: verdura `potted_plant`, crucífera `eco`, hoja verde `spa`.
- Cereales: integral `bakery_dining`, arroz `rice_bowl`, pasta
  `dinner_dining`.

## 3. Pantallas (cerradas el 30-nov-2026)
- **Semana**: bloque «Hoy» arriba con comida y cena; debajo el resto de días
  con el nombre del día encima; iconos de etiqueta a la derecha. Hueco
  vacío: «Añadir cena» en color principal. Nota «Se repite cada semana hasta
  que la cambies». **Dos platos** (1-dic-2026): una comida o cena puede
  tener uno (plato único) o dos (entrante y principal, en el orden elegido,
  sin poner «entrante» ni «principal»). En la lista, el segundo va **debajo
  del primero**, en su propia línea y sin repetir el icono del momento. En
  «Hoy», los nombres uno debajo de otro y una fila con los iconos de las
  etiquetas de los dos (sin fichas con nombre).
- **Elegir plato**: hoja inferior con buscador; solo platos de ese tipo (y
  los de «las dos»); «Toca uno o dos platos. El primero sale arriba.»; los
  marcados salen con fondo suave y un círculo con 1 o 2; con dos marcados,
  otro sustituye al segundo. Pie: «Vaciar» (o «Nuevo plato» si estaba
  vacío) y «**Hecho**», que guarda.
- **Platos**: buscador; debajo, **filtros** por grupo (icono y nombre;
  tocar uno deja solo sus platos y otra vez lo quita; hacen de leyenda);
  bloques «Comidas» y «Cenas»; cada plato en **una línea** con los **iconos
  de color a la derecha**, como en Semana, sin nada debajo del nombre (cambio
  del 1-dic-2026: antes llevaba fichas con icono y nombre); botón flotante
  «Nuevo plato».
- **Editar plato**: nombre, cuándo se come (Comida / Cena / Las dos),
  etiquetas como fichas en un bloque por grupo con su nombre encima, ingredientes con su sección y «Siempre en casa»,
  «Guardar plato».
- **Compra**: progreso «4 de 30 en el carro» con barra de 4 px, «Añadir algo
  más…», secciones de Mercadona con su número, de qué platos viene cada cosa,
  inicial de quién lo marcó, lo marcado baja a «En el carro», línea final con
  lo que no se apunta por estar siempre en casa, «Nueva compra» en la
  cabecera. Lista viva.
- **Entrar**: logo, «Menú semanal», «Entrar con Google».
- **Hogar**: miembros, invitar por correo de Google, salir.
- **Variedad** (cerrada el 1-dic-2026, `docs/prototipos/variedad.html`):
  cabecera «Variedad» / «De la semana actual». Bloque «Esta semana» con
  **cuatro tarjetas** 2×2 (icono y color de su grupo, número en Manrope
  28 px): Verduras «N distintas», Legumbre, Pescado azul e Integral en
  «N veces» (sin metas), con los **días** debajo («Lun · Jue · Dom»).
  **Verduras** = ingredientes distintos de «Fruta y verdura» de la semana,
  sin las frutas de la tabla de temporada ni patata y boniato. Si falta algo:
  número en gris y «Ninguna esta semana», **sin rojo**. Debajo, «Verduras de
  la semana» en fichas verdes. Después, **Fruta de temporada** del Levante
  en fichas, con el mes y **flechas** para ver otros meses (sin nota debajo,
  quitada el 1-dic-2026). Semana vacía: aviso con icono
  y la fruta sigue saliendo. Cargando: cuatro tarjetas en silueta.
- **Cantidades en Editar plato** (7-dic-2026, prototipo
  `docs/prototipos/cantidades.html`): sin teclado. Cada ingrediente recuerda
  su **tipo** (uds, g o ml), elegido una vez como la sección. **Unidades**:
  **− 1 +** en la fila (al bajar de 1 queda en 0, sin cantidad); tocar el
  número abre la hoja. **Gramos y mililitros**: pastilla «150 g» (o «+ Cant.»
  con borde discontinuo si no hay) que abre una **hoja con tambor** como el
  selector de peso de Google Fit: columna que gira de 10 en 10 (0–2000),
  filas de 44 px, dos líneas del color principal marcando el elegido y la
  unidad a la derecha; debajo, **botones rápidos** en dos filas de cuatro
  (g: 50, 100, 150, 200, 250, 400, 500 g, 1 kg; ml: 50, 100, 200, 250, 400,
  500, 750 ml, 1 l). En la hoja, arriba, **selector uds · g · ml** para
  cambiar el tipo, y **«Otra cantidad…»** para escribir a mano («un
  puñado»). Pie: «Sin cantidad» y «Listo». **Al añadir** un ingrediente:
  unidades en 1 si ya se sabe que va por unidades; uno nuevo, peso y volumen
  vacíos («+ Cant.»). Se guarda el mismo texto que ahora
  («200 g»), así que la suma de la compra no cambia.

## 4. Descartes
- Semana en «7 días igual» o en tabla: el bloque «Hoy» enseña lo que importa
  sin buscarlo.
- Lo marcado tachado en su sitio o escondido: mejor que baje a «En el carro».
- Lista generada con botón: la lista viva no se queda desfasada.
- Lista de platos con filtro: dos bloques seguidos se leen sin tocar nada.
- Etiquetas con punto o solo texto; movimiento sobrio o expresivo.
- Terracota y oliva como color principal: chocan con Legumbre y Verdura.
- Platos con círculo de color, en dos columnas o con los ingredientes debajo:
  más ruido o caben menos platos; la leyenda fija ocupa sitio sin servir para
  nada más.
- Variedad en lista o en bloque oscuro: las tarjetas se leen de un vistazo y
  el bloque oscuro es solo de Semana. «Sí/No» dice poco y las metas serían
  inventadas. Avisos en rojo: alarman sin motivo. Fruta con «empieza» o en
  lista: ocupa más sin aportar mucho.
- Un color por etiqueta (7): no se distinguen; se agrupan en 4 (6 desde el
  1-dic-2026, a petición de Fabio).
- Tinta como principal: demasiado sobria para una app de comida. Calabaza:
  se parece a Legumbre. Petróleo: queda entre Pescado y Verdura. Bloque
  «Hoy» suave: pierde el protagonista.
- Dos platos en una línea con «+»: se corta enseguida. Elegir uno y
  «Añadir otro»: hay que abrir la hoja dos veces.
- Etiqueta Marisco: no hizo falta.
- Cantidades: campo de texto (abre el teclado para algo casi siempre igual);
  − + para el peso (8 toques hasta 400 g); rueda circular (cuesta acertar
  un número exacto); regla (el tambor se lee mejor); «última cantidad
  usada» al añadir (Fabio prefiere empezar en 1).

## 5. Pendiente de prototipar
- Nada.

## 6. Ideas para más adelante
1. (30-nov-2026) Cambiar el orden de las secciones según el recorrido del
   súper de siempre.
2. (30-nov-2026) Excepciones de una semana concreta sin tocar la plantilla.
3. ~~(30-nov-2026) Cantidades por ingrediente (gramos, botes) en la compra.~~ hecho
