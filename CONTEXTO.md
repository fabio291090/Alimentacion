# CONTEXTO — Alimentación (menú semanal)

_Actualizado: 27-dic-2026 (estilo Calma y color a elegir, publicado). Estado: fase 1 publicada en
https://alimentacion-semanal.web.app. Fase 2 (Variedad) publicada el
1-dic-2026. Dos platos por comida, etiquetas nuevas y color tomate
publicados el 1-dic-2026. Rediseño 1 (acabado) hecho en código el
1-dic-2026 y publicado con todo lo demás el 7-dic-2026
(`docs/REDISENO1_ANALISIS.md`). Falta la
invitación con Ainhoa._

## Qué es
PWA para planificar la comida y la cena de cada día de la semana y sacar de
ahí la lista de la compra, compartida en tiempo real entre Fabio y Ainhoa
(la marcamos los dos en el súper). Tiene que funcionar sin conexión.

- Dieta: sobre todo pescado, huevo y legumbre; desde el 1-dic-2026 hay
  etiqueta Carne porque Fabio la pidió.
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
1. **Semana**: comida y cena de cada día, con uno o dos platos cada una
   (plato único, o entrante y principal). Es una plantilla semanal sin
   fechas: se repite hasta que se cambie. Tocar un hueco abre una hoja para
   marcar uno o dos platos (solo los de ese tipo) y pulsar «Hecho».
2. **Platos**: recetario. Nombre, tipo (comida, cena o los dos), etiquetas e
   ingredientes. Cada ingrediente recuerda su sección de Mercadona y si está
   «siempre en casa» (sal, aceite: no se apunta en la compra).
3. **Compra**: lista generada desde la semana, agrupada por secciones de
   Mercadona en el orden del recorrido, con casillas, extras a mano y quién
   marcó cada cosa.
4. **Variedad** (fase 2; rediseño 1): verduras distintas y cuántas veces
   sale cada grupo de etiqueta, con sus días; antes era (legumbre,
   pescado azul, integral) y fruta de temporada del Levante.
5. Entrar con Google y **Hogar** (miembros e invitar por correo).

Etiquetas, en 6 grupos de color (1-dic-2026):
- Legumbre: legumbre, tofu y soja.
- Pescado: pescado azul, pescado blanco.
- Huevo: huevo.
- Carne: carne.
- Verdura: verdura, crucífera, hoja verde.
- Cereales: integral, arroz, pasta.

