import { PasajeService } from '../services/pasaje.service.js';

export const PasajeController = {
  getPasajesViaje: async (req, res) => {
    try {
      const { viajeId } = req.params;
      const pasajes = await PasajeService.getPasajesByViaje(viajeId);
      res.json(pasajes);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  generarAsientos: async (req, res) => {
    try {
      const { viajeId, capacidadBus, precioBase } = req.body;
      const asientos = await PasajeService.generarAsientosViaje(viajeId, capacidadBus, precioBase);
      res.json(asientos);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  comprarAsiento: async (req, res) => {
    try {
      const { pasajeId, clienteData, metodoPago } = req.body;
      const resultado = await PasajeService.comprarPasaje(pasajeId, clienteData, metodoPago);
      res.json(resultado);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
};
