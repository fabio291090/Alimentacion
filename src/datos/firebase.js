// Datos en Firebase: Auth con Google y Firestore con caché sin conexión.
// Mismas funciones que demo.js. Modelo de datos en CONTEXTO.md.
import { initializeApp } from 'firebase/app'
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import {
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  initializeFirestore,
  limit,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { DIAS, SECCIONES, fechaLocal, idsDelHueco, quitarDelHueco, semanaDe, sumarDias } from './catalogo.js'
import { seccionNueva } from './secciones.js'
import { consumidos } from './congelador.js'
import { normalizar } from './texto.js'
import { olvidarCuentaGoogle } from './google.js'

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
})
const auth = getAuth(app)
const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
})

const id = () => crypto.randomUUID()

// Sin conexión, la promesa de una escritura no termina hasta sincronizar:
// se lanza y no se espera. El dato ya está en la caché local.
function escribir(promesa) {
  promesa.catch((error) => console.error('No se pudo guardar', error))
}

// ===== Sesión y hogar =====
let usuario = null
const ultimas = {} // última versión de cada semana recibida, para borrarPlato

async function buscarOCrearHogar(u) {
  const email = (u.email ?? '').toLowerCase()
  const nombre = u.displayName?.split(' ')[0] || email.split('@')[0]
  const hogares = collection(db, 'hogares')

  const mio = await getDocs(query(hogares, where('miembros', 'array-contains', u.uid), limit(1)))
  if (!mio.empty) return mio.docs[0].id

  const invitado = await getDocs(query(hogares, where('invitados', 'array-contains', email), limit(1)))
  // Sin conexión las búsquedas salen de la caché: si no encuentran nada, no
  // se crea un hogar nuevo (sería uno vacío y duplicado).
  if (mio.metadata.fromCache || invitado.metadata.fromCache) {
    throw new Error('Sin conexión y sin hogar guardado en este dispositivo')
  }
  if (!invitado.empty) {
    const ref = invitado.docs[0].ref
    await updateDoc(ref, {
      miembros: arrayUnion(u.uid),
      invitados: arrayRemove(email),
      [`nombres.${u.uid}`]: nombre,
    })
    return ref.id
  }

  const hogarId = id()
  await setDoc(doc(hogares, hogarId), {
    nombre: 'Casa',
    miembros: [u.uid],
    invitados: [],
    nombres: { [u.uid]: nombre },
  })
  return hogarId
}

function leerHogarGuardado(uid) {
  try {
    return localStorage.getItem(`hogar:${uid}`)
  } catch {
    return null
  }
}
function guardarHogar(uid, hogarId) {
  try {
    localStorage.setItem(`hogar:${uid}`, hogarId)
  } catch {
    // Sin almacenamiento: se volverá a buscar la próxima vez.
  }
}

export function observarSesion(aviso) {
  return onAuthStateChanged(auth, async (u) => {
    if (!u) {
      usuario = null
      aviso(null)
      return
    }
    try {
      // El hogar recordado en este dispositivo abre al momento, también sin conexión.
      const guardado = leerHogarGuardado(u.uid)
      const hogarId = guardado ?? await buscarOCrearHogar(u)
      if (!guardado) guardarHogar(u.uid, hogarId)
      usuario = { uid: u.uid, nombre: u.displayName ?? '', email: (u.email ?? '').toLowerCase(), hogarId }
      aviso({ ...usuario })
      repasarCongelador()
      migrarSecciones()
    } catch (error) {
      console.error('No se pudo abrir el hogar', error)
      usuario = null
      aviso(null)
    }
  })
}

export async function entrar() {
  await signInWithPopup(auth, new GoogleAuthProvider())
}

// Con el token del selector de Google (ver google.js): sin abrir ventana.
export async function entrarConToken(idToken) {
  await signInWithCredential(auth, GoogleAuthProvider.credential(idToken))
}

export async function salir() {
  olvidarCuentaGoogle()
  await signOut(auth)
}

const ruta = (...partes) => ['hogares', usuario.hogarId, ...partes].join('/')

export function escucharHogar(aviso) {
  return onSnapshot(
    doc(db, ruta()),
    (d) => aviso(d.exists() ? { id: d.id, ...d.data() } : null),
    (error) => {
      console.error('No se pudo leer el hogar', error)
      aviso(null)
    },
  )
}

