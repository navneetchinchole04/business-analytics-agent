
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import DashboardLayout from './layouts/DashboardLayout'
import Dashboard from './pages/Dashboard'

import CustomerAnalytics from './components/CustomerAnalytics'
import ProductAnalytics from './components/ProductAnalytics'
import SalesCharts from './components/SalesCharts'
import InventoryAnalytics from './components/InventoryAnalytics'
import DataQualityAnalytics from './components/DataQualityAnalytics'
import AIAssistant from './components/AIAssistant'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Dashboard />} />

          <Route path="/customers" element={<CustomerAnalytics />} />
          <Route path="/products" element={<ProductAnalytics />} />
          <Route path="/sales" element={<SalesCharts />} />
          <Route path="/inventory" element={<InventoryAnalytics />} />
          <Route path="/data-quality" element={<DataQualityAnalytics />} />
          <Route path="/ai-assistant" element={<AIAssistant />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App