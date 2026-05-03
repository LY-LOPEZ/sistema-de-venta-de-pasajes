import React from 'react';
import './TicketModal.css';

const TicketModal = ({ ticket, onClose }) => {
  if (!ticket) return null;

  return (
    <div className="ticket-overlay">
      <div className="ticket-modal">
        <div className="ticket-header">
          <h2>FLOTA MARISCAL SANTA CRUZ</h2>
          <p>Boleto Electrónico de Pasajero</p>
        </div>
        
        <div className="ticket-body">
          <div className="ticket-row">
            <div className="ticket-col">
              <small>PASAJERO</small>
              <strong>{ticket.pasajero}</strong>
            </div>
            <div className="ticket-col right">
              <small>BOLETO N°</small>
              <strong>{ticket.numeroBoleto}</strong>
            </div>
          </div>
          
          <div className="ticket-row">
            <div className="ticket-col">
              <small>C.I. / DOC</small>
              <strong>{ticket.ci}</strong>
            </div>
            <div className="ticket-col right">
              <small>ASIENTO</small>
              <strong className="highlight">{ticket.asiento}</strong>
            </div>
          </div>
          
          <div className="ticket-row">
            <div className="ticket-col">
              <small>VIAJE ID</small>
              <strong>#{ticket.viajeId}</strong>
            </div>
            <div className="ticket-col right">
              <small>TARIFA PAGADA</small>
              <strong>Bs. {ticket.tarifa}</strong>
            </div>
          </div>
          
          <div className="ticket-qr">
            <div className="qr-placeholder">
              {/* Simulación de un QR */}
              <div className="qr-boxes"></div>
            </div>
            <small>Escanear al abordar</small>
          </div>
        </div>

        <div className="ticket-actions">
          <button className="btn-print" onClick={() => window.print()}>🖨️ Imprimir Boleto</button>
          <button className="btn-close" onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  );
};

export default TicketModal;
