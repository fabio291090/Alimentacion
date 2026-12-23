# Comparativa con Mealie y KitchenOwl

_23-dic-2026. Solo análisis: no se ha tocado el código de la app. He leído la
documentación y las partes del código que venían al caso, sin instalar ni
ejecutar las otras apps. Los fallos marcados con «comprobado» los he
reproducido llamando a las funciones de nuestra app con datos inventados; el
resto sale de leer el código, no de probarlo en el móvil._

## Las apps comparadas

| | Mealie | KitchenOwl |
|---|---|---|
| Repositorio | `mealie-recipes/mealie`, el que enlaza su propia web | `TomBursch/kitchenowl`, ídem |
| Actividad | Último cambio: 23-dic-2026. Versión 3.33.0 | Último cambio: 30-nov-2026. Versión 0.9.1 |
| Licencia | AGPL-3.0 | AGPL-3.0 |
| Necesita servidor propio | Sí | Sí |

**Licencia:** la AGPL no es permisiva. Copiar código suyo obligaría a publicar
el nuestro con la misma licencia. Aquí solo hay ideas; no propongo copiar nada.

## Lo que nuestra app ya hace (comprobado en el código)

- **Semana:** comida y cena, hasta dos platos, «Cada uno la suya», plantilla
  que se repite, dos semanas que se alternan y copia de una a otra.
- **Compra:** se calcula sola desde la semana, suma cantidades (g/kg, ml/l,
  unidades), agrupa por el recorrido del súper y enseña quién marcó cada cosa.
- **Entrada:** a mano, pegando una lista o con una captura de Alexa. Después
  puede vaciar la lista de Alexa.
- **Platos:** recetario, ideas, cantidades orientativas y sugerencias al
  añadir ingredientes.
- **Además:** congelador, Variedad, funcionamiento sin conexión y cambios en
  directo entre los dos.

**Donde ya ganamos:** sin cobertura y con cambios simultáneos. Cada marca se
guarda por separado y la cola sin conexión la lleva Firebase. KitchenOwl se
define como «soporte parcial» sin conexión, y Mealie descarta los cambios
pendientes si la lista del servidor ha avanzado más de 5 minutos respecto a
ellos (`frontend/app/composables/shopping-list-page/sub-composables/use-shopping-list-item-actions.ts`).
También ganamos repitiendo semanas: no he visto en ninguna de las dos una
plantilla que se repita sola.

---

## 1. Funciones que me faltan y merecen la pena

### 1.1 Volver a apuntar lo comprado hace poco
- **Qué es:** al abrir «Añadir», botones con lo último que apuntasteis a mano
  (papel higiénico, café…). Un toque y a la lista. Hoy «Nueva compra» borra
  esas cosas y hay que escribirlas otra vez.
- **Qué gano:** apuntar lo de siempre sin teclado.
- **Esfuerzo:** bajo-medio. **Riesgo:** bajo, es un dato nuevo aparte.
- **Visto en:** KitchenOwl, `backend/app/models/history.py` (`get_recent`) y
  `kitchenowl/lib/pages/household_page/shoppinglist.dart`.

### 1.2 Cantidad en lo que se añade a mano
- **Qué es:** poder apuntar «Leche · 6». Hoy lo añadido a mano no tiene
  cantidad, y «2 leches» se guarda como un producto que se llama «2 leches»,
  sin sección (comprobado).
- **Qué gano:** el otro sabe cuánto coger, y lo dictado a Alexa con número cae
  en su sección.
- **Esfuerzo:** medio. **Riesgo:** bajo; cuidado con nombres que llevan número.
- **Visto en:** KitchenOwl, `docs/docs/Tips-&-Tricks/index.md` («leche, 2») y
  `backend/app/util/description_splitter.py`.

### 1.3 Pegar los ingredientes de una receta web
- **Qué es:** en «Editar plato», pegar el bloque de ingredientes copiado de una
  web. La app separa «200 g de arroz» en cantidad e ingrediente, reconoce los
  que ya tenéis y lo enseña para revisar.
- **Por qué no con el enlace:** el navegador no deja que una app web lea otras
  páginas. Mealie y KitchenOwl lo hacen desde su servidor. Pegar el texto da
  casi lo mismo sin servidor.
- **Qué gano:** meter un plato nuevo en segundos.
- **Esfuerzo:** medio. **Riesgo:** bajo, nada se guarda sin revisar.
- **Visto en:** Mealie, `mealie/services/parser_services/brute/process.py`
  (separa sin inteligencia artificial) y `mealie/services/scraper/`;
  KitchenOwl, `backend/app/service/recipe_scraping.py`.

### 1.4 Aviso de «Sin conexión»
- **Qué es:** una línea en Compra cuando no hay cobertura: «Sin conexión: se
  enviará al volver». Hoy no se avisa, y si un guardado falla solo se apunta en
  la consola (`escribir` en `src/datos/firebase.js`).
