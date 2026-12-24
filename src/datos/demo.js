// Modo demo: todo en memoria, con los platos de ejemplo del prototipo.
// Se pierde al recargar. Misma forma que tendrá Firestore (ver CONTEXTO.md).
import { normalizar } from './texto.js'
import { DIAS, fechaLocal, quitarDelHueco, sumarDias } from './catalogo.js'
import { SECCIONES_ANTIGUAS, seccionNueva } from './secciones.js'

const id = () => crypto.randomUUID()

// ===== Datos de ejemplo (sin carne; sí pescado y huevo) =====
const ING = {
  lentejas: ['Lentejas pardinas', 7], garbanzos: ['Garbanzos cocidos', 7],
  alubias: ['Alubias blancas cocidas', 7], zanahoria: ['Zanahorias', 0],
  cebolla: ['Cebollas', 0], pimiento: ['Pimiento rojo', 0], calabaza: ['Calabaza', 0],
  espinacas: ['Espinacas frescas', 0], brocoli: ['Brócoli', 0], coliflor: ['Coliflor', 0],
  patata: ['Patatas', 0], calabacin: ['Calabacín', 0], lechuga: ['Lechuga', 0],
  tomate: ['Tomates', 0], setas: ['Setas variadas', 0], limon: ['Limones', 0],
  salmon: ['Salmón (lomos)', 4], caballa: ['Caballa', 4], merluza: ['Merluza (filetes)', 5],
  sardinas: ['Sardinas en lata', 6], atun: ['Atún en lata', 6], huevos: ['Huevos', 2],
  arrozInt: ['Arroz integral', 7], pastaInt: ['Macarrones integrales', 7],
  panInt: ['Pan integral', 1], tomateTriturado: ['Tomate triturado', 6],
  guisantes: ['Guisantes', 5], caldo: ['Caldo de verduras', 6], quinoa: ['Quinoa', 7],
  aceite: ['Aceite de oliva', 8, true], sal: ['Sal', 8, true], comino: ['Comino', 8, true],
}
const PLATOS = [
  ['p1', 'Lentejas con verduras', 'comida', ['legumbre'], ['lentejas', 'zanahoria', 'cebolla', 'pimiento', 'aceite', 'comino']],
  ['p2', 'Garbanzos con espinacas', 'comida', ['legumbre', 'hojaVerde'], ['garbanzos', 'espinacas', 'cebolla', 'aceite', 'comino']],
  ['p3', 'Salmón al horno con brócoli', 'comida', ['pescadoAzul', 'crucifera'], ['salmon', 'brocoli', 'patata', 'limon', 'aceite', 'sal']],
  ['p4', 'Arroz integral con verduras y huevo', 'comida', ['integral', 'arroz', 'huevo'], ['arrozInt', 'calabacin', 'pimiento', 'zanahoria', 'huevos', 'aceite']],
  ['p5', 'Macarrones integrales con atún', 'comida', ['pasta', 'integral', 'pescadoAzul'], ['pastaInt', 'atun', 'tomateTriturado', 'cebolla', 'aceite']],
  ['p6', 'Merluza en salsa verde con guisantes', 'comida', ['pescadoBlanco'], ['merluza', 'guisantes', 'patata', 'caldo', 'aceite']],
  ['p7', 'Alubias blancas con calabaza', 'comida', ['legumbre'], ['alubias', 'calabaza', 'cebolla', 'zanahoria', 'aceite']],
  ['p8', 'Caballa a la plancha con coliflor asada', 'comida', ['pescadoAzul', 'crucifera'], ['caballa', 'coliflor', 'limon', 'aceite', 'sal']],
  ['c1', 'Tortilla de calabacín y ensalada', 'cena', ['huevo', 'hojaVerde'], ['huevos', 'calabacin', 'cebolla', 'lechuga', 'tomate', 'aceite']],
  ['c2', 'Crema de calabaza con huevo duro', 'cena', ['huevo', 'verdura'], ['calabaza', 'cebolla', 'caldo', 'huevos']],
  ['c3', 'Hummus con crudités y pan integral', 'cena', ['legumbre', 'integral'], ['garbanzos', 'zanahoria', 'pimiento', 'limon', 'panInt']],
  ['c4', 'Sardinas con pimientos asados', 'cena', ['pescadoAzul'], ['sardinas', 'pimiento', 'panInt']],
  ['c5', 'Revuelto de setas con tosta integral', 'cena', ['huevo', 'integral'], ['huevos', 'setas', 'panInt']],
  ['c6', 'Ensalada de quinoa y garbanzos', 'ambos', ['legumbre', 'hojaVerde'], ['quinoa', 'garbanzos', 'lechuga', 'tomate', 'aceite']],
  ['e1', 'Crema de calabacín', 'ambos', ['verdura'], ['calabacin', 'cebolla', 'patata', 'caldo', 'aceite']],
]
// Comida y cena; una lista es entrante y principal. { F, A } es una cena de
// cada uno (vacía: «Cada uno la suya»). «p1*2» = doble; «p2*c» = del congelador.
const PLAN = {
  lun: ['p1*2', 'c1'], mar: ['p3', 'c2'], mie: ['p4', { F: 'c4', A: 'c3' }], jue: [['e1', 'p6'], 'c5'],
  vie: ['p7*2', 'c3'], sab: ['p2*c', {}], dom: ['p1*c', ['e1', 'c6']],
}
// Platos que se hacen para dos días.
const DOS_DIAS = ['p1', 'p2', 'p7']
// En el congelador: [plato, hace cuántos días entró], una ración por fila.
// No hay p1: el domingo «No queda».
const CONGELADO = [['p2', 9], ['p2', 9], ['p6', 20], ['p6', 20], ['p6', 20]]
// Congelador de Nahia: [nombre, hace cuántos días entró], una ración por fila.
const CONGELADO_NAHIA = [['Puré de calabacín', 40], ['Puré de calabacín', 40], ['Crema de lentejas', 6], ['Crema de lentejas', 6], ['Crema de lentejas', 6], ['Merluza con patata', 2]]

