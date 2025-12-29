# Frontend E2E Tests

This directory contains end-to-end tests for the web application using Playwright.

## Test Structure

- `login.spec.ts` - Login flow tests
- `orders-flow.spec.ts` - Orders page and order creation flow

## Running Tests

### Prerequisites

1. Backend API must be running on `http://localhost:3001`
2. Frontend must be running on `http://localhost:3000` (or set `FRONTEND_URL` env var)

### Run All Tests

```bash
cd apps/web
npm run test:e2e
```

### Run Tests in UI Mode

```bash
cd apps/web
npm run test:e2e:ui
```

### Run Tests in Debug Mode

```bash
cd apps/web
npm run test:e2e:debug
```

### Run Specific Test File

```bash
cd apps/web
npx playwright test login.spec.ts
```

## Configuration

Tests are configured in `playwright.config.ts`. The configuration includes:
- Base URL for the application
- Browser configuration (Chromium)
- Automatic dev server startup
- Retry and timeout settings

## Writing New Tests

1. Create a new `.spec.ts` file in the `e2e` directory
2. Use Playwright's page object model for better maintainability
3. Follow the existing test patterns for consistency
4. Use data-testid attributes in components for reliable selectors

## Test Data

Tests use the default seed data from the backend:
- Employee: `employee@portal.com` / `employee123`
- Manager: `manager@portal.com` / `manager123`
- Admin: Set via `ADMIN_EMAIL` and `ADMIN_PASSWORD` env vars

