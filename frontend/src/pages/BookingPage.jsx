import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import SeatMap from '../components/SeatMap';
import BookingForm from '../components/BookingForm';
import { supabase } from '../config/supabase';

const BookingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pasajes, setPasajes] = useState([]);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [loading, setLoading] = useState(true);

  // Cargar pasajes iniciales
  useEffect(() => {
    fetchPasajes();

    // Suscripción a cambios en tiempo real
    const subscription = supabase
      .channel('pasajes_realtime')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'pasaje',
          filter: `viaje_id=eq.${id}`,
        },
        (payload) => {
          // Actualizar el estado del pasaje específico
          setPasajes((prevPasajes) =>
            prevPasajes.map((p) =>
              p.id === payload.new.id ? { ...p, estado: payload.new.estado, cliente_id: payload.new.cliente_id } : p
            )
          );
          
          // Si el asiento seleccionado fue ocupado por otro, deseleccionarlo
          if (selectedSeat && payload.new.id === selectedSeat.id && payload.new.estado === 'ocupado') {
            setSelectedSeat(null);
            alert('El asiento que estabas viendo acaba de ser ocupado por otra persona.');
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  const fetchPasajes = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3001/api/pasajes/viaje/${id}`);
      if (response.ok) {
        const data = await response.json();
        setPasajes(data);
      }
    } catch (error) {
      console.error('Error fetching pasajes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSeatSelect = (seat) => {
    if (seat.estado === 'disponible') {
      setSelectedSeat(seat);
    }
  };

  const handleBookingComplete = () => {
    setSelectedSeat(null);
    // No necesitamos hacer fetch de nuevo gracias a Realtime
  };

  return (
    <div className="booking-page">
      <div className="booking-header">
        <button onClick={() => navigate('/')} style={{ background: 'transparent', color: 'var(--text-muted)', border: 'none', cursor: 'pointer', marginBottom: '1rem', textDecoration: 'underline' }}>
          ← Volver a salidas
        </button>
        <h1>Selecciona tu asiento</h1>
        <p>Viaje #{id}</p>
      </div>

      {loading ? (
        <div className="loader">Cargando mapa de asientos...</div>
      ) : (
        <div className="booking-content">
          <div className="seat-map-section">
            <SeatMap seats={pasajes} onSeatSelect={handleSeatSelect} selectedSeatId={selectedSeat?.id} />
          </div>

          <div className="booking-form-section">
            {selectedSeat ? (
              <BookingForm 
                selectedSeat={selectedSeat} 
                onSuccess={handleBookingComplete}
                onCancel={() => setSelectedSeat(null)}
              />
            ) : (
              <div className="empty-selection">
                <h3>Resumen de Compra</h3>
                <p>Por favor, selecciona un asiento disponible en el mapa (color verde) para continuar con tu compra.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingPage;
