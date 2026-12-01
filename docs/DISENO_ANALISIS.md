# Diseño de la app — decisiones

_Inicio: 30-nov-2026. Estado: fase 1 cerrada en `docs/prototipos/app.html`
(30-nov-2026) y Variedad cerrada en `docs/prototipos/variedad.html`
(1-dic-2026). Platos rehecha con menos texto en `docs/prototipos/platos.html`
(1-dic-2026)._

## 1. Punto de partida
App nueva: no hay «Actual». En el prototipo, el móvil de la izquierda es la
recomendación (fija) y el de la derecha la versión que Fabio prueba con los
interruptores. Dirección de `convenciones-pwa`: MD3, pastel desaturado,
claro/oscuro automático, sin emojis, en español, móvil primero.

## 2. Decisiones del sistema (cerradas el 30-nov-2026)

| Área | Decisión |
|---|---|
| Color principal | Tinta #1F2A44 (oscuro #C7D2FE) |
| Etiquetas | 4 grupos con icono y color; nombre al lado, salvo en las listas (Semana y Platos), donde van solo los iconos y el nombre está en un sitio fijo de la pantalla (filtros de Platos) |
| Tipografía | Manrope 700 títulos (22 px), Inter 15 px texto, 13 px secundario |
| Superficies | Fondo cálido #F6F5F1, tarjetas blancas con sombra suave solo en claro, radio 16 px |
| Protagonista | Un bloque «Hoy» en tinta, radio 20 px, solo en Semana |
| Navegación | Barra inferior: Semana, Platos, Compra y Variedad (icono `nutrition`) |
| Movimiento | Moderado: pulsación .97 en 120 ms, hoja que sube en 280 ms, casilla que salta al marcar, barra que crece en 700 ms, vibración 10 ms al marcar |
| Carga | Siluetas con brillo cada 1,3 s; nada de «Cargando…» |

Colores de grupo comprobados con `comprobar-colores.mjs` (contraste del icono
sobre la superficie y sobre su fondo; distancia OKLab ×100):

| Grupo | Claro icono / fondo | Oscuro icono / fondo | Contraste claro / oscuro |
|---|---|---|---|
| Legumbre | #8A5A00 / #F5E8CC | #E8C06A / #3A2F17 | 5,93 / 9,73 |
| Pescado y huevo | #1F5F8F / #DBE9F5 | #8FC2EC / #1B2F40 | 6,79 / 8,86 |
| Verdura | #2F6B3A / #DCEFDC | #8FD49C / #1F3323 | 6,39 / 9,64 |
| Integral | #8A3F7A / #F3DFEE | #E6A8D8 / #3A2236 | 6,83 / 8,75 |

- Visión normal: los 4 entre sí ≥ 11,9 (bien).
- Daltonismo: parejas flojas Pescado–Verdura (tritanopia 2,7–3,3),
  Legumbre–Integral (tritanopia 3,8–4,0), Pescado–Integral (protanopia 4,0).
  Con 4 colores no se llega a 8 en todas: el color es solo una pista; la
  identidad va en el icono y el nombre.
- Principal: terracota se confunde con Legumbre (2,0 con deuteranopia) y
  oliva con Verdura (6,3 en visión normal). Tinta no choca con ninguno.

Iconos de etiqueta (Material Symbols): legumbre `grain`, pescado azul y
blanco `set_meal`, huevo `egg`, crucífera `eco`, hoja verde `spa`,
integral `bakery_dining`.

## 3. Pantallas (cerradas el 30-nov-2026)
- **Semana**: bloque «Hoy» arriba con comida y cena; debajo el resto de días
  con el nombre del día encima y los dos platos; iconos de etiqueta a la
  derecha. Hueco vacío: «Añadir cena» en color principal. Nota «Se repite
  cada semana hasta que la cambies».
- **Elegir plato**: hoja inferior con buscador; solo platos de ese tipo (y
  los de «las dos»); el elegido marcado; «Dejar vacío» o «Nuevo plato».
- **Platos**: buscador; debajo, **filtros** por grupo (icono y nombre;
  tocar uno deja solo sus platos y otra vez lo quita; hacen de leyenda);
  bloques «Comidas» y «Cenas»; cada plato en **una línea** con los **iconos
  de color a la derecha**, como en Semana, sin nada debajo del nombre (cambio
  del 1-dic-2026: antes llevaba fichas con icono y nombre); botón flotante
  «Nuevo plato».
- **Editar plato**: nombre, cuándo se come (Comida / Cena / Las dos),
  etiquetas como fichas, ingredientes con su sección y «Siempre en casa»,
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
  en fichas, con el mes y **flechas** para ver otros meses; nota «Levante:
  Murcia, Valencia y Alicante. Orientativo.» Semana vacía: aviso con icono
  y la fruta sigue saliendo. Cargando: cuatro tarjetas en silueta.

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
- Un color por etiqueta (7): no se distinguen; se agrupan en 4.

## 5. Pendiente de prototipar
- Nada.

## 6. Ideas para más adelante
1. (30-nov-2026) Cambiar el orden de las secciones según el recorrido del
   súper de siempre.
2. (30-nov-2026) Excepciones de una semana concreta sin tocar la plantilla.
3. (30-nov-2026) Cantidades por ingrediente (gramos, botes) en la compra.