## Datos (Firestore), propuesta
```
hogares/{hogarId}            nombre, miembros: [uid], invitados: [email],
                             nombres: {uid: "Fabio"}
  platos/{id}                nombre, tipo: comida|cena|ambos, etiquetas: [],
                             ingredientes: [{ingredienteId, nota, cantidad}]
  ingredientes/{id}          nombre, seccion, siempreEnCasa
  plan/semana                Semana 1. lun..dom: {comida: [platoId], cena: [platoId]}
                             (0 a 2 ids; los antiguos, un id o null).
                             Cena de cada uno: {cada: {uid: [id]}}
                             (vacío = «Cada uno la suya»). Cada elemento:
                             "id" (solo ese día), {id, modo:'doble'} o
                             {id, modo:'congelador'}
  plan/semana2               Semana 2, igual que plan/semana
  plan/ajustes               {dosSemanas, semana1Desde: lunes 'AAAA-MM-DD' de
                             una Semana 1, fija: 'semana'|'semana2' con una sola}
  congelador/{id}            {platoId|null, nombre, fecha 'AAAA-MM-DD',
                             origen {fecha, dia, momento}|null}: una ración
                             para una persona (antes del 4-dic-2026, una comida
                             para los dos)
  congelador-repaso/estado   {hasta: 'AAAA-MM-DD'} último día repasado
  congelador-nahia/{id}      {platoId, nombre, ingredientes: [id], detalle, fecha}: una ración de Nahia,
                             a mano (sin plan, sin repaso; 14-dic-2026)
  ajustes/secciones          {nombre sin tildes: sección} aprendidas al importar
  ajustes/alexa              {vaciar: enlace del URL Routine Trigger que lanza
                             la rutina «Vacía la lista de la compra…»}
  ajustes/recientes          {clave: {nombre, fecha en ms}} lo apuntado a mano
  ajustes/recorrido          {secciones: [nombres en orden]} («Otros» va siempre
                             al final); si no existe, las de SECCIONES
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

Secciones de Mercadona (5-dic-2026, recorrido de Fabio; editables en
«Secciones del súper»): Bebé y cuidado personal; Yogures y postres; Café e
infusiones; Horno; Limpieza y hogar; Leche, cereales y galletas (también
sal, azúcar, harina, chocolate); Bebidas; Despensa (pasta, arroz,
legumbres, frutos secos, salsas, conservas); Aceite y aperitivos; Especias;
Congelados; Fruta y verdura (también huevos); Pescadería; Carne,
charcutería y quesos; Preparados y vegetal (tofu, seitán, hummus); Otros.

## Diseño (cerrado el 30-nov-2026, detalle en `docs/DISENO_ANALISIS.md`)
**Desde el 27-dic-2026 el aspecto es el estilo Calma
(`docs/REDISENO2_CALMA.md`)**: cabecera gris, hoja blanca, tarjetas gris
claro sin rayas ni sombras, y ocho colores de acento que cada uno elige en
Hogar › Color (`src/componentes/acento.js`; valores en `tokens.css`).

Grupos de etiqueta (icono / fondo), comprobados con `comprobar-colores.mjs`:
Legumbre #8A5A00 / #F5E8CC (oscuro #E8C06A / #3A2F17); Pescado
#1F5F8F / #DBE9F5 (#8FC2EC / #1B2F40); Huevo #0F6B6B / #D5ECEA
(#7FD1CC / #173331); Carne #A3333D / #F6DCDE (#F4A7AD / #3A2124); Verdura
#2F6B3A / #DCEFDC (#8FD49C / #1F3323); Cereales #8A3F7A / #F3DFEE
(#E6A8D8 / #3A2236). Tokens `--leg`, `--pes`, `--hue`, `--car`, `--ver`,
`--int` (y `-f` para el fondo).

Los fondos de grupo son ahora el color al 13 %.

Tipografía: Figtree 600 en títulos y cifras; el resto, la del sistema.
`inter.woff2` y `manrope.woff2` ya no se usan ni se descargan.
Iconos de Lucide en `src/componentes/iconos.js` (27-dic-2026): lo que diga
más abajo de `iconos.woff2` y sus nombres es de antes.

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
- Entrar rápido (1-dic-2026, como Contabilidapp): `datos/google.js` usa el
  selector de cuentas de Google en la página y entra en Firebase con
  `signInWithCredential`. Necesita `GOOGLE_CLIENT_ID` (el «Web client ID»
  de Firebase, público) y que ese cliente tenga como orígenes autorizados
  https://alimentacion-semanal.web.app y http://localhost:5173. Sin él,
  queda la ventana de Firebase (`signInWithPopup`). Los orígenes van en
  «Orígenes autorizados de JavaScript», no en «URIs de redireccionamiento»
  (si no, error 400 origin_mismatch). Funciona en el móvil desde el
  1-dic-2026.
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
  `tofu`, `pescadoAzul`, `pescadoBlanco`, `huevo`, `carne`, `verdura`,
  `crucifera`, `hojaVerde`, `integral`, `arroz`, `pasta`), `GRUPOS` (6) e
  `idsDelHueco` (lee un hueco como lista, también los antiguos con un id
  suelto). La sección del ingrediente se guarda por su nombre.
- Dos platos por hueco (1-dic-2026): `guardarHueco(dia, momento, ids)`
  guarda la lista entera; `lista.js` y `variedad.js` recorren todos los
  platos. En Variedad, una comida con dos platos con la misma etiqueta
  cuenta una vez. Borrar un plato lo quita de la lista del hueco.
- `observarSesion` entrega `{uid, nombre, email, hogarId}` cuando ya hay
  hogar (lo busca, se une si está invitado o lo crea); `null` sin sesión.
  Entrar es con ventana emergente de Google (`signInWithPopup`).
- Escrituras en Firebase sin esperar al servidor (sin conexión no acaban).
- Reglas en `firestore.rules`; `npm run probar-reglas` (emulador, 8 pruebas
  en `pruebas/reglas.test.js`); `npm run publicar-reglas` para subirlas.
- Deslizar a los lados cambia de pestaña sin fin y Atrás no sale de la app
  (1-dic-2026, como Contabilidapp): en `App.jsx`, Semana es la base del
  historial; las otras pestañas se sustituyen entre sí (Atrás vuelve a
  Semana); Hogar y Editar plato se apilan (Atrás las cierra; en Editar
  plato pregunta si hay cambios, con la prop `atras`). Las hojas también
  dejan entrada y Atrás las cierra primero (`componentes/historial.js`;
  `cuandoQuieto` espera a que se quite la entrada de una hoja antes de tocar
  el historial). No se desliza con
  una hoja abierta ni sobre los filtros. Orden en `componentes/pestanas.js`.
  Transición (27-dic-2026, la de la app Tareas, elegida por Fabio): lo de
  dentro de `.cuerpo` sigue al dedo, sale por su lado y lo nuevo entra por
  el otro; si no llega, vuelve. Todo en `componentes/deslizar.js`, el mismo
  archivo que en la app de entrenamiento: si se cambia, en las dos.
- Sin router: `App.jsx` cambia de pantalla con un estado. Sin sesión,
  pantalla Entrar; los círculos de la cabecera abren Hogar; `editando`
  abre `EditarPlato` (las pantallas reciben `alEditarPlato(plato|null)`).
- Componentes: `Hoja` (hoja inferior con velo, Escape y `pie`; sirve para
  «Elegir plato»), `Etiqueta` (ficha de color). Siluetas de carga con la forma de cada
  pantalla, dentro de cada una. Rediseño 1: `Cabecera` acepta
  `antetitulo` (línea pequeña encima del título, en las cuatro pestañas);
  `vibrar()` (`componentes/vibrar.js`) al confirmar; `useContar(valor)`
  (`componentes/useContar.js`) para cifras que cuentan la primera vez;
  bloque suave `.bloque` con `.cifra-grande` (Compra y Variedad);
  casilla redonda `.casilla`; etiquetas de las listas en círculo
  (`.hueco-iconos .ico-et`); nombres en dos líneas.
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
  `grupos` (uno por grupo de `GRUPOS`, con `veces` y `dias` como índices 0
  = lunes); `useVariedad()` en `datos/index.js`. Fruta y verdura por mes
  en `datos/temporada.js` (`FRUTA_TEMPORADA`, `VERDURA_TEMPORADA`,
  `MESES`, `OTRAS_FRUTAS`), fijas y orientativas. Pantalla `pantallas/Variedad.jsx`,
  cuarta pestaña (icono `nutrition`).
- `iconos.woff2` (regenerado el 2-dic-2026) trae: ac_unit, account_circle, add, arrow_back,
  autorenew, bakery_dining, bedtime, calendar_view_week, check, check_box,
  check_box_outline_blank, chevron_left, chevron_right, close, cloud_off,
  delete, deployed_code, dinner_dining, eco, egg, error, expand_more, grain,
  kebab_dining, light_mode, logout, menu_book, more_vert, nutrition,
  person_add, potted_plant, print, restart_alt, restaurant, rice_bowl,
  search, set_meal, share, shopping_cart, spa.
- Iconos de la PWA (5-dic-2026): cuenco tomate con comida y palillos en el
  estilo MaterialOS de sus otras apps (objeto sin fondo, relieve y sombra
  larga), hecho con la skill `iconos-app`. `icono.svg`, 192 y 512 son
  transparentes (`purpose: 'any'`). La pantalla de carga de Android usa el
  maskable, así que su fondo es el mismo #F6F5F1 que `background_color` (el
  `--fondo`): si no, sale un cuadrado de otro color. Maskable y apple-touch
  llevan el cuenco al 72 %. PNG con `generar-pngs.ps1` de la skill (Edge sin ventana). El móvil
  instalado puede tardar en cambiar el icono: reinstalar la app. Para añadir uno, pedir a Google Fonts
  Material Symbols Outlined con `icon_names=` y la lista completa.
- El lint ignora `dist-demo`.
- Platos (1-dic-2026): una línea por plato con los iconos de etiqueta a la
  derecha y filtros por grupo arriba (`GRUPOS` en `catalogo.js`); desde el
  rediseño 1, selector «Comidas | Cenas» y una sola lista. Editar plato
  sigue con fichas de icono y nombre, y ✓ en las elegidas.
- `npm audit` avisa de 4 fallos moderados en `workbox-build` (solo se usa al
  construir, no llega al móvil). Arreglarlo baja vite-plugin-pwa de versión:
  se deja así. Con Firebase también avisa de `@grpc/grpc-js`, que Firestore
  solo usa en Node, no en el navegador.

- Nombres con mayúscula inicial (1-dic-2026): `capitalizar()` en
  `datos/texto.js`; `index.js` envuelve `guardarPlato`, `guardarIngrediente`
  y `anadirExtra`, y los campos de nombre la ponen al escribir. Los
  guardados antes no se tocan.
- Platos propuestos (1-dic-2026): `datos/propuestos.js` (15 platos que
  pidió Fabio, con ingredientes marcados y posibles). En Platos sale una
  tarjeta mientras quede alguno sin añadir; la hoja deja quitar platos y
  marcar ingredientes, y `anadirPlatos()` los guarda reutilizando los
  ingredientes por nombre. Los quitados se recuerdan en ese móvil
  (localStorage `alimentacion.propuestos-descartados`).

- Cuenta (1-dic-2026): la cabecera enseña siempre un botón para Hogar; si
  el hogar no llega (lectura fallida), un icono `account_circle` en vez de
  las iniciales. `escucharHogar` avisa con null si falla.
- Compartir e imprimir la semana (1-dic-2026): botón `share` en la cabecera
  de Semana → hoja con el menú en texto, «Enviar por WhatsApp» (enlace
  `wa.me/?text=`), «Imprimir» y, si el móvil lo permite, «Otras apps»
  (`navigator.share`). Al imprimir solo sale `.imprimir` (tabla de días,
  en blanco y negro; tokens `--papel`, `--tinta-papel`…).

- Comida y cena (1-dic-2026): en la lista, la palabra «Comida»/«Cena» a la
  izquierda (`.hueco-momento`, `--momento-ancho`); sin sol ni luna. Las
  cenas pueden ser «Cada uno la suya»: segmentado en la hoja, un plato
  por persona (o ninguno), con la inicial en su círculo. `cadaUno()`,
  `idsDelHueco()` (los junta todos para compra y Variedad) y
  `quitarDelHueco()` en `catalogo.js`; `guardarHueco` sustituye el hueco
  entero (`mergeFields`). Prototipo `docs/prototipos/comida-cena.html`.

- Lote y congelador (2-dic-2026, `docs/CONGELADOR_DATOS.md` y
  `docs/prototipos/congelador.html`): plato con `dosDias` (interruptor en
  Editar plato); en la hoja de elegir, «En el congelador» arriba y, al
  marcar un plato para cocinar, «Solo este día | Doble». En la semana,
  copo (`ac_unit`) para lo del congelador, «×2» para lo doble y «No queda»
  en aviso. En Hoy, «Cocinado: la mitad al congelador» (también «Ayer: …»)
  y «Mañana: …, del congelador. Sacadlo esta noche». Copo con número en la
  cabecera de Semana → pantalla `Congelador.jsx` (capa en `App.jsx`).
  Lógica sin interfaz en `datos/congelador.js` (`repartir`, `consumidos`,
  `doblesDe`); `useCongelador()` en `index.js`. La compra usa
  `idsParaCocinar`. Firebase borra lo comido al abrir con conexión
  (`repasarCongelador`, en transacción). Tokens `--frio`, `--frio-f`,
  `--aviso-suave`, `--pista-*`.

- Añadir ingrediente (4-dic-2026): `interactive-widget=resizes-content` en
  el viewport (el teclado ya no tapa la hoja). Al buscar salen
  «Sugerencias» de `datos/sugerencias.js` (`INGREDIENTES_SUGERIDOS`: la
  lista inicial más unos 150 comunes, con sección; se crean sin elegirla).
  `etiquetasDe(nombre)` marca sola la etiqueta al añadir (lentejas →
  Legumbre, salmón → Pescado azul). Lo «siempre en casa» no se enseña en
  Editar plato, en la hoja de añadir ni en los propuestos.
- Ideas de platos (4-dic-2026): `datos/recetario.js` (`RECETARIO`, 58
  platos saludables, la mayoría sin carne; `carne: true` en los que llevan).
  En Platos, tarjeta «Ideas de platos» → `HojaPropuestos` con `ideas`
  (empiezan sin marcar, filtro «Sin carne | Todos»). En Editar plato nuevo,
  al escribir el nombre salen hasta 3 platos conocidos (recetario y
  propuestos): `HojaIdea` deja marcar ingredientes y pone nombre, tipo y
  etiquetas.
- Plato repetido (4-dic-2026): en la hoja de elegir, «Ya está el lun, mié»
  (en `--aviso`) bajo los platos que ya se cocinan en otro hueco de la
  semana; lo del congelador no cuenta. El contador por etiqueta ya lo da
  Variedad: no se duplicó.
- Dos semanas (4-dic-2026): «Alternar dos semanas» al pie de Semana.
  `semanaDe(fecha, ajustes)` y `lunesDe` en `catalogo.js` dicen qué
  documento toca. `escucharPlanes` (index.js) da `{ajustes, semana,
  semana2, actual, siguiente}`; `escucharPlan` sigue dando la de hoy (Hoy,
  congelador, Variedad). Semana: segmentado «Esta semana · 1 | La siguiente ·
  2», «Copiar esta semana» si la otra está vacía, «Esta es la Semana 2»
  (cambia el orden) y «Volver a una semana» (se queda la de hoy, `fija`).
  Compra: «Esta semana | La siguiente» (`useListaCompra(cual)`). Las
  fuentes tienen `escucharSemana`, `guardarSemana`, `escucharAjustes`,
  `guardarAjustes` y `guardarHueco(..., semana)`; `consumidos` acepta una
  función fecha → plan. Las reglas ya cubrían los documentos nuevos.

- Pegar lista (4-dic-2026): en «Añadir a la compra», «Una cosa | Pegar
  lista». Cada línea (sin viñetas, casillas ni números) es un extra; no
  repite lo que ya está en la lista; la sección sale del ingrediente o de
  `INGREDIENTES_SUGERIDOS` (que ya trae limpieza y agua), si no «Otros».
  Pensado para copiar la lista de la app de Alexa (Amazon cerró en 2024 el
  acceso a sus listas).
- Raciones del congelador (4-dic-2026): cada documento es una ración para
  una persona. Una comida juntos gasta `RACIONES_COMIDA` (2) y en «Cada uno
  la suya», una por persona (`delCongeladorEn` en `congelador.js`; `faltan`
  trae `raciones` y `quedan`). «Cocinado» abre `HojaCocinado` (2 por
  defecto) y pulsarlo hecho quita todas (`hechos`). `Congelador.jsx` junta
  las del mismo plato y día con «− n +» (`componentes/Raciones.jsx`); «−»
  quita primero una libre y sin `origen`. «Añadir a mano» empieza en 2. Los
  documentos de antes contaban como comida: hay que ajustarlos a mano.
- Captura de Alexa (4-dic-2026): «Compartir» una captura con la app
  (`share_target` en `vite.config.js` → `public/compartir-sw.js`, cargado
  con `workbox.importScripts`, la guarda en la caché «compartido» y abre
  `/?compartido=1`; `App.jsx` va a Compra y `tomarImagenCompartida()` la
  recoge) o «Captura» en «Añadir algo más…». `datos/leerImagen.js` lee el
  texto con Tesseract.js (npm, trozo aparte; motor e idioma de jsDelivr la
  primera vez, guardados por `runtimeCaching`) y `lineasDeCaptura` deja
  solo los productos. Pegar lista y captura pasan por `HojaImportar`
  (`leerLista`, `seccionConocida` en `datos/compraTexto.js`, sin fijarse en
  el plural): casilla por cosa y sección; la que se elige se guarda con
  `aprenderSeccion`. Compartir solo funciona con la app instalada (Android).
- Secciones nuevas (5-dic-2026): `SECCIONES` en `catalogo.js` es el orden
  por defecto; `datos/secciones.js` pasa las 14 antiguas a las nuevas
  (`seccionNueva(nombre, seccion)`, con reglas por nombre: huevos, tofu,
  aceite, café, cosmética…). Las listas fijas (iniciales, sugeridos,
  propuestos, demo) siguen escritas con las antiguas y pasan por ahí.
  `migrarSecciones()` (firebase.js, al entrar con conexión) lo hace una vez
  con lo guardado y crea `ajustes/recorrido`. Las pantallas usan
  `useSecciones()` y `porSecciones(cosas, orden)`. Pantalla
  `Secciones.jsx` (capa en `App.jsx`, enlace «Cambiar secciones y
  productos» al pie de Compra): renombrar, subir/bajar, añadir y borrar
  (`moverSeccion` pasa lo suyo a la nueva o a «Otros») y «Productos»
  (ingredientes, aprendidos y extras sueltos; `cambiarSeccionExtra`).
  Variedad no cuenta los huevos como verdura.
- Botón «Alexa» junto a «Añadir algo más…» (solo Android): enlace
  `intent://alexa.amazon.com` (navegable: el de MAIN/LAUNCHER Chrome lo mandaba a Play) que abre la app de Alexa (`com.amazon.dee.app`) o su ficha en
  Play.
