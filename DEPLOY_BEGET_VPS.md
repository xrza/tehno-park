# Запуск сайта «УК Технопарк» на VPS Beget

Сайт работает как единое приложение Next.js с встроенной базой данных SQLite и личным кабинетом (`/admin`). Отдельный сервер баз данных устанавливать не нужно.

## Требования к VPS
- **Ubuntu 22.04 / 24.04**, от **1 ГБ ОЗУ** (комфортно — 2 ГБ ОЗУ).
- **Node.js 22.12+ или 24 LTS** (используется встроенный модуль `node:sqlite`).
- **Nginx** + бесплатный SSL-сертификат Let's Encrypt.

## 1. Подготовка сервера
```bash
sudo apt update && sudo apt install -y nginx certbot python3-certbot-nginx git
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

## 2. Загрузка и сборка проекта
```bash
git clone https://github.com/xrza/tehno-park.git /var/www/tehno-park
cd /var/www/tehno-park
npm ci
```

Создайте файл `.env.local` рядом с `package.json`:
```env
# Первый администратор (при первом запуске создастся только эта учётная запись, без демо-аккаунтов)
ADMIN_INITIAL_EMAIL=admin@ваш-домен.ru
ADMIN_INITIAL_PASSWORD=ПридумайтеНадежныйПароль123!

# Безопасные куки поверх HTTPS
COOKIE_SECURE=true

# Уведомления о заявках (по желанию)
TELEGRAM_BOT_TOKEN=...
TELEGRAM_CHAT_ID=...
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=...
SMTP_PASS=...
LEADS_EMAIL_TO=saratovtehnopark@gmail.com
```

Сборка и запуск через PM2:
```bash
npm run build
pm2 start npm --name tehno-park -- start
pm2 save
pm2 startup
```

## 3. Настройка Nginx и HTTPS
Создайте `/etc/nginx/sites-available/tehno-park`:
```nginx
server {
    listen 80;
    server_name ваш-домен.ru www.ваш-домен.ru;
    client_max_body_size 12M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```
Включите сайт и получите SSL:
```bash
sudo ln -s /etc/nginx/sites-available/tehno-park /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d ваш-домен.ru -d www.ваш-домен.ru
```

## 4. Резервные копии
Все данные (база `technopark.db` и загруженные фото новостей) хранятся в одной папке `/var/www/tehno-park/data/`. Для резервного копирования достаточно регулярно сохранять эту папку (или включить автобэкапы VPS в панели Beget).
