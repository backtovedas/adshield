import '@fontsource-variable/bricolage-grotesque/standard.css'
import '@fontsource-variable/instrument-sans/wght.css'
import { MotionConfig } from 'framer-motion'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import App from './App.jsx'
import { applyTheme, getInitialTheme, ThemeProvider } from './hooks/useTheme.jsx'
import './index.css'

const base = import.meta.env.BASE_URL || '/'
const basename = base === '/' ? undefined : base.replace(/\/$/, '')

// Set the palette before React paints so a saved dark theme does not flash light.
applyTheme(getInitialTheme())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <BrowserRouter basename={basename}>
          <App />
        </BrowserRouter>
      </MotionConfig>
    </ThemeProvider>
  </StrictMode>,
)
