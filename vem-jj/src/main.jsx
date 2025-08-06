import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
// Importa o handler de instalação do PWA para capturar o evento beforeinstallprompt o mais cedo possível
import './pwaInstallHandler.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
