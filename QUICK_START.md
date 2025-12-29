# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Docker Services
```bash
docker-compose up -d
```

### 3. Set Up Environment Files

**Web App:**
```bash
# Create apps/web/.env
echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > apps/web/.env
```

**API:**
```bash
# Create apps/api/.env
cat > apps/api/.env << EOF
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/portal?schema=public"
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
PORT=3001
FRONTEND_URL=http://localhost:3000
EOF
```

### 4. Set Up Database
```bash
# Generate Prisma Client
cd apps/api
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database
npm run seed
```

### 5. Start Development Servers
```bash
# From root directory
npm run dev
```

### 6. Verify

- ✅ Web: http://localhost:3000 (shows "Portal Running")
- ✅ API Health: http://localhost:3001/api/health (returns `{ ok: true }`)
- ✅ API Docs: http://localhost:3001/docs

## 🎯 Default Credentials

After seeding:
- **Admin**: `admin@portal.com` / `admin123`
- **User**: `user@portal.com` / `user123`

## 📝 Next Steps

See [README.md](./README.md) for detailed documentation.

