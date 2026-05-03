import React, { useState, useEffect } from 'react';

import AdminForm from './AdminForm';

const AdminTable = ({ table }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchData();
  }, [table]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:3001/api/admin/${table}`);
      const json = await res.json();
      setData(json);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaved = () => {
    setShowForm(false);
    fetchData();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este registro?')) return;
    try {
      await fetch(`http://localhost:3001/api/admin/${table}/${id}`, { method: 'DELETE' });
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const generarAsientos = async (viajeId) => {
    try {
      const res = await fetch(`http://localhost:3001/api/pasajes/generar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ viajeId, capacidadBus: 40, precioBase: 150 })
      });
      const data = await res.json();
      if(res.ok) alert('Asientos generados correctamente');
      else alert('Error: ' + data.error);
    } catch(err) {
      console.error(err);
    }
  }

  if (loading) return <div className="loader">Cargando datos...</div>;

  const columns = data.length > 0 ? Object.keys(data[0]).filter(col => typeof data[0][col] !== 'object') : [];

  return (
    <div className="table-container">
      {showForm && (
        <AdminForm 
          table={table} 
          onSaved={handleSaved} 
          onCancel={() => setShowForm(false)} 
        />
      )}
      <div className="table-actions">
        <button className="btn-add" onClick={() => setShowForm(true)}>Añadir Nuevo</button>
      </div>
      <table className="admin-table">
        <thead>
          <tr>
            {columns.map(col => <th key={col}>{col}</th>)}
            {table === 'viaje' && <th>Relaciones</th>}
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {data.map(row => (
            <tr key={row.id}>
              {columns.map(col => <td key={col}>{row[col]}</td>)}
              {table === 'viaje' && (
                <td>
                  Bus: {row.bus?.placa} <br/> 
                  Ruta: {row.ruta?.origen} - {row.ruta?.destino}
                </td>
              )}
              <td className="actions-cell">
                {table === 'viaje' && (
                  <button className="btn-action generate" onClick={() => generarAsientos(row.id)}>Generar Asientos</button>
                )}
                <button className="btn-action delete" onClick={() => handleDelete(row.id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminTable;
