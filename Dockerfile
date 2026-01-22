FROM node:20-alpine

WORKDIR /app

# Копируем package файлы
COPY package*.json ./

# Устанавливаем зависимости
RUN npm install

# Копируем остальные файлы
COPY . .

# Открываем порт
EXPOSE 5173

# Запускаем dev server с host 0.0.0.0 для доступа снаружи
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
