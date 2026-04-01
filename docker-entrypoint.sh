#!/bin/sh

# Определение значения для $REACT_APP_ENV
if [ -z "$REACT_APP_ENV" ]; then
  REACT_APP_ENV="prod"
else
  REACT_APP_ENV=$REACT_APP_ENV
fi

# Создание файла config.js с переменными окружения
cat <<EOF > /usr/share/nginx/html/static/js/config.js
window.myAppConfig = {
  REACT_APP_API_SERVER: "${REACT_APP_API_SERVER}",
  REACT_APP_ENV: "${REACT_APP_ENV}",
  BROWSER: "${BROWSER}",
  REACT_APP_YANDEX_API_KEY: "${REACT_APP_YANDEX_API_KEY}",
  REACT_APP_API_KEY: "${REACT_APP_API_KEY}"
};
EOF

# Передает управление обратно для CMD
exec "$@"