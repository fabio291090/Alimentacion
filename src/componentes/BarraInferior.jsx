import Icono from './Icono.jsx'
import { useListaCompra } from '../datos/index.js'

const PESTANAS = [
  { id: 'semana', icono: 'calendar_view_week', texto: 'Semana' },
  { id: 'platos', icono: 'menu_book', texto: 'Platos' },
  { id: 'compra', icono: 'shopping_cart', texto: 'Compra' },
  { id: 'variedad', icono: 'nutrition', texto: 'Variedad' },
]

export default function BarraInferior({ actual, alCambiar }) {
  const lista = useListaCompra()
  // Lo que falta por meter en el carro.
  const faltan = lista ? lista.cosas.filter((c) => !c.marcado).length : 0

  return (
    <nav className="barra-inferior" aria-label="Pantallas">
      {PESTANAS.map(({ id, icono, texto }) => {
        const elegida = id === actual
        const globo = id === 'compra' && faltan > 0 ? faltan : null
        return (
          <button
            key={id}
            type="button"
            className={`pestana pulsable ${elegida ? 'pestana-elegida' : ''}`}
            aria-current={elegida ? 'page' : undefined}
            aria-label={globo ? `${texto}, faltan ${globo}` : undefined}
            onClick={() => alCambiar(id)}
          >
            <span className="pestana-pildora">
              <Icono nombre={icono} lleno={elegida} />
              {globo && <span className="globo" aria-hidden="true">{globo}</span>}
            </span>
            {texto}
          </button>
        )
      })}
    </nav>
  )
}
