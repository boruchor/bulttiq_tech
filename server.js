const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('Cloud project is running');
});

app.get('/info', (req, res) => {
  res.json({
    status: 'ok',
    variant: process.env.STUDENT_VARIANT || 'not-set',
  });
});

app.get('/rooms', (req, res) => {
  res.json([
    { id: 1, type: 'Single', capacity: 1, pricePerNight: 12000, available: true },
    { id: 2, type: 'Double', capacity: 2, pricePerNight: 20000, available: true },
    { id: 3, type: 'Suite', capacity: 4, pricePerNight: 45000, available: false },
  ]);
});

app.listen(PORT, () => {
  console.log(`Server started on ${PORT}`);
});
