import { Navigate, Route, Routes } from 'react-router-dom';
import Launcher from './Launcher';
import HerApp from './app/HerApp';
import SignIn from './dashboard/SignIn';
import Dashboard from './dashboard/Dashboard';
import Ussd from './ussd/Ussd';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Launcher />} />
      <Route path="/app/*" element={<HerApp />} />
      <Route path="/dashboard" element={<SignIn />} />
      <Route path="/dashboard/:partnerId" element={<Dashboard />} />
      <Route path="/ussd" element={<Ussd />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
