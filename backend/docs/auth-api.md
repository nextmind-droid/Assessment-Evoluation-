# AAES Backend: Auth API

For the frontend (Srija). Everything here was tested on the live app.

Base URL when running locally: http://localhost:3000/api/v1

## 1. Login

POST /auth/login

### Request body (JSON)

```json
{
  "email": "student@example.com",
  "password": "the-password",
  "role": "student"
}
```

- `email`: must be a valid email
- `password`: must be a non-empty string
- `role`: `student`, `faculty` or `admin`
- Do not send any other fields. Extra fields are rejected.

### Success: 200

```json
{
  "accessToken": "<JWT string>",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "user": {
    "name": "Demo Student",
    "email": "student@example.com",
    "role": "student"
  }
}
```

`expiresIn` is in seconds (1 hour).

### Wrong login: 401

Wrong password, unknown email and wrong role all give the same answer:

```json
{ "message": "Invalid credentials", "error": "Unauthorized", "statusCode": 401 }
```

Only redirect the user to the next page when the status is 200.

### Bad request: 400

Example when the email is invalid and the password is missing:

```json
{
  "message": [
    "email must be an email",
    "password should not be empty",
    "password must be a string"
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

`message` is a list of text messages.

## 2. Current user

GET /auth/me

Returns the logged-in user. Use it to check that a token works.

### Request header

```
Authorization: Bearer <accessToken>
```

No request body.

### Success: 200

```json
{
  "name": "Demo Student",
  "email": "student@example.com",
  "role": "student"
}
```

The password hash is never returned.

### Not logged in: 401

Status 401 is returned when the Authorization header is missing, is not in the `Bearer <token>` format, or the token is invalid or expired. When you get 401, send the user back to the login page.

## Not built yet

- Role-based protection (for example "faculty only" or "admin only" endpoints)
- Forgot password and reset password

## Demo accounts

student@example.com, faculty@example.com and admin@example.com (temporary). Ask Shainaz for the demo password.