- **Qué gano:** en el súper sabes si el otro está viendo lo que marcas.
- **Esfuerzo:** bajo. **Riesgo:** muy bajo.
- **Visto en:** Mealie, `frontend/app/pages/shopping-lists/[id].vue`.

### 1.5 Cambiar un día concreto sin tocar la plantilla
- **Qué es:** «Solo esta semana». Las otras dos planifican por fecha; la nuestra,
  por día de la semana. Hoy, si un jueves coméis fuera, hay que cambiar la
  plantilla y acordarse de deshacerlo.
- **Qué gano:** la compra de esa semana sale bien y la plantilla no se estropea.
- **Esfuerzo:** alto. **Riesgo:** medio-alto: afecta a Semana, Compra,
  congelador y Variedad.
- **Visto en:** KitchenOwl, `backend/app/controller/planner/planner_controller.py`
  (`cooking_date`); Mealie, `mealie/schema/meal_plan/new_meal.py`.
- Ya la tenías apuntada para más adelante. La dejaría ahí hasta que moleste.

---

## 2. Cosas que ya tengo pero ellas resuelven mejor

### 2.1 Lo que ya está en el carro bloquea lo nuevo (se pierden cosas)
- **Qué falla (comprobado):** si «Leche» sigue marcada de la compra anterior y
  llega «leche» desde Alexa o una lista pegada, la app la descarta porque «ya
  está en la lista», aunque esté tachada. Si había otras cosas nuevas y después
  vacías Alexa, la leche desaparece de los dos sitios. Causa: `leerLista`
  (`src/datos/compraTexto.js`) recibe también lo marcado desde `Compra.jsx`.
- **Cómo lo hacen:** Mealie nunca junta algo nuevo con algo ya tachado.
- **Qué gano:** no volver a casa sin algo que sí pedisteis.
- **Esfuerzo:** bajo. **Riesgo:** bajo.
- **Visto en:** Mealie, `mealie/services/household_services/shopping_lists.py`
  (`can_merge`).

### 2.2 Las marcas no distinguen semana ni cantidad
- **Qué falla (comprobado), dos casos:**
  1. Con dos semanas alternas, marcar la leche de «Esta semana» la da por
     comprada también en «La siguiente».
  2. Si marcas 500 ml de leche y luego añades un plato que pide 1 litro más, la
     línea pasa a 1,5 l pero sigue tachada.
- **Cómo lo hacen:** en Mealie, lo que se añade después sale como línea nueva
  sin tachar.
- **Arreglo propuesto:** guardar en la marca de qué semana es y cuánto se
  compró; si ahora hace falta más, vuelve a salir. Hay que decidir si «Nueva
  compra» limpia solo la semana que se está viendo.
- **Qué gano:** poder fiarse de la lista al comprar para dos semanas o cambiar
  el menú a mitad.
- **Esfuerzo:** medio. **Riesgo:** medio. Antes hay que mirar si el widget y el
  reloj leen estas marcas; no los he revisado.
- **Visto en:** Mealie, mismo archivo (`can_merge`, `bulk_create_items`).

### 2.3 «Añadir una cosa» ayuda menos que el resto de la app
- **Qué falla:** al escribir en Compra no salen sugerencias, aunque en «Editar
  plato» sí. Además:
  - Solo reconoce la sección si el nombre es idéntico a un ingrediente vuestro.
    No mira las secciones aprendidas ni la lista de productos comunes, que
    «Pegar lista» sí usa. «Papel higiénico» acaba en «Otros» si no lo cambias.
  - Si eliges sección a mano, no la recuerda.
  - Si ya está en la lista, sale dos veces (comprobado con «Leche»).
  - Los plurales en «-es» fallan: «limones» no se reconoce como «limón»
    (comprobado; también al pegar una lista).
- **Cómo lo hacen:** una sola caja que busca, sugiere y evita repetidos.
- **Qué gano:** dos letras, un toque y a su sección. Es lo que más se usa.
- **Esfuerzo:** bajo-medio, casi todo existe ya. **Riesgo:** bajo.
- **Visto en:** KitchenOwl, `kitchenowl/lib/cubits/shoppinglist_cubit.dart`
  (`_refresh`) y `backend/app/models/item.py` (`search_name`); Mealie,
  `shopping_lists.py` (`find_matching_label`).

### 2.4 Las cantidades no se ajustan a cuántos coméis
- **Qué falla (comprobado):** un plato suma lo mismo si es para los dos, «Doble»
  o para una sola persona. Las cantidades orientativas son para 4 raciones, así
  que un plato normal para dos pide el doble de lo necesario, y uno de «Cada uno
  la suya», cuatro veces más.
- **Cómo lo hacen:** cada plato dice para cuántos es, y al planificarlo la
  compra se ajusta.
- **Arreglo propuesto:** sin preguntar nada nuevo en la semana, porque la app ya
  lo sabe: una persona 1, juntos 2, doble 4. Solo falta que el plato diga «para
  cuántas raciones es» (4 por defecto) y redondear hacia arriba las unidades.
