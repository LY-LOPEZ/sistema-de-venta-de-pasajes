import { supabase } from '../config/supabase.js';

// Lista de tablas permitidas para prevenir inyección SQL
const ALLOWED_TABLES = ['ruta', 'bus', 'tipo', 'empleado', 'viaje', 'empresa'];

export const AdminController = {
  getAll: async (req, res) => {
    try {
      const { table } = req.params;
      if (!ALLOWED_TABLES.includes(table)) return res.status(400).json({ error: 'Tabla no permitida' });

      // Para 'viaje' o 'bus', podemos traer relaciones simples
      let query = supabase.from(table).select('*').order('id', { ascending: false });

      if (table === 'viaje') {
        query = supabase.from('viaje').select('*, bus:bus_id(placa), ruta:ruta_id(origen, destino), empleado:chofer_id(usuario)').order('id', { ascending: false });
      } else if (table === 'bus') {
        query = supabase.from('bus').select('*, tipo:tipo_id(nombre)').order('id', { ascending: false });
      }

      const { data, error } = await query;
      if (error) throw error;
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  getOne: async (req, res) => {
    try {
      const { table, id } = req.params;
      if (!ALLOWED_TABLES.includes(table)) return res.status(400).json({ error: 'Tabla no permitida' });

      const { data, error } = await supabase.from(table).select('*').eq('id', id).single();
      if (error) throw error;
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  create: async (req, res) => {
    try {
      const { table } = req.params;
      if (!ALLOWED_TABLES.includes(table)) return res.status(400).json({ error: 'Tabla no permitida' });

      const { data, error } = await supabase.from(table).insert([req.body]).select().single();
      if (error) throw error;

      // Automatización: Si se creó un viaje, generar sus asientos automáticamente
      if (table === 'viaje' && data) {
        // Obtener capacidad del bus asignado
        const { data: busData } = await supabase.from('bus').select('capacidad').eq('id', data.bus_id).single();
        if (busData) {
          // Importamos el servicio dinámicamente para evitar dependencias circulares complejas o ruta mala
          const { PasajeService } = await import('../services/pasaje.service.js');
          await PasajeService.generarAsientosViaje(data.id, busData.capacidad, data.precio_base);
        }
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  update: async (req, res) => {
    try {
      const { table, id } = req.params;
      if (!ALLOWED_TABLES.includes(table)) return res.status(400).json({ error: 'Tabla no permitida' });

      const { data, error } = await supabase.from(table).update(req.body).eq('id', id).select().single();
      if (error) throw error;
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  delete: async (req, res) => {
    try {
      const { table } = req.params;
      const id = parseInt(req.params.id);
      if (!ALLOWED_TABLES.includes(table)) return res.status(400).json({ error: 'Tabla no permitida' });

      // Si es un viaje, primero debemos borrar en cascada profunda (Pagos -> Pasajes -> Viaje)
      if (table === 'viaje') {
        // 1. Obtener los IDs de los pasajes asociados a este viaje
        const { data: pasajes, error: fetchErr } = await supabase.from('pasaje').select('id').eq('viaje_id', id);
        console.log(`[DELETE VIAJE ${id}] Pasajes encontrados:`, pasajes?.length || 0);
        
        if (fetchErr) {
          console.log('[DELETE] Error al buscar pasajes:', fetchErr.message);
        }

        if (pasajes && pasajes.length > 0) {
          const pasajeIds = pasajes.map(p => p.id);
          
          // 2. Borrar pagos asociados a esos pasajes
          const { error: pagoErr } = await supabase.from('pago').delete().in('pasaje_id', pasajeIds);
          if (pagoErr) console.log('[DELETE] Aviso pagos:', pagoErr.message);
          
          // 3. Borrar los clientes asociados (si aplica)
          // No borramos clientes porque pueden tener otros viajes
        }

        // 4. Borrar TODOS los pasajes del viaje (disponibles y ocupados)
        const { error: pasajeErr } = await supabase.from('pasaje').delete().eq('viaje_id', id);
        if (pasajeErr) {
          console.log('[DELETE] Error al borrar pasajes:', pasajeErr.message);
          throw pasajeErr;
        }
        console.log(`[DELETE VIAJE ${id}] Pasajes borrados exitosamente`);
      }

      const { data, error } = await supabase.from(table).delete().eq('id', id).select();
      if (error) throw error;
      console.log(`[DELETE] ${table} #${id} eliminado`);
      res.json({ message: 'Eliminado correctamente', data });
    } catch (error) {
      console.error('[DELETE ERROR]', error.message);
      res.status(500).json({ error: error.message });
    }
  }
};
