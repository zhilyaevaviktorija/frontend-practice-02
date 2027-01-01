# Трекер фильмов

Практическая работа № 3. Продолжение проекта второй практической работы с переносом хранения данных на сервер.

## Технологии

- React, Vite
- FastAPI, Uvicorn, Pydantic
- SQLite
- Tailscale

## Запуск backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

Документация API: http://127.0.0.1:8000/docs

## Запуск frontend

В отдельном терминале:

```powershell
cd app
npm ci
npm run dev
```

Приложение: http://127.0.0.1:5173/

## API

| Метод | Маршрут | Действие |
|---|---|---|
| GET | /api/items | Получение списка фильмов |
| GET | /api/items/{id} | Получение фильма |
| POST | /api/items | Добавление фильма |
| PATCH | /api/items/{id} | Редактирование фильма |
| DELETE | /api/items/{id} | Удаление фильма |

База данных SQLite создается автоматически при первом запуске сервера.

## Подключение через Tailscale

```powershell
tailscale serve --bg 5173
tailscale serve status
```

В файле `app/.env.local` необходимо указать доменное имя:

```dotenv
TAILSCALE_HOST=имя-устройства.ts.net
```

После изменения файла необходимо перезапустить Vite.

Оба устройства должны быть подключены к одной сети Tailscale.