import { useEffect, useState } from 'react'

// Escucha una fuente de datos mientras la pantalla está abierta.
// Devuelve undefined hasta que llega el primer dato (para enseñar siluetas).
export function useDatos(escuchar) {
  const [valor, setValor] = useState()
  useEffect(() => escuchar(setValor), [escuchar])
  return valor
}
