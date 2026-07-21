import cors from 'cors';
import express from 'express';
import masterRoutes from './routes/master.routes.js';

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());
app.use('/api/masters', masterRoutes);

app.listen(port, () => {
  console.log(`Master Maintenance API listening on port ${port}`);
});
