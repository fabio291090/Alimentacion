import { useState } from 'react'
import HojaCongelar from '../componentes/HojaCongelar.jsx'
import Icono from '../componentes/Icono.jsx'
import Raciones from '../componentes/Raciones.jsx'
import {
  DIAS, RACIONES_COMIDA, anadirAlCongelador, anadirParaNahia, escucharCongeladorNahia, escucharIngredientes, escucharPlatos,
  fechaCorta, fechaLocal, quitarDeNahia, quitarDelCongelador, useCongelador, useDatos,
} from '../datos/index.js'

// Lo de Nahia que lleva este tiempo o más sale en color de aviso.
const DIAS_AVISO_NAHIA = 30

// Días desde una fecha «AAAA-MM-DD» hasta hoy.
function diasDesde(fecha) {
  const [a, m, d] = fecha.split('-').map(Number)
  const [ha, hm, hd] = fechaLocal().split('-').map(Number)
  return Math.round((Date.UTC(ha, hm - 1, hd) - Date.UTC(a, m - 1, d)) / 86400000)
}
const textoDias = (n) => (n <= 0 ? 'hoy' : n === 1 ? 'ayer' : `hace ${n} días`)

// Ingredientes de una ración: los elegidos de la lista o el texto de antes.
const ingredientesDe = (c, ingredientes) => (c.ingredientes?.length
  ? c.ingredientes.map((id) => ingredientes.get(id)?.nombre).filter(Boolean).join(', ')
  : c.detalle ?? '')

const nombreDia = (clave) => DIAS.find((d) => d.clave === clave).nombre.toLocaleLowerCase('es')

// Cada documento es una ración para una persona. En pantalla se
// juntan las del mismo plato y día: [{ clave, docs }] por fecha.
function agrupar(congelados) {
  const grupos = new Map()
  for (const c of [...congelados].sort((a, b) => (a.fecha ?? '').localeCompare(b.fecha ?? ''))) {
    const clave = `${c.platoId ?? c.nombre}|${c.fecha}`
    if (!grupos.has(clave)) grupos.set(clave, [])
    grupos.get(clave).push(c)
  }
  return [...grupos].map(([clave, docs]) => ({ clave, docs }))
}

// «−»: quita primero una libre y sin «Cocinado» de Hoy (así el botón de Hoy
// sigue marcado), luego una libre, y si no, cualquiera.
function cualQuitar(docs, para) {
  return docs.find((c) => !para.has(c.id) && !c.origen) ?? docs.find((c) => !para.has(c.id)) ?? docs.at(-1)
}