function crearDatos() {
  const usuarios = [
    { uid: id(), nombre: 'Fabio', email: 'fabio@demo' },
    { uid: id(), nombre: 'Ainhoa', email: 'ainhoa@demo' },
  ]
  const ingId = Object.fromEntries(Object.keys(ING).map((k) => [k, id()]))
  const ingredientes = new Map(Object.entries(ING).map(([k, [nombre, s, casa]]) => [
    ingId[k],
    { id: ingId[k], nombre, seccion: seccionNueva(nombre, SECCIONES_ANTIGUAS[s]), siempreEnCasa: !!casa },
  ]))
  const platoId = Object.fromEntries(PLATOS.map(([k]) => [k, id()]))
  const platos = new Map(PLATOS.map(([k, nombre, tipo, etiquetas, ings]) => [
    platoId[k],
    {
      id: platoId[k], nombre, tipo, etiquetas, dosDias: DOS_DIAS.includes(k),
      ingredientes: ings.map((i) => ({ ingredienteId: ingId[i], nota: '' })),
    },
  ]))
  const [f, a] = usuarios
  const plan = Object.fromEntries(DIAS.map(({ clave }) => {
    const [c, n] = PLAN[clave]
    const elemento = (k) => {
      const [p, m] = k.split('*')
      return m ? { id: platoId[p], modo: m === '2' ? 'doble' : 'congelador' } : platoId[p]
    }
    const ids = (v) => [v].flat().filter(Boolean).map(elemento)
    const cena = n && typeof n === 'object' && !Array.isArray(n)
      ? { cada: Object.fromEntries([[f.uid, ids(n.F)], [a.uid, ids(n.A)]].filter(([, v]) => v.length)) }
      : ids(n)
    return [clave, { comida: ids(c), cena }]
  }))
  const extra = (nombre, s, marcadoPor = null) => {
    const clave = id()
    return [clave, { clave, extra: true, nombre, seccion: seccionNueva(nombre, SECCIONES_ANTIGUAS[s]), marcado: !!marcadoPor, marcadoPor }]
  }
  const marca = (k, por) => [ingId[k], { clave: ingId[k], extra: false, marcado: true, marcadoPor: por.uid }]
  const compra = new Map([
    marca('panInt', a), marca('huevos', f), marca('zanahoria', a),
    extra('Papel de cocina', 12), extra('Yogures naturales', 10, f.uid), extra('Plátanos', 0),
  ])
  const hogar = {
    id: id(),
    nombre: 'Casa',
    miembros: usuarios.map((u) => u.uid),
    invitados: [],
    nombres: Object.fromEntries(usuarios.map((u) => [u.uid, u.nombre])),
  }
  const hoy = fechaLocal()
  const congelador = new Map(CONGELADO.map(([k, dias]) => {
    const clave = id()
    const p = PLATOS.find(([c]) => c === k)
    return [clave, { id: clave, platoId: platoId[k], nombre: p[1], fecha: sumarDias(hoy, -dias), origen: null }]
  }))
  const congeladorNahia = new Map(CONGELADO_NAHIA.map(([nombre, dias]) => {
    const clave = id()
    return [clave, { id: clave, nombre, fecha: sumarDias(hoy, -dias) }]
  }))
  const semana2 = Object.fromEntries(DIAS.map(({ clave }) => [clave, { comida: null, cena: null }]))
  return { usuarios, usuario: usuarios[0], hogar, ingredientes, platos, plan, semana2, ajustes: {}, secciones: {}, recientes: { cafe: { nombre: 'Café', fecha: 1 }, 'papel higienico': { nombre: 'Papel higiénico', fecha: 2 } }, recorrido: null, alexa: {}, compra, congelador, congeladorNahia }
}

