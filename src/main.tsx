import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter} from 'react-router-dom'
import {MotionConfig} from 'motion/react'
import App from './App'
import GitHubProvider from './services/GitHubProvider'
import './styles/site.css'

// Always open on the first page: drop any section hash left over from a
// previous visit so a fresh start/reload does not jump to the portfolio cards.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
if (window.location.hash) {
  window.history.replaceState(null, '', window.location.pathname + window.location.search)
}

createRoot(document.getElementById('root')!).render(<StrictMode><MotionConfig reducedMotion="user"><BrowserRouter><GitHubProvider><App/></GitHubProvider></BrowserRouter></MotionConfig></StrictMode>)