- **Qué gano:** comprar lo justo y tirar menos.
- **Esfuerzo:** medio. **Riesgo:** medio: cambian todas las cantidades. Los
  platos que hayas ajustado pensando en dos habría que revisarlos.
- **Visto en:** Mealie, `mealie/schema/meal_plan/new_meal.py` (`recipe_scale`);
  KitchenOwl, `kitchenowl/lib/models/recipe.dart` (`withYields`).

---

## 3. Descartado y por qué

- **Pasarnos a una de ellas:** piden servidor y perderíais congelador, Variedad y plantilla.
- **Importar receta con solo el enlace:** necesita servidor; pegar el texto (1.3) cubre casi todo.
- **Orden del súper aprendido solo** (KitchenOwl, `item_ordering.py`): ya tenéis vuestro recorrido puesto a mano.
- **Sugerencias por estadística** («si compras X, compras Y»): demasiado para dos personas; basta 1.1.
- **Avisar al llegar al súper:** una app web no puede vigilar la ubicación cerrada.
- **Relleno aleatorio de la semana con reglas** (Mealie): repetís plantilla y ya tenéis Variedad.
- **Notas en un hueco, tipo «comemos fuera»** (Mealie): se consigue con un plato sin ingredientes.
- **Elegir ingredientes antes de pasarlos a la compra:** la nuestra se calcula sola y hay «siempre en casa».
- **Menú en el calendario del móvil:** necesita servidor; ya se comparte por WhatsApp.
- **Buscar dentro de la lista de la compra** (Mealie): agrupada por secciones, no hace falta.
- **Varias listas, gastos, recetarios públicos, valoraciones:** fuera de vuestro uso.
- **Instrucciones, fotos y tiempos de receta:** la app es de menú y compra, no de cocina.

---

## Extra: apuntar la compra por voz con Alexa

**Cómo reciben ellas productos.** Las dos tienen una «puerta» (API) por la que
otro programa añade cosas con una clave:
- KitchenOwl: `add-item-by-name` en
  `backend/app/controller/shoppinglist/shoppinglist_controller.py`. Basta el
  nombre; si no existe lo crea y si ya está no lo repite. Tiene integración
  aparte para Home Assistant (la enlaza su README) y una puerta para asistentes
  de IA (`docs/docs/reference/MCP.md`).
- Mealie: claves permanentes (`docs/docs/documentation/getting-started/api-usage.md`).
  Su guía de Home Assistant solo cubre enseñar el menú, no apuntar compra.

Ninguna de las dos trae conexión directa con Alexa en lo que he revisado.
Amazon cerró en julio de 2024 el acceso oficial de otras apps a su lista.

| Camino | Cómo se diría | Coste | Pega |
|---|---|---|---|
| **A. Lo de ahora, corregido** (2.1 y 1.2) | «Alexa, añade leche a la lista de la compra» | 0 € | Hay que pasar la captura a mano |
| **B. Skill privada de Alexa** que escribe en Firebase | Algo como «Alexa, pide a *mi compra* que apunte leche» | 0 € según los límites que publica Amazon | Frase más larga; no usa la lista normal de Alexa |
| **C. Home Assistant** | «Alexa, añade leche a la lista de la compra» | 0 € de programa | Un aparato encendido siempre en casa: es un servidor nuevo |

- **B:** el código viviría en Amazon («Alexa-hosted skill»), sin servidor que
  mantener, y una skill sin publicar funciona en los Echo de tu misma cuenta de
  Amazon. Firebase ya trae la puerta de entrada. **Sin probar:** hay que ver si
  entiende bien los productos en español. Y necesita una **decisión tuya**: un
  permiso para que la skill escriba en vuestro hogar, algo que las reglas
  actuales no contemplan. Esfuerzo medio-alto; riesgo medio por ese permiso.
- **C:** Home Assistant incluye desde su versión 2026.7 las listas de Alexa,
  según su comunidad. Es la frase más cómoda, pero choca con «sin servidor
  nuevo». Solo tiene sentido si ya lo tuvieras en casa.

**Recomendación:** primero A, que arregla pérdidas reales. Si la captura sigue
molestando, una prueba pequeña de B con una sola frase antes de construir nada.

Fuentes:
[cierre de las listas de Alexa](https://criticalx.substack.com/p/is-anylist-via-alexa-dead) ·
[límites de las skills alojadas](https://developer.amazon.com/es-ES/docs/alexa/hosted-skills/usage-limits.html) ·
[probar una skill en tu Echo](https://developer.amazon.com/en-US/docs/alexa/test/test-your-skill-overview.html) ·
[listas de Alexa en Home Assistant](https://community.home-assistant.io/t/alexa-shopping-to-do-lists-integration/1007262).
Consultadas a través del buscador, sin abrir las páginas enteras.

---

## Orden que propongo

1. **2.1** Que lo tachado no se trague lo nuevo.
2. **2.3** Sugerencias y sección automática al añadir una cosa.
3. **2.2** Marcas por semana y cantidad.
4. **2.4** Cantidades según cuántos coméis.
5. **1.1** Volver a apuntar lo reciente.
