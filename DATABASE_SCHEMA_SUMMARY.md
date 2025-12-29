# Database Schema Implementation Summary

## ✅ Completed Implementation

### Prisma Schema (`apps/api/prisma/schema.prisma`)

All required entities have been implemented with proper relationships, constraints, and indexes:

#### 1. **User Model**
- Fields: `id`, `name`, `email` (unique), `passwordHash`, `role` (EMPLOYEE|MANAGER|ADMIN), `ratePerOrder` (decimal), `isActive`, `createdAt`, `updatedAt`
- Indexes: `email`, `role`, `isActive`
- Relations: All related entities properly linked

#### 2. **Attendance Model**
- Fields: `id`, `userId`, `timestamp`, `dateKey` (YYYY-MM-DD), `createdAt`
- **Constraint**: Unique on `(userId, dateKey)` - prevents duplicate attendance per day
- Indexes: `userId`, `dateKey`, composite `(userId, dateKey)`

#### 3. **DailyOrderSubmission Model**
- Fields: `id`, `userId`, `dateKey`, `submittedCount`, `status` (PENDING|APPROVED|REJECTED), `approvedCount` (nullable), `managerId` (nullable), `approvedAt` (nullable), `createdAt`
- **Constraint**: Unique on `(userId, dateKey)` - one submission per user per day
- Indexes: `userId`, `dateKey`, `status`, composite `(userId, dateKey)`, `managerId`
- **Note**: Salary computed from APPROVED orders only (enforced in business logic)

#### 4. **Deduction Model**
- Fields: `id`, `userId`, `amount` (decimal, positive), `reason`, `sourceRole` (MANAGER|ADMIN), `sourceUserId` (nullable), `warningId` (nullable, unique), `createdAt`
- Indexes: `userId`, `sourceUserId`, `createdAt`
- Relations: Links to Warning (optional)

#### 5. **Warning Model**
- Fields: `id`, `userId`, `reason`, `note` (nullable), `sourceRole` (MANAGER|ADMIN), `sourceUserId` (nullable), `deductionAmount` (nullable decimal), `isRead` (default false), `createdAt`, `readAt` (nullable)
- Indexes: `userId`, `isRead`, `createdAt`, `sourceUserId`
- Relations: One-to-one with Deduction (optional)

#### 6. **Coupon Model**
- Fields: `id`, `code` (unique), `issuedByUserId`, `issuedAt`, `customerName`, `server`, `category`, `reason`, `zelleName`, `amount` (decimal), `status` (ISSUED|USED), `usedByUserId` (nullable), `usedAt` (nullable)
- **Constraint**: `code` is unique
- **Immutable**: Only status can change (enforced in business logic)
- Indexes: `code`, `status`, `issuedByUserId`, `usedByUserId`, `issuedAt`

#### 7. **RefundRequest Model**
- Fields: `id`, `requestedByUserId`, `createdAt`, `customerName`, `zelleSenderName`, `server`, `category`, `reason`, `amount` (decimal), `screenshotUrl` (nullable), `status` (PENDING|DONE|ARCHIVED), `processedByManagerId` (nullable), `processedAt` (nullable), `archivedAt` (nullable)
- Indexes: `requestedByUserId`, `status`, `processedByManagerId`, `createdAt`

#### 8. **TeamAssignment Model**
- Fields: `managerId`, `employeeId`
- **Constraint**: Composite primary key on `(managerId, employeeId)`
- Indexes: `managerId`, `employeeId`
- **Purpose**: Enables "managers can only see their team" feature

#### 9. **DataPurgeLog Model**
- Fields: `id`, `monthKey` (YYYY-MM), `performedByAdminId`, `createdAt`, `tablesPurged` (JSON)
- Indexes: `monthKey`, `performedByAdminId`, `createdAt`

### Seed Script (`apps/api/prisma/seed.ts`)

Updated to:
- ✅ Create admin user from `ADMIN_EMAIL` and `ADMIN_PASSWORD` env variables
- ✅ Create sample MANAGER user
- ✅ Create sample EMPLOYEE user
- ✅ Create team assignment (Manager → Employee)

### Updated Files

1. **Prisma Schema**: Complete schema with all entities
2. **Seed Script**: Environment-based admin creation + sample users
3. **Auth Service**: Updated to use `passwordHash` instead of `password`
4. **README**: Updated with new env variables and user information

## 🚀 Next Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Generate Prisma Client
```bash
cd apps/api
npm run prisma:generate
```

### 3. Create Migration
```bash
npm run prisma:migrate
# Name it: init_schema
```

### 4. Seed Database
```bash
npm run seed
```

### 5. Verify
- Check database tables are created
- Verify seed users exist
- Test relationships

## 📋 Environment Variables

Add to `apps/api/.env`:

```env
# Existing...
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/portal?schema=public"
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
PORT=3001
FRONTEND_URL=http://localhost:3000

# New - Admin seeding
ADMIN_EMAIL=admin@portal.com
ADMIN_PASSWORD=admin123
ADMIN_NAME=Admin User
```

## 🔍 Key Features Implemented

✅ All entities from PRD  
✅ Unique constraints (email, code, daily submissions, attendance)  
✅ Comprehensive indexing for reporting queries  
✅ Proper relationships with cascade/restrict rules  
✅ Decimal types for financial data  
✅ Enum types for status fields  
✅ Nullable fields where appropriate  
✅ Timestamps (createdAt, updatedAt)  
✅ Team assignment for manager-employee relationships  
✅ Data purge audit logging  

## 📊 Database Indexes Summary

All `userId` columns: ✅ Indexed  
All `dateKey` columns: ✅ Indexed  
Composite `(userId, dateKey)`: ✅ Indexed for common queries  
Status columns: ✅ Indexed for filtering  
Foreign keys: ✅ Indexed for joins  

## 🔐 Security Considerations

- Passwords stored as hashes (`passwordHash`)
- User roles properly typed (enum)
- Active status flag for soft deletes
- Audit trails (createdAt, sourceUserId, etc.)
- Cascade deletes where appropriate
- Restrict deletes for critical data (coupons)

