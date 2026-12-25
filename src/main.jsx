import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './estilos/principal.css'
import Aplicativo from './Aplicativo.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Aplicativo />
  </StrictMode>,
)
