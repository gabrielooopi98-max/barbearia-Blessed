import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './estilos/principal.css'
import Aplicativo from './Aplicativo.jsx'

// liga a animação de "aparecer ao rolar" antes da primeira pintura, para os blocos já nascerem
// escondidos (sem piscar); sem IntersectionObserver nada é escondido (veja hooks/useRevelarAoRolar.js)
if ('IntersectionObserver' in window) document.documentElement.classList.add('revelar-ativo')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Aplicativo />
  </StrictMode>,
)
