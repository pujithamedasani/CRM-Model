import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import AppLayout   from './layouts/AppLayout';
import AuthLayout  from './layouts/AuthLayout';
import LoginPage   from './pages/Auth/LoginPage';
import SignupPage  from './pages/Auth/SignupPage';
import ForgotPasswordPage from './pages/Auth/ForgotPasswordPage';
import Dashboard   from './pages/Dashboard/Dashboard';
import Customers   from './pages/Customers/Customers';
import Sales       from './pages/Sales/Sales';
import Billing     from './pages/Billing/Billing';
import HRModule    from './pages/HR/HRModule';
import Inventory   from './pages/Inventory/Inventory';
import Reports     from './pages/Reports/Reports';
import Settings    from './pages/Settings/Settings';
import { connectSocket, disconnectSocket } from './services/socket';

function ProtectedRoute({ children }) {
  const { user } = useSelector(s => s.auth);
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { user } = useSelector(s => s.auth);

  useEffect(() => {
    if (user) {
      connectSocket(user.id);
      return () => disconnectSocket();
    }
  }, [user]);

  return (
    <Routes>
      {}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {}
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard"  element={<Dashboard />} />
        <Route path="/customers/*" element={<Customers />} />
        <Route path="/sales/*"    element={<Sales />} />
        <Route path="/billing/*"  element={<Billing />} />
        <Route path="/hr/*"       element={<HRModule />} />
        <Route path="/inventory/*" element={<Inventory />} />
        <Route path="/reports"    element={<Reports />} />
        <Route path="/settings"   element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
