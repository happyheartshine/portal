# 🧪 Quick Test Guide for New Manager Features

## Prerequisites
- Backend running on `http://localhost:3001`
- Frontend running on `http://localhost:3000`
- At least 1 Manager user created
- At least 1 Employee user created
- Some test data (coupons, attendance records)

---

## Test 1: Manager Issue Warning ⚠️

### Steps:
1. **Login as Manager**
   - Go to http://localhost:3000/login
   - Enter manager credentials

2. **Navigate to Discipline Page**
   - Go to http://localhost:3000/manager/discipline
   - OR click "Issue Warning" from manager dashboard

3. **Fill the Warning Form**
   - Select an employee from dropdown
   - Reason: "Test warning - late submission"
   - Note: "Please submit on time" (optional)
   - Deduction Amount: 25.00 (optional)

4. **Submit**
   - Click "Issue Warning" button
   - Should see: ✅ "Warning issued successfully" toast

5. **Verify (Login as Employee)**
   - Logout and login as the employee
   - Go to http://localhost:3000/app/warnings
   - Should see warning with: "Warning from Manager [ManagerName]"
   - If deduction was added, check dashboard - salary should be reduced

### Expected Result:
✅ Warning created with MANAGER source role  
✅ Deduction linked to warning (if amount provided)  
✅ Employee sees warning with manager's name  
✅ Salary automatically updated  

### API Test (Optional):
```bash
curl -X POST http://localhost:3001/api/manager/warnings \
  -H "Authorization: Bearer YOUR_MANAGER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "EMPLOYEE_USER_ID",
    "reason": "Late submission",
    "note": "Please be punctual",
    "deductionAmount": 25
  }'
```

---

## Test 2: Manager Team Attendance 📅

### Steps:
1. **Login as Manager**
   - Go to http://localhost:3000/login

2. **Navigate to Team Attendance**
   - Go to http://localhost:3000/manager/attendance
   - OR click "Team Attendance" from manager dashboard

3. **View Today's Attendance**
   - Should see list of all team members
   - Each member shows:
     - Name, email, role
     - ✅ Present (if marked) with time
     - ❌ Not marked (if not marked)

4. **Test Real-Time Update**
   - Open another browser tab
   - Login as an employee
   - Go to http://localhost:3000/app/attendance
   - Click "Mark Attendance"
   - Switch back to manager tab
   - Refresh page (or re-query)
   - Employee should now show as ✅ Present

### Expected Result:
✅ Shows all team members (or all employees if no team assignments)  
✅ Displays attendance status correctly  
✅ Shows time of attendance  
✅ Updates when attendance is marked  

### API Test (Optional):
```bash
# Get today's attendance
curl -X GET http://localhost:3001/api/manager/attendance/today \
  -H "Authorization: Bearer YOUR_MANAGER_TOKEN"

# Get specific date
curl -X GET "http://localhost:3001/api/manager/attendance?date=2024-01-15" \
  -H "Authorization: Bearer YOUR_MANAGER_TOKEN"
```

---

## Test 3: Manager Coupon Audit 🎟️

### Setup (if needed):
First, create a test coupon as an employee:
1. Login as Employee
2. Go to http://localhost:3000/app/coupons
3. Click "Generate Coupon" tab
4. Fill form:
   - Customer Name: "John Smith"
   - Server: "Server-01"
   - Category: "Refund"
   - Reason: "Incorrect order"
   - Zelle Name: "johnsmith123"
   - Amount: 50
5. Click "Generate"
6. **Copy the coupon code** (e.g., CP-20241230-1234)

### Steps:
1. **Login as Manager**
   - Go to http://localhost:3000/login

2. **Navigate to Coupon Audit**
   - Go to http://localhost:3000/manager/coupon-audit
   - OR click "Coupon Audit" from manager dashboard

3. **Search for Coupon**
   - Enter the coupon code you copied
   - Click "Search" or press Enter
   - Should see loading state briefly

4. **View Coupon Lifecycle**
   - Should see full coupon details:
     - Status badge (ISSUED or USED)
     - Code, Amount, Customer info
     - Server, Category, Reason, Zelle Name
     - **Issued By** section:
       - Employee name
       - Employee email
       - Date issued
     - **Used By** section (if status is USED):
       - Who honored it
       - When it was used

5. **Test Invalid Code**
   - Clear the search box
   - Enter: "INVALID-CODE-9999"
   - Click Search
   - Should see: ❌ "Coupon not found" error toast

### Expected Result:
✅ Searches ANY coupon (not restricted to team)  
✅ Shows full coupon lifecycle  
✅ Displays issuer and user details  
✅ Error handling for invalid codes  
✅ Beautiful card-based UI  

### API Test (Optional):
```bash
# Search valid coupon
curl -X GET "http://localhost:3001/api/manager/coupons/search?code=CP-20241230-1234" \
  -H "Authorization: Bearer YOUR_MANAGER_TOKEN"

# Search invalid coupon (should return 404)
curl -X GET "http://localhost:3001/api/manager/coupons/search?code=INVALID" \
  -H "Authorization: Bearer YOUR_MANAGER_TOKEN"
```

