import { createRoot } from 'react-dom/client'
import './index.css'
// main.jsx / App.jsx
import './shared/styles/tokens.css'
import './shared/styles/base.css'
import App from './App.jsx'

// StrictMode supprimé car il cause des doubles initialisations
// qui empêchent le rafraîchissement automatique du token Supabase
createRoot(document.getElementById('root')).render(<App />)