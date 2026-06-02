import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import MapPage from './pages/MapPage';
import ReportIncident from './pages/ReportIncident';
import RoutesPage from './pages/RoutesPage';
import About from './pages/About';
import AdminLogin from './pages/AdminLogin';
import AdminPanel from './pages/AdminPanel';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <Routes>
          {/* Admin routes — no Navbar */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminPanel />} />

          {/* Public routes — with Navbar */}
          <Route path="/*" element={
            <>
              <Navbar />
              <main className="max-w-7xl mx-auto px-6 py-8">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/mapa" element={<MapPage />} />
                  <Route path="/reportar" element={<ReportIncident />} />
                  <Route path="/linhas" element={<RoutesPage />} />
                  <Route path="/sobre" element={<About />} />
                </Routes>
              </main>
            </>
          } />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
