import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'

// Este es el punto de entrada de nuestra aplicación React
// ReactDOM.render renderiza nuestro componente App dentro del div con id="root"
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
