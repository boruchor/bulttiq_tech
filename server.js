require('dotenv').config();

const express = require('express');
const path = require('path');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;
const STUDENT_VARIANT = process.env.STUDENT_VARIANT || '6';
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false },
});

pool.on('error', (қате) => {
  console.error('Деректер қорының бос қосылымындағы қате:', қате.message);
});

app.use((req, res, next) => {
  const уақыт = new Date().toISOString();
  console.log(уақыт, req.method, req.originalUrl);
  res.on('finish', () => {
    console.log(уақыт, req.method, req.originalUrl, res.statusCode);
  });
  next();
});

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json({ limit: '10kb' }));

const бөлмеЖолдары = ['/rooms', '/api/rooms'];

app.get('/', (req, res) => {
  res.send('Қонақүй бөлмелерін брондау қызметі жұмыс істеп тұр');
});

app.get('/info', (req, res) => {
  res.json({ күйі: 'жұмыс істеп тұр', нұсқа: STUDENT_VARIANT });
});

app.get('/health', (req, res) => {
  res.status(200).json({ күйі: 'жақсы', уақыт: new Date().toISOString() });
});

app.get('/health/db', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({ күйі: 'жақсы', деректерҚоры: 'қосылған' });
  } catch (қате) {
    console.error('Деректер қорының health тексеруі сәтсіз аяқталды:', қате.message);
    res.status(503).json({ күйі: 'төмендеген', деректерҚоры: 'қолжетімсіз' });
  }
});

app.get(бөлмеЖолдары, async (req, res) => {
  const нәтиже = await pool.query('SELECT id, name, capacity, price_per_night AS "pricePerNight", available FROM rooms ORDER BY id');
  res.status(200).json(нәтиже.rows);
});

app.get('/api/rooms/:id', async (req, res) => {
  const нөмір = Number(req.params.id);

  if (!Number.isInteger(нөмір) || нөмір < 1) {
    return res.status(400).json({ қате: 'Бөлме нөмірі бүтін оң сан болуы керек' });
  }

  const нәтиже = await pool.query('SELECT id, name, capacity, price_per_night AS "pricePerNight", available FROM rooms WHERE id = $1', [нөмір]);
  if (нәтиже.rowCount === 0) {
    return res.status(404).json({ қате: 'Бөлме табылмады' });
  }
  res.status(200).json(нәтиже.rows[0]);
});

app.post('/api/rooms', async (req, res) => {
  const дене = req.body;
  const name = дене && дене.name;
  const capacity = дене && дене.capacity;
  const pricePerNight = дене && дене.pricePerNight;
  const available = дене && дене.available !== undefined ? дене.available : true;

  if (typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({ қате: 'Бөлме атауын енгізіңіз' });
  }

  if (!Number.isInteger(capacity) || capacity < 1) {
    return res.status(400).json({ қате: 'Сыйымдылық бүтін оң сан болуы керек' });
  }

  if (typeof pricePerNight !== 'number' || !Number.isFinite(pricePerNight) || pricePerNight < 0) {
    return res.status(400).json({ қате: 'Бір түн бағасын дұрыс енгізіңіз' });
  }

  if (typeof available !== 'boolean') {
    return res.status(400).json({ қате: 'Бөлменің бос екенін белгілеңіз' });
  }

  const нәтиже = await pool.query(
    'INSERT INTO rooms (name, capacity, price_per_night, available) VALUES ($1, $2, $3, $4) RETURNING id, name, capacity, price_per_night AS "pricePerNight", available',
    [name.trim(), capacity, pricePerNight, available],
  );
  res.status(201).json(нәтиже.rows[0]);
});

app.put('/api/rooms/:id', async (req, res) => {
  const нөмір = Number(req.params.id);
  const дене = req.body;
  const name = дене && дене.name;
  const capacity = дене && дене.capacity;
  const pricePerNight = дене && дене.pricePerNight;
  const available = дене && дене.available !== undefined ? дене.available : true;

  if (!Number.isInteger(нөмір) || нөмір < 1) {
    return res.status(400).json({ қате: 'Бөлме нөмірі бүтін оң сан болуы керек' });
  }

  if (typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({ қате: 'Бөлме атауын енгізіңіз' });
  }

  if (!Number.isInteger(capacity) || capacity < 1) {
    return res.status(400).json({ қате: 'Сыйымдылық бүтін оң сан болуы керек' });
  }

  if (typeof pricePerNight !== 'number' || !Number.isFinite(pricePerNight) || pricePerNight < 0) {
    return res.status(400).json({ қате: 'Бір түн бағасын дұрыс енгізіңіз' });
  }

  if (typeof available !== 'boolean') {
    return res.status(400).json({ қате: 'Бөлменің бос екенін белгілеңіз' });
  }

  const нәтиже = await pool.query(
    'UPDATE rooms SET name = $1, capacity = $2, price_per_night = $3, available = $4 WHERE id = $5 RETURNING id, name, capacity, price_per_night AS "pricePerNight", available',
    [name.trim(), capacity, pricePerNight, available, нөмір],
  );
  if (нәтиже.rowCount === 0) {
    return res.status(404).json({ қате: 'Бөлме табылмады' });
  }
  res.status(200).json(нәтиже.rows[0]);
});

app.use((req, res) => {
  res.status(404).json({ қате: 'Сұралған маршрут табылмады' });
});

app.use((қате, req, res, next) => {
  const күйКоды = қате.status || қате.statusCode;
  if (күйКоды === 400) {
    console.error('Сұраныс пішімінің қатесі:', қате.message);
    return res.status(400).json({ қате: 'Сұраныс пішімі қате' });
  }
  if (күйКоды === 413) {
    return res.status(413).json({ қате: 'Сұраныс көлемі шектен асты' });
  }
  console.error('Сервер қатесі:', қате.message);
  res.status(500).json({ қате: 'Ішкі сервер қатесі' });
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
      ('Жайлы бөлме', 4, 45000, FALSE),
      ('Отбасылық бөлме', 5, 52000, TRUE),
      ('Кең бөлме', 3, 33000, TRUE)
    ON CONFLICT (name) DO NOTHING
  `);
};

app.listen(PORT, () => {
  console.log(`Сервер ${PORT} портында іске қосылды`);
  дерекқордыДайындау().catch((қате) => {
    console.error('Деректер қорын дайындау қатесі:', қате.message);
  });
});