- Vaciar Alexa (15-dic-2026): Alexa es solo la «bandeja de entrada». En
  Hogar se pega el enlace de un disparador de virtualsmarthome.xyz (URL
  Routine Trigger) cuya rutina hace «Vacía la lista de la compra. No me pidas
  confirmación» (por voz la vacía sin preguntar). Tras «Añadir» en
  `HojaImportar`, si hay enlace, `HojaVaciarAlexa` lo abre con
  `vaciarAlexa` (`fetch` `no-cors`: no se lee la respuesta; sin conexión,
  error). Probado por Fabio con la rutina real el 15-dic-2026: funciona.
- Cantidades (5-dic-2026): en Editar plato, campo «Cant.» por ingrediente
  (texto libre: «4», «200 g», «2 latas»). La compra las suma con
  `sumarCantidades` (`lista.js`: g/kg, ml/l y unidades; otras unidades sin
  fijarse en el plural; lo que no entiende va tal cual) y las enseña tras
  el nombre. Un plato «Doble» cuenta una vez.
- Cantidades sin teclado (7-dic-2026, `docs/prototipos/cantidades.html`):
  cada ingrediente guarda `medida` ('u' | 'g' | 'ml'); sin ella se deduce
  de la cantidad o va en unidades (`medidaDe` en `datos/cantidades.js`, con
  `leerCantidad` y `textoCantidad`). La cantidad sigue guardándose como
  texto («150 g»). `componentes/Cantidad.jsx`: `CantidadFila` (− n + para
  unidades enteras; pastilla para el resto) y `HojaCantidad` (uds · g · ml,
  − n + o `Tambor` de 10 en 10 hasta 2000, botones rápidos y «Otra
  cantidad…»). Al añadir, empieza en 1 lo que ya se sabe que va por unidades.
