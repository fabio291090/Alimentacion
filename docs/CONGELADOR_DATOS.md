# Lote y congelador — plan de datos

_2-dic-2026. Propuesta para el visto bueno de Fabio; aún sin código.
Diseño en `docs/REDISENO1_ANALISIS.md` («Lote y congelador») y
`docs/prototipos/congelador.html`._

## 1. Plato

`hogares/{hogarId}/platos/{platoId}`: campo nuevo `dosDias` (sí o no; si
falta, no). Solo decide qué viene marcado al ponerlo en la semana.

## 2. Semana (`plan/semana`)

Hoy cada hueco es una lista de ids de plato (`["id1", "id2"]`) o, en la
cena de cada uno, `{ cada: { uid: ["id"] } }`. Cada elemento de esas
listas pasa a poder ser:

- `"id"` — para cocinar solo ese día (como ahora; lo guardado sigue
  valiendo igual).
- `{ id, modo: "doble" }` — se cocina el doble y la mitad va al
  congelador.
- `{ id, modo: "congelador" }` — se come del congelador.

Así encaja con los dos platos por comida (cada uno con su forma) y con la
cena de cada uno. La plantilla sigue siendo una sola semana.

## 3. Congelador (colección nueva)

`hogares/{hogarId}/congelador/{id}` (id con `crypto.randomUUID()`). Un
documento es una ración para una persona (desde el 4-dic-2026; antes era
una comida para los dos). Una comida juntos gasta 2:

| Campo | Qué es |
|---|---|
| `platoId` | El plato del recetario (o `null` si se añadió a mano con un nombre suelto) |
| `nombre` | Nombre del plato al congelarlo (por si luego se renombra o se borra) |
| `fecha` | Día en que entró, `"AAAA-MM-DD"` |
| `origen` | `{ fecha, dia, momento }` del «Cocinado» que lo creó, o `null` si es a mano. Sirve para que el botón sepa que ya se pulsó y para deshacerlo |

El número de la cabecera es cuántos documentos hay.

## 4. Repaso diario (lo que se borra solo)

`hogares/{hogarId}/congelador-repaso/estado`: `{ hasta: "AAAA-MM-DD" }`,
el último día ya repasado.

Al abrir la app con conexión, para cada día desde `hasta` hasta ayer: se
miran sus platos «del congelador» y se borra, de cada uno, el documento
más antiguo de ese plato (si queda). Luego `hasta` = ayer. Va en una
transacción de Firestore, para que si los dos móviles abren a la vez no se
borre dos veces. Sin conexión no se repasa; se hace en cuanto vuelva.

La primera vez, `hasta` = ayer (no se borra nada de días anteriores).

## 5. Reparto, compra y Variedad (se calculan, no se guardan)

- **Reparto**: desde hoy hasta el domingo, en orden de día y comida antes
  que cena, cada plato «del congelador» se queda el documento más antiguo
  de ese plato que no esté ya repartido. Si no hay: «No queda» y aviso en
  la pantalla Congelador.
- **Compra**: los platos «del congelador» no aportan ingredientes. Los
  «doble» van igual que los demás (la lista no lleva cantidades).
- **Variedad**: cuentan todos los platos que se comen, también los del
  congelador.

## 6. Botón «Cocinado»

Sale en «Hoy» en cada plato «doble» de hoy y, si no se pulsó, en los de
ayer («Ayer: …»). Pulsarlo crea un documento con `origen` = ese día y
hueco; pulsarlo otra vez lo borra. Nada entra solo.

## 7. Reglas de Firestore

No hace falta cambiarlas: `congelador` y `congelador-repaso` son
subcolecciones del hogar y ya las cubre la regla general (solo los
miembros leen y escriben). Las demás colecciones tampoco validan campos.

## 8. Archivos que se tocarían

- `src/datos/catalogo.js`: leer los elementos nuevos del hueco
  (`idsDelHueco` sigue dando todos los ids; uno nuevo da id y forma).
- `src/datos/firebase.js` y `demo.js`: escuchar, añadir y quitar del
  congelador; repaso diario.
- `src/datos/congelador.js` (nuevo): reparto y «No queda», sin interfaz.
- `src/datos/lista.js`: saltar lo del congelador.
- `src/datos/index.js`: exportar lo nuevo.
- `src/pantallas/Semana.jsx`: copo, ×2, «No queda», botón «Cocinado»,
  hoja con «En el congelador» y la forma de cada plato.
- `src/pantallas/Congelador.jsx` (nueva) y `src/App.jsx` (capa nueva,
  Atrás la cierra).
- `src/pantallas/EditarPlato.jsx`: interruptor «Se hace para dos días».
- `src/estilos/tokens.css` y `app.css`; `iconos.woff2` con `ac_unit` y
  `error`.
