// Pruebas de firestore.rules contra el emulador: npm run probar-reglas
import { readFileSync } from 'node:fs'
import { after, before, beforeEach, test } from 'node:test'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing'
import {
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'

let entorno
const HOGAR = 'hogar-1'

before(async () => {
  entorno = await initializeTestEnvironment({
    projectId: 'demo-alimentacion',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  })
})
after(() => entorno.cleanup())

beforeEach(async () => {
  await entorno.clearFirestore()
  await entorno.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore()
    await setDoc(doc(db, 'hogares', HOGAR), {
      nombre: 'Casa',
      miembros: ['fabio'],
      invitados: ['ainhoa@gmail.com'],
      nombres: { fabio: 'Fabio' },
    })
    await setDoc(doc(db, `hogares/${HOGAR}/platos/p1`), { nombre: 'Lentejas' })
  })
})

const como = (uid, email, verificado = true) =>
  entorno.authenticatedContext(uid, { email, email_verified: verificado }).firestore()
const fabio = () => como('fabio', 'fabio@gmail.com')
const ainhoa = (verificado) => como('ainhoa', 'ainhoa@gmail.com', verificado)
const extrano = () => como('pepe', 'pepe@gmail.com')

const unirse = (db) =>
  updateDoc(doc(db, 'hogares', HOGAR), {
    miembros: arrayUnion('ainhoa'),
    invitados: arrayRemove('ainhoa@gmail.com'),
    'nombres.ainhoa': 'Ainhoa',
  })

test('sin sesión no se lee nada', async () => {
  const db = entorno.unauthenticatedContext().firestore()
  await assertFails(getDoc(doc(db, 'hogares', HOGAR)))
  await assertFails(getDoc(doc(db, `hogares/${HOGAR}/platos/p1`)))
})

test('un miembro lee y escribe su hogar y sus datos', async () => {
  const db = fabio()
  await assertSucceeds(getDocs(query(collection(db, 'hogares'), where('miembros', 'array-contains', 'fabio'))))
  await assertSucceeds(getDoc(doc(db, `hogares/${HOGAR}/platos/p1`)))
  await assertSucceeds(setDoc(doc(db, `hogares/${HOGAR}/plan/semana`), { lun: { comida: 'p1' } }, { merge: true }))
  await assertSucceeds(updateDoc(doc(db, 'hogares', HOGAR), { invitados: arrayUnion('otro@gmail.com') }))
})

test('un miembro no puede dejar el hogar sin miembros ni borrarlo', async () => {
  const db = fabio()
  await assertFails(updateDoc(doc(db, 'hogares', HOGAR), { miembros: [] }))
  const { deleteDoc } = await import('firebase/firestore')
  await assertFails(deleteDoc(doc(db, 'hogares', HOGAR)))
})

test('un extraño no lee ni escribe nada', async () => {
  const db = extrano()
  await assertFails(getDoc(doc(db, 'hogares', HOGAR)))
  await assertFails(getDocs(query(collection(db, 'hogares'), where('miembros', 'array-contains', 'fabio'))))
  await assertFails(getDoc(doc(db, `hogares/${HOGAR}/platos/p1`)))
  await assertFails(setDoc(doc(db, `hogares/${HOGAR}/platos/p2`), { nombre: 'x' }))
  await assertFails(updateDoc(doc(db, 'hogares', HOGAR), { miembros: arrayUnion('pepe') }))
})

test('la invitada encuentra el hogar y se une', async () => {
  const db = ainhoa()
  await assertSucceeds(getDocs(query(collection(db, 'hogares'), where('invitados', 'array-contains', 'ainhoa@gmail.com'))))
  await assertFails(getDoc(doc(db, `hogares/${HOGAR}/platos/p1`)))
  await assertSucceeds(unirse(db))
  await assertSucceeds(getDoc(doc(db, `hogares/${HOGAR}/platos/p1`)))
})

test('la invitada no puede hacer otra cosa que unirse', async () => {
  const db = ainhoa()
  // Cambiar el nombre del hogar o colar a otro.
  await assertFails(updateDoc(doc(db, 'hogares', HOGAR), { nombre: 'Mío' }))
  await assertFails(updateDoc(doc(db, 'hogares', HOGAR), {
    miembros: arrayUnion('ainhoa', 'pepe'),
    invitados: arrayRemove('ainhoa@gmail.com'),
  }))
  // Echar a Fabio.
  await assertFails(updateDoc(doc(db, 'hogares', HOGAR), {
    miembros: ['ainhoa'],
    invitados: arrayRemove('ainhoa@gmail.com'),
  }))
  // Cambiar el nombre de Fabio.
  await assertFails(updateDoc(doc(db, 'hogares', HOGAR), {
    miembros: arrayUnion('ainhoa'),
    invitados: arrayRemove('ainhoa@gmail.com'),
    'nombres.fabio': 'X',
  }))
})

test('con el correo sin verificar no se une', async () => {
  await assertFails(unirse(ainhoa(false)))
})

test('cada uno solo crea hogares a su nombre', async () => {
  const db = extrano()
  await assertSucceeds(setDoc(doc(db, 'hogares', 'h2'), {
    nombre: 'Casa', miembros: ['pepe'], invitados: [], nombres: { pepe: 'Pepe' },
  }))
  await assertFails(setDoc(doc(db, 'hogares', 'h3'), {
    nombre: 'Casa', miembros: ['pepe', 'fabio'], invitados: [], nombres: {},
  }))
  await assertFails(setDoc(doc(db, 'hogares', 'h4'), {
    nombre: 'Casa', miembros: ['fabio'], invitados: [], nombres: {},
  }))
})
