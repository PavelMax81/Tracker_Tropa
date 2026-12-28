// Демонстрационные данные для «Тропа».
// Даты заездов и задач задаются смещением в днях от текущей даты,
// чтобы демо всегда оставалось актуальным (ближайшие заезда,
// просроченные задачи, события на этой неделе и т.д.).

import { shiftDays, shiftISO, todayISO } from '../utils/dates';

const PASSWORD = 'demo1234';

function buildUsers() {
  const base = (id, firstName, lastName, position, role, email) => ({
    id,
    email,
    password: PASSWORD,
    firstName,
    lastName,
    position,
    role,
    avatar: null,
    createdAt: shiftISO(-240, 9, 0),
  });

  return [
    base('u1', 'Ирина', 'Соколова', 'Координатор', 'admin', 'irina.sokolova@tropa.ru'),
    base('u2', 'Пётр', 'Ветров', 'Координатор', 'coordinator', 'pyotr.vetrov@tropa.ru'),
    base('u3', 'Марина', 'Гущина', 'Координатор', 'coordinator', 'marina.gushchina@tropa.ru'),
    base('u4', 'Артём', 'Селиванов', 'Гид', 'guide', 'artem.selivanov@tropa.ru'),
    base('u5', 'Данила', 'Крылов', 'Гид', 'guide', 'danila.krylov@tropa.ru'),
    base('u6', 'Ольга', 'Пахомова', 'Гид', 'guide', 'olga.pakhomova@tropa.ru'),
    base('u7', 'Сергей', 'Мельник', 'Водитель', 'guide', 'sergey.melnik@tropa.ru'),
    base('u8', 'Нина', 'Ковалёва', 'Бухгалтер', 'accountant', 'nina.kovaleva@tropa.ru'),
    base('u9', 'Тимур', 'Асланов', 'Повар', 'guide', 'timur.aslanov@tropa.ru'),
  ];
}