// Lo que hay en el congelador, para qué comida va cada cosa y qué falta.
// Diseño: docs/REDISENO1_ANALISIS.md («Lote y congelador»).
export default function Congelador({ alVolver }) {
  const congelador = useCongelador()
  const platos = useDatos(escucharPlatos)
  const deNahia = useDatos(escucharCongeladorNahia)
  const guardados = useDatos(escucharIngredientes)
  const ingredientes = new Map((guardados ?? []).map((i) => [i.id, i]))
  const [vista, setVista] = useState('nuestro')
  const [anadiendo, setAnadiendo] = useState(false)
  // Raciones de Nahia que se están editando (un grupo: mismo nombre, ingredientes y día).
  const [editando, setEditando] = useState(null)
  const porId = new Map((platos ?? []).map((p) => [p.id, p]))
  const nombreDe = (c) => porId.get(c.platoId)?.nombre ?? c.nombre

  let cuerpo
  if (vista === 'nahia') {
    cuerpo = <VistaNahia deNahia={deNahia} ingredientes={ingredientes} alAnadir={() => setAnadiendo(true)} alEditar={setEditando} />
  } else if (!congelador || !platos) {
    cuerpo = (
      <div className="tarjeta" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="fila">
            <div className="fila-txt silueta-lineas">
              <div className="silueta silueta-linea" />
              <div className="silueta silueta-linea-peq" />
            </div>
          </div>
        ))}
      </div>
    )
  } else {
    const lista = congelador.congelados
    const grupos = agrupar(lista)
    cuerpo = (
      <>
        {congelador.faltan.map((f) => (
          <p key={`${f.dia}.${f.momento}.${f.platoId}`} className="aviso-congelador" role="alert">
            <Icono nombre="circle-alert" />
            <span>
              La {f.momento} del {nombreDia(f.dia)} pide <b>{porId.get(f.platoId)?.nombre ?? 'un plato'}</b>{' '}
              ({f.raciones} {f.raciones === 1 ? 'ración' : 'raciones'}) y {f.quedan
                ? `solo queda ${f.quedan}`
                : 'no queda'}. Cambiad el plato o cocinadlo.
            </span>
          </p>
        ))}
        {lista.length === 0 ? (
          <div className="vacio-blq">
            <Icono nombre="snowflake" />
            <b>El congelador está vacío</b>
            <span>Cuando cocinéis el doble, pulsad «Cocinado: la mitad al congelador» en Hoy.</span>
          </div>
        ) : (
          <>
            <h2 className="seccion-t">{lista.length} {lista.length === 1 ? 'ración' : 'raciones'}</h2>
            <div className="tarjeta">
              {grupos.map(({ clave, docs }) => {
                const c = docs[0]
                const asignadas = docs.map((d) => congelador.para.get(d.id)).filter(Boolean)
                const libres = docs.length - asignadas.length
                const paras = [...new Map(asignadas.map((p) => [`${p.dia}.${p.momento}`, p])).values()]
                return (
                  <div key={clave} className="fila congelado">
                    <span className="fila-txt">
                      <span className="fila-nombre">{nombreDe(c)}</span>
                      {c.ingredientes?.length > 0 && <span className="fila-sec">{ingredientesDe(c, ingredientes)}</span>}
                      <span className="fila-sec">
                        Del {fechaCorta(c.fecha)}
                        {paras.map((p) => (
                          <span key={`${p.dia}.${p.momento}`}>
                            {' · '}<b className="texto-frio">Para la {p.momento} del {nombreDia(p.dia)}</b>
                          </span>
                        ))}
                        {libres > 0 && ` · ${libres === docs.length && libres === 1 ? 'Libre' : `${libres} libre${libres > 1 ? 's' : ''}`}`}
                      </span>
                    </span>
                    <Raciones
                      n={docs.length}
                      nombre={nombreDe(c)}
                      alQuitar={() => quitarDelCongelador(cualQuitar(docs, congelador.para).id)}
                      alSumar={() => anadirAlCongelador({ platoId: c.platoId ?? null, nombre: c.nombre, fecha: c.fecha, ingredientes: c.ingredientes ?? [] })}
                    />
                  </div>
                )
              })}
            </div>
            <p className="nota-texto">
              Cada ración es para una persona: una comida de los dos gasta {RACIONES_COMIDA}. Lo que se
              come según la semana se quita solo; si sobra o se congela más, ajustadlo con − y +.
            </p>
          </>
        )}
        <button type="button" className="boton boton-sec pulsable" onClick={() => setAnadiendo(true)}>
          <Icono nombre="plus" />
          Añadir a mano
        </button>
      </>
    )
  }

  return (
    <>
      <header className="cabecera">
        <button type="button" className="icono-btn pulsable" onClick={alVolver} aria-label="Volver">
          <Icono nombre="arrow-left" />
        </button>
        <h1 className="cabecera-titulo cabecera-titulo-peq">Congelador</h1>
      </header>
      <main className="cuerpo">
        <div className="segm segm-dos segm-congelador" role="group" aria-label="Ver nuestro congelador o el de Nahia">
          {[['nuestro', 'Nuestro', congelador?.congelados.length], ['nahia', 'Nahia', deNahia?.length]].map(([v, nombre, n]) => (
            <button
              key={v}
              type="button"
              className={vista === v ? 'segm-elegido' : ''}
              aria-pressed={vista === v}
              onClick={() => setVista(v)}
            >
              {nombre}{n !== undefined && ` · ${n}`}
            </button>
          ))}
        </div>
        {cuerpo}
      </main>
      {anadiendo && (
        <HojaCongelar para={vista} platos={platos ?? []} racionesIniciales={vista === 'nahia' ? 1 : RACIONES_COMIDA}
          alCerrar={() => setAnadiendo(false)} />
      )}
      {editando && <HojaCongelar para="nahia" platos={platos ?? []} grupo={editando} alCerrar={() => setEditando(null)} />}
    </>
  )
}

