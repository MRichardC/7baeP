import express from 'express';
import session from 'express-session';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import passport from 'passport';
import './auth.js'; // configura as estratégias
import { config } from './config.js';
import authRoutes from './routes/auth.js';
import groupsRoutes from './routes/groups.js';
import reportsRoutes from './routes/reports.js';
import adminRoutes from './routes/admin.js';
import avisosRoutes from './routes/avisos.js';
import painelRoutes from './routes/painel.js';
import registrosRoutes from './routes/registros.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

const port = config.port || 3000;
const allowedOrigins = [
  `http://127.0.0.1:${port}`,
  `http://localhost:${port}`,
  ...(config.publicUrl ? [config.publicUrl, config.publicUrl.replace(/^https/, 'http')] : []),
].filter(Boolean);
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) cb(null, origin || allowedOrigins[0]);
      else cb(null, allowedOrigins[0]);
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: config.publicUrl ? config.publicUrl.startsWith('https') : process.env.NODE_ENV === 'production',
      sameSite: config.publicUrl ? 'lax' : 'lax',
    },
  })
);
app.use(passport.initialize());
app.use(passport.session());

// API
app.use('/auth', authRoutes);
app.use('/api/groups', groupsRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/avisos', avisosRoutes);
app.use('/api/painel', painelRoutes);
app.use('/api/registros', registrosRoutes);

// Frontend estático
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.listen(config.port, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${config.port}`);
  console.log('   Configure DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET e DISCORD_BOT_TOKEN no .env');
});
