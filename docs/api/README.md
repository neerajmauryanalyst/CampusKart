# REST contract

All paths below use /api. Send X-Campus with value 1 on writes. Use Authorization with a Bearer access token on member endpoints. The browser manages the refresh cookie. See the native API server's /docs for request schemas.

| Method and route | Behavior |
|---|---|
| POST /auth/register, /auth/login | Email and password of 10–128 characters. Registration also takes name. Returns user and token. |
| POST /auth/refresh, /auth/logout | Rotate or revoke cookie session |
| GET /items, /items/{id} | Browse available listings or read a listing |
| GET /mine, /saved | Personal inventory or saved items |
| POST /items | Multipart photo plus data JSON string with title, description, price, category, condition and location |
| PATCH /items/{id}?action=sold | Seller changes state to sold, available or removed |
| PUT /saved/{id}?active=true | Save an item. Pass false to unsave. |
| GET /messages | Participant's messages ordered by ID |
| POST /items/{id}/messages | Send body and recipient ID to seller or reply to an existing buyer |
| POST /draft | Generate editable listing text with source |
| GET /health | Process liveness |

Errors use HTTP status codes with a detail field. The UI retries authentication once after a 401. Oversized photos return 413 and validation failures return 422. The process limiter returns 429.
