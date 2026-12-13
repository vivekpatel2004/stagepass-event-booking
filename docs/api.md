# API usage examples

All examples use `http://localhost:4000`.

## Register

```bash
curl -i -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Example Attendee","email":"attendee@example.com","password":"Use-A-Strong-Password-123"}'
```

The response contains an access token. The refresh token is set as an HttpOnly cookie.

## Login

```bash
curl -i -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"attendee@example.com","password":"Use-A-Strong-Password-123"}'
```

## Search events

```bash
curl "http://localhost:4000/api/events/search?q=emerald&category=Concert&page=1&limit=12"
```

## Book tickets

```bash
curl -X POST http://localhost:4000/api/events/EVENT_ID/book \
  -H "Authorization: Bearer ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"tickets":2}'
```

## List bookings

```bash
curl http://localhost:4000/api/bookings/me \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

## Cancel booking

```bash
curl -X POST http://localhost:4000/api/bookings/BOOKING_ID/cancel \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

Admin endpoints require an access token for an account seeded with the `ADMIN` role.

## Request a password reset

```bash
curl -X POST http://localhost:4000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"attendee@example.com"}'
```

The API always returns a generic response so callers cannot determine whether an email is registered. In development without SMTP, inspect the backend terminal for the reset URL.

## Complete a password reset

```bash
curl -X POST http://localhost:4000/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{"token":"TOKEN_FROM_EMAIL","password":"A-New-Strong-Password-123"}'
```

Reset links expire after 30 minutes and can be used once. Successful reset revokes all active refresh sessions for that user. In development without SMTP, inspect the backend terminal for the reset URL.
