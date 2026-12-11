
import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import { db } from './firebase';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    message: 'The Olive Table backend is running.',
  });
});

app.get('/api/menu', async (req, res) => {
  try {
    const menu = await db.collection('menu').get();

    const foodItems = menu.docs.map((item) => ({
      id: item.id,
      ...item.data(),
    }));

    res.status(200).json(foodItems);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Could not load the food menu.',
    });
  }
});

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`The Olive Table backend is running on port ${PORT}`);
});
