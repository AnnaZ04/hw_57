# HW 57 : HTTP Server with Node.js

Базовий HTTP сервер на чистому Node.js без Express та інших сторонніх бібліотек.

## Запуск

```bash
node server.js
```

За замовчуванням сервер запускається на порту `3000`.

Також можна вказати порт через змінну середовища:

```bash
PORT=4000 node server.js
```

## Маршрути

### GET /

Повертає HTML сторінку Home.

```bash
curl http://localhost:3000/
```

### GET /about

Повертає HTML сторінку About.

```bash
curl http://localhost:3000/about
```

### GET /contact

Повертає HTML сторінку Contact.

```bash
curl http://localhost:3000/contact
```

### POST /submit

Приймає дані у форматі `application/x-www-form-urlencoded`.

```bash
curl -X POST http://localhost:3000/submit -H "Content-Type: application/x-www-form-urlencoded" -d "name=Anna&email=anna@example.com"
```

Приклад відповіді:

```html
<h1>Form Submitted</h1>
<p>Name: Anna</p>
<p>Email: anna@example.com</p>
```

## Помилки

- `404 Not Found` — маршрут не існує.
- `400 Bad Request` — поля `name` або `email` порожні.
- `413 Payload Too Large` — тіло POST запиту більше 1 МБ.
- `500 Internal Server Error` — непередбачена помилка сервера.

## Обмеження реалізації

- Використовуються тільки вбудовані модулі Node.js: `http`, `url`, `querystring`.
- Максимальний розмір POST тіла: `1 МБ`.
- Для HTML відповідей встановлюється `Content-Type: text/html; charset=utf-8`.
- У відповідях додаються заголовки `Content-Length` та `X-Content-Type-Options: nosniff`.
- Вхідні дані очищуються перед виведенням у HTML для захисту від XSS.