const datos = crearDatos()

// ===== Avisos a quien escucha (como onSnapshot de Firestore) =====
const oyentes = {
  sesion: new Set(), hogar: new Set(), platos: new Set(), ingredientes: new Set(), plan: new Set(),
  semana2: new Set(), ajustes: new Set(), secciones: new Set(), recientes: new Set(), recorrido: new Set(), alexa: new Set(),
  compra: new Set(), congelador: new Set(), congeladorNahia: new Set(),
}
const foto = {
  sesion: () => (datos.usuario ? { ...datos.usuario, hogarId: datos.hogar.id } : null),
  hogar: () => structuredClone(datos.hogar),
  platos: () => structuredClone([...datos.platos.values()]),
  ingredientes: () => structuredClone([...datos.ingredientes.values()]),
  plan: () => structuredClone(datos.plan),
  semana2: () => structuredClone(datos.semana2),
  ajustes: () => ({ ...datos.ajustes }),
  secciones: () => ({ ...datos.secciones }),
  recientes: () => ({ ...datos.recientes }),
  recorrido: () => (datos.recorrido ? [...datos.recorrido] : null),
  alexa: () => ({ ...datos.alexa }),
  compra: () => structuredClone([...datos.compra.values()]),
  congelador: () => structuredClone([...datos.congelador.values()]),
  congeladorNahia: () => structuredClone([...datos.congeladorNahia.values()]),
}
function escuchar(tipo, aviso) {
  oyentes[tipo].add(aviso)
  queueMicrotask(() => oyentes[tipo].has(aviso) && aviso(foto[tipo]()))
  return () => oyentes[tipo].delete(aviso)
}
function avisar(tipo) {
  const valor = foto[tipo]()
  oyentes[tipo].forEach((aviso) => aviso(valor))
}

// ===== Sesión =====
export const observarSesion = (aviso) => escuchar('sesion', aviso)
export async function entrar() {
  datos.usuario = datos.usuarios[0]
  avisar('sesion')
}
export const entrarConToken = () => entrar()
export async function salir() {
  datos.usuario = null
  avisar('sesion')
}
export const escucharHogar = (aviso) => escuchar('hogar', aviso)
export async function invitar(email) {
  const limpio = email.trim().toLowerCase()
  if (!datos.hogar.invitados.includes(limpio)) datos.hogar.invitados.push(limpio)
  avisar('hogar')
}

// ===== Platos e ingredientes =====
export const escucharPlatos = (aviso) => escuchar('platos', aviso)
export async function guardarPlato(plato) {
  const p = { ...plato, id: plato.id ?? id() }
  datos.platos.set(p.id, structuredClone(p))
  avisar('platos')
  return p.id
}
export async function borrarPlato(platoId) {
  datos.platos.delete(platoId)
  for (const plan of [datos.plan, datos.semana2]) {
    for (const dia of Object.values(plan)) {
      for (const m of Object.keys(dia)) dia[m] = quitarDelHueco(dia[m], platoId)
    }
  }
  avisar('platos')
  avisar('plan')
  avisar('semana2')
}

export const escucharIngredientes = (aviso) => escuchar('ingredientes', aviso)
export async function guardarIngrediente(ingrediente) {
  const i = { ...ingrediente, id: ingrediente.id ?? id() }
  datos.ingredientes.set(i.id, { ...i })
  avisar('ingredientes')
  return i.id
}

