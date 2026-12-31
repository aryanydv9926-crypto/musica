import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { StudioProvider } from './StudioContext.jsx'
import './base.css'
import './layout.css'
import './studio.css'
import './pages.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StudioProvider>
      <App />
    </StudioProvider>
  </StrictMode>,
)
import './console.css'
import './theme.css'
