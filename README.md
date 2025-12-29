# Internal Operations & Team Management Portal

A production-grade monorepo for Internal Operations & Team Management Portal built with Next.js 14+ and NestJS.

## 🏗️ Architecture

This monorepo uses a workspace-based structure with the following packages:

- **`apps/web`**: Next.js 14+ application with App Router, TypeScript, Tailwind CSS, React Query, and Zod
- **`apps/api`**: NestJS REST API with TypeScript, Prisma, PostgreSQL, JWT authentication, RBAC guards, and Swagger documentation
- **`packages/shared`**: Shared Zod schemas and TypeScript types used by both applications

## 📋 Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- Docker and Docker Compose (for local database and MinIO)

## 🚀 Local Setup

### 1. Clone and Install Dependencies

```bash
# Install root dependencies
npm install

# This will install dependencies for all workspaces
```

### 2. Set Up Environment Variables

#### Web App (`apps/web/.env`)

Copy the example file and configure:

```bash
cd apps/web
cp .env.example .env
```

Edit `.env`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

#### API (`apps/api/.env`)

Copy the example file and configure:

```bash
cd apps/api
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/portal?schema=public"
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
PORT=3001
FRONTEND_URL=http://localhost:3000

# Admin user for seeding (optional, defaults provided)
ADMIN_EMAIL=admin@portal.com
ADMIN_PASSWORD=admin123
ADMIN_NAME=Admin User

# Optional: MinIO configuration
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_USE_SSL=false
MINIO_BUCKET_NAME=screenshots
```

### 3. Start Docker Services

Start PostgreSQL and MinIO (optional) using Docker Compose:

```bash
# From the root directory
docker-compose up -d

# Verify services are running
docker-compose ps
```

**Services:**
- PostgreSQL: `localhost:5432`
- MinIO API: `localhost:9000`
- MinIO Console: `http://localhost:9001` (login: minioadmin/minioadmin)

### 4. Database Migration

Run Prisma migrations to set up the database schema:

```bash
# From root
npm run api:migrate

# Or from apps/api directory
cd apps/api
npm run prisma:migrate
```

### 5. Seed Database

Create initial users (admin and regular user):

```bash
# From root
npm run api:seed

# Or from apps/api directory
cd apps/api
npm run seed
```

**Default Users:**
- Admin: Set via `ADMIN_EMAIL` and `ADMIN_PASSWORD` env vars (defaults: `admin@portal.com` / `admin123`)
- Manager: `manager@portal.com` / `manager123`
- Employee: `employee@portal.com` / `employee123`

### 6. Generate Prisma Client

```bash
cd apps/api
npm run prisma:generate
```

### 7. Start Development Servers

#### Option 1: Run Both Services (Recommended)

From the root directory:

```bash
npm run dev
```

This will start both the web app and API concurrently using Turbo.

#### Option 2: Run Services Separately

**Terminal 1 - Web App:**
```bash
npm run web:dev
# or
cd apps/web
npm run dev
```

**Terminal 2 - API:**
```bash
npm run api:dev
# or
cd apps/api
npm run dev
```

### 8. Verify Setup

- **Web App**: http://localhost:3000 (should display "Portal Running")
- **API Health**: http://localhost:3001/api/health (should return `{ ok: true }`)
- **API Docs**: http://localhost:3001/docs (Swagger documentation)

## 📝 Available Scripts

### Root Level

- `npm run dev` - Start both web and API in development mode
- `npm run build` - Build all packages
- `npm run lint` - Lint all packages
- `npm run format` - Format code with Prettier
- `npm run clean` - Clean all build artifacts and node_modules
- `npm run web:dev` - Start web app only
- `npm run api:dev` - Start API only
- `npm run api:migrate` - Run database migrations
- `npm run api:seed` - Seed the database

### Web App (`apps/web`)

- `npm run dev` - Start Next.js development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### API (`apps/api`)

- `npm run dev` - Start NestJS in watch mode
- `npm run build` - Build the application
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio (database GUI)
- `npm run seed` - Seed the database

