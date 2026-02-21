import { NavLink, Route, Routes, Navigate } from 'react-router-dom';
import Patients from './pages/Patients';
import Consultations from './pages/Consultations';

export default function App() {
  return (
    <div className="app-shell">
      <nav className="navbar">
        <span className="brand">CMS</span>
        <NavLink to="/patients">Patients</NavLink>
        <NavLink to="/consultations">Consultations</NavLink>
      </nav>

      <Routes>
        <Route path="/" element={<Navigate to="/patients" replace />} />
        <Route path="/patients" element={<Patients />} />
        <Route path="/consultations" element={<Consultations />} />
      </Routes>
    </div>
  );
}
