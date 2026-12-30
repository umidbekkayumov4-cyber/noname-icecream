/* Всё, что нужно менять под свою компанию, лежит в этом файле. */
window.SITE = {
  brand: 'noname',

  // Контакты. Сейчас стоят заглушки.
  phone: '+000 00 000-00-00',
  email: 'hello@noname.example',
  address: 'Город, улица, дом',

  // Адрес, на который уходит заявка (POST, JSON). Пока пусто, форма ничего не отправляет.
  formEndpoint: '',

  // Вкусы на первом экране. field: цвет фона, ice: мороженое, glaze: глазурь (null, если её нет).
  flavors: [
    { id: 'cherry',    name: 'Вишня',     field: '#ff9cc0', ice: '#c8143f', glaze: '#2e110b', nuts: 0 },
    { id: 'pistachio', name: 'Фисташка',  field: '#d3e97a', ice: '#9cc04a', glaze: '#f6e7c8', nuts: 1 },
    { id: 'mango',     name: 'Манго',     field: '#ffc93f', ice: '#ff8a00', glaze: null,      nuts: 0 },
    { id: 'blueberry', name: 'Черника',   field: '#b7b1ff', ice: '#5a3fd0', glaze: '#fbf0e2', nuts: 0 },
    { id: 'plombir',   name: 'Пломбир',   field: '#8ed8ff', ice: '#fff1d6', glaze: '#3b170e', nuts: 1 }
  ],

  // Ассортимент. shape: pop (эскимо), cone (рожок), cup (вафельный стаканчик), sandwich (сэндвич).
  products: [
    { id: 'p1', name: 'Вишня в тёмном шоколаде', kind: 'Эскимо', weight: '80 г',
      made: 'Молоко, сливки, вишня, сахар, тёмный шоколад',
      shape: 'pop', field: '#ff9cc0', ice: '#c8143f', glaze: '#2e110b', nuts: 0, bite: 1 },
    { id: 'p2', name: 'Фисташка', kind: 'Рожок', weight: '110 г',
      made: 'Молоко, сливки, фисташковая паста, сахар, вафля',
      shape: 'cone', field: '#d3e97a', ice: '#a5c653', glaze: '#3b170e', nuts: 1, bite: 0 },
    { id: 'p3', name: 'Пломбир', kind: 'Вафельный стаканчик', weight: '100 г',
      made: 'Сливки, молоко, сахар, желток, ваниль, вафля',
      shape: 'cup', field: '#8ed8ff', ice: '#fff1d6', glaze: null, nuts: 0, bite: 0 },
    { id: 'p4', name: 'Манго', kind: 'Фруктовый лёд', weight: '70 г',
      made: 'Пюре манго, вода, сахар, лимонный сок',
      shape: 'pop', field: '#ffc93f', ice: '#ff8a00', glaze: null, nuts: 0, bite: 1 },
    { id: 'p5', name: 'Черника и какао', kind: 'Сэндвич', weight: '90 г',
      made: 'Молоко, сливки, черника, сахар, печенье с какао',
      shape: 'sandwich', field: '#b7b1ff', ice: '#7a5fe6', glaze: null, nuts: 0, bite: 1 },
    { id: 'p6', name: 'Карамель с миндалём', kind: 'Эскимо', weight: '80 г',
      made: 'Молоко, сливки, карамель, молочный шоколад, миндаль',
      shape: 'pop', field: '#ff9a6b', ice: '#f3c07a', glaze: '#6b341b', nuts: 1, bite: 1 }
  ],

  // Производство. temp в градусах Цельсия.
  steps: [
    { temp: 85,  field: '#ff8f4d', name: 'Пастеризация', text: 'Прогреваем молоко, сливки и сахар. Так смесь становится безопасной и однородной.' },
    { temp: 4,   field: '#ffd257', name: 'Созревание',   text: 'Смесь несколько часов отдыхает в холоде. Вкус выравнивается, текстура становится плотнее.' },
    { temp: -6,  field: '#bfe9c9', name: 'Фризер',       text: 'Взбиваем и замораживаем одновременно. Именно здесь смесь превращается в мороженое.' },
    { temp: -35, field: '#8db4ff', name: 'Закалка',      text: 'Быстро промораживаем порции. Чем быстрее холод, тем мельче кристаллы льда и нежнее вкус.' },
    { temp: -18, field: '#a9e2ff', name: 'Хранение',     text: 'При этой температуре мороженое ждёт отправки и едет в магазин. Теплее нельзя: начнёт таять.' }
  ]
};
