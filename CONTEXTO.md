# CONTEXTO — Alimentación (menú semanal)

_Actualizado: 1-dic-2026. Estado: fase 1 publicada en
https://alimentacion-semanal.web.app. Fase 2 (Variedad) publicada el
1-dic-2026. Falta que Fabio la pruebe en el
móvil (modo avión) y la invitación con Ainhoa._

## Qué es
PWA para planificar la comida y la cena de cada día de la semana y sacar de
ahí la lista de la compra, compartida en tiempo real entre Fabio y Ainhoa
(la marcamos los dos en el súper). Tiene que funcionar sin conexión.

- Dieta: sin carne; sí pescado y huevos. Los platos de ejemplo lo respetan.
- Hoy el plan está en notas o de memoria: no hay nada que migrar.
- Fuera de alcance: calorías y macros.
- Se usa sobre todo en el móvil Android (en casa y en el súper) y también en
  el PC: se diseña primero para móvil.

## Camino decidido
- PWA con Firebase (skill `convenciones-pwa`): Vite + React +
  vite-plugin-pwa, Firebase Auth con Google, Firestore con
  `persistentLocalCache` + `persistentMultipleTabManager`, Firebase Hosting.
- No se encontró `plantilla-pwa` en GitHub: se sigue la estructura de la
  skill (`src/estilos/tokens.css`, `src/datos/index.js`).
- Diferencia con otras apps personales: hay dos usuarios. Las reglas de
  Firestore dan acceso a los miembros de un hogar, no a un solo `uid`.

## Pantallas
1. **Semana**: comida y cena de cada día. Es una plantilla semanal sin
   fechas: se repite hasta que se cambie. Tocar un hueco abre una hoja para
   elegir plato (solo los de ese tipo).
2. **Platos**: recetario. Nombre, tipo (comida, cena o los dos), etiquetas e
   ingredientes. Cada ingrediente recuerda su sección de Mercadona y si está
   «siempre en casa» (sal, aceite: no se apunta en la compra).
3. **Compra**: lista generada desde la semana, agrupada por secciones de
   Mercadona en el orden del recorrido, con casillas, extras a mano y quién
   marcó cada cosa.
4. **Variedad** (fase 2): resumen semanal (verduras distintas, legumbre,
   pescado azul, integral) y fruta de temporada del Levante.
5. Entrar con Google y **Hogar** (miembros e invitar por correo).

Etiquetas iniciales, en 4 grupos de color (icono y nombre siempre juntos):
- Legumbre: legumbre.
- Pescado y huevo: pescado azul, pescado blanco, huevo.
- Verdura: crucífera, hoja verde.
- Integral: integral.

## Datos (Firestore), propuesta
```
hogares/{hogarId}            nombre, miembros: [uid], invitados: [email],
                             nombres: {uid: "Fabio"}
  platos/{id}                nombre, tipo: comida|cena|ambos, etiquetas: [],
                             ingredientes: [{ingredienteId, nota}]
  ingredientes/{id}          nombre, seccion, siempreEnCasa
  plan/semana                lun..dom: {comida: platoId|null, cena: platoId|null}
  compra/{clave}             clave = ingredienteId o uuid si es extra;
                             marcado, marcadoPor (uid), extra, nombre, seccion
```
- La lista no se guarda entera: se calcula de `plan` + `platos` +
  `ingredientes`, y en `compra` solo van las marcas y los extras. Así no hay
  que «regenerar» y los dos ven lo mismo.
- «Nueva compra» borra las marcas y los extras marcados.
- Reglas: un hogar lo leen y escriben solo sus `miembros`. Un usuario cuyo
  correo esté en `invitados` puede añadir su propio `uid` a `miembros` y
  quitarse de `invitados` (así entra Ainhoa). Las subcolecciones comprueban
  la pertenencia con `get()` del hogar.
- Al entrar se busca el hogar con `miembros array-contains uid`; si no hay,
  se mira `invitados array-contains email`; si tampoco, se crea uno.

Secciones de Mercadona (orden por defecto, editable más adelante): Fruta y
verdura; Panadería y pastelería; Huevos, leche y mantequilla; Charcutería y
quesos; Marisco y pescado; Congelados; Conservas, caldos y cremas; Arroz,
legumbres y pasta; Aceite, especias y salsas; Cereales y galletas; Postres y
yogures; Agua y refrescos; Limpieza y hogar; Otros.

## Diseño (cerrado el 30-nov-2026, detalle en `docs/DISENO_ANALISIS.md`)
Tokens (claro / oscuro):

| Token | Claro | Oscuro |
|---|---|---|
| `--principal` (tinta) | #1F2A44 | #C7D2FE |
| `--fondo` | #F6F5F1 | #121412 |
| `--superficie` | #FFFFFF | #1C1E1C |
| `--superficie-alta` | #EEEDE7 | #262926 |
| `--texto` | #1B1D1B | #E5E7E3 |
| `--texto-suave` | #5D625E | #A4AAA5 |
| `--aviso` | #B3261E | #F2B8B5 |

