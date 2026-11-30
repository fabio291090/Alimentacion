// Filas grises con brillo mientras llegan los datos (nada de «Cargando…»).
export default function SiluetaFilas({ n = 5 }) {
  return (
    <div className="tarjeta" aria-busy="true">
      {Array.from({ length: n }, (_, i) => (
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
