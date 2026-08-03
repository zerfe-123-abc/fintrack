import {Routes, Route} from 'react-router-dom'

import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Analysis from './pages/Analytics';
import Settings from './pages/Settings';

import MainLayout from './components/layout/MainLayout';

function App() {
  return (
    
    <Routes>
      <Route path='/' element={<MainLayout />}>
      <Route index element={<Dashboard />}></Route>
      <Route path='transactions' element={<Transactions />}></Route>
      <Route path='analysis' element={<Analysis />}></Route>
      <Route path='settings' element={<Settings />}></Route>
      </Route>
    </Routes>
  )
}
export default App;