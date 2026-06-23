# The Silk Way 💈

Веб-приложение для онлайн-записи в салон красоты. Клиенты могут выбрать услугу, мастера, дату и время — и записаться через интерфейс сайта.

---

## Стек технологий

**Frontend:** HTML, CSS, JavaScript (Vanilla)  
**Backend:** Node.js, Express.js  
**База данных:** SQLite (sqlite3)

---

## Структура проекта

```
Pr35/
├── backend/
│   ├── app.js                  # Точка входа сервера
│   ├── routes/
│   │   └── api.js              # Маршруты API
│   ├── controllers/
│   │   ├── usersController.js      # Регистрация и авторизация
│   │   ├── mastersController.js    # CRUD мастеров
│   │   ├── servicesController.js   # CRUD услуг
│   │   └── bookingsController.js   # Записи
│   ├── middleware/
│   │   └── auth.js             # Проверка роли администратора
│   └── database/
│       ├── db.js               # Подключение к SQLite
│       ├── init.js             # Создание таблиц
│       ├── crud.sql            # Тестовые данные и SQL запросы
│       └── project.db          # База данных
└── frontend/
    ├── index.html              # Главная страница
    ├── css/
    │   └── style.css           # Стили
    ├── js/
    │   └── main.js             # Вся логика frontend
    ├── img/                    # Изображения
    └── html/
        ├── booking.html        # Онлайн-запись (4 шага)
        ├── masters.html        # Страница мастеров
        ├── profile.html        # Личный кабинет
        ├── admin.html          # Панель администратора
        ├── login.html          # Вход
        └── register.html       # Регистрация
```

---

## Установка и запуск

### 1. Клонировать репозиторий

```bash
git clone <ссылка на репозиторий>
cd Pr35
```

### 2. Установить зависимости

```bash
cd backend
npm install
```

### 3. Инициализировать базу данных

```bash
node database/init.js
```

### 4. Запустить сервер

```bash
node app.js
```

### 5. Открыть в браузере

```
http://localhost:3000
```

---

## API Маршруты

### Пользователи
| Метод | Маршрут | Описание |
|-------|---------|----------|
| POST | `/api/users/register` | Регистрация |
| POST | `/api/users/login` | Авторизация |

### Мастера
| Метод | Маршрут | Описание |
|-------|---------|----------|
| GET | `/api/masters` | Все мастера |
| GET | `/api/masters/:id` | Мастер по ID |
| POST | `/api/masters` | Добавить мастера (admin) |
| PUT | `/api/masters/:id` | Обновить мастера (admin) |
| DELETE | `/api/masters/:id` | Удалить мастера (admin) |

### Услуги
| Метод | Маршрут | Описание |
|-------|---------|----------|
| GET | `/api/services` | Все услуги |
| GET | `/api/services/:id` | Услуга по ID |
| POST | `/api/services` | Добавить услугу |
| PUT | `/api/services/:id` | Обновить услугу |
| DELETE | `/api/services/:id` | Удалить услугу |

### Записи
| Метод | Маршрут | Описание |
|-------|---------|----------|
| GET | `/api/bookings` | Все записи |
| GET | `/api/bookings/:id` | Запись по ID |
| GET | `/api/bookings/user/:id` | Записи пользователя |
| POST | `/api/bookings` | Создать запись |
| PUT | `/api/bookings/:id/cancel` | Отменить запись |

---

## Функциональность

- Регистрация и авторизация через API
- Онлайн-запись в 4 шага (услуга → мастер → дата/время → подтверждение)
- Личный кабинет с историей записей и отменой
- Фильтрация и поиск мастеров
- Избранные мастера
- Панель администратора (управление мастерами и услугами)
- Защита маршрутов через middleware по роли пользователя

---

## База данных

Таблицы: `users`, `masters`, `services`, `bookings`

Роли пользователей: `user`, `admin`