// ── Маршруты (шаблоны) ────────────────────────────────────────
function buildRoutes() {
  const loc = (id, name, type, day) => ({ id, name, type, day });

  return [
    {
      id: 'r1',
      name: 'Байкал. Зимний лёд',
      region: 'Иркутская область',
      days: 7,
      difficulty: 'Средняя',
      summary:
        'Переходы по льду Байкала, ночёвки в приютах и стоянках, радиальный выход на мыс Хобой. Работа с группой в условиях холода и короткого светового дня.',
      photo: { emoji: '🧊', from: '#A8C8E0', to: '#3E6E8E' },
      locations: [
        loc('l11', 'Иркутск', 'town', 1),
        loc('l12', 'Бугульдейка', 'town', 2),
        loc('l13', 'Стоянка Малое Море', 'camp', 3),
        loc('l14', 'Перевал Голоустный', 'pass', 4),
        loc('l15', 'Приют Хужир', 'hut', 5),
        loc('l16', 'Мыс Хобой', 'pass', 6),
        loc('l17', 'Иркутск', 'town', 7),
      ],
      checklistTemplate: [
        'Кошки и ледоруб',
        'Термобельё и варежки',
        'Спасжилет',
        'Горелка и газ',
        'Аптечка группы',
        'Договоры и страховки',
      ],
    },
    {
      id: 'r2',
      name: 'Камчатка. Вулканы и гейзеры',
      region: 'Камчатский край',
      days: 10,
      difficulty: 'Тяжёлая',
      summary:
        'Восхождения на вулканы, автобусный трансфер по бездорожью, пешие переходы к Долине гейзеров. Логистика снаряжения и перелётов по всей программе.',
      photo: { emoji: '🌋', from: '#E8A87C', to: '#A8423F' },
      locations: [
        loc('l21', 'Петропавловск-Камчатский', 'town', 1),
        loc('l22', 'Авачинская бухта', 'camp', 2),
        loc('l23', 'Приют Камень', 'hut', 3),
        loc('l24', 'Вулкан Корякский', 'pass', 4),
        loc('l25', 'Долина гейзеров', 'camp', 5),
        loc('l26', 'Приют Кроноцкий', 'hut', 6),
        loc('l27', 'Посёлок Мутновский', 'town', 7),
        loc('l28', 'Вулкан Мутновский', 'pass', 8),
        loc('l29', 'Авачинская бухта', 'camp', 9),
        loc('l210', 'Петропавловск-Камчатский', 'town', 10),
      ],
      checklistTemplate: [
        'Спасжилеты и каски',
        'Газовые горелки',
        'Аптечка группы',
        'Радиосвязь',
        'Перелёты: билеты и багаж',
        'Договоры и страховки',
      ],
    },
    {
      id: 'r3',
      name: 'Алтай. Верховья Катуни',
      region: 'Республика Алтай',
      days: 8,
      difficulty: 'Средняя',
      summary:
        'Классический треккинг по верховьям Катуни: приюты, перевалы, стоянки у ледников. Комфортная программа для групп средней подготовки.',
      photo: { emoji: '🏔', from: '#7FAE7F', to: '#2D5F4F' },
      locations: [
        loc('l31', 'Горно-Алтайск', 'town', 1),
        loc('l32', 'Село Чемал', 'town', 2),
        loc('l33', 'Приют Улуман', 'hut', 3),
        loc('l34', 'Перевал Кара-Тюрек', 'pass', 4),
        loc('l35', 'Стоянка Машеево', 'camp', 5),
        loc('l36', 'Верховья Катуни', 'camp', 6),
        loc('l37', 'Приют Ирмес', 'hut', 7),
        loc('l38', 'Горно-Алтайск', 'town', 8),
      ],
      checklistTemplate: [
        'Палатки и тенты',
        'Костровое оборудование',
        'Горелки и газ',
        'Аптечка группы',
        'Договоры и страховки',
        'Список участников',
      ],
    },
    {
      id: 'r4',
      name: 'Дагестан. Сулакский каньон',
      region: 'Республика Дагестан',
      days: 5,
      difficulty: 'Лёгкая',
      summary:
        'Автобусный тур с пешиками вдоль Сулакского каньона, плато Гуниб и Хунзахские водопады. Насыщенная программа при коротком перелёте.',
      photo: { emoji: '🏜', from: '#E2C08B', to: '#B4643A' },
      locations: [
        loc('l41', 'Махачкала', 'town', 1),
        loc('l42', 'Сулакский каньон', 'camp', 2),
        loc('l43', 'Приют Хунзах', 'hut', 3),
        loc('l44', 'Плато Гуниб', 'camp', 4),
        loc('l45', 'Махачкала', 'town', 5),
      ],
      checklistTemplate: [
        'Вода и запас провизии',
        'Аптечка группы',
        'Удостоверения гида',
        'Договоры и страховки',
      ],
    },
    {
      id: 'r5',
      name: 'Карелия. Сплавы по шхерам',
      region: 'Республика Карелия',
      days: 6,
      difficulty: 'Средняя',
      summary:
        'Сплавы на каяках и надувных лодках по Ладожским шхерам, ночёвки на островах. Водная логистика: трансферы, экипировка, погода.',
      photo: { emoji: '🛶', from: '#9FC4B8', to: '#3F6B63' },
      locations: [
        loc('l51', 'Петрозаводск', 'town', 1),
        loc('l52', 'Остров Кижы', 'town', 2),
        loc('l53', 'Стоянка Валаам', 'camp', 3),
        loc('l54', 'Приют Ладожские шхеры', 'hut', 4),
        loc('l55', 'Стоянка Хийденсельга', 'camp', 5),
        loc('l56', 'Петрозаводск', 'town', 6),
      ],
      checklistTemplate: [
        'Спасательные жилеты',
        'Гермоупаковки',
        'Сушильная верёвка',
        'Аптечка группы',
        'Договоры и страховки',
      ],
    },
    {
      id: 'r6',
      name: 'Якутия. Зимняя экспедиция',
      region: 'Республика Саха (Якутия)',
      days: 9,
      difficulty: 'Тяжёлая',
      summary:
        'Экспедиция по Оймяконскому району: морозы до −45 °C, машинные переезды, ночёвки в зимовьях. Особые требования к снаряжению и экипировке группы.',
      photo: { emoji: '❄️', from: '#CFE0EE', to: '#6B8E9E' },
      locations: [
        loc('l61', 'Якутск', 'town', 1),
        loc('l62', 'Посёлок Оймякон', 'town', 2),
        loc('l63', 'Стоянка Томтор', 'camp', 3),
        loc('l64', 'Перевал Оймяконский', 'pass', 4),
        loc('l65', 'Зимовье Усть-Нера', 'hut', 5),
        loc('l66', 'Стоянка Марха', 'camp', 6),
        loc('l67', 'Перевал Северный', 'pass', 7),
        loc('l68', 'Зимовье Нижнеярск', 'hut', 8),
        loc('l69', 'Якутск', 'town', 9),
      ],
      checklistTemplate: [
        'Морозостойкая экипировка',
        'Топливо и горелки',
        'Аптечка от обморожений',
        'Радиосвязь',
        'Договоры и страховки',
        'Медицинские справки',
      ],
    },
  ];
}

