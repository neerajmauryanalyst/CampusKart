# Testing and demo

Activate the Python environment first and use the relevant directory for each command.

| Directory | Command | Coverage |
|---|---|---|
| backend | python -m pytest -q | Session replay, revocation, permissions, photos, messages, saved state and sales |
| backend | alembic check | Schema drift after upgrade |
| frontend | npm test | React category filtering, rupee formatting, price suggestions and abstention |
| frontend | npm run build | Production compilation |
| frontend | npx playwright install chromium | Browser installation |
| frontend | npm run e2e | Two independent accounts in Chromium, including a mobile buyer |

Playwright starts its own API and Vite processes on ports 8012 and 5182 and uses backend/e2e.db. TEST_PYTHON can identify the interpreter relative to backend. The flow disables external credentials. Unit tests use temporary SQLite databases.

## Five-minute walkthrough

1. Start a seeded demo. Browse books, set a price cap and sort the results.
2. Register a seller. Choose Sell, enter “Scientific calculator” and select Electronics. Inspect the price suggestion and its source.
3. Upload a photo, add the pickup location and choose Draft with Gemini. Check the source label and review the description. Publish.
4. Open a private browser window, register a buyer, save the item and contact the seller.
5. Reply in the seller window, arrange pickup and mark the item sold. Refresh the public catalog to confirm it disappeared.

For release acceptance, repeat against MySQL and HTTPS with test credentials for Cloudinary and Gemini. Confirm the image URL uses HTTPS, the draft source is Gemini, and logout invalidates the session. Test a real backup restore separately.
