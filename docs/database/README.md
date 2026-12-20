# Relational model

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : authenticates
    USERS ||--o{ LISTINGS : sells
    USERS ||--o{ FAVORITES : saves
    LISTINGS ||--o{ FAVORITES : referenced
    LISTINGS ||--o{ MESSAGES : discussed
    USERS ||--o{ MESSAGES : sends
    USERS ||--o{ MESSAGES : receives
```

The initial Alembic revision defines all foreign keys and indexes. Email is unique. Favorites use the composite user and listing key. Prices are integer rupees. Timestamps are Unix seconds. Available listings appear in the catalog. Sold listings remain accessible by ID and may be relisted. Removed listings retain historical messages and are excluded from detail and saved views.

From backend, use `alembic upgrade head` and `alembic check` with the intended environment. Review generated revisions before applying them and back up existing data first. Only an authorized database operator should set the users.admin flag for a vetted account.