export async function invitar(email) {
  const limpio = email.trim().toLowerCase()
  escribir(updateDoc(doc(db, ruta()), { invitados: arrayUnion(limpio) }))
}

// ===== Colecciones =====
function escucharColeccion(nombre, aviso, clave = 'id') {
  return onSnapshot(collection(db, ruta(nombre)), (s) =>
    aviso(s.docs.map((d) => ({ ...d.data(), [clave]: d.id }))),
  )
}

export const escucharPlatos = (aviso) => escucharColeccion('platos', aviso)
export async function guardarPlato(plato) {
  const { id: platoId = id(), ...datos } = plato
  escribir(setDoc(doc(db, ruta('platos', platoId)), datos))
  return platoId
}
export async function borrarPlato(platoId) {
  const batch = writeBatch(db)
  batch.delete(doc(db, ruta('platos', platoId)))
  // Lo quita de los huecos de las semanas que lo usaban.
  for (const [semana, plan] of Object.entries(ultimas)) {
    const cambios = {}
    for (const { clave } of DIAS) {
      for (const m of ['comida', 'cena']) {
        const valor = plan?.[clave]?.[m]
        if (idsDelHueco(valor).includes(platoId)) cambios[clave] = { ...cambios[clave], [m]: quitarDelHueco(valor, platoId) }
      }
    }
    if (Object.keys(cambios).length) batch.set(doc(db, ruta('plan', semana)), cambios, { merge: true })
  }
  escribir(batch.commit())
}

export const escucharIngredientes = (aviso) => escucharColeccion('ingredientes', aviso)
export async function guardarIngrediente(ingrediente) {
  const { id: ingId = id(), ...datos } = ingrediente
  escribir(setDoc(doc(db, ruta('ingredientes', ingId)), datos))
  return ingId
}

// ===== Plan semanal =====
const semanaVacia = () =>
  Object.fromEntries(DIAS.map(({ clave }) => [clave, { comida: null, cena: null }]))
const conHuecos = (datos) => Object.fromEntries(
  Object.entries(semanaVacia()).map(([dia, huecos]) => [dia, { ...huecos, ...datos?.[dia] }]),
)
// `semana`: 'semana' (Semana 1) o 'semana2'.
export function escucharSemana(semana, aviso) {
  return onSnapshot(doc(db, ruta('plan', semana)), (d) => {
    ultimas[semana] = conHuecos(d.exists() ? d.data() : {})
    aviso(ultimas[semana])
  })
}
// Sustituye la semana entera (copiar una en la otra).
export async function guardarSemana(semana, plan) {
  escribir(setDoc(doc(db, ruta('plan', semana)), structuredClone(plan)))
}
export function escucharAjustes(aviso) {
  return onSnapshot(doc(db, ruta('plan', 'ajustes')), (d) => aviso(d.exists() ? d.data() : {}))
}
export async function guardarAjustes(cambios) {
  escribir(setDoc(doc(db, ruta('plan', 'ajustes')), cambios, { merge: true }))
}
// `ids`: lista de 0 a 2 platos, en orden (entrante primero). Con `merge` la
// lista se sustituye entera.
// `valor`: lista de ids, o { cada: { [uid]: [id] } } para una cena de cada
// uno. Se sustituye el hueco entero (mergeFields), sin mezclar con lo de antes.
export async function guardarHueco(dia, momento, valor, semana = 'semana') {
  const nuevo = Array.isArray(valor) ? [...valor] : { cada: { ...valor.cada } }
  escribir(setDoc(
    doc(db, ruta('plan', semana)),
    { [dia]: { [momento]: nuevo } },
    { mergeFields: [`${dia}.${momento}`] },
  ))
}

