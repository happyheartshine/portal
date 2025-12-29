# Salary Computation & Dashboard Implementation Summary

## ✅ Implementation Complete

### Services Created

1. **SalaryService** (`apps/api/src/salary/salary.service.ts`)
   - Calculates monthly salary using formula: `(Approved Orders * ratePerOrder) - Deductions`
   - Handles timezone-safe month boundaries
   - Returns salary, approved orders count, and total deductions

2. **DashboardService** (`apps/api/src/dashboard/dashboard.service.ts`)
   - Aggregates dashboard data for a month
   - Calculates order trends over date ranges
   - Formats warning source tags
   - Handles warning read status

3. **UserService** (`apps/api/src/user/user.service.ts`)
   - Wrapper service for user endpoints
   - Delegates to DashboardService

### Controllers Created

**UserController** (`apps/api/src/user/user.controller.ts`)
- All endpoints under `/api/me/*` prefix
- Requires JWT authentication
- Users can only access their own data

### DTOs Created

1. **DashboardQueryDto** - Month query parameter (YYYY-MM format)
2. **TrendsQueryDto** - Range query parameter (7, 15, or 30 days)

## 📋 API Endpoints

### GET /api/me/dashboard?month=YYYY-MM

**Purpose**: Get dashboard data for a month

**Query Parameters**:
- `month` (optional): YYYY-MM format, defaults to current month

**Response**:
```json
{
  "month": "2024-01",
  "salary": 1500.0,
  "totalDeductions": 50.0,
  "approvedOrders": 100,
  "ongoingRefunds": 3,
  "unreadWarnings": 2
}
```

**Calculation Logic**:
- **Salary**: `(SUM(Approved Orders) * ratePerOrder) - SUM(Deductions)`
- **Approved Orders**: Sum of `approvedCount` from orders with `status = 'APPROVED'` in the month
- **Total Deductions**: Sum of `amount` from deductions created in the month
- **Ongoing Refunds**: Count of refunds with `status IN ('PENDING', 'DONE')` AND `archivedAt IS NULL`
- **Unread Warnings**: Count of warnings with `isRead = false`

### GET /api/me/orders/trends?range=7|15|30

**Purpose**: Get order trends over a date range

**Query Parameters**:
- `range` (optional): 7, 15, or 30 days (default: 7)

**Response**:
```json
[
  {
    "date": "2024-01-15",
    "submitted": 10,
    "approved": 8
  },
  {
    "date": "2024-01-16",
    "submitted": 12,
    "approved": 10
  }
]
```

**Features**:
- Returns all dates in range (even if no orders)
- Aggregates `submittedCount` per day
- Aggregates `approvedCount` per day (only for APPROVED orders)

### GET /api/me/warnings

**Purpose**: Get user warnings with source tags

**Response**:
```json
[
  {
    "id": "clxxx...",
    "reason": "Late submission",
    "note": "Please submit on time",
    "sourceTag": "Warning from Manager John Doe",
    "deductionAmount": 10.0,
    "isRead": false,
    "createdAt": "2024-01-15T10:00:00.000Z",
    "readAt": null
  }
]
```

**Source Tag Logic**:
- `"Warning from Admin"` - If `sourceRole = 'ADMIN'`
- `"Warning from Manager {name}"` - If `sourceRole = 'MANAGER'` and `sourceUser` exists
- `"Warning from Manager"` - If `sourceRole = 'MANAGER'` but `sourceUser` is null

### POST /api/me/warnings/:id/read

**Purpose**: Mark a warning as read

**Response**:
```json
{
  "id": "clxxx...",
  "isRead": true,
  "readAt": "2024-01-15T12:00:00.000Z"
}
```

**Security**: Verifies warning belongs to user before updating

## 🕐 Timezone-Safe Logic

### Month Boundaries

The implementation uses UTC-based calculations:

1. **Parse month key** (YYYY-MM format)
2. **Calculate start date**: Always `YYYY-MM-01`
3. **Calculate end date**: Last day of month using `new Date(Date.UTC(year, month, 0))`
4. **Format as YYYY-MM-DD** strings for `dateKey` comparison
5. **Use UTC timestamps** for `createdAt` DateTime comparisons

**Example for January 2024**:
- Month: `2024-01`
- Start: `2024-01-01`
- End: `2024-01-31`

### DateKey Storage

- `dateKey` stored as YYYY-MM-DD string (UTC format)
- Used for filtering `DailyOrderSubmission` records
- Consistent interpretation regardless of user timezone

### DateTime Fields