- Cantidades orientativas (7-dic-2026): `datos/cantidadesSugeridas.js`
  (tabla por nombre para 4 raciones, ajustes por plato: huevos en tortilla,
  menos legumbre en ensalada, más verdura en crema; si no, por sección). En
  Platos, enlace ligero «Poner cantidades · N» → hoja para revisar y «Poner»
  (`ponerCantidadesSugeridas`, solo las vacías). Los platos que se añaden de
  propuestos o ideas ya llevan cantidad.
- Atajo (5-dic-2026): `shortcuts` del manifiesto, «Lista de la compra» →
  `/?pantalla=compra` (`vieneDeAtajo` en `App.jsx`). Widgets de Android: no
  se pueden con una PWA.
- Cada uno lo suyo también en la comida (14-dic-2026): el segmentado
  «Juntos | Cada uno la suya» sale en comida y cena (raciones sueltas del
  congelador: una por persona). Sigue siendo plantilla: al acabarse,
  cambiarlo a mano («No queda» avisa). «Solo hoy» (cambio por fecha) queda
  para más adelante si molesta.
- Pantalla encendida (14-dic-2026): botón `light_mode` en la cabecera de
  Compra (`componentes/usePantallaEncendida.js`, Screen Wake Lock). Se
  suelta al salir de Compra; se pide otra vez al volver a la app. Si el
  móvil no deja, avisa y se desmarca. El panel de pruebas lo deniega.