// ── Участники (туристы) ───────────────────────────────────────
function buildParticipants() {
  const base = (id, name, phone, tripId, paid) => ({ id, name, phone, tripId, paid, createdAt: shiftISO(-60, 10, 0) });

  return [
    base('g1', 'Алексей Горин', '+7 914 100-11-22', 'trip1', true),
    base('g2', 'Вера Смирнова', '+7 914 100-33-44', 'trip1', true),
    base('g3', 'Кирилл Дорохов', '+7 914 100-55-66', 'trip1', true),
    base('g4', 'Людмила Егорова', '+7 914 100-77-88', 'trip1', false),
    base('g5', 'Максим Титов', '+7 924 200-11-22', 'trip2', true),
    base('g6', 'Наталья Орлова', '+7 924 200-33-44', 'trip2', true),
    base('g7', 'Олег Панкратов', '+7 924 200-55-66', 'trip2', false),
    base('g8', 'Polina Ivanova', '+7 924 200-77-88', 'trip2', true),
    base('g9', 'Роман Зуев', '+7 913 300-11-22', 'trip3', true),
    base('g10', 'Светлана Ким', '+7 913 300-33-44', 'trip3', true),
    base('g11', 'Тарас Литвин', '+7 913 300-55-66', 'trip4', true),
    base('g12', 'Ульяна Пастухова', '+7 913 300-77-88', 'trip4', false),
    base('g13', 'Фёдор Соловьёв', '+7 922 400-11-22', 'trip5', true),
    base('g14', 'Екатерина Жукова', '+7 922 400-33-44', 'trip5', true),
    base('g15', 'Глеб Никитин', '+7 922 400-55-66', 'trip6', true),
    base('g16', 'Дарья Абрамова', '+7 922 400-77-88', 'trip6', false),
  ];
}

// ── Заезды ────────────────────────────────────────────────────
function buildTrips() {
  // g — гиды, p — участники, st — статус, rat — оценка туристов
  const base = (id, routeId, start, end, guideIds, participantIds, status, rating, extra = {}) => ({
    id,
    routeId,
    startDate: shiftDays(start),
    endDate: shiftDays(end),
    guideIds,
    participantIds,
    status,
    rating,
    notes: '',
    createdAt: shiftISO(start - 35, 11, 0),
    updatedAt: shiftISO(Math.min(-1, start - 10), 16, 0),
    ...extra,
  });

  return [
    // Текущий заезд — «Один заезд — один взгляд» на главной
    base('trip1', 'r1', -2, 5, ['u4', 'u7', 'u9'], ['g1', 'g2', 'g3', 'g4'], 'active', null, {
      notes: 'Группа прибыла в Иркутск, погода стабильная. Лёд проверен на маршруте к Бугульдейке.',
      assignments: [
        { userId: 'u4', days: [0, 1, 2, 3, 4, 5, 6, 7] },
        { userId: 'u7', days: [0, 1, 7] },
        { userId: 'u9', days: [0, 1, 2, 3, 4, 5, 6, 7] },
      ],
    }),
    // Ближайшие заезды
    base('trip2', 'r3', 10, 17, ['u5', 'u6'], ['g5', 'g6', 'g7', 'g8'], 'ready', null, {
      notes: 'Сбор группы в Горно-Алтайске, трансфер от аэропорта подтверждён.',
      assignments: [
        { userId: 'u5', days: [0, 1, 2, 3, 4, 5, 6, 7] },
        { userId: 'u6', days: [0, 1, 2, 3, 4, 5, 6, 7] },
      ],
    }),
    base('trip3', 'r2', 25, 34, ['u4', 'u6', 'u7'], ['g9', 'g10'], 'planning', null, {
      notes: 'Ждём подтверждения перелётов, билеты у бухгалтерии.',
      assignments: [
        { userId: 'u4', days: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] },
        { userId: 'u7', days: [0, 1, 8, 9] },
      ],
    }),
    base('trip4', 'r4', 40, 44, ['u5'], ['g11', 'g12'], 'planning', null, {
      notes: 'Новый маршрут, нужна проверка отелей в Гунибе.',
      assignments: [{ userId: 'u5', days: [0, 1, 2, 3, 4] }],
    }),
    base('trip5', 'r5', 75, 80, ['u6', 'u9'], ['g13', 'g14'], 'planning', null, {
      notes: 'Предзапись открыта, оплата по 50% при бронировании.',
      assignments: [
        { userId: 'u6', days: [0, 1, 2, 3, 4, 5] },
        { userId: 'u9', days: [0, 1, 2, 3, 4, 5] },
      ],
    }),
    base('trip6', 'r6', 95, 103, ['u4', 'u7', 'u9'], ['g15', 'g16'], 'planning', null, {
      notes: 'Самый сложный заезд сезона: медсправки обязательны для всех.',
      assignments: [
        { userId: 'u4', days: [0, 1, 2, 3, 4, 5, 6, 7, 8] },
        { userId: 'u7', days: [0, 1, 7, 8] },
      ],
    }),
    // Завершённые и архивные
    base('trip7', 'r3', -60, -53, ['u5', 'u6'], ['g5', 'g9', 'g10', 'g13'], 'done', 4.8, {
      notes: 'Мини-группа, отличная погода, перевал пройден за день.',
      assignments: [
        { userId: 'u5', days: [0, 1, 2, 3, 4, 5, 6, 7] },
        { userId: 'u6', days: [0, 1, 2, 3, 4, 5, 6, 7] },
      ],
    }),
    base('trip8', 'r5', -30, -25, ['u6', 'u9'], ['g1', 'g3', 'g11', 'g14'], 'done', 4.6, {
      notes: 'Сплав перенесён на день из-за ветра, программа сжата, участники довольны.',
      assignments: [
        { userId: 'u6', days: [0, 1, 2, 3, 4, 5] },
        { userId: 'u9', days: [0, 1, 2, 3, 4, 5] },
      ],
    }),
    base('trip9', 'r1', -150, -143, ['u4', 'u7'], ['g2', 'g6', 'g15'], 'archived', 4.9, {
      notes: 'Экспедиция закрыта, отчёт сдан в архив.',
      assignments: [
        { userId: 'u4', days: [0, 1, 2, 3, 4, 5, 6, 7] },
        { userId: 'u7', days: [0, 1, 7] },
      ],
    }),
    base('trip10', 'r4', -210, -206, ['u5', 'u6'], ['g4', 'g7', 'g12', 'g16'], 'archived', 4.3, {
      notes: 'Первый выезд на маршрут, часть локаций заменена.',
      assignments: [
        { userId: 'u5', days: [0, 1, 2, 3, 4] },
        { userId: 'u6', days: [0, 1, 2, 3, 4] },
      ],
    }),
    // Заезд «в пути» помимо основного
    base('trip11', 'r4', -6, -2, ['u6', 'u9'], ['g2', 'g10', 'g13'], 'active', null, {
      notes: 'Группа в Сулакском каньоне, связь ограничена, синхронизация по возвращении.',
      assignments: [
        { userId: 'u6', days: [0, 1, 2, 3, 4] },
        { userId: 'u9', days: [0, 1, 2, 3, 4] },
      ],
    }),
  ];
}

