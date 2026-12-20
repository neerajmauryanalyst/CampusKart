# Architecture

```mermaid
flowchart LR
  Student --> React
  React -->|REST /api| Proxy[Vite or Nginx]
  Proxy --> FastAPI
  FastAPI --> SQLAlchemy --> MySQL
  FastAPI --> Gemini
  FastAPI --> Cloudinary
```

React Router owns page navigation. TanStack Query caches data by endpoint and identity. Axios keeps bearer tokens in memory, coordinates refresh and retries a failed authorized request once. The same-origin proxy avoids browser cross-origin credentials. Motion animates the banner. Tailwind and shared CSS handle responsive layouts.

FastAPI routes validate Pydantic inputs, resolve the authenticated user, enforce ownership and pass queries to SQLAlchemy. Each request has a separate session. Listing images are decoded, resized and re-encoded before storage. Credentials and database entities stay on the server.

A JWT lasts 15 minutes and references a database session. The seven-day rotating token is opaque, hashed at rest and sent in an HttpOnly SameSite Strict cookie. Rotation consumes a row with a conditional update. Replay of a consumed token or logout removes the entire session family. An authenticated request checks that its session remains active. Writes also require a custom header. Registration cannot grant administrator privileges.

Guests browse public listings. Members manage their own listings, save items and contact sellers. Only conversation participants see messages. An administrator can remove another user's listing. The current interface does not provide a separate moderation queue.
