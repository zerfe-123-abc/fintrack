import { BrowserRouter } from 'react-router-dom'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

import CategoryProvider from './context/CategoryProvider.jsx'
import DataProvider from './context/DataProvider.jsx'
import BudgetProvider from './context/BudgetProvider.jsx'
import ProfileProvider from './context/ProfileProvider.jsx'
import PreferencesProvider from './context/PreferencesProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <CategoryProvider>
        <DataProvider>
          <BudgetProvider>
            <ProfileProvider>
              <PreferencesProvider>
                <App />
              </PreferencesProvider>
            </ProfileProvider>
          </BudgetProvider>
        </DataProvider>
      </CategoryProvider>
    </BrowserRouter>
  </StrictMode>,
)
