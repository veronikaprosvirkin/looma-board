import express from 'express';
import cors from 'cors';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'LoomaBoard API працює' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});