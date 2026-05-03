import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pasajeRoutes from './routes/pasaje.routes.js';
import adminRoutes from './routes/admin.routes.js';
import despachoRoutes from './routes/despacho.routes.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/pasajes', pasajeRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/despacho', despachoRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API Venta de Pasajes funcionando' });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
