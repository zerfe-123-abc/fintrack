import { BrowserRouter } from 'react-router-dom'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

import DataProvider from './context/DataContext.jsx'
import ProfileProvider from './context/ProfileContext.jsx'
import PreferencesProvider from './context/PreferencesContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <DataProvider>
        <ProfileProvider>
          <PreferencesProvider>
            <App />
          </PreferencesProvider>
        </ProfileProvider>
      </DataProvider>
    </BrowserRouter>
  </StrictMode>,
)
