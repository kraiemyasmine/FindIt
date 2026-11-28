import path from 'path';

export const PORT = process.env.PORT || 5000;
export const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
export const DATA_DIR = process.env.DATA_DIR || path.resolve('data');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

if (JWT_SECRET === 'dev-secret-change-me') {
  console.warn('⚠️  JWT_SECRET par défaut utilisé : définis JWT_SECRET avant toute mise en ligne.');
}
