import { Routes, Route, Navigate } from 'react-router-dom';

import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Categories from './pages/Categories';
import Budgets from './pages/Budgets';
import Analysis from './pages/Analytics';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';

import MainLayout from './components/layout/MainLayout';

function App() {
  return (
    
    <Routes>
      <Route path='/' element={<MainLayout />}>
      <Route index element={<Dashboard />}></Route>
      <Route path='transactions' element={<Transactions />}></Route>
      <Route path='categories' element={<Categories />}></Route>
      <Route path='budgets' element={<Budgets />}></Route>
      <Route path='analysis' element={<Analysis />}></Route>
      <Route path='analytics' element={<Navigate to='/analysis' replace />}></Route>
      <Route path='settings' element={<Settings />}></Route>
      <Route path='*' element={<NotFound />}></Route>
      </Route>
    </Routes>
  )
}
export default App;