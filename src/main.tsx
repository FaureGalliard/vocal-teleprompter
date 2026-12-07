import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import SettingsWindow from './components/SettingsWindow'
import './index.css'
import { followUiScale } from './lib/uiScale'

followUiScale()

// The settings window loads the same page (see open_settings in lib.rs)
const view = new URLSearchParams(window.location.search).get('view')

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>{view === 'settings' ? <SettingsWindow /> : <App />}</React.StrictMode>,
)