// ===== Compra (solo marcas y extras; la lista se calcula) =====
export const escucharCompra = (aviso) => escucharColeccion('compra', aviso, 'clave')
export async function marcar(clave, marcado) {
  escribir(setDoc(
    doc(db, ruta('compra', clave)),
    { marcado, marcadoPor: marcado ? usuario.uid : null },
    { merge: true },
  ))
}
export async function anadirExtra({ nombre, seccion }) {
  const clave = id()
  escribir(setDoc(doc(db, ruta('compra', clave)), {
    extra: true, nombre, seccion, marcado: false, marcadoPor: null,
  }))
  return clave
}
export async function cambiarSeccionExtra(clave, seccion) {
  escribir(setDoc(doc(db, ruta('compra', clave)), { seccion }, { merge: true }))
}
export async function nuevaCompra() {
  const s = await getDocs(collection(db, ruta('compra')))
  const batch = writeBatch(db)
  s.forEach((d) => {
    const c = d.data()
    if (!c.extra || c.marcado) batch.delete(d.ref)
  })
  escribir(batch.commit())
}

// Secciones que se aprendieron al importar una lista: { nombre sin tildes: sección }.
export function escucharSecciones(aviso) {
  return onSnapshot(doc(db, ruta('ajustes', 'secciones')), (d) => aviso(d.exists() ? d.data() : {}))
}
export async function aprenderSeccion(nombre, seccion) {
  escribir(setDoc(doc(db, ruta('ajustes', 'secciones')), { [normalizar(nombre)]: seccion }, { merge: true }))
}

// Lo apuntado a mano (ajustes/recientes: { clave: { nombre, fecha en ms } }).
// Cada producto es un campo: dos móviles a la vez no se pisan.
export function escucharRecientes(aviso) {
  return onSnapshot(doc(db, ruta('ajustes', 'recientes')), (d) => aviso(d.exists() ? d.data() : {}))
}
export async function recordarReciente(clave, nombre) {
  escribir(setDoc(doc(db, ruta('ajustes', 'recientes')), { [clave]: { nombre, fecha: Date.now() } }, { merge: true }))
}

// ===== Alexa (ajustes/alexa: { vaciar: enlace de la rutina que vacía su lista }) =====
export function escucharAlexa(aviso) {
  return onSnapshot(doc(db, ruta('ajustes', 'alexa')), (d) => aviso(d.exists() ? d.data() : {}))
}
export async function guardarAlexa(cambios) {
  escribir(setDoc(doc(db, ruta('ajustes', 'alexa')), cambios, { merge: true }))
}

// ===== Secciones del recorrido (ajustes/recorrido: { secciones: [nombres] }) =====
// null si el hogar aún no tiene las suyas (se usan las de SECCIONES).
export function escucharRecorrido(aviso) {
  return onSnapshot(doc(db, ruta('ajustes', 'recorrido')), (d) => aviso(d.exists() ? d.data().secciones ?? null : null))
}
export async function guardarRecorrido(secciones) {
  escribir(setDoc(doc(db, ruta('ajustes', 'recorrido')), { secciones }, { merge: true }))
}
// Todo lo que está en la sección `vieja` pasa a `nueva` (al renombrar o
// borrar una sección): ingredientes, extras de la compra y lo aprendido.
export async function moverSeccion(vieja, nueva) {
  const batch = writeBatch(db)
  ;(await getDocs(collection(db, ruta('ingredientes')))).forEach((d) => {
    if (d.data().seccion === vieja) batch.update(d.ref, { seccion: nueva })
  })
  ;(await getDocs(collection(db, ruta('compra')))).forEach((d) => {
    if (d.data().extra && d.data().seccion === vieja) batch.update(d.ref, { seccion: nueva })
  })
  const refAprendidas = doc(db, ruta('ajustes', 'secciones'))
  const aprendidas = (await getDoc(refAprendidas)).data() ?? {}
  const cambios = Object.fromEntries(Object.entries(aprendidas).filter(([, s]) => s === vieja).map(([k]) => [k, nueva]))
  if (Object.keys(cambios).length) batch.set(refAprendidas, cambios, { merge: true })
  escribir(batch.commit())
}

