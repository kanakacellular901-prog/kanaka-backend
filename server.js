const express = require('express');
const app = express();

app.use(express.json());

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-kasir-key');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

const DIGIFLAZZ_USERNAME = process.env.DIGIFLAZZ_USERNAME || '';
const DIGIFLAZZ_API_KEY = process.env.DIGIFLAZZ_API_KEY || '';
const KASIR_SECRET_KEY = process.env.KASIR_SECRET_KEY || '';

app.get('/', (req, res) => {
  res.json({ ok: true, service: 'kanaka-backend' });
});

app.post('/api/digiflazz/transaction', async (req, res) => {
  try {
    const kasirKeyHeader = req.headers['x-kasir-key'];
    if (KASIR_SECRET_KEY && kasirKeyHeader !== KASIR_SECRET_KEY) {
      return res.status(401).json({ ok: false, message: 'Unauthorized' });
    }

    const body = req.body || {};
    const payload = {
      username: body.username || DIGIFLAZZ_USERNAME,
      buyer_sku_code: body.buyer_sku_code,
      customer_no: body.customer_no,
      ref_id: body.ref_id,
      sign: body.sign
    };

    const response = await fetch('https://api.digiflazz.com/v1/transaction', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
