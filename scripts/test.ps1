# PowerShell test script for CI/CD pipeline (Windows)
# Runs all tests: backend integration tests and frontend e2e tests

$ErrorActionPreference = "Stop"

Write-Host "🧪 Starting test suite..." -ForegroundColor Cyan

# Check if DATABASE_URL is set for tests
if (-not $env:DATABASE_URL) {
    Write-Host "⚠ DATABASE_URL not set. Using default test database URL." -ForegroundColor Yellow
    $env:DATABASE_URL = "postgresql://test:test@localhost:5432/portal_test?schema=public"
}

# Check if JWT_SECRET is set
if (-not $env:JWT_SECRET) {
    Write-Host "⚠ JWT_SECRET not set. Using default test secret." -ForegroundColor Yellow
    $env:JWT_SECRET = "test-secret-key-for-testing-only"
}

# Check if JWT_EXPIRES_IN is set
if (-not $env:JWT_EXPIRES_IN) {
    $env:JWT_EXPIRES_IN = "15m"
}

# Check if JWT_REFRESH_EXPIRES_IN is set
if (-not $env:JWT_REFRESH_EXPIRES_IN) {
    $env:JWT_REFRESH_EXPIRES_IN = "7d"
}

# Backend Tests
Write-Host ""
Write-Host "📦 Running backend integration tests..." -ForegroundColor Cyan
Set-Location apps/api

# Install dependencies if needed
if (-not (Test-Path "node_modules")) {
    Write-Host "✓ Installing backend dependencies..." -ForegroundColor Green
    npm install
}

# Generate Prisma client
Write-Host "✓ Generating Prisma client..." -ForegroundColor Green
npm run prisma:generate

# Run backend e2e tests
Write-Host "✓ Running backend e2e tests..." -ForegroundColor Green
try {
    npm run test:e2e
    Write-Host "✓ Backend tests passed!" -ForegroundColor Green
} catch {
    Write-Host "✗ Backend tests failed!" -ForegroundColor Red
    Set-Location ../..
    exit 1
}

Set-Location ../..

# Frontend Tests
Write-Host ""
Write-Host "🌐 Running frontend e2e tests..." -ForegroundColor Cyan
Set-Location apps/web

# Install dependencies if needed
if (-not (Test-Path "node_modules")) {
    Write-Host "✓ Installing frontend dependencies..." -ForegroundColor Green
    npm install
}

# Install Playwright browsers if needed
if (-not (Test-Path "node_modules/@playwright")) {
    Write-Host "✓ Installing Playwright..." -ForegroundColor Green
    npx playwright install --with-deps chromium
}

# Run frontend e2e tests
Write-Host "✓ Running frontend e2e tests..." -ForegroundColor Green
try {
    npx playwright test
    Write-Host "✓ Frontend tests passed!" -ForegroundColor Green
} catch {
    Write-Host "✗ Frontend tests failed!" -ForegroundColor Red
    Set-Location ../..
    exit 1
}

Set-Location ../..

Write-Host ""
Write-Host "✓ All tests passed! ✅" -ForegroundColor Green