// Una vez por hogar (5-dic-2026): pasa ingredientes, extras y lo aprendido
// de las secciones antiguas a las del recorrido y crea ajustes/recorrido.
// Sin conexión no hace nada: se intenta al volver a entrar.
async function migrarSecciones() {
  if (!navigator.onLine || !usuario) return
  try {
    const refRecorrido = doc(db, ruta('ajustes', 'recorrido'))
    if ((await getDoc(refRecorrido)).exists()) return
    const batch = writeBatch(db)
    ;(await getDocs(collection(db, ruta('ingredientes')))).forEach((d) => {
      const { nombre, seccion } = d.data()
      const nueva = seccionNueva(nombre, seccion)
      if (nueva !== seccion) batch.update(d.ref, { seccion: nueva })
    })
    ;(await getDocs(collection(db, ruta('compra')))).forEach((d) => {
      const { extra, nombre, seccion } = d.data()
      const nueva = extra ? seccionNueva(nombre, seccion) : seccion
      if (nueva !== seccion) batch.update(d.ref, { seccion: nueva })
    })
    const refAprendidas = doc(db, ruta('ajustes', 'secciones'))
    const aprendidas = (await getDoc(refAprendidas)).data()
    if (aprendidas) {
      batch.set(refAprendidas, Object.fromEntries(Object.entries(aprendidas).map(([k, s]) => [k, seccionNueva(k, s)])))
    }
    batch.set(refRecorrido, { secciones: SECCIONES })
    await batch.commit()
  } catch (error) {
    console.error('No se pudieron pasar las secciones nuevas', error)
  }
}

// ===== Congelador (docs/CONGELADOR_DATOS.md) =====
export const escucharCongelador = (aviso) => escucharColeccion('congelador', aviso)
export async function anadirAlCongelador({ platoId = null, nombre, fecha, origen = null, ingredientes = [] }) {
  const clave = id()
  escribir(setDoc(doc(db, ruta('congelador', clave)), { platoId, nombre, fecha, origen, ingredientes }))
  return clave
}
export async function quitarDelCongelador(clave) {
  escribir(deleteDoc(doc(db, ruta('congelador', clave))))
}

// Congelador de Nahia: aparte, a mano, sin plan ni repaso. Una ración por
// documento: { platoId, nombre, ingredientes: [id], detalle (texto de antes), fecha }.
export const escucharCongeladorNahia = (aviso) => escucharColeccion('congelador-nahia', aviso)
export async function anadirParaNahia({ platoId = null, nombre, ingredientes = [], detalle = '', fecha }) {
  escribir(setDoc(doc(db, ruta('congelador-nahia', id())), { platoId, nombre, ingredientes, detalle, fecha }))
}
export async function editarDeNahia(clave, { platoId = null, nombre, ingredientes = [], detalle = '', fecha }) {
  escribir(updateDoc(doc(db, ruta('congelador-nahia', clave)), { platoId, nombre, ingredientes, detalle, fecha }))
}
export async function quitarDeNahia(clave) {
  escribir(deleteDoc(doc(db, ruta('congelador-nahia', clave))))
}

// Borra lo que ya se comió (días pasados con platos «del congelador»). Va en
// una transacción para que dos móviles a la vez no borren dos veces. Sin
// conexión no hace nada: se repasa al volver.
async function repasarCongelador() {
  if (!navigator.onLine || !usuario) return
  const ayer = sumarDias(fechaLocal(), -1)
  try {
    const lista = await getDocs(collection(db, ruta('congelador')))
    const congelados = lista.docs.map((d) => ({ ...d.data(), id: d.id }))
    await runTransaction(db, async (t) => {
      const refEstado = doc(db, ruta('congelador-repaso', 'estado'))
      const estado = await t.get(refEstado)
      if (!estado.exists()) {
        t.set(refEstado, { hasta: ayer })
        return
      }
      const hasta = estado.data().hasta
      if (!hasta || hasta >= ayer) return
      const leer = async (n) => (await t.get(doc(db, ruta('plan', n)))).data() ?? {}
      const ajustes = await leer('ajustes')
      const planes = { semana: await leer('semana'), semana2: await leer('semana2') }
      const refs = consumidos((f) => planes[semanaDe(f, ajustes)], congelados, hasta, ayer).map((c) => doc(db, ruta('congelador', c)))
      const siguen = await Promise.all(refs.map((r) => t.get(r)))
      siguen.forEach((d, i) => d.exists() && t.delete(refs[i]))
      t.set(refEstado, { hasta: ayer })
    })
  } catch (error) {
    console.error('No se pudo repasar el congelador', error)
  }
}
// Por si la app se queda abierta de un día para otro.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') repasarCongelador()
})
