import React, { useState } from 'react';
import TicketModal from './TicketModal';
import './BookingForm.css';

const BookingForm = ({ selectedSeat, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    ci: '',
    nombre: '',
    apellido: '',
    telefono: '',
    email: '',
    metodoPago: 'efectivo'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [ticketData, setTicketData] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:3001/api/pasajes/comprar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          pasajeId: selectedSeat.id,
          metodoPago: formData.metodoPago,
          clienteData: {
            ci: formData.ci,
            nombre: formData.nombre,
            apellido: formData.apellido,
            telefono: formData.telefono,
            email: formData.email
          }
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al procesar la compra');
      }

      setTicketData({
        pasajero: `${formData.nombre} ${formData.apellido}`,
        ci: formData.ci,
        numeroBoleto: data.pasaje.id,
        asiento: selectedSeat.numero_asiento,
        viajeId: selectedSeat.viaje_id,
        tarifa: selectedSeat.monto_total
      });
      // onSuccess() is now called when the ticket modal is closed.
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (ticketData) {
    return <TicketModal ticket={ticketData} onClose={() => {
      setTicketData(null);
      onSuccess();
    }} />;
  }

  return (
    <div className="booking-form-container">
      <h3>Comprar Asiento {selectedSeat.numero_asiento}</h3>
      <p className="price-tag">Total a pagar: Bs. {selectedSeat.monto_total}</p>
      
      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit} className="booking-form">
        <div className="form-group">
          <label>C.I. / Pasaporte:</label>
          <input type="text" name="ci" required value={formData.ci} onChange={handleChange} />
        </div>
        <div className="form-group-row">
          <div className="form-group">
            <label>Nombres:</label>
            <input type="text" name="nombre" required value={formData.nombre} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Apellidos:</label>
            <input type="text" name="apellido" required value={formData.apellido} onChange={handleChange} />
          </div>
        </div>
        <div className="form-group">
          <label>Teléfono:</label>
          <input type="tel" name="telefono" required value={formData.telefono} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Email:</label>
          <input type="email" name="email" value={formData.email} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Método de Pago:</label>
          <select name="metodoPago" value={formData.metodoPago} onChange={handleChange}>
            <option value="efectivo">Efectivo</option>
            <option value="tarjeta">Tarjeta de Crédito/Débito</option>
            <option value="qr">Pago QR</option>
          </select>
        </div>

        <div className="form-actions">
          <button type="button" className="btn-cancel" onClick={onCancel} disabled={loading}>
            Cancelar
          </button>
          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? 'Procesando...' : 'Confirmar Compra'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BookingForm;
