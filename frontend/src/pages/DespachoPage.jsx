import React, { useState, useEffect } from 'react';

const DespachoPage = () => {
  const [viajes, setViajes] = useState([]);
  const [selectedViaje, setSelectedViaje] = useState(null);
  const [pasajeros, setPasajeros] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchViajes();
  }, []);

  const fetchViajes = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/admin/viaje');
      const data = await res.json();
      setViajes(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSelectViaje = async (viajeId) => {
    setSelectedViaje(viajeId);
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:3001/api/despacho/viaje/${viajeId}`);
      const data = await res.json();
      setPasajeros(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleAbordo = async (pasajeId, currentState) => {
    try {
      // Optimizamos UI antes del fetch
      setPasajeros(pasajeros.map(p => 
        p.id === pasajeId ? { ...p, abordo: !currentState } : p
      ));

      await fetch(`http://localhost:3001/api/despacho/pasaje/${pasajeId}/abordo`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ abordo: !currentState })
      });
    } catch (error) {
      console.error(error);
      // Revertir si hay error
      setPasajeros(pasajeros.map(p => 
        p.id === pasajeId ? { ...p, abordo: currentState } : p
      ));
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-sidebar">
        <h3>Despacho</h3>
        <ul className="admin-tabs">
          {viajes.map((viaje) => (
            <li 
              key={viaje.id} 
              className={selectedViaje === viaje.id ? 'active' : ''}
              onClick={() => handleSelectViaje(viaje.id)}
            >
              Viaje #{viaje.id} <br/>
              <small>{viaje.ruta?.origen} - {viaje.ruta?.destino}</small>
            </li>
          ))}
        </ul>
      </div>

      <div className="admin-content">
        <div className="admin-header">
          <h2>Control de Abordaje {selectedViaje ? `(Viaje #${selectedViaje})` : ''}</h2>
        </div>
        
        {!loading && selectedViaje && viajes.find(v => v.id === selectedViaje)?.empleado && (
          <div style={{ marginBottom: '1rem', padding: '1rem', background: 'rgba(79, 70, 229, 0.1)', borderRadius: '8px' }}>
            <strong>Chofer Asignado:</strong> {viajes.find(v => v.id === selectedViaje)?.empleado?.usuario}
          </div>
        )}

        {loading && <div className="loader">Cargando lista de pasajeros...</div>}

        {!loading && !selectedViaje && (
          <div className="empty-state">Selecciona un viaje para llamar lista.</div>
        )}

        {!loading && selectedViaje && pasajeros.length === 0 && (
          <div className="empty-state">No hay pasajes vendidos en este viaje aún.</div>
        )}

        {!loading && selectedViaje && pasajeros.length > 0 && (
          <div className="table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Asiento</th>
                  <th>C.I. / Pasaporte</th>
                  <th>Nombre del Pasajero</th>
                  <th>Llamado (Abordó)</th>
                </tr>
              </thead>
              <tbody>
                {pasajeros.map(p => (
                  <tr key={p.id} style={{ background: p.abordo ? 'rgba(16, 185, 129, 0.1)' : '' }}>
                    <td><strong>{p.numero_asiento}</strong></td>
                    <td>{p.cliente?.ci}</td>
                    <td>{p.cliente?.nombre} {p.cliente?.apellido}</td>
                    <td>
                      <input 
                        type="checkbox" 
                        checked={p.abordo || false} 
                        onChange={() => toggleAbordo(p.id, p.abordo)}
                        style={{ transform: 'scale(1.5)', cursor: 'pointer' }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DespachoPage;
