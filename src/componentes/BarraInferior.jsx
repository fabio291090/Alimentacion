import Icono from './Icono.jsx'

const PESTANAS = [
  { id: 'semana', icono: 'calendar_view_week', texto: 'Semana' },
  { id: 'platos', icono: 'menu_book', texto: 'Platos' },
  { id: 'compra', icono: 'shopping_cart', texto: 'Compra' },
]

export default function BarraInferior({ actual, alCambiar }) {
  return (
    <nav className="barra-inferior" aria-label="Pantallas">
      {PESTANAS.map(({ id, icono, texto }) => {
        const elegida = id === actual
        return (
          <button
            key={id}
            type="button"
            className={`pestana pulsable ${elegida ? 'pestana-elegida' : ''}`}
            aria-current={elegida ? 'page' : undefined}
            onClick={() => alCambiar(id)}
          >
            <span className="pestana-pildora">
              <Icono nombre={icono} lleno={elegida} />
            </span>
            {texto}
          </button>
        )
      })}
    </nav>
  )
}
