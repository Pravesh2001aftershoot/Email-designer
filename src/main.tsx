import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/tokens.css'
import './styles/app.css'

if (import.meta.env.DEV) {
  import('@locator/runtime').then(({ default: setupLocatorUI }) => setupLocatorUI())
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
