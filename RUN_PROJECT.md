# How to Run the Project

## 🚀 Quick Start (5 Steps)

### Step 1: Install Dependencies

```bash
# From the root directory
npm install
```

This installs dependencies for all workspaces (web, api, shared).

### Step 2: Start Docker Services

```bash
# Start PostgreSQL and MinIO
docker-compose up -d

# Verify services are running
docker-compose ps
```

**Services:**
- PostgreSQL: `localhost:5432`
- MinIO (optional): `localhost:9000`

### Step 3: Set Up Environment Variables

**Create `apps/api/.env`:**
```bash
cd apps/api
cat > .env << EOF
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/portal?schema=public"
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
PORT=3001
FRONTEND_URL=http://localhost:3000

# Admin user (optional, defaults provided)
ADMIN_EMAIL=admin@portal.com
ADMIN_PASSWORD=admin123
ADMIN_NAME=Admin User
EOF
```

**Create `apps/web/.env`:**
```bash
cd apps/web
echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > .env
```

### Step 4: Set Up Database

```bash
cd apps/api

# Generate Prisma Client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed database with initial users
npm run seed
```

**Default Users Created:**
- **Admin**: `admin@portal.com` / `admin123`
- **Manager**: `manager@portal.com` / `manager123`
- **Employee**: `employee@portal.com` / `employee123`

### Step 5: Start Development Servers

**Option A: Run Both Together (Recommended)**
```bash
# From root directory
npm run dev
```

**Option B: Run Separately**

**Terminal 1 - API:**
```bash
cd apps/api
npm run dev
```

**Terminal 2 - Web:**
```bash
cd apps/web
npm run dev
```

## ✅ Verify Everything is Running

- **Web App**: http://localhost:3000
- **API Health**: http://localhost:3001/api/health (should return `{ ok: true }`)
- **API Docs**: http://localhost:3001/docs (Swagger documentation)

## 🔐 Login Credentials

After seeding, use these credentials:

- **Admin**: `admin@portal.com` / `admin123`
- **Manager**: `manager@portal.com` / `manager123`
- **Employee**: `employee@portal.com` / `employee123`

## 📋 Common Commands

### Database Management

```bash
cd apps/api

# View database in browser
npm run prisma:studio
# Opens at http://localhost:5555

# Reset database (⚠️ deletes all data)
npx prisma migrate reset

# Create new migration
npm run prisma:migrate
```

### Development

```bash
# Run both services
npm run dev

# Run only web app
npm run web:dev

# Run only API
npm run api:dev

# Build for production
npm run build
```

### Testing

```bash
# Run backend tests
cd apps/api
npm run test:e2e

# Run frontend e2e tests
cd apps/web
npm run test:e2e
```

## 🐛 Troubleshooting

### Port Already in Use

If ports 3000, 3001, or 5432 are in use:

1. Stop the conflicting service
2. Or change ports in `.env` files

### Database Connection Error

```bash
# Check if PostgreSQL is running
docker-compose ps

# View PostgreSQL logs
docker-compose logs postgres

# Restart PostgreSQL
docker-compose restart postgres
```

### Prisma Client Not Generated

```bash
cd apps/api
npm run prisma:generate
```

### Module Not Found Errors

```bash
# Reinstall all dependencies
npm install
```

### Docker Services Not Starting

```bash
# Stop all containers
docker-compose down

# Remove volumes (⚠️ deletes data)
docker-compose down -v

# Start fresh
docker-compose up -d
```

## 📁 Project Structure

```
.
├── apps/
│   ├── web/          # Next.js frontend (port 3000)
│   └── api/          # NestJS backend (port 3001)
├── packages/
│   └── shared/       # Shared types and schemas
├── docker-compose.yml
└── package.json
```

## 🎯 Next Steps After Running

1. **Login** at http://localhost:3000/login
2. **Explore** the dashboard based on your role
3. **View API docs** at http://localhost:3001/docs
4. **Check database** using Prisma Studio: `cd apps/api && npm run prisma:studio`

## 💡 Tips

- Keep Docker services running in the background
- Use `npm run dev` from root to run both services
- Check logs if something doesn't work
- Prisma Studio is great for viewing database data
- Swagger docs show all available API endpoints

