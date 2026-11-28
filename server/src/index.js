import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { PORT, UPLOAD_DIR } from './config.js';
import './db.js';
import authRoutes from './routes/auth.js';
import announcementRoutes from './routes/announcements.js';
import messageRoutes from './routes/messages.js';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/uploads', express.static(UPLOAD_DIR));
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/messages', messageRoutes);

app.use((req, res) => res.status(404).json({ error: 'Route introuvable.' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Photo trop lourde (3 Mo maximum).' : 'Erreur d’upload.';
    return res.status(400).json({ error: msg });
  }
  console.error(err);
  res.status(500).json({ error: 'Erreur serveur.' });
});

app.listen(PORT, () => console.log(`FindIt API sur http://localhost:${PORT}`));