// ── Задачи доски ───────────────────────────────────────────
// n — номер (TRP-n), trip — заезд, d — дедлайн (смещение), c — создание
function buildTaskDefs() {
  return [
    // ── Текущий заезд: Байкал (trip1) ──────────────────────────
    {
      n: 101, trip: 'trip1', title: 'Проверить состояние льда на маршруте к Бугульдейке',
      type: 'logistics', status: 'done', assignee: 'u4', reporter: 'u2', priority: 'high',
      d: -2, c: -9, tags: ['безопасность'],
      desc: 'Пройти разведку льда до выезда группы, зафиксировать толщину и трещины, обновить карту перехода.',
      checklist: [
        { title: 'Замеры толщины льда', done: true },
        { title: 'Фотоотчёт для группы', done: true },
        { title: 'Обновить карту перехода', done: true },
      ],
      history: [{ d: -2, by: 'u4', text: 'Статус: В работе → Готово' }],
    },
    {
      n: 102, trip: 'trip1', title: 'Заказать спасжилеты на 8 участников',
      type: 'gear', status: 'review', assignee: 'u3', reporter: 'u2', priority: 'high',
      d: 1, c: -6, tags: ['закупка'],
      desc: 'Аренда спасжилетов и ледорубов у проверенного поставщика, доставка в офис координатора.',
      attachments: [{ type: 'file', name: 'счёт-спасжилеты.pdf', size: 184000 }],
      comments: [
        { by: 'u3', d: -1, h: 11, m: 30, text: 'Поставщик прислал счёт, отправляю на согласование в бухгалтерию.' },
      ],
      history: [{ d: -1, by: 'u3', text: 'Статус: В работе → Согласование' }],
    },
    {
      n: 103, trip: 'trip1', title: 'Инструктаж по безопасности на льду',
      type: 'briefing', status: 'in_progress', assignee: 'u4', reporter: 'u2', priority: 'critical',
      d: 1, c: -4, tags: ['безопасность', 'группа'],
      desc: 'Подготовить сценарий инструктажа, показать технику движения в связке, проверить знания у участников.',
      checklist: [
        { title: 'Слайды и памятка', done: true },
        { title: 'Практическая часть на льду', done: false },
        { title: 'Подписи участников', done: false },
      ],
      comments: [
        { by: 'u2', d: -2, h: 9, m: 15, text: 'Инструктаж — критическая задача заезда, закрываем до старта.' },
      ],
    },
    {
      n: 104, trip: 'trip1', title: 'Оформить договоры со всеми участниками',
      type: 'docs', status: 'done', assignee: 'u3', reporter: 'u1', priority: 'medium',
      d: -4, c: -12, tags: ['документы'],
      desc: 'Договоры оказания туристических услуг, подписи и сканы в общую папку заезда.',
      checklist: [
        { title: '4 договора подписаны', done: true },
        { title: 'Сканы в папке заезда', done: true },
      ],
      history: [{ d: -4, by: 'u3', text: 'Статус: Согласование → Готово' }],
    },
    {
      n: 105, trip: 'trip1', title: 'Забронировать жильё в Иркутске на ночь после финиша',
      type: 'logistics', status: 'backlog', assignee: 'u3', reporter: 'u2', priority: 'medium',
      d: 3, c: -3, tags: ['жильё'],
      desc: 'Гостиница рядом с вокзалом, 4 двойных номера, поздний заезд после схода с льда.',
    },
    {
      n: 106, trip: 'trip1', title: 'Собрать аптечку группы и проверить сроки годности',
      type: 'gear', status: 'in_progress', assignee: 'u9', reporter: 'u2', priority: 'critical',
      d: 0, c: -5, tags: ['здоровье'],
      desc: 'Аптечка по списку группы: обезболивающие, пластыри, средства от обморожения, резиновые перчатки.',
      checklist: [
        { title: 'Проверить сроки годности', done: true },
        { title: 'Дозировать по инструкции', done: false },
        { title: 'Фото состава в чат заезда', done: false },
      ],
    },
    {
      n: 107, trip: 'trip1', title: 'Организовать трансфер аэропорт — Иркутск',
      type: 'transfer', status: 'done', assignee: 'u7', reporter: 'u2', priority: 'medium',
      d: -3, c: -10, tags: ['трансфер'],
      desc: 'Встреча группы, багаж, миниван на 9 мест. Водитель Сергей, номер согласован в чате.',
      history: [{ d: -3, by: 'u7', text: 'Статус: В работе → Готово' }],
    },
    {
      n: 108, trip: 'trip1', title: 'Проверить списки снаряжения участников',
      type: 'gear', status: 'review', assignee: 'u6', reporter: 'u2', priority: 'medium',
      d: 2, c: -7, tags: ['снаряжение'],
      desc: 'Сверить личные списки с шаблоном маршрута, отметить дефицит, напомнить участникам о кошках.',
      attachments: [{ type: 'link', name: 'Шаблон списка снаряжения', url: 'https://tropa.ru/checklist' }],
    },
    {
      n: 109, trip: 'trip1', title: 'Согласовать план радиального выхода на Хобой',
      type: 'logistics', status: 'backlog', assignee: 'u4', reporter: 'u2', priority: 'low',
      d: 2, c: -2, tags: ['маршрут'],
      desc: 'Варианты в зависимости от погоды: полный выход или сокращённый до смотровой площадки.',
    },

    // ── Ближайший заезд: Алтай (trip2) ─────────────────────────
    {
      n: 110, trip: 'trip2', title: 'Закупить газовые баллоны и горелки',
      type: 'gear', status: 'in_progress', assignee: 'u3', reporter: 'u2', priority: 'high',
      d: 5, c: -8, tags: ['закупка'],
      desc: '10 баллонов 230 г + 4 картриджа, доставка в склад координаторов.',
      comments: [
        { by: 'u3', d: -2, h: 14, m: 0, text: 'Нашёл поставщика с доставкой за 2 дня, жду счёт.' },
      ],
    },
    {
      n: 111, trip: 'trip2', title: 'Проверить готовность палаток и тентов',
      type: 'gear', status: 'review', assignee: 'u5', reporter: 'u3', priority: 'medium',
      d: 6, c: -9, tags: ['снаряжение'],
      desc: '6 палаток на 2 человека, гермоупаковки, ремонтный набор. Проверить после прошлого заезда.',
      checklist: [
        { title: 'Палатки просушены', done: true },
        { title: 'Ремкомплект собран', done: true },
        { title: 'Герметичность дна', done: false },
      ],
    },
    {
      n: 112, trip: 'trip2', title: 'Собрать медсправки участников',
      type: 'docs', status: 'in_progress', assignee: 'u3', reporter: 'u1', priority: 'high',
      d: 7, c: -6, tags: ['документы', 'медицина'],
      desc: 'Справки об отсутствии противопоказаний для горных маршрутов, срок действия — 1 год.',
      comments: [
        { by: 'u1', d: -1, h: 10, m: 45, text: 'Две справки ещё не пришли, напомнить участникам сегодня.' },
      ],
    },
    {
      n: 113, trip: 'trip2', title: 'Согласовать трансфер аэропорт — Горно-Алтайск',
      type: 'transfer', status: 'backlog', assignee: 'u7', reporter: 'u3', priority: 'medium',
      d: 8, c: -4, tags: ['трансфер'],
      desc: 'Автобус на 14 мест, встреча рейса Уус-Кып, багаж отдельным микроавтобусом.',
    },
    {
      n: 114, trip: 'trip2', title: 'Подготовить инструктаж по работе на перевале',
      type: 'briefing', status: 'backlog', assignee: 'u5', reporter: 'u3', priority: 'medium',
      d: 9, c: -3, tags: ['инструктаж'],
      desc: 'Техника движения каменистым склоном, работа в связке, спуск по осыпи.',
    },
    {
      n: 115, trip: 'trip2', title: 'Оформить страховки на группу',
      type: 'docs', status: 'done', assignee: 'u8', reporter: 'u1', priority: 'high',
      d: -1, c: -11, tags: ['документы', 'финансы'],
      desc: 'Полисы НС на 12 участников и 2 сотрудника, копии в общий доступ координаторам.',
      history: [{ d: -1, by: 'u8', text: 'Статус: Согласование → Готово' }],
    },
    {
      n: 116, trip: 'trip2', title: 'Сверить прокат спальников и ковриков',
      type: 'gear', status: 'archive', assignee: 'u5', reporter: 'u3', priority: 'low',
      d: -20, c: -30, tags: ['прокат'],
      desc: 'Задача перенесена в архив: прокат закрыт, снаряжение куплено в собственность.',
      history: [{ d: -18, by: 'u3', text: 'Статус: В работе → Архив' }],
    },

    // ── Камчатка (trip3) ───────────────────────────────────────
    {
      n: 117, trip: 'trip3', title: 'Забронировать перелёты Москва — Петропавловск',
      type: 'logistics', status: 'in_progress', assignee: 'u2', reporter: 'u1', priority: 'critical',
      d: 12, c: -7, tags: ['перелёт', 'логистика'],
      desc: 'Групповые билеты на 10 участников + ручная кладь со снаряжением, тариф с багажом 23 кг.',
      comments: [
        { by: 'u8', d: -3, h: 12, m: 20, text: 'Бюджет согласован, можно бронировать до повышения тарифа.' },
      ],
    },
    {
      n: 118, trip: 'trip3', title: 'Заказать вертолётную подсадку к Долине гейзеров',
      type: 'logistics', status: 'backlog', assignee: 'u2', reporter: 'u2', priority: 'high',
      d: 18, c: -5, tags: ['вертолёт'],
      desc: 'Опциональный день, зависит от погоды и загрузки авиации. Согласовать стоимость с группой.',
    },
    {
      n: 119, trip: 'trip3', title: 'Составить меню и закупить продукты',
      type: 'logistics', status: 'backlog', assignee: 'u9', reporter: 'u2', priority: 'medium',
      d: 20, c: -4, tags: ['питание'],
      desc: 'Меню на 10 дней, калораж для горных дней, вода и электролиты.',
      checklist: [
        { title: 'Меню на 10 дней', done: false },
        { title: 'Закупка на складе', done: false },
        { title: 'Раскладка по дням', done: false },
      ],
    },
    {
      n: 120, trip: 'trip3', title: 'Проверить радиосвязь и спутниковый трекер',
      type: 'gear', status: 'review', assignee: 'u4', reporter: 'u2', priority: 'high',
      d: 15, c: -6, tags: ['связь', 'безопасность'],
      desc: 'Рациях на группу, зарядки и запасные батареи, тест трекера с координатором.',
    },
    {
      n: 121, trip: 'trip3', title: 'Отправить памятку участникам о сборах',
      type: 'briefing', status: 'done', assignee: 'u3', reporter: 'u2', priority: 'medium',
      d: -2, c: -8, tags: ['коммуникация'],
      desc: 'Письмо с чек-листом снаряжения, весом багажа и списком документов.',
      history: [{ d: -2, by: 'u3', text: 'Статус: В работе → Готово' }],
    },

    // ── Дагестан (trip4) и Карелия (trip5) ────────────────────
    {
      n: 122, trip: 'trip4', title: 'Подтвердить отели в Гунибе и Хунзахе',
      type: 'logistics', status: 'in_progress', assignee: 'u5', reporter: 'u3', priority: 'high',
      d: 28, c: -6, tags: ['жильё'],
      desc: 'Двухместные номера, поздние заезды, завтраки. Согласовать оплату через бухгалтерию.',
    },
    {
      n: 123, trip: 'trip4', title: 'Собрать подписанные договоры',
      type: 'docs', status: 'backlog', assignee: 'u3', reporter: 'u3', priority: 'medium',
      d: 33, c: -3, tags: ['документы'],
      desc: 'Электронная подпись, контроль оплаты по каждому участнику.',
    },
    {
      n: 124, trip: 'trip4', title: 'Арендовать автобус на 5 дней',
      type: 'transfer', status: 'review', assignee: 'u7', reporter: 'u3', priority: 'medium',
      d: 30, c: -5, tags: ['трансфер'],
      desc: 'Автобус с водителем, кондиционер, багажный отсек. Сравнить два подрядчика.',
      comments: [
        { by: 'u7', d: -1, h: 16, m: 10, text: 'Второй подрядчик дешевле, но без кондиционера — выбираю первого.' },
      ],
    },
    {
      n: 125, trip: 'trip5', title: 'Закупить гермоупаковки и спасжилеты',
      type: 'gear', status: 'backlog', assignee: 'u6', reporter: 'u3', priority: 'medium',
      d: 60, c: -4, tags: ['закупка'],
      desc: '12 комплектов: гермоупаковка на личное снаряжение + жилеты для сплава.',
    },
    {
      n: 126, trip: 'trip5', title: 'Согласовать маршрут сплава с метеослужбами',
      type: 'logistics', status: 'backlog', assignee: 'u6', reporter: 'u3', priority: 'low',
      d: 65, c: -2, tags: ['погода'],
      desc: 'Прогноз ветра и уровня воды на даты заезда, запасной план на случай шторма.',
    },
    {
      n: 127, trip: 'trip5', title: 'Подготовить чек-листы снаряжения для участников',
      type: 'briefing', status: 'archive', assignee: 'u3', reporter: 'u3', priority: 'low',
      d: -40, c: -50, tags: ['шаблон'],
      desc: 'Перенесено в шаблоны маршрутов, в задачах больше не требуется.',
      history: [{ d: -38, by: 'u3', text: 'Статус: Готово → Архив' }],
    },

    // ── Якутия (trip6) ─────────────────────────────────────────
    {
      n: 128, trip: 'trip6', title: 'Запросить медсправки для морозостойкого маршрута',
      type: 'docs', status: 'backlog', assignee: 'u3', reporter: 'u1', priority: 'high',
      d: 78, c: -5, tags: ['документы', 'медицина'],
      desc: 'Справки с кардиограммой, срок действия до даты заезда.',
    },
    {
      n: 129, trip: 'trip6', title: 'Заказать морозостойкое оборудование',
      type: 'gear', status: 'backlog', assignee: 'u4', reporter: 'u1', priority: 'medium',
      d: 84, c: -3, tags: ['закупка'],
      desc: 'Горелки для −45 °C, термосы, палатки 4-сезонные. Тест до выезда.',
    },
    {
      n: 130, trip: 'trip6', title: 'Согласовать машинные переезды с местным партнёром',
      type: 'transfer', status: 'in_progress', assignee: 'u7', reporter: 'u1', priority: 'high',
      d: 88, c: -6, tags: ['трансфер', 'логистика'],
      desc: 'Парк внедорожников, запас топлива, связь на маршруте. Договор на весь период.',
      comments: [
        { by: 'u7', d: -2, h: 13, m: 5, text: 'Партнёр подтвердил 3 машины, четвёртую ищут.' },
      ],
    },

    // ── Задачи завершённых заездов (trip7, trip8, trip11) ─────
    {
      n: 131, trip: 'trip7', title: 'Сдать отчёт по заезду «Алтай»',
      type: 'docs', status: 'done', assignee: 'u5', reporter: 'u1', priority: 'medium',
      d: -50, c: -55, tags: ['отчёт'],
      desc: 'Отчёт с фотографиями, расходами и оценкой участников для архива.',
      history: [{ d: -50, by: 'u5', text: 'Статус: В работе → Готово' }],
    },
    {
      n: 132, trip: 'trip7', title: 'Получить оценки участников',
      type: 'briefing', status: 'done', assignee: 'u6', reporter: 'u5', priority: 'low',
      d: -51, c: -57, tags: ['обратная связь'],
      desc: 'Анкета после заезда, средняя оценка 4.8 — лучший результат сезона.',
    },
    {
      n: 133, trip: 'trip8', title: 'Вернуть прокатное снаряжение',
      type: 'gear', status: 'done', assignee: 'u9', reporter: 'u6', priority: 'medium',
      d: -24, c: -28, tags: ['прокат'],
      desc: 'Каяки, жилеты, гермоупаковки. Проверить целостность, оформить возврат.',
      history: [{ d: -24, by: 'u9', text: 'Статус: В работе → Готово' }],
    },
    {
      n: '134', trip: 'trip11', title: 'Синхронизировать фотоотчёт с точки в Сулакском каньоне',
      type: 'docs', status: 'in_progress', assignee: 'u6', reporter: 'u3', priority: 'medium',
      d: -1, c: -5, tags: ['фото', 'офлайн'],
      desc: 'Плохой сигнал: фото и заметки группы загружаются при подключении к сети.',
      history: [{ d: -3, by: 'u6', text: 'Статус: К планированию → В работе' }],
    },
    {
      n: 135, trip: 'trip11', title: 'Проверить оплату остатка по заезду',
      type: 'docs', status: 'review', assignee: 'u8', reporter: 'u1', priority: 'high',
      d: 2, c: -6, tags: ['финансы'],
      desc: 'Три участника внесли 50%, остаток ожидается до конца недели.',
      comments: [
        { by: 'u8', d: -1, h: 9, m: 30, text: 'Один участник попросил рассрочку — согласуйте с ним срок.' },
      ],
    },
    {
      n: 136, trip: 'trip1', title: 'Архив: заменить битую ссылку на карту маршрута',
      type: 'docs', status: 'archive', assignee: 'u3', reporter: 'u2', priority: 'low',
      d: -30, c: -40, tags: ['архив'],
      desc: 'Ссылка устарела, карта перезалита на новый хостинг.',
      history: [{ d: -28, by: 'u3', text: 'Статус: Готово → Архив' }],
    },
    {
      n: 137, trip: 'trip7', title: 'Архив: отменённый допдень на Катуни',
      type: 'logistics', status: 'archive', assignee: 'u5', reporter: 'u5', priority: 'medium',
      d: -58, c: -62, tags: ['архив', 'отмена'],
      desc: 'Дополнительный день отменён из-за погоды, перенесён в резерв программы.',
      history: [{ d: -57, by: 'u5', text: 'Статус: К планированию → Архив' }],
    },
  ];
}

