# Frontend-Backend Integration Guide

## Overview

This document outlines the integration between the Yosti Import & Export frontend (React + TypeScript) and backend (Node.js + Express + MongoDB).

## What Has Been Integrated

### ✅ Authentication System (Login & Register)

#### Backend Features

- **Endpoints**: `/api/auth/register`, `/api/auth/login`, `/api/auth/me`
- **JWT Authentication**: Token-based auth with 5-day expiration
- **Password Security**: bcrypt hashing for passwords
- **User Roles**: individual, business, supplier, logistics

#### Frontend Features

- **Auth Store**: Zustand-based state management with persistence
- **API Client**: Axios with interceptors for token handling
- **Login Page**: Integrated with backend authentication
- **Register Page**: Complete user registration flow
- **Protected Routes**: Automatic token validation and redirect

### 📋 Files Modified/Created

#### Frontend Files

1. **`/frontend/src/api/api.ts`** - Updated

   - Fixed API endpoints to match backend routes
   - Added request/response interceptors
   - Added TypeScript interfaces for type safety

2. **`/frontend/src/store/useAuthStore.ts`** - Created

   - Zustand store for authentication state
   - Login, logout, and user fetch actions
   - Persistent storage with localStorage
   - Role mapping from backend accountType to frontend role

3. **`/frontend/src/hooks/useAuth.ts`** - Created

   - Custom hook for accessing auth state
   - Simplified API for components

4. **`/frontend/src/pages/Login.tsx`** - Updated

   - Integrated real API authentication
   - Error handling and loading states
   - Auto-redirect based on user role

5. **`/frontend/src/pages/Register.tsx`** - Updated

   - Connected to backend registration API
   - Field mapping from frontend to backend format
   - Validation and error handling

6. **`/frontend/src/components/Header.tsx`** - Updated
   - Integrated logout functionality with auth store
   - Display user information from backend

#### Backend Files

7. **`/yosti-backend/server.js`** - Updated
   - Added CORS configuration for frontend
   - Enabled cross-origin requests

## Role Mapping Strategy

The backend and frontend use different role naming conventions:

| Backend (accountType) | Frontend (role) |
| --------------------- | --------------- |
| individual            | buyer           |
| business              | buyer           |
| supplier              | supplier        |
| logistics             | logistics       |
| admin                 | admin           |
| super_admin           | super-admin     |

## API Endpoint Structure

### Backend Base URL

```
http://localhost:5000/api
```

### Authentication Endpoints

#### 1. Register User

```
POST /api/auth/register
```

**Request Body:**

```json
{
  "fullName": "John Doe",
  "companyName": "ABC Company (optional)",
  "country": "Ethiopia",
  "phone": "+251912345678",
  "email": "john@example.com",
  "password": "password123",
  "accountType": "business",
  "languagePreference": "en"
}
```

**Response:**

```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### 2. Login User

```
POST /api/auth/login
```

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### 3. Get Current User

```
GET /api/auth/me
Headers: Authorization: Bearer <token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "_id": "60f7b3b3b3b3b3b3b3b3b3b3",
    "fullName": "John Doe",
    "email": "john@example.com",
    "accountType": "business",
    "country": "Ethiopia",
    "phone": "+251912345678",
    "languagePreference": "en",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

## Installation & Setup

### Backend Setup

1. **Install CORS Package**

```bash
cd yosti-backend
npm install cors
```

2. **Environment Variables**
   Ensure your `.env` file has:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key_here
```

3. **Start Backend Server**

```bash
npm run dev
```

Server will run on `http://localhost:5000`

### Frontend Setup

1. **Install Dependencies** (if not already done)

```bash
cd frontend
npm install
```

2. **Start Frontend Dev Server**

```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## Testing the Integration

### 1. Test Registration

1. Navigate to `http://localhost:5173/register`
2. Fill in the registration form:
   - Full Name: Test User
   - Country: Ethiopia
   - Phone: +251912345678
   - Email: test@example.com
   - Password: password123
   - Account Type: Business / Buyer
   - Language: English
3. Click "Register"
4. You should be redirected to login page with success message

### 2. Test Login

1. Navigate to `http://localhost:5173/login`
2. Enter credentials:
   - Email: test@example.com
   - Password: password123
3. Click "Login"
4. You should be redirected to the appropriate dashboard based on your role
5. Check that your token is stored in localStorage

### 3. Test Protected Routes

1. After logging in, navigate between dashboard pages
2. Your authentication token should be automatically included in requests
3. Check browser DevTools → Application → Local Storage for:
   - `token`: Your JWT token
   - `role`: Your user role
   - `auth-storage`: Zustand persisted state

### 4. Test Logout

1. Click on your profile in the header
2. Click "Logout"
3. You should be redirected to login page
4. localStorage should be cleared
5. Trying to access dashboard routes should redirect to login

## Debugging Tips

### Check Backend Logs

```bash
cd yosti-backend
npm run dev
```

Watch for:

- CORS errors
- JWT verification errors
- Database connection issues
- Route matching issues

### Check Frontend Console

Open browser DevTools → Console and look for:

- API request/response logs
- Authentication errors
- Network errors

### Common Issues

1. **CORS Error**

   - Ensure `cors` package is installed in backend
   - Verify CORS origin matches frontend URL (http://localhost:5173)

2. **401 Unauthorized**

   - Check if token is being sent in Authorization header
   - Verify token format: `Bearer <token>`
   - Check JWT_SECRET matches in backend

3. **Network Error**

   - Ensure backend is running on port 5000
   - Check API base URL in frontend: `http://localhost:5000/api`

4. **Role Mismatch**
   - Verify role mapping in `useAuthStore.ts`
   - Check that backend accountType matches expected values

## Next Steps for Full Integration

### Remaining Features to Integrate

1. **Sourcing Requests**

   - Create sourcing request
   - View requests
   - Submit quotes

2. **Shipments**

   - Track shipments
   - Update shipment status
   - Upload documents

3. **Inspections**

   - Request inspections
   - View inspection reports

4. **Payments**

   - Process payments
   - Payment history

5. **Support Tickets**

   - Create tickets
   - Track ticket status

6. **User Profile**
   - View/edit profile
   - Change password

### Recommended Integration Order

1. ✅ **Authentication** (Completed)
2. **User Profile Management**
3. **Sourcing Requests** (Most critical business feature)
4. **Quotes Management**
5. **Shipments Tracking**
6. **Inspections**
7. **Payments**
8. **Support System**
9. **Admin Dashboard Features**
10. **Super Admin Features**

## Security Best Practices

1. **Never commit `.env` files**
2. **Use strong JWT secrets** (min 32 characters)
3. **Set appropriate token expiration** (currently 5 days)
4. **Validate all user inputs** on both frontend and backend
5. **Use HTTPS** in production
6. **Implement rate limiting** for auth endpoints
7. **Add refresh token mechanism** for better security

## Contact & Support

For questions about this integration:

- Check backend API collection: `/yosti-backend/Yosti-API-Collection.json`
- Review backend README: `/yosti-backend/readme.MD`

---

**Integration Status**: Login & Registration ✅ Complete
**Next Milestone**: User Profile & Dashboard Integration
**Last Updated**: December 2, 2024
