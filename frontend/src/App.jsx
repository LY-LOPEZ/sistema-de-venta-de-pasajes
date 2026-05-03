import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import BookingPage from './pages/BookingPage';
import AdminPage from './pages/AdminPage';
import DespachoPage from './pages/DespachoPage';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app-container layout-sidebar">
        {/* Nueva Barra Lateral (Sidebar) */}
        <aside className="main-sidebar">
          <div className="logo-container">
            <div className="logo">MARISCAL SANTA CRUZ</div>
          </div>

          <nav className="sidebar-nav">
            <Link to="/" className="nav-item">
              <span className="icon">🗺️</span>
              Consulta y Ventas
            </Link>
            <Link to="/despacho" className="nav-item">
              <span className="icon">📋</span>
              Control Despacho
            </Link>
            <Link to="/admin" className="nav-item">
              <span className="icon">⚙️</span>
              Administración
            </Link>
          </nav>

          <div className="sidebar-stats">
            <div className="stat-card">
              <span className="stat-label">Buses en Ruta</span>
              <span className="stat-value">12</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Ventas Hoy</span>
              <span className="stat-value">148</span>
            </div>
          </div>

          <div className="sidebar-footer">
            <small>Flota Mariscal Santa Cruz</small>
            <br />
            <small style={{ opacity: 0.5 }}>v1.2.0</small>
          </div>
        </aside>

        {/* Contenido Principal */}
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/viaje/:id" element={<BookingPage />} />
            <Route path="/despacho" element={<DespachoPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
