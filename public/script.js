const бөлмеТізімі = document.querySelector('#room-list');
const күйХабары = document.querySelector('#status');
const форма = document.querySelector('#room-form');
const бөлмеНөмірі = document.querySelector('#room-id');
const атауӨрісі = document.querySelector('#room-name');
const сыйымдылықӨрісі = document.querySelector('#room-capacity');
const бағаӨрісі = document.querySelector('#room-price');
const босӨрісі = document.querySelector('#room-available');
const формаТақырыбы = document.querySelector('#form-mode');
const сақтауТүймесі = document.querySelector('#submit-button');
const болдырмауТүймесі = document.querySelector('#cancel-edit');
const формаХабары = document.querySelector('#form-message');

const ақшаПішімі = new Intl.NumberFormat('kk-KZ', {
  maximumFractionDigits: 0,
});

const apiСұранысы = async (мекенжай, баптау = {}) => {
  const жауап = await fetch(мекенжай, {
    ...баптау,
    headers: {
      'Content-Type': 'application/json',
      ...баптау.headers,
    },
  });

  const дерек = await жауап.json().catch(() => ({}));
  if (!жауап.ok) {
    throw new Error(дерек.қате || 'Сұранысты орындау мүмкін болмады');
  }
  return дерек;
};

const хабарКөрсету = (элемент, мәтін, түрі = '') => {
  элемент.textContent = мәтін;
  элемент.dataset.kind = түрі;
};

const бөлмеКарточкасынЖасау = (бөлме, индекс) => {
  const карточка = document.createElement('article');
  карточка.className = 'room-card';

  const сурет = document.createElement('div');
  сурет.className = `room-art art-${(индекс % 5) + 1}`;
  сурет.setAttribute('aria-hidden', 'true');

  const қолжетімділігі = document.createElement('span');
  қолжетімділігі.className = 'availability';
  қолжетімділігі.dataset.open = String(bөлме.available);
  қолжетімділігі.textContent = бөлме.available ? 'Бос' : 'Бос емес';
  сурет.append(қолжетімділігі);

  const мазмұн = document.createElement('div');
  мазмұн.className = 'card-body';

  const тақырыпҚатары = document.createElement('div');
  тақырыпҚатары.className = 'card-title-row';

  const атауы = document.createElement('h3');
  атауы.textContent = бөлме.name;

  const нөмірі = document.createElement('span');
  нөмірі.className = 'room-number';
  нөмірі.textContent = `№ ${бөлме.id}`;
  тақырыпҚатары.append(атауы, нөмірі);

  const мәліметі = document.createElement('div');
  мәліметі.className = 'room-meta';

  const сыйымдылығы = document.createElement('span');
  сыйымдылығы.textContent = `${бөлме.capacity} қонаққа арналған`;

  const бағасы = document.createElement('span');
  бағасы.className = 'room-price';
  бағасы.textContent = `${ақшаПішімі.format(Number(бөлме.pricePerNight))} ₸ `;
  const мерзімі = document.createElement('small');
  мерзімі.textContent = 'бір түнге';
  бағасы.append(мерзімі);
  мәліметі.append(сыйымдылығы, бағасы);

  const өңдеуТүймесі = document.createElement('button');
  өңдеуТүймесі.className = 'edit-button';
  өңдеуТүймесі.type = 'button';
  өңдеуТүймесі.textContent = 'Мәліметті өңдеу ↗';
  өңдеуТүймесі.addEventListener('click', () => өңдеудіБастау(бөлме));

  мазмұн.append(тақырыпҚатары, мәліметі, өңдеуТүймесі);
  карточка.append(сурет, мазмұн);
  return карточка;
};