// Congelador de Nahia: aparte de lo nuestro y a mano (no lo toca la semana).
// Lo más antiguo primero, con los días que lleva.
function VistaNahia({ deNahia, ingredientes, alAnadir, alEditar }) {
  if (!deNahia) {
    return (
      <div className="tarjeta" aria-busy="true">
        {[0, 1].map((i) => (
          <div key={i} className="fila">
            <div className="fila-txt silueta-lineas">
              <div className="silueta silueta-linea" />
              <div className="silueta silueta-linea-peq" />
            </div>
          </div>
        ))}
      </div>
    )
  }
  const boton = (
    <button type="button" className="boton boton-sec pulsable" onClick={alAnadir}>
      <Icono nombre="plus" />
      Añadir para Nahia
    </button>
  )
  if (deNahia.length === 0) {
    return (
      <>
        <div className="vacio-blq">
          <Icono nombre="snowflake" />
          <b>No hay nada de Nahia</b>
          <span>Cuando le congeléis comida, añadidla aquí y quitadla con − al sacarla.</span>
        </div>
        {boton}
      </>
    )
  }
  const grupos = agrupar(deNahia.map((c) => ({
    ...c, nombre: `${c.nombre}|${(c.ingredientes ?? []).join()}|${c.detalle ?? ''}`, titulo: c.nombre,
  })))
  const viejas = deNahia.filter((c) => diasDesde(c.fecha) >= DIAS_AVISO_NAHIA).length
  return (
    <>
      {viejas > 0 && (
        <p className="aviso-congelador" role="alert">
          <Icono nombre="circle-alert" />
          <span>
            {viejas === 1 ? 'Una ración lleva' : `${viejas} raciones llevan`} un mes o más en el congelador:
            gastadla{viejas === 1 ? '' : 's'} antes.
          </span>
        </p>
      )}
      <h2 className="seccion-t">{deNahia.length} {deNahia.length === 1 ? 'ración' : 'raciones'}</h2>
      <div className="tarjeta">
        {grupos.map(({ clave, docs }) => {
          const c = docs[0]
          const dias = diasDesde(c.fecha)
          return (
            <div key={clave} className="fila congelado">
              <button
                type="button"
                className="fila-txt fila-txt-boton"
                aria-label={`Editar ${c.titulo}`}
                onClick={() => alEditar(docs.map((d) => ({ ...d, nombre: d.titulo })))}
              >
                <span className="fila-nombre">{c.titulo}</span>
                {ingredientesDe(c, ingredientes) && <span className="fila-sec">{ingredientesDe(c, ingredientes)}</span>}
                <span className={`fila-sec ${dias >= DIAS_AVISO_NAHIA ? 'texto-aviso' : ''}`}>
                  Del {fechaCorta(c.fecha)} · {textoDias(dias)}
                </span>
              </button>
              <Raciones
                n={docs.length}
                nombre={c.titulo}
                alQuitar={() => quitarDeNahia(docs[0].id)}
                alSumar={() => anadirParaNahia({
                  platoId: c.platoId ?? null, nombre: c.titulo, ingredientes: c.ingredientes ?? [], detalle: c.detalle ?? '', fecha: c.fecha,
                })}
              />
            </div>
          )
        })}
      </div>
      {boton}
    </>
  )
}
