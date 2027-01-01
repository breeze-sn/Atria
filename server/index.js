import cors from 'cors';
import express from 'express';

import healthRouter from './routes/health.js';

const app = express();
const PORT = process.env.PORT || 4000;

if (process.env.DATABASE_URL) {
  const { db } = await import('./database.js');
  const { backupRouter } = await import('./routes/backups.js');
  app.use('/api/backups', backupRouter(db));
} else {
  app.use('/api/backups', (req, res) => res.sendStatus(503));
}

app.use('/api/health', cors(), healthRouter);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