## 🗄️ Database Management

### Migrations

Create a new migration:
```bash
cd apps/api
npm run prisma:migrate
# Follow prompts to name your migration
```

Apply migrations:
```bash
cd apps/api
npm run prisma:migrate
```

### Prisma Studio

Open Prisma Studio to view and edit database data:
```bash
cd apps/api
npm run prisma:studio
```

This opens a GUI at `http://localhost:5555`

### Reset Database

⚠️ **Warning**: This will delete all data!

```bash
cd apps/api
npx prisma migrate reset
```

## 🔐 Authentication & Authorization

The API uses JWT-based authentication with Role-Based Access Control (RBAC).

### Roles

- `USER` - Regular user
- `ADMIN` - Administrator
- `MANAGER` - Manager

### Using Guards

Protect routes with JWT authentication:

```typescript
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { Roles } from './auth/decorators/roles.decorator';
import { RolesGuard } from './auth/guards/roles.guard';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Get('admin-only')
adminOnly() {
  // Only accessible by ADMIN role
}
```

Make routes public:

```typescript
import { Public } from './auth/decorators/public.decorator';

@Public()
@Get('public')
publicRoute() {
  // Accessible without authentication
}
```

## 📦 Project Structure

```
.
├── apps/
│   ├── web/                 # Next.js application
│   │   ├── src/
│   │   │   └── app/         # App Router pages
│   │   ├── package.json
│   │   └── ...
│   └── api/                 # NestJS API
│       ├── src/
│       │   ├── auth/        # Authentication & authorization
│       │   ├── prisma/      # Prisma service
│       │   └── ...
│       ├── prisma/
│       │   ├── schema.prisma
│       │   └── seed.ts
│       └── ...
├── packages/
│   └── shared/              # Shared types and schemas
│       ├── src/
│       │   ├── schemas/     # Zod schemas
│       │   └── types/       # TypeScript types
│       └── ...
├── docker-compose.yml       # Local services (Postgres, MinIO)
├── package.json             # Root workspace config
├── turbo.json               # Turbo build config
└── README.md
```

## 🐳 Docker Services

### PostgreSQL

- **Host**: `localhost`
- **Port**: `5432`
- **Database**: `portal`
- **Username**: `postgres`
- **Password**: `postgres`

### MinIO (S3 Compatible)

- **API Endpoint**: `http://localhost:9000`
- **Console**: `http://localhost:9001`
- **Access Key**: `minioadmin`
- **Secret Key**: `minioadmin`

## 🔧 Troubleshooting

### Port Already in Use

If ports 3000, 3001, 5432, or 9000 are already in use:

1. Stop the conflicting service
2. Or change ports in `.env` files and `docker-compose.yml`

### Database Connection Issues

1. Ensure Docker services are running: `docker-compose ps`
2. Check DATABASE_URL in `apps/api/.env`
3. Verify PostgreSQL is healthy: `docker-compose logs postgres`

### Prisma Client Not Generated

```bash
cd apps/api
npm run prisma:generate
```

### Module Not Found Errors

Ensure all dependencies are installed:

```bash
npm install
```

## 📚 Tech Stack

### Web
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Query (@tanstack/react-query)
- **Validation**: Zod
- **Linting**: ESLint + Prettier

### API
- **Framework**: NestJS
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT (passport-jwt)
- **Authorization**: RBAC guards
- **Documentation**: Swagger/OpenAPI
- **Validation**: class-validator + class-transformer

### Infrastructure
- **Monorepo**: npm workspaces + Turbo
- **Database**: PostgreSQL (Docker)
- **Object Storage**: MinIO (S3 compatible, optional)

## 🚧 Next Steps

This is a scaffolded monorepo. Next steps for development:

1. Implement authentication endpoints (login, register, refresh token)
2. Create user management features
3. Add team management modules
4. Implement file upload functionality with MinIO
5. Add comprehensive error handling
6. Set up CI/CD pipelines
7. Add unit and integration tests

## 📄 License

Private - Internal Use Only