function buildTasks() {
  const now = todayISO();
  return buildTaskDefs().map((def) => {
    const n = String(def.n);
    const createdAt = shiftISO(def.c, 10, 15);
    const history = [
      { id: `h_${n}_0`, at: createdAt, byId: def.reporter, text: 'Задача создана' },
      ...(def.history || []).map((h, i) => ({
        id: `h_${n}_${i + 1}`,
        at: shiftISO(h.d, 12, 30),
        byId: h.by,
        text: h.text,
      })),
    ].sort((a, b) => new Date(b.at) - new Date(a.at));

    return {
      id: `t${n}`,
      key: `TRP-${n}`,
      title: def.title,
      description: def.desc || '',
      tripId: def.trip,
      type: def.type,
      status: def.status,
      assigneeId: def.assignee,
      reporterId: def.reporter,
      priority: def.priority,
      createdAt,
      deadline: shiftDays(def.d),
      tags: def.tags || [],
      checklist: (def.checklist || []).map((c, i) => ({ id: `cl_${n}_${i}`, ...c })),
      attachments: (def.attachments || []).map((a, i) => ({ id: `a_${n}_${i}`, ...a })),
      comments: (def.comments || []).map((c, i) => ({
        id: `c_${n}_${i}`,
        authorId: c.by,
        text: c.text,
        createdAt: shiftISO(c.d, c.h, c.m),
        updatedAt: null,
      })),
      history,
      updatedAt: history[0]?.at || createdAt,
      _today: now,
    };
  });
}

