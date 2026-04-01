# Используем официальный Node.js образ в качестве базового
FROM node:18 AS builder

# Устанавливаем рабочую директорию внутри контейнера
WORKDIR /app

# Копируем package.json и package-lock.json в контейнер
COPY package*.json ./

# Устанавливаем зависимости
RUN npm install

# Копируем весь проект в контейнер
COPY . .

# Собираем приложение для production
RUN npm run build

# Используем nginx для сервировки статических файлов
FROM nginx:alpine

# Копируем созданное приложение в папку nginx
COPY --from=builder /app/build /usr/share/nginx/html

# Копируем конфигурацию Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Экспонируем порт 80 для доступа к приложению
EXPOSE 80

# Копируем скрипт для замены переменных окружения
COPY docker-entrypoint.sh /usr/share/nginx/html/docker-entrypoint.sh
RUN chmod +x /usr/share/nginx/html/docker-entrypoint.sh

ENTRYPOINT ["sh", "/usr/share/nginx/html/docker-entrypoint.sh"]

# Запуск скрипта перед стартом Nginx
CMD ["nginx", "-g", "daemon off;"]