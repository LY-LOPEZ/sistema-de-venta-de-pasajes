import { supabase } from '../config/supabase.js';

export const DespachoController = {
  getPasajerosViaje: async (req, res) => {
    try {
      const { viajeId } = req.params;
      const { data, error } = await supabase
        .from('pasaje')
        .select(`
          id,
          numero_asiento,
          estado,
          abordo,
          cliente:cliente_id (nombre, apellido, ci)
        `)
        .eq('viaje_id', viajeId)
        .eq('estado', 'ocupado')
        .order('numero_asiento', { ascending: true });

      if (error) throw error;
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  marcarAbordaje: async (req, res) => {
    try {
      const { pasajeId } = req.params;
      const { abordo } = req.body;
      
      const { data, error } = await supabase
        .from('pasaje')
        .update({ abordo })
        .eq('id', pasajeId)
        .select()
        .single();

      if (error) throw error;
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};