- `createdAt` fields use UTC timestamps
- Month boundaries converted to UTC for filtering
- Ensures consistent calculations across timezones

## 📊 Data Aggregation Details

### Approved Orders Calculation
```typescript
// Filter by:
- userId = current user
- status = 'APPROVED'
- dateKey >= startDate AND dateKey <= endDate

// Sum:
- approvedCount (or 0 if null)
```

### Deductions Calculation
```typescript
// Filter by:
- userId = current user
- createdAt >= startDateTime (UTC) AND createdAt <= endDateTime (UTC)

// Sum:
- amount (Decimal)
```

### Ongoing Refunds
```typescript
// Filter by:
- requestedByUserId = current user
- status IN ('PENDING', 'DONE')
- archivedAt IS NULL

// Count:
- Total matching records
```

### Unread Warnings
```typescript
// Filter by:
- userId = current user
- isRead = false

// Count:
- Total matching records
```

## 🔧 Architecture

```
UserController
  └── UserService
      └── DashboardService
          ├── SalaryService
          │   └── PrismaService
          └── PrismaService
```

### Module Dependencies

- `UserModule` → `DashboardModule` → `SalaryModule` → `PrismaModule`
- All modules properly exported and imported

## 🔐 Security

- All endpoints require JWT authentication
- Users can only access their own data
- Warning read endpoint verifies ownership
- No cross-user data access possible

## 📝 Business Logic Decisions

### Salary Calculation
- **Formula**: `(Approved Orders * ratePerOrder) - Deductions`
- **Negative Salary**: Currently prevented (set to 0 if negative)
  - Can be changed if business requires negative salaries
- **Null ratePerOrder**: Returns 0 salary if user has no rate set

### Month Default
- If `month` parameter not provided, defaults to current month
- Uses `new Date().toISOString().slice(0, 7)` for current month

### Order Trends
- Includes all dates in range (even if no orders)
- Ensures consistent date series for charting
- Submitted count includes all submissions
- Approved count only includes APPROVED orders

## ✅ Files Created

### Services
- `apps/api/src/salary/salary.service.ts`
- `apps/api/src/dashboard/dashboard.service.ts`
- `apps/api/src/user/user.service.ts`

### Controllers
- `apps/api/src/user/user.controller.ts`

### DTOs
- `apps/api/src/user/dto/dashboard-query.dto.ts`
- `apps/api/src/user/dto/trends-query.dto.ts`

### Modules
- `apps/api/src/salary/salary.module.ts`
- `apps/api/src/dashboard/dashboard.module.ts`
- `apps/api/src/user/user.module.ts`

### Documentation
- `apps/api/SALARY_DASHBOARD_IMPLEMENTATION.md`
- Updated `apps/api/API_ROUTES.md`

## 🚀 Testing

### Test Cases

1. **Dashboard**
   - [ ] Returns correct salary for month
   - [ ] Defaults to current month
   - [ ] Handles month boundaries correctly
   - [ ] Calculates deductions correctly
   - [ ] Counts ongoing refunds correctly
   - [ ] Counts unread warnings correctly

2. **Order Trends**
   - [ ] Returns correct date series
   - [ ] Includes all dates in range
   - [ ] Aggregates submitted counts correctly
   - [ ] Aggregates approved counts correctly
   - [ ] Handles missing dates (sets to 0)

3. **Warnings**
   - [ ] Returns warnings with correct source tags
   - [ ] Formats admin warnings correctly
   - [ ] Formats manager warnings with name
   - [ ] Handles null sourceUser correctly
   - [ ] Mark as read updates correctly
   - [ ] Verifies ownership before update

## 📚 Usage Examples

### Get Current Month Dashboard
```bash
curl -X GET "http://localhost:3001/api/me/dashboard" \
  -H "Authorization: Bearer <token>"
```

### Get Specific Month Dashboard
```bash
curl -X GET "http://localhost:3001/api/me/dashboard?month=2024-01" \
  -H "Authorization: Bearer <token>"
```

### Get 30-Day Trends
```bash
curl -X GET "http://localhost:3001/api/me/orders/trends?range=30" \
  -H "Authorization: Bearer <token>"
```

### Get Warnings
```bash
curl -X GET "http://localhost:3001/api/me/warnings" \
  -H "Authorization: Bearer <token>"
```

### Mark Warning as Read
```bash
curl -X POST "http://localhost:3001/api/me/warnings/clxxx.../read" \
  -H "Authorization: Bearer <token>"
```

---

**Status**: ✅ Complete and ready for testing