Grupos de etiqueta (icono / fondo), comprobados con `comprobar-colores.mjs`:
Legumbre #8A5A00 / #F5E8CC (oscuro #E8C06A / #3A2F17); Pescado y huevo
#1F5F8F / #DBE9F5 (#8FC2EC / #1B2F40); Verdura #2F6B3A / #DCEFDC
(#8FD49C / #1F3323); Integral #8A3F7A / #F3DFEE (#E6A8D8 / #3A2236).

Tipografía: Manrope 600–700 para títulos (22 px pantalla, 17 px bloque),
Inter 400–600 para texto (15 px, secundario 13 px). Iconos Material Symbols.

## Plan por fases
- **Fase 0** (hecha): prototipo y decisiones en `docs/DISENO_ANALISIS.md`.
- **Fase 1, primer objetivo que se pueda probar**: meter las 8 comidas,
  montar la semana y generar la lista compartida.
  1. (Hecha) Proyecto Vite + PWA, tokens y capa `src/datos/` (con modo demo
     en memoria para probar sin Firebase).
  2. (Hecha en código) Firebase: entrar con Google, hogar e invitación, reglas.
  3. (Hecha) Platos (lista y editar).
  4. (Hecha) Semana (plantilla y hoja de elegir plato).
  5. (Hecha) Compra (lista calculada, casillas compartidas, extras, nueva compra).
  6. (Hecha) Sin conexión probado (versión construida, servidor apagado) y
     publicada en Firebase Hosting.
- **Fase 2** (hecha y publicada el 1-dic-2026): Variedad y fruta
  de temporada del Levante. Diseño en `docs/prototipos/variedad.html`.

## Firebase
- Proyecto `alimentacion-semanal` (en `.firebaserc`), app web «Alimentacion
  web», Firestore `(default)` en `europe-southwest1`, reglas publicadas.
- `firebase.json` lleva `location`: sin ella, `deploy` crea la base sola en
  EE. UU. (`nam5`) si no existe.
- Config web en `.env` (Claude no puede leerlo ni escribirlo). Generarlo con
  `apps:sdkconfig WEB --json` y PowerShell, nunca copiando la clave del chat:
  el chat la muestra con «•» y Firebase la rechaza (`api-key-not-valid`).
- Google activado en Authentication. Si entrar falla, `Entrar.jsx` apunta el
  error en la consola.

## Pendiente de Fabio
- Abrir https://alimentacion-semanal.web.app en el móvil, entrar, instalarla
  («Añadir a pantalla de inicio») y probarla en modo avión.
- Probar: Fabio invita a Ainhoa, Ainhoa entra y ve el mismo hogar. Ainhoa
  NO debe entrar antes de estar invitada (crearía su propio hogar).

## Código
- `src/datos/index.js` usa `firebase.js` si hay `.env` con
  `VITE_FIREBASE_API_KEY` y, si no, `demo.js` (en memoria, se pierde al
  recargar). Plantilla en `.env.ejemplo`. Las dos tienen las mismas
  funciones: `observarSesion`, `entrar`, `salir`, `escucharHogar`, `invitar`,
  `escucharPlatos`/`guardarPlato`/`borrarPlato`,
  `escucharIngredientes`/`guardarIngrediente`, `escucharPlan`/`guardarHueco`,
  `escucharCompra`/`marcar`/`anadirExtra`/`nuevaCompra`. Las pantallas usan
  el hook `useDatos(escucharX)` (devuelve `undefined` mientras carga).
- `src/datos/catalogo.js`: días, secciones, etiquetas (claves `legumbre`,
  `pescadoAzul`, `pescadoBlanco`, `huevo`, `crucifera`, `hojaVerde`,
  `integral`). La sección del ingrediente se guarda por su nombre.
- `observarSesion` entrega `{uid, nombre, email, hogarId}` cuando ya hay
  hogar (lo busca, se une si está invitado o lo crea); `null` sin sesión.
  Entrar es con ventana emergente de Google (`signInWithPopup`).
- Escrituras en Firebase sin esperar al servidor (sin conexión no acaban).
- Reglas en `firestore.rules`; `npm run probar-reglas` (emulador, 8 pruebas
  en `pruebas/reglas.test.js`); `npm run publicar-reglas` para subirlas.
- Sin router: `App.jsx` cambia de pantalla con un estado. Sin sesión,
  pantalla Entrar; los círculos de la cabecera abren Hogar; `editando`
  abre `EditarPlato` (las pantallas reciben `alEditarPlato(plato|null)`).
- Componentes: `Hoja` (hoja inferior con velo, Escape y `pie`; sirve para
  «Elegir plato»), `Etiqueta` (ficha de color), `SiluetaFilas` (carga).
  `normalizar` y `porNombre` (en `datos/texto.js`) para buscar sin tildes.
- Editar plato: los ingredientes nuevos o retocados se guardan al pulsar
  «Guardar plato» (id propio desde el principio). Borrar se confirma en una
  hoja (papelera en la cabecera, en vez del menú de tres puntos del
  prototipo). Si hay cambios, cerrar pregunta antes.
- Semana: hoy sale de `diaDeHoy()`; un hueco con un plato que ya no existe
  cuenta como vacío. La hoja «Elegir plato» marca el actual y ofrece «Dejar
  vacío» o, si está vacío, «Nuevo plato» (abre el editor; luego hay que
  volver a elegirlo en el hueco).
- Compra: `datos/lista.js` calcula la lista (`calcularLista`, `porSecciones`)
  y `useListaCompra()` (en `datos/index.js`) la da viva; también la usa la
  barra inferior para el globo con lo que falta. Lo marcado baja a «En el
  carro» con la inicial de quien lo marcó (`componentes/miembros.js`).
  «Nueva compra» pide confirmación. Un extra que se llame como un
  ingrediente toma su sección y su nombre. `Cabecera` acepta `accion`.
- Publicar: `npm run publicar` (construye y sube a Hosting; `firebase.json`
  pone sin caché `index.html`, `sw.js` y el manifiesto). El móvil recoge la
  versión nueva solo (`autoUpdate`).
- Sin conexión: el hogar se recuerda por dispositivo (`localStorage`
  `hogar:{uid}`) y abre sin red. Si no hay hogar recordado y no hay red, no
  se crea uno nuevo (evita hogares duplicados).
- Ingredientes iniciales (lista de Fabio, 80) en `datos/iniciales.js`;
  cargados en el hogar real el 30-nov-2026. `datos/cargarIniciales.js` los
  carga sin duplicar (por nombre sin tildes) desde la consola del navegador
  con la app abierta y la sesión iniciada. Avena, semillas, nueces y café en
  «Cereales y galletas»; tofu, hummus y queso fresco batido en «Charcutería
  y quesos». Solo aceite y sal son «siempre en casa».
- Probar sin tocar datos reales: `.claude/launch.json` → «demo» (otro puerto,
  sin clave de Firebase, modo demo). «demo-construida» sirve `dist-demo`
  (`VITE_FIREBASE_API_KEY= npx vite build --outDir dist-demo`) para probar
  sin conexión: cargar, parar el servidor y recargar.
- Fuentes en `public/fuentes/`, sacadas del prototipo. `iconos.woff2` solo
  trae los iconos del prototipo: si hace falta uno nuevo, hay que generar
  otra vez ese archivo.
- Iconos de la PWA: `public/icono.svg` y sus PNG (192, 512, maskable,
  apple-touch).
- Variedad: `datos/variedad.js` (`calcularVariedad`) cuenta verduras
  distintas (ingredientes de «Fruta y verdura» menos frutas, patata y
  boniato, por la primera palabra sin tildes) y las veces y días de
  legumbre, pescado azul e integral; `useVariedad()` en `datos/index.js`.
  Fruta por mes en `datos/temporada.js` (`FRUTA_TEMPORADA`, `MESES`,
  `OTRAS_FRUTAS`), fija y orientativa. Pantalla `pantallas/Variedad.jsx`,
  cuarta pestaña (icono `nutrition`).
- `iconos.woff2` (regenerado el 1-dic-2026) trae: add, arrow_back,
  autorenew, bakery_dining, bedtime, calendar_view_week, check, check_box,
  check_box_outline_blank, chevron_left, chevron_right, close, cloud_off,
  delete, eco, egg, expand_more, grain, light_mode, logout, menu_book,
  more_vert, nutrition, person_add, restart_alt, restaurant, search,
  set_meal, shopping_cart, spa. Para añadir uno, pedir a Google Fonts
  Material Symbols Outlined con `icon_names=` y la lista completa.
- El lint ignora `dist-demo`.
- Platos (1-dic-2026): una línea por plato con los iconos de etiqueta a la
  derecha y filtros por grupo arriba (`GRUPOS` en `catalogo.js`); Editar
  plato sigue con fichas de icono y nombre.
- `npm audit` avisa de 4 fallos moderados en `workbox-build` (solo se usa al
  construir, no llega al móvil). Arreglarlo baja vite-plugin-pwa de versión:
  se deja así. Con Firebase también avisa de `@grpc/grpc-js`, que Firestore
  solo usa en Node, no en el navegador.

## Siguiente paso
Usarla unos días y revisar la tabla de fruta con lo que se ve en el
mercado. Ideas para más adelante en `docs/DISENO_ANALISIS.md`.
