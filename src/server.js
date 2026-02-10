require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

let pool;
async function getPool() {
  if (pool) return pool;
  pool = mysql.createPool({
    host: process.env.MYSQL_HOST,
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    waitForConnections: true,
    connectionLimit: 5
  });
  return pool;
}

app.get('/', (_req, res) => {
  res.json({ ok: true, service: 'openclaw-node-free-starter' });
});

app.get('/health', async (_req, res) => {
  try {
    const p = await getPool();
    const [rows] = await p.query('SELECT 1 AS ok');
    res.json({ ok: true, db: rows[0].ok === 1 });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/messages', async (req, res) => {
  const { text } = req.body || {};
  if (!text) return res.status(400).json({ ok: false, error: 'text is required' });

  try {
    const p = await getPool();
    await p.query(
      'CREATE TABLE IF NOT EXISTS messages (id INT AUTO_INCREMENT PRIMARY KEY, text VARCHAR(255) NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)'
    );
    const [result] = await p.query('INSERT INTO messages (text) VALUES (?)', [text]);
    res.json({ ok: true, id: result.insertId });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/messages', async (_req, res) => {
  try {
    const p = await getPool();
    await p.query(
      'CREATE TABLE IF NOT EXISTS messages (id INT AUTO_INCREMENT PRIMARY KEY, text VARCHAR(255) NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)'
    );
    const [rows] = await p.query('SELECT id, text, created_at FROM messages ORDER BY id DESC LIMIT 50');
    res.json({ ok: true, items: rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
