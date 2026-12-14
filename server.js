const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;
const STUDENT_VARIANT = process.env.STUDENT_VARIANT || '6';

app.get('/', (req, res) => {
  res.send('Қонақүй бөлмелерін брондау қызметі жұмыс істеп тұр');
});

app.get('/info', (req, res) => {
  res.json({
    күйі: 'жұмыс істеп тұр',
    нұсқа: STUDENT_VARIANT,
  });
});

app.get('/rooms', (req, res) => {
  res.json([
    { нөмірі: 1, түрі: 'Бір кісілік', сыйымдылығы: 1, бірТүнБағасы: 12000, бос: true },
    { нөмірі: 2, түрі: 'Екі кісілік', сыйымдылығы: 2, бірТүнБағасы: 20000, бос: true },
    { нөмірі: 3, түрі: 'Жайлы бөлме', сыйымдылығы: 4, бірТүнБағасы: 45000, бос: false },
  ]);
});

app.listen(PORT, () => {
  console.log(`Сервер ${PORT} портында іске қосылды`);
});
