# Quick Start Guide - Login Integration

## 🚀 Getting Started

### Step 1: Install Backend Dependencies

```bash
cd yosti-backend
npm install
```

This will install the newly added `cors` package along with other dependencies.

### Step 2: Start Backend Server

```bash
cd yosti-backend
npm run dev
```

You should see:

```
Server running on port 5000
MongoDB connected successfully
```

### Step 3: Start Frontend Server

Open a new terminal:

```bash
cd frontend
npm run dev
```

Frontend will be available at: `http://localhost:5173`

## 🧪 Test the Integration

### Test 1: Register a New User

1. Open browser: `http://localhost:5173/register`
2. Fill in the form:
   ```
   Full Name: John Doe
   Country: Ethiopia
   Phone: +251912345678
   Email: john@test.com
   Password: password123
   Account Type: Business / Buyer
   Language: English
   ```
3. Click "Register"
4. ✅ Should redirect to login with success message

### Test 2: Login

1. Go to: `http://localhost:5173/login`
2. Enter credentials:
   ```
   Email: john@test.com
   Password: password123
   ```
3. Click "Login"
4. ✅ Should redirect to buyer dashboard

### Test 3: Check Authentication State

1. Open DevTools (F12)
2. Go to: Application → Local Storage → `http://localhost:5173`
3. ✅ Should see:
   - `token`: JWT token string
   - `role`: "buyer"
   - `auth-storage`: JSON with user data

### Test 4: Logout

1. Click on profile icon in header
2. Click "Logout"
3. ✅ Should redirect to login page
4. ✅ localStorage should be cleared

## 🐛 Common Issues & Solutions

### Issue: CORS Error

**Error:** `Access to XMLHttpRequest... has been blocked by CORS policy`

**Solution:**

```bash
cd yosti-backend
npm install cors
# Then restart the server
npm run dev
```

### Issue: Cannot connect to database

**Error:** `MongooseServerSelectionError: connect ECONNREFUSED`

**Solution:**

1. Check if MongoDB is running
2. Verify `MONGO_URI` in `.env` file
3. Check your internet connection (if using MongoDB Atlas)

### Issue: JWT Secret Error

**Error:** `secretOrPrivateKey must have a value`

**Solution:**

1. Create/update `.env` file in `yosti-backend/`:

```env
JWT_SECRET=your_super_secret_key_here_min_32_chars
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

### Issue: Backend not responding

**Check:**

1. Backend is running on port 5000
2. No other process is using port 5000
3. Check backend terminal for error messages

### Issue: Frontend API calls failing

**Check:**

1. Backend is running
2. API base URL is correct: `http://localhost:5000/api`
3. Check browser console for detailed errors

## 📝 What Was Integrated

### ✅ Completed

- User Registration with backend API
- User Login with JWT authentication
- Token storage and management
- Automatic token inclusion in requests
- Protected route handling
- Logout functionality
- Role-based navigation
- Error handling and validation
- CORS configuration

### 📋 Files Changed

**Frontend:**

- `/frontend/src/api/api.ts` - API client with interceptors
- `/frontend/src/store/useAuthStore.ts` - Auth state management
- `/frontend/src/hooks/useAuth.ts` - Auth hook
- `/frontend/src/pages/Login.tsx` - Login integration
- `/frontend/src/pages/Register.tsx` - Registration integration
- `/frontend/src/components/Header.tsx` - Logout integration

**Backend:**

- `/yosti-backend/server.js` - CORS configuration
- `/yosti-backend/package.json` - Added cors dependency

## 🎯 Next Steps

Now that login is working, you can integrate other features:

1. **User Profile** - View and edit user information
2. **Sourcing Requests** - Create and manage sourcing requests
3. **Quotes** - Submit and view quotes
4. **Shipments** - Track shipments
5. **Payments** - Process payments

## 💡 Tips

### Debugging Authentication

1. Check backend logs for authentication attempts
2. Use browser DevTools Network tab to see API calls
3. Verify JWT token format in localStorage
4. Check Authorization header in request

### Testing Different Roles

Register users with different account types:

- `individual` → Logs in as buyer
- `business` → Logs in as buyer
- `supplier` → Logs in as supplier
- `logistics` → Logs in as logistics

### Development Workflow

1. Keep backend terminal open to see API logs
2. Keep frontend terminal open for build errors
3. Use browser DevTools for debugging
4. Check both consoles when issues occur

## 📚 Additional Resources

- Full Integration Guide: `INTEGRATION_GUIDE.md`
- Backend API Documentation: `/yosti-backend/readme.MD`
- API Collection: `/yosti-backend/Yosti-API-Collection.json`

---

**Happy Coding! 🚀**
