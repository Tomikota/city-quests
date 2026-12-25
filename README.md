# Квесты города — пешеходные квесты по Нижнему Новгороду

Учебный full-stack веб-проект: сайт городских квестов с каталогом маршрутов, бронированием, личным кабинетом, избранным и админ-панелью.

**Стек:** Angular 22 (standalone, signals, reactive forms) + NestJS 12 + json-server (JSON-база) + JWT-авторизация в httpOnly cookie.

## Демо-доступы

| Роль | Email | Пароль |
| --- | --- | --- |
| Игрок | `user@quests.ru` | `User123` |
| Администратор | `admin@quests.ru` | `Admin123` |

Эти же данные показаны на странице входа, туда можно подставить их одной кнопкой.

## Что умеет сайт

- **Главная** — подборка рекомендуемых квестов, форматы, описание шагов, призыв к действию.
- **Каталог** — поиск по названию/описанию/маршруту, фильтры по формату, сложности и цене, сортировка, сброс фильтров.
- **Карточка квеста** — описание, маршрут по этапам, что входит, что взять с собой, место сбора, избранное и форма бронирования.
- **Регистрация и вход** — валидация имени, email, пароля и подтверждения пароля; проверка занятости email; пароли хранятся как scrypt-хеши; сессия в httpOnly cookie.
- **Личный кабинет** — свои бронирования со статусами и отменой (с подтверждением), избранные квесты.
- **Админ-панель** — статистика, рейтинг популярных квестов, создание/редактирование/удаление квестов, управление статусами броней (`Новая → Подтверждена → Завершена`, отмена).
- **Проверки на дурака** — и на клиенте (Angular Reactive Forms), и на сервере (class-validator + доменные проверки): форматы, длины, диапазоны, целые числа, реальные даты в пределах 0–90 дней, время из слотов 09:00–20:00 с шагом 30 минут, число участников не больше лимита квеста, телефон 10–15 цифр, запрет дублей активных броней и бронирования скрытых квестов, запрет удаления квеста с активными бронями, допустимые переходы статусов.
- **Дизайн** — строгая «редакционная» вёрстка без скруглений: тёплая бумага, чёрные линии, кирпично-красный акцент, моноширинные подписи, адаптив под мобильные.

## Структура

```
city-quests/
├── Angular/                 # фронтенд
│   ├── src/app/page/        # home, catalog, quest-detail, login, register, profile, admin, not-found
│   ├── src/app/shared/      # сервисы, интерфейсы, утилиты, guard'ы, компоненты
│   └── proxy.conf.json      # прокси /api → http://localhost:3000 для ng serve
├── backend/                 # NestJS API
│   ├── src/auth/            # JWT-cookie, регистрация, вход, guard'ы
│   ├── src/quests/          # каталог и CRUD квестов (admin)
│   ├── src/bookings/        # бронирования и статусы
│   ├── src/favorites/       # избранное
│   ├── src/admin/           # статистика
│   ├── src/shared/database/ # обёртка над json-server
│   ├── data/db.json         # стартовая JSON-база (пользователи, 8 квестов)
│   └── scripts/start-render.mjs
├── render.yaml              # Blueprint для Render
└── README.md
```

## Локальный запуск

Нужен Node.js 24 (подойдёт также 22.12+ для Angular 22).

```bash
# 1. Зависимости
npm ci --include=dev --prefix backend
npm ci --include=dev --prefix Angular

# 2. Терминал A — JSON-база
npm run json --prefix backend          # http://localhost:3001

# 3. Терминал B — API
npm run start:dev --prefix backend     # http://localhost:3000/api

# 4. Терминал C — фронтенд
npm start --prefix Angular             # http://localhost:4200 (proxy /api → 3000)
```

Откройте <http://localhost:4200>.

### Сборка и запуск как на Render (один процесс)

```bash
npm ci --include=dev --prefix Angular && npm run build --prefix Angular
npm ci --include=dev --prefix backend && npm run build --prefix backend
npm run start:render --prefix backend  # http://localhost:3000 — API + собранный фронтенд
```

`start:render` сам поднимает json-server на loopback-интерфейсе (`127.0.0.1:3001`) и NestJS, который отдаёт `/api` и статику Angular с SPA-fallback.

## Переменные окружения

| Переменная | Назначение | По умолчанию |
| --- | --- | --- |
| `PORT` | порт NestJS | `3000` |
| `NODE_ENV` | `production` включает `secure`-cookie | — |
| `JWT_SECRET` | секрет подписи JWT (обязательно задать в продакшене) | dev-значение |
| `JSON_SERVER_URL` | адрес json-server | `http://127.0.0.1:3001` |
| `CORS_ORIGIN` | разрешённые origin через запятую | `http://localhost:4200` |

## API (кратко)

Все методы под префиксом `/api`.

- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `GET /auth/check-email?email=`
- `GET /quests`, `GET /quests/:id`
- `GET /favorites`, `PUT /favorites/:questId`, `DELETE /favorites/:questId` — нужна авторизация
- `POST /bookings`, `GET /bookings/my`, `PATCH /bookings/:id/cancel` — нужна авторизация
- `GET /quests?all=1`, `POST /quests`, `PUT /quests/:id`, `DELETE /quests/:id` — только администратор
- `GET /bookings`, `PATCH /bookings/:id/status` — только администратор
- `GET /admin/stats` — только администратор
- `GET /health` — проверка живости

## Деплой на Render

В репозитории есть `render.yaml` (Blueprint): Render собирает Angular и NestJS, запускает один веб-сервис и сам генерирует `JWT_SECRET`.

1. Откройте Blueprint: `https://render.com/deploy?repo=https://github.com/Tomikota/city-quests`
2. Войдите в Render (через GitHub), подтвердите создание сервиса `city-quests` на тарифе Free.
3. Дождитесь окончания сборки — публичная ссылка вида `https://city-quests.onrender.com` появится в панели сервиса.

**Важно:** на бесплатном тарифе Render у сервиса эфемерный диск — JSON-база (`backend/data/db.json`) сбрасывается к стартовому состоянию при каждом перезапуске/засыпании сервиса. Для учебного демо этого достаточно: после «пробуждения» сервиса снова доступны стартовые квесты и демо-аккаунты.
