import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import RouteMap from '../components/RouteMap';

const HomePage = () => {
  const [viajes, setViajes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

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
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loader">Cargando salidas disponibles...</div>;

  return (
    <div className="home-page">
      <div className="booking-header">
        <h1>Explora Nuestras Rutas</h1>
        <p>Selecciona tu destino en el mapa o en la lista inferior para ver asientos disponibles</p>
      </div>

      {!loading && viajes.length > 0 && <RouteMap viajes={viajes} />}

      <div className="trips-grid">
        {viajes.length === 0 ? (
          <div className="empty-state">No hay viajes programados por el momento.</div>
        ) : (
          viajes.map((viaje) => (
            <div key={viaje.id} className="trip-card">
              <div className="trip-route">
                <h3>{viaje.ruta?.origen} <span style={{color: 'var(--text-muted)'}}>→</span> {viaje.ruta?.destino}</h3>
              </div>
              <div className="trip-details">
                <p><strong>Salida:</strong> {new Date(viaje.fecha_salida).toLocaleString()}</p>
                <p><strong>Bus:</strong> {viaje.bus?.placa}</p>
                <p className="trip-price">Tarifa: Bs. {viaje.precio_base}</p>
              </div>
              <button 
                className="btn-select-trip"
                onClick={() => navigate(`/viaje/${viaje.id}`)}
              >
                Comprar Pasaje
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HomePage;
