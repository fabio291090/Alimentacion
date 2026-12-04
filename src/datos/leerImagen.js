// Leer el texto de una captura de pantalla (la lista de la compra de Alexa)
// en el propio móvil, sin mandar la imagen a ningún sitio. Usa Tesseract.js
// (dependencia npm, en su propio trozo: solo se carga al leer una captura).
// La primera vez baja de jsDelivr su motor y el idioma español (unos MB) y
// luego quedan guardados para usarlo sin conexión.

// `alAvanzar(0..1)` informa del progreso. Devuelve el texto leído.
export async function leerTextoDeImagen(imagen, alAvanzar = () => {}) {
  const tesseract = await import('tesseract.js')
  const createWorker = tesseract.createWorker ?? tesseract.default.createWorker
  const worker = await createWorker('spa', 1, {
    logger: (m) => m.status === 'recognizing text' && alAvanzar(m.progress),
  })
  try {
    const { data } = await worker.recognize(imagen)
    return data.text
  } finally {
    await worker.terminate()
  }
}

// Textos de la pantalla de Alexa que no son productos.
const RUIDO = [
  /^compra\b/i, /a[ñn]adir elemento/i, /^ordenar por/i, /m[áa]s reciente/i, /pregunta a alexa/i,
  /^lista(s)? de la compra/i, /^\d{1,2}[:.]\d{2}/, /kb\/s/i, /^[<‹]\s*compra/i,
]

// De todo el texto leído, solo las líneas que parecen productos: empieza
// después de «Añadir elemento» u «Ordenar por» (si salen), se para en
// «Completados» (lo ya comprado), quita la barra del móvil y los botones de
// Alexa, y las casillas que el lector confunde con letras («O», «0)», «e»).
export function lineasDeCaptura(texto) {
  let todas = texto.split(/\r?\n/).map((l) => l.trim())
  const cabecera = todas.findLastIndex((l) => /a[ñn]adir elemento|^ordenar por/i.test(l))
  if (cabecera >= 0) todas = todas.slice(cabecera + 1)
  const lineas = []
  for (const bruta of todas) {
    if (/^completad/i.test(bruta)) break
    const linea = bruta
      .replace(/^[oO0eEcCa©®@□☐☑✓✔|[\]()<>]{1,2}\)?\s+/u, '')
      .replace(/\s{2,}/g, ' ')
      .trim()
    if (linea.length < 2 || !/\p{L}{2}/u.test(linea)) continue
    if (RUIDO.some((r) => r.test(linea))) continue
    lineas.push(linea)
  }
  return lineas
}
