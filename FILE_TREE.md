# Project File Tree

```
portal-monorepo/
├── .gitignore
├── .prettierrc
├── .prettierignore
├── docker-compose.yml
├── FILE_TREE.md
├── package.json
├── README.md
├── turbo.json
│
├── apps/
│   ├── web/                          # Next.js 14+ Application
│   │   ├── .eslintignore
│   │   ├── .eslintrc.json
│   │   ├── .prettierrc
│   │   ├── next-env.d.ts
│   │   ├── next.config.js
│   │   ├── package.json
│   │   ├── postcss.config.js
│   │   ├── tailwind.config.ts
│   │   ├── tsconfig.json
│   │   │
│   │   └── src/
│   │       └── app/
│   │           ├── globals.css
│   │           ├── layout.tsx
│   │           ├── page.tsx          # Home page showing "Portal Running"
│   │           └── providers.tsx     # React Query provider
│   │
│   └── api/                          # NestJS API
│       ├── .eslintrc.js
│       ├── .prettierrc
│       ├── nest-cli.json
│       ├── package.json
│       ├── tsconfig.json
│       │
│       ├── prisma/
│       │   ├── schema.prisma         # Database schema
│       │   └── seed.ts               # Database seeding script
│       │
│       └── src/
│           ├── app.controller.ts     # Health endpoint
│           ├── app.controller.spec.ts
│           ├── app.module.ts         # Root module with global JWT guard
│           ├── app.service.ts
│           ├── main.ts               # Application entry point
│           │
│           ├── auth/                 # Authentication & Authorization
│           │   ├── auth.module.ts
│           │   ├── auth.service.ts
│           │   │
│           │   ├── decorators/
│           │   │   ├── public.decorator.ts
│           │   │   └── roles.decorator.ts
│           │   │
│           │   ├── guards/
│           │   │   ├── jwt-auth.guard.ts
│           │   │   └── roles.guard.ts
│           │   │
│           │   └── strategies/
│           │       └── jwt.strategy.ts
│           │
│           └── prisma/
│               ├── prisma.module.ts
│               └── prisma.service.ts
│
└── packages/
    └── shared/                       # Shared Types & Schemas
        ├── package.json
        ├── tsconfig.json
        │
        └── src/
            ├── index.ts
            ├── schemas/
            │   └── index.ts          # Zod schemas
            └── types/
                └── index.ts          # TypeScript types
```

## Key Files

### Root Configuration
- `package.json` - Workspace configuration with npm workspaces
- `turbo.json` - Turbo build system configuration
- `docker-compose.yml` - Local PostgreSQL and MinIO services

### Web App (Next.js)
- `apps/web/src/app/page.tsx` - Home page displaying "Portal Running"
- `apps/web/src/app/layout.tsx` - Root layout with providers
- `apps/web/src/app/providers.tsx` - React Query setup

### API (NestJS)
- `apps/api/src/main.ts` - Application bootstrap with Swagger
- `apps/api/src/app.controller.ts` - Health endpoint (`GET /health`)
- `apps/api/src/app.module.ts` - Root module with global JWT guard
- `apps/api/prisma/schema.prisma` - Database schema
- `apps/api/prisma/seed.ts` - Database seeding script

### Shared Package
- `packages/shared/src/` - Shared Zod schemas and TypeScript types

## Environment Files (Create from .env.example)

- `apps/web/.env` - Next.js environment variables
- `apps/api/.env` - API environment variables (database, JWT, etc.)

