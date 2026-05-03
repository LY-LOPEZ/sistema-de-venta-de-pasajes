import React, { useState } from 'react';
import AdminTable from '../components/AdminTable';
import './Admin.css';

const TABS = [
  { id: 'ruta', label: 'Rutas' },
  { id: 'tipo', label: 'Tipos de Bus' },
  { id: 'bus', label: 'Buses' },
  { id: 'empleado', label: 'Empleados' },
  { id: 'viaje', label: 'Viajes' },
];

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState('ruta');

  return (
    <div className="admin-page">
      <div className="admin-sidebar">
        <h3>Panel de Control</h3>
        <ul className="admin-tabs">
          {TABS.map((tab) => (
            <li 
              key={tab.id} 
              className={activeTab === tab.id ? 'active' : ''}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="admin-content">
        <div className="admin-header">
          <h2>Gestión de {TABS.find(t => t.id === activeTab)?.label}</h2>
        </div>
        <div className="admin-body">
          <AdminTable table={activeTab} />
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
