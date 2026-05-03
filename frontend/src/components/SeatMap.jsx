import React from 'react';
import './SeatMap.css'; // Usaremos CSS Vanilla

const SeatMap = ({ seats, onSeatSelect, selectedSeatId }) => {
  // Ordenar asientos por número
  const sortedSeats = [...seats].sort((a, b) => a.numero_asiento - b.numero_asiento);

  return (
    <div className="seat-map-container">
      <div className="bus-layout">
        <div className="driver-area">
          <div className="steering-wheel">Chofer</div>
        </div>
        
        <div className="seats-grid">
          {sortedSeats.map((seat) => {
            const isSelected = seat.id === selectedSeatId;
            const isAvailable = seat.estado === 'disponible';
            
            let seatClass = 'seat';
            if (!isAvailable) seatClass += ' occupied';
            if (isSelected) seatClass += ' selected';
            if (isAvailable && !isSelected) seatClass += ' available';

            return (
              <button
                key={seat.id}
                className={seatClass}
                onClick={() => onSeatSelect(seat)}
                disabled={!isAvailable}
                title={`Asiento ${seat.numero_asiento} - ${seat.estado}`}
              >
                {seat.numero_asiento}
              </button>
            );
          })}
        </div>
      </div>

      <div className="legend">
        <div className="legend-item"><div className="color-box available"></div> Disponible</div>
        <div className="legend-item"><div className="color-box selected"></div> Seleccionado</div>
        <div className="legend-item"><div className="color-box occupied"></div> Ocupado</div>
      </div>
    </div>
  );
};

export default SeatMap;
