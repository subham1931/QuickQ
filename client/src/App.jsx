import { BrowserRouter, Routes, Route } from 'react-router-dom';
import CustomerApp from './pages/CustomerApp';
import SellerDashboard from './pages/SellerDashboard';
import OrderSuccess from './pages/OrderSuccess';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CustomerApp />} />
        <Route path="/seller" element={<SellerDashboard />} />
        <Route path="/order-success/:orderNumber" element={<OrderSuccess />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
