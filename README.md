# Role-Based User Management API

A comprehensive Node.js/Express API for managing users with role-based access control (RBAC). Features admin and user roles, JWT authentication, user blocking/unblocking, role management, and action auditing.

## Features

✅ **Role-Based Access Control** - Admin and User roles with different permissions
✅ **JWT Authentication** - Secure token-based authentication with 8-hour expiry
✅ **User Management** - Create, block, unblock, promote, and demote users
✅ **Audit Logging** - Track all admin actions with timestamps and details
✅ **Password Hashing** - Secure password storage with bcryptjs
✅ **Input Validation** - Comprehensive request validation
✅ **Error Handling** - Consistent error responses

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **TypeScript** - Type safety
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Syntecxhub_RoleBased_User_Management
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Update `.env` with your MongoDB connection string and JWT secret:
```env
MONGO_URI=mongodb://localhost:27017/syntecxhub_rbac
JWT_SECRET=your_very_secure_random_string_here
PORT=3000
```

5. Start the server:
```bash
npm run dev      # Development with hot reload
npm run build    # Build TypeScript
npm start        # Production
```

The API will be available at `http://localhost:3000`

## API Documentation

### Authentication Endpoints

#### 1. Register User
**POST** `/api/auth/register`

Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (201 Created):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

**Error Responses:**
- `400` - Missing required fields
- `409` - Email already registered

---

#### 2. Login User
**POST** `/api/auth/login`

Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

**Error Responses:**
- `400` - Missing email or password
- `401` - Invalid credentials or account blocked

---

#### 3. Get User Profile
**GET** `/api/auth/me`

Get authenticated user's profile information.

**Headers:**
```
Authorization: Bearer <your_jwt_token>
```

**Response (200 OK):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "user",
  "isBlocked": false,
  "createdAt": "2024-05-09T10:30:00.000Z",
  "updatedAt": "2024-05-09T10:30:00.000Z"
}
```

**Error Responses:**
- `401` - Missing or invalid token
- `404` - User not found

---

### Admin Endpoints

All admin endpoints require:
1. Valid JWT token in `Authorization: Bearer <token>` header
2. Admin role

#### 4. List All Users
**GET** `/api/admin/users`

Retrieve all users (passwords excluded).

**Headers:**
```
Authorization: Bearer <admin_jwt_token>
```

**Response (200 OK):**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "isBlocked": false,
    "createdAt": "2024-05-09T10:30:00.000Z"
  },
  {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Jane Admin",
    "email": "jane@example.com",
    "role": "admin",
    "isBlocked": false,
    "createdAt": "2024-05-09T10:35:00.000Z"
  }
]
```

**Error Responses:**
- `401` - Missing or invalid token
- `403` - User not admin

---

#### 5. Block User
**PATCH** `/api/admin/users/:id/block`

Block a user account (prevent login).

**Headers:**
```
Authorization: Bearer <admin_jwt_token>
```

**URL Parameters:**
- `id` - User ID to block

**Response (200 OK):**
```json
{
  "message": "User blocked successfully",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "john@example.com",
    "isBlocked": true
  }
}
```

**Audit Log Entry:**
```
action: "block_user"
details: "Blocked user john@example.com"
```

**Error Responses:**
- `401` - Missing or invalid token
- `403` - User not admin
- `404` - User not found

---

#### 6. Unblock User
**PATCH** `/api/admin/users/:id/unblock`

Unblock a previously blocked user.

**Headers:**
```
Authorization: Bearer <admin_jwt_token>
```

**URL Parameters:**
- `id` - User ID to unblock

**Response (200 OK):**
```json
{
  "message": "User unblocked successfully",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "john@example.com",
    "isBlocked": false
  }
}
```

**Audit Log Entry:**
```
action: "unblock_user"
details: "Unblocked user john@example.com"
```

**Error Responses:**
- `401` - Missing or invalid token
- `403` - User not admin
- `404` - User not found

---

#### 7. Promote User to Admin
**PATCH** `/api/admin/users/:id/promote`

Promote a regular user to admin role.

**Headers:**
```
Authorization: Bearer <admin_jwt_token>
```

**URL Parameters:**
- `id` - User ID to promote

**Response (200 OK):**
```json
{
  "message": "User promoted to admin",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "john@example.com",
    "role": "admin"
  }
}
```

**Audit Log Entry:**
```
action: "promote_user"
details: "Promoted user john@example.com to admin"
```

**Error Responses:**
- `401` - Missing or invalid token
- `403` - User not admin
- `404` - User not found

---

#### 8. Demote Admin to User
**PATCH** `/api/admin/users/:id/demote`

Demote an admin user back to regular user role.

**Headers:**
```
Authorization: Bearer <admin_jwt_token>
```

**URL Parameters:**
- `id` - User ID to demote

**Response (200 OK):**
```json
{
  "message": "User demoted to user",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "john@example.com",
    "role": "user"
  }
}
```

**Audit Log Entry:**
```
action: "demote_user"
details: "Demoted user john@example.com from admin"
```

**Error Responses:**
- `400` - Cannot demote yourself
- `401` - Missing or invalid token
- `403` - User not admin
- `404` - User not found

---

#### 9. Get Audit Logs
**GET** `/api/admin/audit-logs`

