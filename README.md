# КвизПлатформа — Платформа для квизов в реальном времени

Full-stack приложение для квизов с поддержкой мультиплеера в реальном времени.

## Технологический стек

- **Frontend**: Next.js 14 (App Router), FSD, TypeScript, Tailwind CSS, shadcn/ui, Zustand, Socket.IO client, NextAuth v4
- **Backend**: NestJS, TypeScript, Prisma ORM v7 (pg adapter), Socket.IO, Redis
- **База данных**: PostgreSQL
- **Инфраструктура**: Docker Compose, Nginx reverse proxy

## Возможности

- Аутентификация пользователей (организаторы и участники)
- Создание квизов с текстовыми и графическими вопросами
- Одиночный и множественный выбор ответов
- Игровые сессии в реальном времени через WebSocket
- Живой таймер и отслеживание очков
- Таблица лидеров с бонусами за скорость
- Загрузка изображений для вопросов
- Личный дашборд с историей игр

## Быстрый старт

```bash
docker compose up --build
```

или

```bash
docker compose up --build
```

После запуска откройте http://localhost.

## Переменные окружения

Скопируйте `.env.example` в `.env`:

```bash
cp .env.example .env
```

Значения по умолчанию подходят для локальной разработки.

## Архитектура

### Backend (NestJS)

```
backend/
├── prisma/
│   └── schema.prisma         # Схема базы данных
├── prisma.config.ts           # Конфигурация Prisma v7 (datasource URL)
├── src/
│   ├── modules/
│   │   ├── auth/             # JWT-аутентификация
│   │   ├── users/            # Управление пользователями
│   │   ├── quizzes/          # CRUD квизов
│   │   ├── questions/        # Управление вопросами
│   │   ├── sessions/         # Игровые сессии + WebSocket gateway
│   │   └── uploads/          # Загрузка изображений (Multer)
│   ├── common/               # Guards, декораторы, фильтры
│   └── config/               # Конфигурация
```

### Frontend (Next.js 14 + FSD)

```
frontend/src/
├── app/                      # Next.js App Router
├── widgets/                  # Составные UI-компоненты
├── features/                 # Бизнес-фичи
├── entities/                 # Бизнес-сущности
└── shared/                   # Общие утилиты и конфигурация
```

## API Endpoints

### Аутентификация
- `POST /auth/register` — Регистрация пользователя
- `POST /auth/login` — Вход
- `POST /auth/refresh` — Обновление access-токена
- `GET /auth/me` — Получить текущего пользователя

### Квизы
- `GET /quizzes` — Список всех квизов
- `GET /quizzes/my` — Мои квизы (организатор)
- `POST /quizzes` — Создать квиз
- `GET /quizzes/:id` — Получить квиз
- `PATCH /quizzes/:id` — Обновить квиз
- `DELETE /quizzes/:id` — Удалить квиз

### Вопросы
- `GET /quizzes/:quizId/questions` — Список вопросов
- `POST /quizzes/:quizId/questions` — Создать вопрос
- `PATCH /quizzes/:quizId/questions/:id` — Обновить вопрос
- `DELETE /quizzes/:quizId/questions/:id` — Удалить вопрос
- `PUT /quizzes/:quizId/questions/:id/answers` — Создать/обновить ответы

### Сессии
- `POST /sessions` — Создать сессию
- `GET /sessions/my` — Моя история
- `GET /sessions/join/:code` — Войти по коду
- `GET /sessions/:id` — Детали сессии

### Загрузки
- `POST /uploads/image` — Загрузить изображение для вопроса

## WebSocket события

### Клиент → Сервер
- `join-room` — `{ code }`
- `start-session` — `{ sessionId }`
- `next-question` — `{ sessionId }`
- `end-session` — `{ sessionId }`
- `submit-answer` — `{ sessionId, questionId, answerIds[] }`

### Сервер → Клиент
- `room-state` — `{ session, participants[], activeQuestion?, leaderboard? }`
- `participant-joined` — `{ userId, name, socketId }`
- `participant-left` — `{ userId }`
- `question-started` — `{ question, timeLimit, remainingTime, index, total }`
- `timer-tick` — `{ remaining }`
- `answer-received` — `{ questionId, earnedPoints, isCorrect }`
- `participant-answered` — `{ answeredCount, totalCount, liveLeaderboard[] }`
- `question-ended` — `{ questionIndex, correctAnswerIds[], scores[], nextIn }`
- `session-ended` — `{ leaderboard[] }`
- `error` — `{ message }`

## Разработка

### Backend
```bash
cd backend
npm install
npx prisma db push
npm run start:dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Схема базы данных

- `User` — Пользователи с ролями (ORGANIZER | PARTICIPANT)
- `Quiz` — Определения квизов
- `Question` — Вопросы (TEXT | IMAGE)
- `Answer` — Варианты ответов
- `QuizSession` — Активные игровые сессии
- `SessionParticipant` — Участники сессии
- `ParticipantAnswer` — Отправленные ответы
- `ParticipantAnswerOption` — Выбранные варианты ответов

## Подсчёт очков

Базовые очки сохраняются, до 50% бонуса за скорость:

```
timeFraction = min(timeElapsed / (timeLimit * 1000), 1)
earnedPoints = isCorrect ? round(points * (1 - timeFraction * 0.5)) : 0
```
