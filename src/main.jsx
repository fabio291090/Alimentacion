import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './estilos/tokens.css'
import './estilos/app.css'
import App from './App.jsx'
import { aplicarAcento } from './componentes/acento.js'

aplicarAcento()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