---

## Test 4: Team Scoping Enforcement 🔒

This test verifies that managers can only act on their assigned team.

### Setup:
1. Create Manager A with team assignment to Employee A
2. Create Manager B with team assignment to Employee B

### Test Warning Team Scoping:
1. **Login as Manager A**
2. Go to `/manager/discipline`
3. Try to issue warning to Employee B (not in Manager A's team)
4. Should see: ❌ "Cannot issue warning to employee outside your team"

### Test Attendance Team Scoping:
1. **Login as Manager A**
2. Go to `/manager/attendance`
3. Should ONLY see Employee A (team member)
4. Should NOT see Employee B

### Expected Result:
✅ Managers can only issue warnings to their team  
✅ Attendance shows only team members  
✅ Coupon audit works globally (no restrictions)  
✅ Proper error messages for unauthorized actions  

---

## Test 5: Swagger API Documentation 📚

### Steps:
1. **Open Swagger UI**
   - Go to http://localhost:3001/docs

2. **Find Manager Endpoints**
   - Look for "manager" tag
   - Should see 4 new endpoints:
     - `POST /api/manager/warnings`
     - `GET /api/manager/attendance/today`
     - `GET /api/manager/attendance`
     - `GET /api/manager/coupons/search`

3. **Test Authentication**
   - Click "Authorize" button
   - Enter: `Bearer YOUR_MANAGER_TOKEN`
   - Try any endpoint
   - Should work!

### Expected Result:
✅ All endpoints documented  
✅ Request/response schemas shown  
✅ Authentication works  
✅ Can test directly from Swagger  

---

## Common Issues & Solutions 🔧

### Issue: "Unauthorized" error
**Solution**: 
- Check if access token is expired
- Get new token by logging in again
- Verify token is in sessionStorage

### Issue: "User not found"
**Solution**:
- Check if userId is correct
- Verify user exists and is active
- Check database: `SELECT * FROM users WHERE id = 'xxx'`

### Issue: "Cannot issue warning to employee outside your team"
**Solution**:
- This is correct behavior!
- Check team assignments in database
- Either add employee to manager's team or remove all team assignments

### Issue: Attendance page shows "No team members found"
**Solution**:
- Check if manager has any active employees assigned
- If no team assignments exist, should show ALL employees
- Verify users are `isActive=true`

### Issue: Coupon search returns 404
**Solution**:
- Double-check coupon code (case-sensitive)
- Verify coupon exists in database
- Check database: `SELECT * FROM coupons WHERE code = 'CP-XXXXXXXX-XXXX'`

---

## Database Verification Queries 🗄️

### Check if warning was created:
```sql
SELECT w.*, u.name as target_name, s.name as source_name
FROM warnings w
JOIN users u ON w.user_id = u.id
JOIN users s ON w.source_user_id = s.id
WHERE w.source_role = 'MANAGER'
ORDER BY w.created_at DESC
LIMIT 5;
```

### Check if deduction was created:
```sql
SELECT d.*, w.reason as warning_reason
FROM deductions d
LEFT JOIN warnings w ON d.warning_id = w.id
WHERE d.source_role = 'MANAGER'
ORDER BY d.created_at DESC
LIMIT 5;
```

### Check team assignments:
```sql
SELECT 
  m.name as manager_name,
  e.name as employee_name
FROM team_assignments ta
JOIN users m ON ta.manager_id = m.id
JOIN users e ON ta.employee_id = e.id;
```

### Check today's attendance:
```sql
SELECT 
  u.name,
  a.timestamp,
  a.date_key
FROM attendances a
JOIN users u ON a.user_id = u.id
WHERE a.date_key = CURRENT_DATE::text
ORDER BY a.timestamp DESC;
```

---

## Success Criteria ✅

All 3 features should:
- [ ] Work without errors
- [ ] Show proper success/error messages
- [ ] Update data in real-time
- [ ] Enforce team scoping correctly
- [ ] Display beautiful, responsive UI
- [ ] Work on mobile devices
- [ ] Be documented in Swagger
- [ ] Have audit logs in database

---

## Performance Check ⚡

All endpoints should respond in:
- ✅ < 100ms for simple queries
- ✅ < 500ms for complex joins
- ✅ < 1s even with large datasets

Test with:
```bash
# Time the API response
time curl -X GET http://localhost:3001/api/manager/attendance/today \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🎉 You're Done!

If all tests pass, congratulations! The PRD is **100% implemented** and ready for production.

**Next Steps:**
1. Show it to your client/team
2. Collect feedback
3. Deploy to staging
4. Final QA testing
5. Deploy to production 🚀

---

**Need help? Check:**
- `MISSING_FEATURES_IMPLEMENTED.md` for detailed implementation
- `IMPLEMENTATION_STATUS.md` for overall status
- `API_ROUTES.md` for API documentation
- Swagger UI at http://localhost:3001/docs


