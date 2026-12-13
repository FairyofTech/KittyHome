import express from 'express';
import cors from 'cors';
import session from 'express-session';
import pool from './config/database.js';
import authRoutes from './routes/authRoutes.js';
import catRoutes from './routes/catRoutes.js';
import favoriteRoutes from './routes/favoriteRoutes.js';
import preferenceRoutes from './routes/preferenceRoutes.js';

if (!process.env.SESSION_SECRET?.trim()) {
  throw new Error('Definir SESSION_SECRET en backend/.env antes de iniciar el servidor.');
}

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}));
app.use(express.json());
app.use(session({
  name: 'kittyhome.sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 1000,
  },
}));

app.get('/', (req, res) => {
  const environment = process.env.NODE_ENV || 'development';
  const environmentLabel = environment.charAt(0).toUpperCase() + environment.slice(1);
  return res.type('text/plain').status(200).send(`KittyHome API | Environment: ${environmentLabel} | Status: OK`);
});

app.get('/health', async (req, res) => {
  const environment = process.env.NODE_ENV || 'development';

  try {
    await pool.query('SELECT 1');
    return res.status(200).json({
      service: 'KittyHome API',
      environment,
      status: 'ok',
      database: 'connected',
    });
  } catch {
    return res.status(503).json({
      service: 'KittyHome API',
      environment,
      status: 'error',
      database: 'disconnected',
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/cats', catRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/preferences', preferenceRoutes);

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'El cuerpo debe contener JSON válido.' });
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'El cuerpo de la solicitud es demasiado grande.' });
  }

  return res.status(500).json({ message: 'Ocurrió un error interno. Inténtalo nuevamente.' });
});

export default app;
