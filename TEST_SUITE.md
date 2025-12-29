# Test Suite Documentation

This document describes the comprehensive test suite for the Portal application, including both backend integration tests and frontend e2e tests.

## Overview

The test suite covers:
- **Backend**: API integration tests using Jest + Supertest
- **Frontend**: E2E smoke tests using Playwright

## Backend Tests

### Test Files

1. **auth.e2e-spec.ts** - Authentication tests
   - ✅ Login success with valid credentials
   - ✅ Login failure with invalid password
   - ✅ Login failure with non-existent email
   - ✅ Login failure with inactive user
   - ✅ Password reset OTP request
   - ✅ Password reset OTP confirmation (happy path)
   - ✅ Password reset with invalid OTP
   - ✅ Password reset with expired OTP

2. **employee-privacy.e2e-spec.ts** - Employee data privacy
   - ✅ Employee can only see own orders
   - ✅ Employee can only see own refunds
   - ✅ Employee can only see own coupons
   - ✅ Employee can only see own dashboard data

3. **orders.e2e-spec.ts** - Order management
   - ✅ Order uniqueness per day (one order per user per date)
   - ✅ Can update existing order for same date
   - ✅ Can create orders for different dates
   - ✅ Cannot edit approved order
   - ✅ Can edit pending order
   - ✅ Manager approval locks order

4. **coupons.e2e-spec.ts** - Coupon management
   - ✅ Coupon code uniqueness
   - ✅ Cannot create duplicate coupon codes
   - ✅ Honor coupon successfully
   - ✅ Honor used coupon returns correct message with honouredBy and date

5. **refunds.e2e-spec.ts** - Refund flow
   - ✅ Create refund with PENDING status
   - ✅ Transition PENDING -> DONE (manager processes)
   - ✅ Transition DONE -> ARCHIVED (employee confirms informed)
   - ✅ Cannot confirm informed if status is not DONE
   - ✅ Complete flow: PENDING -> DONE -> ARCHIVED

6. **salary.e2e-spec.ts** - Salary calculations
   - ✅ Only approved orders count in salary
   - ✅ Zero salary if no approved orders
   - ✅ Deductions subtract from salary
   - ✅ Salary doesn't go negative (returns 0)
   - ✅ Decimal precision in calculations
   - ✅ Multiple decimal operations

7. **team-scoping.e2e-spec.ts** - Team assignment scoping
   - ✅ Manager cannot approve orders of unassigned employees
   - ✅ Manager cannot process refunds of unassigned employees
   - ✅ Manager can act on assigned employees
   - ✅ Managers with no assignments can act on all (if business logic allows)
   - ✅ Manager cannot access employees in different teams

### Running Backend Tests

```bash
cd apps/api

# Set test environment variables
export DATABASE_URL="postgresql://user:password@localhost:5432/portal_test?schema=public"
export JWT_SECRET="test-secret-key"
export JWT_EXPIRES_IN="15m"
export JWT_REFRESH_EXPIRES_IN="7d"

# Run all e2e tests
npm run test:e2e

# Run specific test file
npm run test:e2e -- auth.e2e-spec.ts
```

## Frontend Tests

### Test Files

1. **login.spec.ts** - Login flow
   - ✅ Login successfully with valid credentials
   - ✅ Show error with invalid credentials
   - ✅ Redirect to appropriate dashboard based on role

2. **orders-flow.spec.ts** - Orders page flow
   - ✅ Navigate to orders page and display orders
   - ✅ Create a new order

### Running Frontend Tests

```bash
cd apps/web

# Install Playwright browsers (first time only)
npx playwright install --with-deps chromium

# Run all e2e tests
npm run test:e2e

# Run in UI mode
npm run test:e2e:ui

# Run in debug mode
npm run test:e2e:debug
```

## CI/CD Integration

### Test Scripts

Two test scripts are provided for CI/CD:

1. **scripts/test.sh** - Bash script for Linux/macOS
2. **scripts/test.ps1** - PowerShell script for Windows

Both scripts:
- Set up test environment variables
- Run backend integration tests
- Run frontend e2e tests
- Exit with appropriate status codes

### Usage

**Linux/macOS:**
```bash
chmod +x scripts/test.sh
./scripts/test.sh
```

**Windows:**
```powershell
.\scripts\test.ps1
```

### CI Configuration Example

**GitHub Actions:**
```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
          POSTGRES_DB: portal_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm install
      - run: ./scripts/test.sh
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/portal_test?schema=public
          JWT_SECRET: test-secret-key
```

## Test Database Setup

The test suite requires a separate PostgreSQL database for testing. The database is automatically cleaned before and after tests.

### Manual Setup

```bash
# Create test database
createdb portal_test

# Or using psql
psql -U postgres -c "CREATE DATABASE portal_test;"
```

### Environment Variables

Required environment variables for tests:
- `DATABASE_URL` - PostgreSQL connection string for test database
- `JWT_SECRET` - Secret key for JWT tokens
- `JWT_EXPIRES_IN` - Access token expiration (default: 15m)
- `JWT_REFRESH_EXPIRES_IN` - Refresh token expiration (default: 7d)

## Test Helpers

The test suite includes helper utilities in `apps/api/test/helpers/test-helpers.ts`:

- `createTestUser()` - Create a test user with hashed password
- `createTeamAssignment()` - Create manager-employee team assignment
- `cleanDatabase()` - Clean all test data
- `getAuthToken()` - Get JWT token for a user (simulates login)

## Best Practices

1. **Isolation**: Each test file is independent and cleans up after itself
2. **Data**: Tests use test-specific data and don't rely on seed data
3. **Speed**: Tests run in parallel where possible
4. **Reliability**: Tests use proper wait conditions and timeouts
5. **Maintainability**: Shared utilities reduce code duplication

## Troubleshooting

### Backend Tests Fail

1. Check database connection: `DATABASE_URL` is set correctly
2. Verify database exists: `psql -l | grep portal_test`
3. Check Prisma client is generated: `npm run prisma:generate`
4. Verify environment variables are set

### Frontend Tests Fail

1. Ensure backend API is running on port 3001
2. Ensure frontend is running on port 3000
3. Check Playwright browsers are installed: `npx playwright install`
4. Verify test credentials match seed data

### CI/CD Issues

1. Ensure test database service is running
2. Check environment variables are set in CI configuration
3. Verify test scripts have execute permissions
4. Check logs for specific error messages

## Coverage

The test suite covers:
- ✅ Authentication (login, password reset)
- ✅ Employee privacy (data isolation)
- ✅ Orders (uniqueness, approval locks)
- ✅ Coupons (uniqueness, honoring)
- ✅ Refunds (status flow)
- ✅ Salary (calculations, deductions, decimals)
- ✅ Team scoping (manager access control)
- ✅ Frontend login flow
- ✅ Frontend orders flow

## Future Enhancements

Potential additions to the test suite:
- More frontend e2e tests (refunds, coupons, dashboard)
- Performance tests
- Load tests
- Security tests
- Visual regression tests

