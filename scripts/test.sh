#!/bin/bash

# Test script for CI/CD pipeline
# Runs all tests: backend integration tests and frontend e2e tests

set -e  # Exit on error

echo "🧪 Starting test suite..."

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# Check if DATABASE_URL is set for tests
if [ -z "$DATABASE_URL" ]; then
    print_warning "DATABASE_URL not set. Using default test database URL."
    export DATABASE_URL="postgresql://test:test@localhost:5432/portal_test?schema=public"
fi

# Check if JWT_SECRET is set
if [ -z "$JWT_SECRET" ]; then
    print_warning "JWT_SECRET not set. Using default test secret."
    export JWT_SECRET="test-secret-key-for-testing-only"
fi

# Check if JWT_EXPIRES_IN is set
if [ -z "$JWT_EXPIRES_IN" ]; then
    export JWT_EXPIRES_IN="15m"
fi

# Check if JWT_REFRESH_EXPIRES_IN is set
if [ -z "$JWT_REFRESH_EXPIRES_IN" ]; then
    export JWT_REFRESH_EXPIRES_IN="7d"
fi

# Backend Tests
echo ""
echo "📦 Running backend integration tests..."
cd apps/api

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    print_status "Installing backend dependencies..."
    npm install
fi

# Generate Prisma client
print_status "Generating Prisma client..."
npm run prisma:generate

# Run backend e2e tests
print_status "Running backend e2e tests..."
if npm run test:e2e; then
    print_status "Backend tests passed!"
else
    print_error "Backend tests failed!"
    exit 1
fi

cd ../..

# Frontend Tests
echo ""
echo "🌐 Running frontend e2e tests..."
cd apps/web

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    print_status "Installing frontend dependencies..."
    npm install
fi

# Install Playwright browsers if needed
if [ ! -d "node_modules/@playwright" ]; then
    print_status "Installing Playwright..."
    npx playwright install --with-deps chromium
fi

# Run frontend e2e tests
print_status "Running frontend e2e tests..."
if npx playwright test; then
    print_status "Frontend tests passed!"
else
    print_error "Frontend tests failed!"
    exit 1
fi

cd ../..

echo ""
print_status "All tests passed! ✅"

