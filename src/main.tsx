import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

// Prevent theme flash
const initial = (localStorage.getItem('horo:theme') as 'light'|'dark') || 'dark'
document.documentElement.setAttribute('data-theme', initial)
;(document.documentElement.style as any).colorScheme = initial

createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>)
