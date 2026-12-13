import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/dm-sans'
import './styles/base.css'
import './styles/log.css'
import './styles/reports.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>)
