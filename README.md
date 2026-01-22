# Otty Front

React приложение на Vite с Docker Compose

## Запуск

```bash
# Сборка и запуск контейнера
docker-compose up --build

# Или в фоновом режиме
docker-compose up -d --build
```

## Доступ

После запуска приложение будет доступно по адресу:
- http://localhost:5173

## Структура проекта

```
otty-front/
├── docker-compose.yml    # Docker Compose конфигурация
├── Dockerfile            # Docker образ
├── .dockerignore         # Исключения для Docker
├── package.json          # Зависимости проекта
├── vite.config.js        # Конфигурация Vite
├── index.html            # HTML точка входа
└── src/
    ├── main.jsx          # React точка входа
    ├── App.jsx           # Главный компонент
    ├── App.css           # Стили приложения
    └── index.css         # Глобальные стили
```

## Команды

- `docker-compose up` - Запуск контейнера
- `docker-compose down` - Остановка контейнера
- `docker-compose logs -f` - Просмотр логов
- `docker-compose exec frontend npm run build` - Сборка для production
