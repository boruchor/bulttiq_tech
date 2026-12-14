const express = require('express');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;
const STUDENT_VARIANT = process.env.STUDENT_VARIANT || '6';
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false },
});

app.use(express.json());

const бөлмеЖолдары = ['/rooms', '/api/rooms'];

const қатеЖауабы = (res, қате) => {
  console.error('Деректер қорына сұрау жіберу қатесі:', қате.message);
  res.status(500).json({ қате: 'Деректер қорына сұрау орындалмады' });
};

app.get('/', (req, res) => {
  res.send('Қонақүй бөлмелерін брондау қызметі жұмыс істеп тұр');
});

app.get('/info', (req, res) => {
  res.json({ күйі: 'жұмыс істеп тұр', нұсқа: STUDENT_VARIANT });
});

app.get(бөлмеЖолдары, async (req, res) => {
  try {
    const нәтиже = await pool.query('SELECT id, name, capacity, price_per_night AS "pricePerNight", available FROM rooms ORDER BY id');
    res.json(нәтиже.rows);
  } catch (қате) {
    қатеЖауабы(res, қате);
  }
});

app.get('/api/rooms/:id', async (req, res) => {
  const нөмір = Number(req.params.id);

  if (!Number.isInteger(нөмір) || нөмір < 1) {
    return res.status(400).json({ қате: 'Бөлме нөмірі бүтін оң сан болуы керек' });
  }

  try {
    const нәтиже = await pool.query('SELECT id, name, capacity, price_per_night AS "pricePerNight", available FROM rooms WHERE id = $1', [нөмір]);
    if (нәтиже.rowCount === 0) {
      return res.status(404).json({ қате: 'Бөлме табылмады' });
    }
    res.json(нәтиже.rows[0]);
  } catch (қате) {
    қатеЖауабы(res, қате);
  }
});

app.post('/api/rooms', async (req, res) => {
  const { name, capacity, pricePerNight, available = true } = req.body;

  if (typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({ қате: 'Бөлме атауын енгізіңіз' });
  }

  if (!Number.isInteger(capacity) || capacity < 1 || !Number.isFinite(pricePerNight) || pricePerNight < 0 || typeof available !== 'boolean') {
    return res.status(400).json({ қате: 'Сыйымдылық, баға немесе бос орын мәні қате' });
  }

  try {
    const нәтиже = await pool.query(
      'INSERT INTO rooms (name, capacity, price_per_night, available) VALUES ($1, $2, $3, $4) RETURNING id, name, capacity, price_per_night AS "pricePerNight", available',
      [name.trim(), capacity, pricePerNight, available],
    );
    res.status(201).json(нәтиже.rows[0]);
  } catch (қате) {
    қатеЖауабы(res, қате);
  }
});

const дерекқордыДайындау = async () => {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL орта айнымалысы орнатылмаған');
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS rooms (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      capacity INTEGER NOT NULL CHECK (capacity > 0),
      price_per_night NUMERIC(10, 2) NOT NULL CHECK (price_per_night >= 0),
      available BOOLEAN NOT NULL DEFAULT TRUE
    )
  `);

  await pool.query(`
    INSERT INTO rooms (name, capacity, price_per_night, available)
    VALUES
      ('Бір кісілік бөлме', 1, 12000, TRUE),
      ('Екі кісілік бөлме', 2, 20000, TRUE),
      ('Жайлы бөлме', 4, 45000, FALSE)
    ON CONFLICT (name) DO NOTHING
  `);
};

дерекқордыДайындау()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Сервер ${PORT} портында іске қосылды`);
    });
  })
  .catch((қате) => {
    console.error('Деректер қорын дайындау қатесі:', қате.message);
    process.exit(1);
  });
