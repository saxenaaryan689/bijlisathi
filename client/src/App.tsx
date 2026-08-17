
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import CitizenPortal from './pages/CitizenPortal';
import TechnicianPortal from './pages/TechnicianPortal';
import Dashboard from './pages/Dashboard';
import DemoMode from './pages/DemoMode';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
        <nav className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center">
                <Link to="/" className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded bg-yellow-400 flex items-center justify-center shadow-[0_0_15px_rgba(234,179,8,0.6)]">
                    <span className="text-slate-950 font-black">BS</span>
                  </div>
                  <span className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-cyan-400 tracking-tight">BijliSathi</span>
                </Link>
              </div>
              <div className="flex gap-4">
                <Link to="/citizen" className="text-sm text-slate-300 hover:text-yellow-400 transition-colors font-medium">Citizen</Link>
                <Link to="/dashboard" className="text-sm text-slate-300 hover:text-cyan-400 transition-colors font-medium">Dashboard</Link>
                <Link to="/technician" className="text-sm text-slate-300 hover:text-yellow-400 transition-colors font-medium">Technician</Link>
                <Link to="/demo" className="text-sm text-cyan-400 hover:text-cyan-300 hover:text-glow-cyan transition-all font-bold border border-cyan-500/30 px-3 py-1 rounded-full">Demo Mode</Link>
              </div>
            </div>
          </div>
        </nav>
        <main>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/citizen/*" element={<CitizenPortal />} />
            <Route path="/technician/*" element={<TechnicianPortal />} />
            <Route path="/dashboard/*" element={<Dashboard />} />
            <Route path="/demo" element={<DemoMode />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