Retrieve all audit logs of admin actions (sorted by newest first).

**Headers:**
```
Authorization: Bearer <admin_jwt_token>
```

**Response (200 OK):**
```json
[
  {
    "_id": "507f1f77bcf86cd799439020",
    "actor": "507f1f77bcf86cd799439010",
    "action": "promote_user",
    "targetUser": "507f1f77bcf86cd799439011",
    "details": "Promoted user john@example.com to admin",
    "createdAt": "2024-05-09T11:45:00.000Z"
  },
  {
    "_id": "507f1f77bcf86cd799439021",
    "actor": "507f1f77bcf86cd799439010",
    "action": "block_user",
    "targetUser": "507f1f77bcf86cd799439012",
    "details": "Blocked user jane@example.com",
    "createdAt": "2024-05-09T11:40:00.000Z"
  }
]
```

**Error Responses:**
- `401` - Missing or invalid token
- `403` - User not admin

---

## Authentication Flow

### 1. Register → Login → Authenticated Requests

```
1. User registers with email & password
   ↓
2. User logs in and receives JWT token
   ↓
3. User includes token in Authorization header for protected routes
   ↓
4. Middleware verifies token and allows access
```

### 2. JWT Token Structure

```
Header: { alg: "HS256", typ: "JWT" }
Payload: { userId, role, iat, exp }
Signature: HMACSHA256(header.payload, JWT_SECRET)
```

### 3. Token Expiry

- Tokens expire after **8 hours**
- User must login again to get a new token
- Expired tokens will return `401 Unauthorized`

---

## Database Models

### User Model

```typescript
{
  name: String (required)
  email: String (required, unique, lowercase)
  password: String (required, hashed)
  role: 'admin' | 'user' (default: 'user')
  isBlocked: Boolean (default: false)
  createdAt: Date (auto)
  updatedAt: Date (auto)
}
```

### AuditLog Model

```typescript
{
  actor: String (admin user ID)
  action: String (block_user, promote_user, etc.)
  targetUser: String (user ID being acted upon)
  details: String (optional description)
  createdAt: Date (auto)
  updatedAt: Date (auto)
}
```

---

## Error Handling

All errors follow a consistent format:

```json
{
  "message": "Error description"
}
```

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 409 | Conflict (email already exists) |
| 500 | Internal Server Error |

---

## Security Best Practices

1. **Password Hashing**: Passwords are hashed with bcryptjs (10 salt rounds) before storage
2. **JWT Security**: 
   - Store tokens securely in client (httpOnly cookies recommended)
   - Never expose JWT_SECRET
   - Use HTTPS in production
3. **Role-Based Access**: 
   - All sensitive routes protected with role checks
   - Admin-only operations are enforced server-side
4. **Input Validation**: 
   - Email format validation
   - Required field checks
   - User existence verification
5. **Account Security**:
   - Blocked users cannot login
   - Passwords excluded from user responses

---

## Example Usage

### Using curl

#### Register
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

#### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

#### Get Profile (requires token)
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### List Users (admin only)
```bash
curl -X GET http://localhost:3000/api/admin/users \
  -H "Authorization: Bearer ADMIN_TOKEN_HERE"
```

#### Promote User to Admin
```bash
curl -X PATCH http://localhost:3000/api/admin/users/USER_ID/promote \
  -H "Authorization: Bearer ADMIN_TOKEN_HERE"
```

### Using JavaScript/Fetch

```javascript
// Register
const registerResponse = await fetch('http://localhost:3000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123'
  })
});
const { token } = await registerResponse.json();

// Get Profile
const profileResponse = await fetch('http://localhost:3000/api/auth/me', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const profile = await profileResponse.json();

// Admin: Block User
const blockResponse = await fetch('http://localhost:3000/api/admin/users/USER_ID/block', {
  method: 'PATCH',
  headers: { 'Authorization': `Bearer ${adminToken}` }
});
const result = await blockResponse.json();
```

---

## Project Structure

```
src/
├── index.ts                 # Main server file
├── config/
│   └── db.ts               # MongoDB connection
├── controllers/
│   ├── authController.ts   # Auth logic (register, login, profile)
│   └── adminController.ts  # Admin logic (user management, audit logs)
├── middlewares/
│   └── auth.ts             # Authentication & role checking
├── models/
│   ├── User.ts             # User schema with roles
│   └── AuditLog.ts         # Audit logging schema
└── routes/
    ├── auth.ts             # Public auth routes
    └── admin.ts            # Protected admin routes
```

---

## Development

### Build TypeScript
```bash
npm run build
```

### Run in Development
```bash
npm run dev    # Watches for changes with hot reload
```

### Run in Production
```bash
npm run build
npm start
```

---

## Future Enhancements

- [ ] Email verification for new accounts
- [ ] Password reset functionality
- [ ] Rate limiting on auth endpoints
- [ ] Refresh token mechanism
- [ ] Two-factor authentication
- [ ] Role-based action permissions
- [ ] User activity dashboard
- [ ] Pagination for user/audit log lists
- [ ] Search and filter capabilities
- [ ] Soft delete for users

---

## License

ISC

---

## Support

For issues or questions, please create an issue in the repository.