// ===== Plan semanal =====
// La Semana 1 se guarda en `datos.plan` (aviso 'plan') y la 2 en `datos.semana2`.
const tipoDe = (semana) => (semana === 'semana2' ? 'semana2' : 'plan')
export const escucharSemana = (semana, aviso) => escuchar(tipoDe(semana), aviso)
// `ids`: lista de 0 a 2 platos, en orden (entrante primero).
export async function guardarHueco(dia, momento, valor, semana = 'semana') {
  datos[tipoDe(semana)][dia][momento] = Array.isArray(valor) ? [...valor] : { cada: { ...valor.cada } }
  avisar(tipoDe(semana))
}
export async function guardarSemana(semana, plan) {
  datos[tipoDe(semana)] = structuredClone(plan)
  avisar(tipoDe(semana))
}
export const escucharAjustes = (aviso) => escuchar('ajustes', aviso)
export const escucharSecciones = (aviso) => escuchar('secciones', aviso)
export const escucharRecientes = (aviso) => escuchar('recientes', aviso)
export async function recordarReciente(clave, nombre) {
  datos.recientes = { ...datos.recientes, [clave]: { nombre, fecha: Date.now() } }
  avisar('recientes')
}
export const escucharAlexa = (aviso) => escuchar('alexa', aviso)
export async function guardarAlexa(cambios) {
  Object.assign(datos.alexa, cambios)
  avisar('alexa')
}
export const escucharRecorrido = (aviso) => escuchar('recorrido', aviso)
export async function guardarRecorrido(secciones) {
  datos.recorrido = [...secciones]
  avisar('recorrido')
}
export async function moverSeccion(vieja, nueva) {
  for (const i of datos.ingredientes.values()) if (i.seccion === vieja) i.seccion = nueva
  for (const c of datos.compra.values()) if (c.extra && c.seccion === vieja) c.seccion = nueva
  for (const [k, s] of Object.entries(datos.secciones)) if (s === vieja) datos.secciones[k] = nueva
  avisar('ingredientes')
  avisar('compra')
  avisar('secciones')
}
export async function aprenderSeccion(nombre, seccion) {
  datos.secciones = { ...datos.secciones, [normalizar(nombre)]: seccion }
  avisar('secciones')
}
export async function guardarAjustes(cambios) {
  datos.ajustes = { ...datos.ajustes, ...cambios }
  avisar('ajustes')
}

// ===== Compra (solo marcas y extras; la lista se calcula) =====
export const escucharCompra = (aviso) => escuchar('compra', aviso)
export async function marcar(clave, marcado) {
  const actual = datos.compra.get(clave) ?? { clave, extra: false }
  datos.compra.set(clave, { ...actual, marcado, marcadoPor: marcado ? datos.usuario?.uid ?? null : null })
  avisar('compra')
}
export async function anadirExtra({ nombre, seccion }) {
  const clave = id()
  datos.compra.set(clave, { clave, extra: true, nombre, seccion, marcado: false, marcadoPor: null })
  avisar('compra')
  return clave
}
export async function cambiarSeccionExtra(clave, seccion) {
  const c = datos.compra.get(clave)
  if (c) c.seccion = seccion
  avisar('compra')
}
export async function nuevaCompra() {
  for (const [clave, c] of datos.compra) {
    if (c.extra && c.marcado) datos.compra.delete(clave)
    else if (!c.extra) datos.compra.delete(clave)
  }
  avisar('compra')
}

// ===== Congelador =====
export const escucharCongelador = (aviso) => escuchar('congelador', aviso)
export async function anadirAlCongelador({ platoId = null, nombre, fecha, origen = null, ingredientes = [] }) {
  const clave = id()
  datos.congelador.set(clave, { id: clave, platoId, nombre, fecha, origen, ingredientes })
  avisar('congelador')
  return clave
}
export async function quitarDelCongelador(clave) {
  datos.congelador.delete(clave)
  avisar('congelador')
}

// ===== Congelador de Nahia =====
export const escucharCongeladorNahia = (aviso) => escuchar('congeladorNahia', aviso)
export async function anadirParaNahia({ platoId = null, nombre, ingredientes = [], detalle = '', fecha }) {
  const clave = id()
  datos.congeladorNahia.set(clave, { id: clave, platoId, nombre, ingredientes, detalle, fecha })
  avisar('congeladorNahia')
}
export async function editarDeNahia(clave, { platoId = null, nombre, ingredientes = [], detalle = '', fecha }) {
  datos.congeladorNahia.set(clave, { id: clave, platoId, nombre, ingredientes, detalle, fecha })
  avisar('congeladorNahia')
}
export async function quitarDeNahia(clave) {
  datos.congeladorNahia.delete(clave)
  avisar('congeladorNahia')
}
