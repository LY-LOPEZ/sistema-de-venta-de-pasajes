import { supabase } from '../config/supabase.js';

export const PasajeService = {
  // Obtener pasajes de un viaje para mostrar el estado de los asientos
  getPasajesByViaje: async (viajeId) => {
    const { data, error } = await supabase
      .from('pasaje')
      .select(`
        id,
        numero_asiento,
        estado,
        monto_total,
        cliente:cliente_id (nombre, apellido)
      `)
      .eq('viaje_id', viajeId);

    if (error) throw error;
    return data;
  },

  // Generar asientos por defecto (disponibles) para un viaje
  generarAsientosViaje: async (viajeId, capacidadBus, precioBase) => {
    // Verificamos si ya existen pasajes para no duplicar
    const { data: existentes } = await supabase
      .from('pasaje')
      .select('id')
      .eq('viaje_id', viajeId);
      
    if (existentes && existentes.length > 0) {
      return { message: 'Los asientos ya fueron generados para este viaje' };
    }

    const asientos = [];
    for (let i = 1; i <= capacidadBus; i++) {
      asientos.push({
        viaje_id: viajeId,
        numero_asiento: i,
        estado: 'disponible',
        monto_total: precioBase
      });
    }

    const { data, error } = await supabase
      .from('pasaje')
      .insert(asientos)
      .select();

    if (error) throw error;
    return data;
  },

  // Intentar comprar un pasaje (Concurrencia con estado condicional)
  comprarPasaje: async (pasajeId, clienteData, metodoPago) => {
    // 1. Crear o encontrar cliente (simplificado)
    let clienteId;
    const { data: existCliente } = await supabase
      .from('cliente')
      .select('id')
      .eq('ci', clienteData.ci)
      .single();

    if (existCliente) {
      clienteId = existCliente.id;
    } else {
      const { data: newCliente, error: clientErr } = await supabase
        .from('cliente')
        .insert([clienteData])
        .select()
        .single();
      
      if (clientErr) throw clientErr;
      clienteId = newCliente.id;
    }

    // 2. Intentar actualizar el asiento SOLO si está 'disponible' (Control Optimista/Atómico)
    const { data: updatedPasaje, error: updateErr } = await supabase
      .from('pasaje')
      .update({ 
        estado: 'ocupado', 
        cliente_id: clienteId, 
        fecha_emision: new Date().toISOString() 
      })
      .eq('id', pasajeId)
      .eq('estado', 'disponible')
      .select()
      .single();

    if (updateErr || !updatedPasaje) {
      throw new Error('El asiento ya fue ocupado o no existe');
    }

    // 3. Registrar Pago
    const { data: pago, error: pagoErr } = await supabase
      .from('pago')
      .insert([{
        pasaje_id: pasajeId,
        metodo_pago: metodoPago,
        monto: updatedPasaje.monto_total
      }])
      .select()
      .single();

    if (pagoErr) {
      // Revertir en caso de fallo (simplificado para el ejemplo)
      await supabase.from('pasaje').update({ estado: 'disponible', cliente_id: null }).eq('id', pasajeId);
      throw pagoErr;
    }

    return { pasaje: updatedPasaje, pago };
  }
};
