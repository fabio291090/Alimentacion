# Rediseño 2 — estilo Calma

_27-dic-2026. Pedido por Fabio: el aspecto de la app de asistencia, con
varios colores de acento para elegir. Hecho en código sin prototipo previo.
En el aspecto manda este documento sobre los anteriores._

| Área | Decisión |
|---|---|
| Superficies | Cabecera gris `--fondo`, hoja blanca `--hoja` con esquinas de 28 px y tarjetas `--carta` de 24 px. Sin rayas ni sombras; sombra (`--sombra-flota`) solo en la hoja que sube y el botón flotante |
| Acento | `--acento`; `--principal`, `--principal-suave` y `--principal-texto` se calculan de él. Ocho: Oliva (el de partida), Bosque, Mar, Azul, Índigo, Violeta, Ciruela y Grafito. Se elige en Hogar › Color y se guarda en cada móvil (`alimentacion.acento`) |
| Tomate | Fuera: un acento rojo se confunde con los avisos. El icono de la app sigue igual |
| Significado | Acento = marca y hecho; ámbar (`--atencion`) = atención («No queda», «Ya está el…»); rojo (`--aviso`) = error o borrar |
| Etiquetas | Cada grupo conserva su color, solo en el icono; círculo del mismo color al 13 % |
| Letra | Figtree 600 en títulos y cifras; el resto, la del sistema. Texto 17 px, detalle 14–15 px |
| Iconos | Lucide 1.96.0, como en asistencia, en línea de 1,75 y dentro del código (`src/componentes/iconos.js`). La pestaña actual, con relleno suave. Verdura es una zanahoria y crucífera, un brócoli (antes compartían hoja) |
| Campos | Etiqueta encima, sin borde hasta el foco |
| Una principal por pantalla | Semana: Hoy. Compra: lo que va en el carro. Variedad: verduras. Platos: ninguna; propuestos, ideas y cantidades van juntos al final |
| Menos texto | Fuera los antetítulos salvo la fecha, el % y «Faltan» de Compra, «vez/veces» y la nota de que la semana se repite |
| Oscuro | Sigue automático, con los valores de la skill. Fabio aún no lo ha aprobado |

Para añadir un color: una línea `[data-acento]` en `tokens.css`, otra en
`src/componentes/acento.js`, y pasarle `comprobar-acento.mjs` (skill
`estilo-calma`).

- Franja de abajo de Android (27-dic-2026): sigue al claro u oscuro del
  móvil, porque el manifiesto va sin `theme_color` (`vite.config.js`); en blanco
  fijo se veía clara en el modo oscuro. La de arriba, gris, con el de `index.html`. El
  móvil la cambia cuando Android renueva la app instalada, no al publicar.