const бөлмелердіЖүктеу = async (сәттіМәтін = '') => {
  бөлмеТізімі.replaceChildren();
  хабарКөрсету(күйХабары, 'Бөлмелер жүктелуде…');

  try {
    const бөлмелер = await apiСұранысы('/api/rooms');
    if (бөлмелер.length === 0) {
      const босХабар = document.createElement('p');
      босХабар.className = 'empty-state';
      босХабар.textContent = 'Әзірге бөлме жоқ. Алғашқы бөлмені қосыңыз.';
      бөлмеТізімі.append(bосХабар);
      хабарКөрсету(күйХабары, 'Бөлмелер тізімі бос.');
      return;
    }

    бөлмелер.forEach((бөлме, индекс) => {
      бөлмеТізімі.append(бөлмеКарточкасынЖасау(бөлме, индекс));
    });
    хабарКөрсету(күйХабары, сәттіМәтін || `${бөлмелер.length} бөлме көрсетілді.`, 'success');
  } catch (қате) {
    хабарКөрсету(күйХабары, `Бөлмелерді жүктеу қатесі: ${қате.message}`, 'error');
  }
};

const өңдеудіБастау = (бөлме) => {
  бөлмеНөмірі.value = бөлме.id;
  атауӨрісі.value = бөлме.name;
  сыйымдылықӨрісі.value = бөлме.capacity;
  бағаӨрісі.value = Number(бөлме.pricePerNight);
  босӨрісі.checked = бөлме.available;
  формаТақырыбы.textContent = `№ ${бөлме.id} бөлмені өңдеу`;
  сақтауТүймесі.innerHTML = 'Өзгерісті сақтау <span aria-hidden="true">↗</span>';
  болдырмауТүймесі.hidden = false;
  хабарКөрсету(формаХабары, 'Мәліметті өзгертіп, сақтаңыз.');
  document.querySelector('#басқару').scrollIntoView({ behavior: 'smooth' });
  атауӨрісі.focus({ preventScroll: true });
};

const форманыТазарту = () => {
  форма.reset();
  бөлмеНөмірі.value = '';
  босӨрісі.checked = true;
  формаТақырыбы.textContent = 'Жаңа жазба';
  сақтауТүймесі.innerHTML = 'Бөлмені сақтау <span aria-hidden="true">↗</span>';
  болдырмауТүймесі.hidden = true;
};

болдырмауТүймесі.addEventListener('click', () => {
  форманыТазарту();
  хабарКөрсету(формаХабары, 'Өңдеу тоқтатылды.');
});

форма.addEventListener('submit', async (оқиға) => {
  оқиға.preventDefault();
  хабарКөрсету(формаХабары, 'Мәлімет сақталып жатыр…');

  const name = атауӨрісі.value.trim();
  const capacity = Number(сыйымдылықӨрісі.value);
  const pricePerNight = Number(бағаӨрісі.value);

  if (!name || !Number.isInteger(capacity) || capacity < 1 || !Number.isFinite(pricePerNight) || pricePerNight < 0) {
    хабарКөрсету(формаХабары, 'Атау, қонақ саны және баға өрістерін дұрыс толтырыңыз.', 'error');
    return;
  }

  const дене = JSON.stringify({ name, capacity, pricePerNight, available: босӨрісі.checked });
  const бөлмеId = бөлмеНөмірі.value;
  const мекенжай = бөлмеId ? `/api/rooms/${encodeURIComponent(бөлмеId)}` : '/api/rooms';
  const әдіс = бөлмеId ? 'PUT' : 'POST';

  сақтауТүймесі.disabled = true;
  try {
    await apiСұранысы(мекенжай, { method: әдіс, body: дене });
    форманыТазарту();
    хабарКөрсету(формаХабары, әдіс === 'POST' ? 'Жаңа бөлме сәтті қосылды.' : 'Бөлме мәліметі жаңартылды.', 'success');
    await бөлмелердіЖүктеу(әдіс === 'POST' ? 'Жаңа бөлме тізімге қосылды.' : 'Өзгеріс сәтті сақталды.');
  } catch (қате) {
    хабарКөрсету(формаХабары, `Сақтау қатесі: ${қате.message}`, 'error');
  } finally {
    сақтауТүймесі.disabled = false;
  }
});

бөлмелердіЖүктеу();
