import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { closePool } from './config/dbconfig.js';
import masterRoutes from './routes/master.routes.js';

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());
app.use('/api/masters', masterRoutes);

app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});

const shutdown = async () => {
  await closePool();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