// ── Чек-листы заездов (снаряжение, документы, аптечка) ───────
function buildChecklists(trips, routes) {
  const list = [];
  trips.forEach((trip, ti) => {
    const route = routes.find((r) => r.id === trip.routeId);
    if (!route) return;
    const past = trip.status === 'done' || trip.status === 'archived';
    const groups = [
      { id: `ck_${trip.id}_gear`, title: 'Снаряжение', items: route.checklistTemplate.slice(0, 3) },
      { id: `ck_${trip.id}_docs`, title: 'Документы', items: route.checklistTemplate.slice(3) },
      { id: `ck_${trip.id}_med`, title: 'Аптечка', items: ['Аптечка группы', 'Медсправки участников', 'Экстренная связь'] },
    ];
    groups.forEach((group, gi) => {
      list.push({
        id: `${group.id}`,
        tripId: trip.id,
        title: group.title,
        items: group.items.map((title, i) => ({
          id: `${group.id}_${i}`,
          title,
          // У прошедших заездов всё закрыто, у готовящихся — частично
          done: past ? true : (ti + gi + i) % 3 !== 0,
        })),
      });
    });
  });
  return list;
}

function buildNotifications() {
  return [
    {
      id: 'n1', userId: 'u2', type: 'assign', taskId: 't103', key: null, read: false,
      text: 'Вам назначена задача TRP-103: Инструктаж по безопасности на льду',
      createdAt: shiftISO(-4, 10, 20),
    },
    {
      id: 'n2', userId: 'u2', type: 'comment', taskId: 't117', key: null, read: false,
      text: 'Новый комментарий в задаче TRP-117: Забронировать перелёты Москва — Петропавловск',
      createdAt: shiftISO(-3, 12, 35),
    },
    {
      id: 'n3', userId: 'u1', type: 'status', taskId: 't135', key: null, read: false,
      text: 'Статус задачи TRP-135 изменён: В работе → Согласование',
      createdAt: shiftISO(-1, 9, 45),
    },
    {
      id: 'n4', userId: 'u3', type: 'assign', taskId: 't102', key: null, read: false,
      text: 'Вам назначена задача TRP-102: Заказать спасжилеты на 8 участников',
      createdAt: shiftISO(-6, 9, 5),
    },
    {
      id: 'n5', userId: 'u4', type: 'deadline', taskId: 't106', key: null, read: true,
      text: 'Сегодня дедлайн задачи TRP-106: Собрать аптечку группы',
      createdAt: shiftISO(0, 8, 30),
    },
    {
      id: 'n6', userId: 'u6', type: 'comment', taskId: 't108', key: null, read: true,
      text: 'Новый комментарий в задаче TRP-108: Проверить списки снаряжения участников',
      createdAt: shiftISO(-2, 15, 10),
    },
    {
      id: 'n7', userId: 'u2', type: 'trip', taskId: null, key: 'trip:trip2', read: true,
      text: 'Заезд «Алтай. Верховья Катуни» получил статус «Готовится»',
      createdAt: shiftISO(-5, 11, 0),
    },
    {
      id: 'n8', userId: 'u5', type: 'assign', taskId: 't122', key: null, read: true,
      text: 'Вам назначена задача TRP-122: Подтвердить отели в Гунибе и Хунзахе',
      createdAt: shiftISO(-6, 14, 25),
    },
  ];
}

export function buildSeed() {
  const users = buildUsers();
  const routes = buildRoutes();
  const trips = buildTrips();
  const tasks = buildTasks();
  const checklists = buildChecklists(trips, routes);
  const participants = buildParticipants();

  return {
    users,
    routes,
    trips,
    participants,
    tasks,
    checklists,
    notifications: buildNotifications(),
    meta: { taskSeq: 137 },
    settings: {
      theme: 'light',
      integrations: { telegram: true, googleCalendar: false, oneS: false },
    },
  };
}