- Congelador de Nahia (14-dic-2026): Nahia (hija, come su propia comida en
  raciones pequeñas) NO va en el menú. En `Congelador.jsx`, segmentado
  «Nuestro · n | Nahia · n»; su vista (`VistaNahia`, `HojaNahia`) junta por
  nombre y fecha, lo más antiguo arriba, «hace N días» y aviso desde
  `DIAS_AVISO_NAHIA` (30). Título corto y «Ingredientes» opcionales debajo, en
  pequeño (`detalle`). Tocar el texto de una fila abre `HojaNahia` con
  `grupo` para editar nombre, ingredientes, día y raciones (`editarDeNahia`).
- Añadir a mano al congelador (14-dic-2026), nuestro y de Nahia, con la misma
  hoja `componentes/HojaCongelar.jsx`: nombre (o elegir uno de Platos, que
  trae sus ingredientes) e ingredientes de la lista (`HojaAnadirIngrediente`
  y `HojaIngrediente`, sacadas de Editar plato a
  `componentes/HojasIngrediente.jsx`; los nuevos se guardan en la lista). Si
  el nombre no está en Platos, pregunta «¿Guardar también en Platos?» con el
  tipo (etiquetas solas por ingredientes); la receta de Nahia es un plato
  más. Las raciones guardan `ingredientes` (ids) y se ven bajo el nombre;
  `detalle` es el texto escrito antes. Datos: `escucharCongeladorNahia`,
  `anadirParaNahia`, `quitarDeNahia` (colección aparte: las reglas ya la
  cubren). El copo de Semana cuenta solo lo vuestro.

