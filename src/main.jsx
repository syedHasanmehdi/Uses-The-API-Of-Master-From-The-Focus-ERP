import React from 'react'
import ReactDOM from 'react-dom/client'
import Master from './master.jsx'
import NewMaster from './NewMaster.jsx'
import './style.css'

ReactDOM.createRoot(document.getElementById('app')).render(
  <React.StrictMode>
    <Master />
    {/* <NewMaster /> */}
  </React.StrictMode>,
)
