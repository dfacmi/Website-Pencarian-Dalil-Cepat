import express from 'express';
import path from 'path';
import { executeDalilSearch } from './server/searchHandler';

const app = express();
const PORT = 3000;

app.use(express.json());

// API endpoint for dalil search
app.post('/api/search', async (req, res) => {
  try {
    const { query, filter } = req.body;
    const result = await executeDalilSearch(query || '', filter || 'all');
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Gagal memproses pencarian dalil' });
  }
});

// Serve static assets in production
const distPath = path.join(process.cwd(), 'dist');
app.use(express.static(distPath));

app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server Pencarian Dalil Cepat aktif di http://0.0.0.0:${PORT}`);
});