- Widget de la compra (20-dic-2026): su + abre `?pantalla=compra&anadir=1`,
  que entra en Compra con «Añadir a la compra» abierto (`tomarAnadir` en
  `App.jsx`). Publicado; falta probarlo en el móvil.

- Añadir a la compra (24-dic-2026): lo que está en el carro ya no cuenta como
  «ya está en la lista» (`nombresPendientes` en `Compra.jsx`). `apuntarExtra`
  (`datos/index.js`, sustituye a `anadirExtra` en las pantallas) vuelve a
  poner pendiente un extra que estaba en el carro; lo del menú ya cogido sale
  aparte como añadido a mano. En «Una cosa», sugerencias al escribir
  (`sugerirProductos`), sección sola como al pegar lista y aprendida si se
  elige otra, y sin repetidos. Vacío, «Lo último que apuntasteis»
  (`recientesLibres`, hasta 8). `canon` entiende plurales en «-es».

## Siguiente paso
Publicar y probar en el móvil las mejoras 2.1, 2.3 y 1.1 de
`docs/comparativa-apps.md` (24-dic-2026). De esa lista quedan las demás, sobre
todo 2.2 (marcas por semana y cantidad) y 2.4 (cantidades según raciones).
Ver en el móvil el estilo Calma (publicado), también en oscuro, y la
transición al deslizar entre pestañas (27-dic-2026).
Probar en el móvil «Añadir a mano» en los dos congeladores: elegir un plato,
añadir un ingrediente nuevo y guardar una receta nueva en Platos (14-dic-2026).
Probar en el móvil el botón de pantalla encendida en Compra y una comida
«Cada uno la suya» con raciones del congelador (14-dic-2026).
Probar en el móvil las cantidades sin teclado (7-dic-2026: girar el tambor
con el dedo, que en el panel no se pudo) y poner las orientativas desde
Platos para revisarlas. Probar lo del 4-dic-2026 (teclado, ideas, dos semanas) y el
rediseño 1 (vibración, «Hoy» al abrir, la fila que se aparta en Compra).
Revisar la tabla de verdura de temporada con el mercado. Ideas para más
adelante en `docs/DISENO_ANALISIS.md`.
