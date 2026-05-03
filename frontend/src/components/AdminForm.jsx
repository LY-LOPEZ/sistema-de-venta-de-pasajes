import React, { useState } from 'react';

// Esquema básico para autogenerar formularios
const SCHEMAS = {
  ruta: [
    { name: 'origen', label: 'Ciudad Origen', type: 'text' },
    { name: 'destino', label: 'Ciudad Destino', type: 'text' },
    { name: 'distancia_km', label: 'Distancia (KM)', type: 'number' },
  ],
  tipo: [
    { name: 'nombre', label: 'Nombre del Tipo (Ej: Bus Cama)', type: 'text' },
    { name: 'capacidad', label: 'Capacidad de Asientos', type: 'number' },
    { name: 'pisos', label: 'Cantidad de Pisos', type: 'number' },
  ],
  bus: [
    { name: 'placa', label: 'Placa del Vehículo', type: 'text' },
    { name: 'capacidad', label: 'Capacidad Exacta', type: 'number' },
    { name: 'tipo_id', label: 'ID del Tipo de Bus', type: 'number' },
  ],
  empleado: [
    { name: 'cargo', label: 'Cargo (Chofer, Ayudante, Vendedor)', type: 'text' },
    { name: 'usuario', label: 'Nombre de Usuario', type: 'text' },
    { name: 'password', label: 'Contraseña temporal', type: 'text' },
  ],
  viaje: [
    { name: 'bus_id', label: 'ID del Bus Asignado', type: 'number' },
    { name: 'ruta_id', label: 'ID de la Ruta Asignada', type: 'number' },
    { name: 'chofer_id', label: 'ID del Chofer (Empleado)', type: 'number' },
    { name: 'fecha_salida', label: 'Fecha y Hora de Salida', type: 'datetime-local' },
    { name: 'fecha_llegada', label: 'Fecha y Hora de Llegada', type: 'datetime-local' },
    { name: 'precio_base', label: 'Tarifa (Precio Base)', type: 'number' },
  ]
};

const AdminForm = ({ table, onSaved, onCancel }) => {
  const schema = SCHEMAS[table] || [];
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:3001/api/admin/${table}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        onSaved();
      } else {
        const errorData = await res.json();
        alert('Error: ' + errorData.error);
      }
    } catch (err) {
      alert('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-form-overlay">
      <div className="admin-form-modal">
        <h3>Añadir Nuevo: {table.toUpperCase()}</h3>
        <form onSubmit={handleSubmit} className="booking-form">
          {schema.map(field => (
            <div className="form-group" key={field.name}>
              <label>{field.label}:</label>
              <input 
                type={field.type} 
                name={field.name} 
                required 
                onChange={handleChange} 
              />
            </div>
          ))}
          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={onCancel} disabled={loading}>Cancelar</button>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Guardando...' : 'Guardar y Generar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminForm;
