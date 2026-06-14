# Admin API Reference & Examples

## Base URL
```
http://localhost:5000/api/admin
```

## Authentication
All endpoints (except `/login`) require:
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

---

## 🔐 Authentication Endpoints

### Admin Login
**POST** `/admin/login`

**Request:**
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

**Error Response (400/403):**
```json
{
  "success": false,
  "msg": "User not found" or "Admin access required"
}
```

### Verify Admin Token
**GET** `/admin/verify`

**Headers:**
```
Authorization: Bearer <TOKEN>
```

**Success Response (200):**
```json
{
  "success": true,
  "authenticated": true,
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin",
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

---

## 👥 User Management Endpoints

### Get All Users
**GET** `/admin/users?page=1&limit=10&search=john`

**Query Parameters:**
- `page` (int, default=1): Page number
- `limit` (int, default=10): Users per page
- `search` (string, optional): Search by name or email

**Success Response (200):**
```json
{
  "success": true,
  "users": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "isActive": true,
      "dietRestrictions": ["vegan"],
      "createdAt": "2024-01-10T08:00:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "current": 1,
    "limit": 10,
    "total": 47,
    "pages": 5
  }
}
```

### Get User Profile
**GET** `/admin/users/:id`

**URL Parameters:**
- `id` (string): User ID

**Success Response (200):**
```json
{
  "success": true,
  "user": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "isActive": true,
    "dietRestrictions": ["vegan", "gluten-free"],
    "healthProfile": {
      "_id": "507f1f77bcf86cd799439020",
      "age": 28,
      "gender": "male",
      "allergies": ["peanuts", "shellfish"]
    },
    "createdAt": "2024-01-10T08:00:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "msg": "User not found"
}
```

### Delete User
**DELETE** `/admin/users/:id`

**URL Parameters:**
- `id` (string): User ID

**Success Response (200):**
```json
{
  "success": true,
  "msg": "User deleted successfully"
}
```

**Error Response (400/404):**
```json
{
  "success": false,
  "msg": "Cannot delete the last admin account" or "User not found"
}
```

### Toggle User Status
**PATCH** `/admin/users/:id/status`

**URL Parameters:**
- `id` (string): User ID

**Success Response (200):**
```json
{
  "success": true,
  "msg": "User deactivated successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "John Doe",
    "email": "john@example.com",
    "isActive": false
  }
}
```

---

## ⚠️ Allergen Management Endpoints

### Get All Allergens
**GET** `/admin/allergens`

**Success Response (200):**
```json
{
  "success": true,
  "allergies": [
    {
      "_id": "607f1f77bcf86cd799439001",
      "name": "Peanuts",
      "description": "Tree nut, often causes severe reactions",
      "severity": "severe",
      "category": "common",
      "createdAt": "2024-01-01T00:00:00Z"
    },
    {
      "_id": "607f1f77bcf86cd799439002",
      "name": "Shellfish",
      "description": "Marine crustaceans and mollusks",
      "severity": "moderate",
      "category": "common"
    }
  ]
}
```

### Create Allergen
**POST** `/admin/allergens`

**Request Body:**
```json
{
  "name": "Tree Nuts",
  "description": "Almonds, walnuts, cashews, etc.",
  "severity": "moderate",
  "category": "common"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "allergen": {
    "_id": "607f1f77bcf86cd799439003",
    "name": "Tree Nuts",
    "description": "Almonds, walnuts, cashews, etc.",
    "severity": "moderate",
    "category": "common",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "msg": "Allergen already exists" or "Allergen name is required"
}
```

### Update Allergen
**PUT** `/admin/allergens/:id`

**URL Parameters:**
- `id` (string): Allergen ID

**Request Body:**
```json
{
  "name": "Tree Nuts Updated",
  "severity": "severe",
  "description": "Updated description"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "allergen": {
    "_id": "607f1f77bcf86cd799439003",
    "name": "Tree Nuts Updated",
    "severity": "severe",
    "description": "Updated description",
    "category": "common"
  }
}
```

### Delete Allergen
**DELETE** `/admin/allergens/:id`

**URL Parameters:**
- `id` (string): Allergen ID

**Success Response (200):**
```json
{
  "success": true,
  "msg": "Allergen deleted successfully"
}
```

---

## 📊 Statistics & Logs Endpoints

### Get Dashboard Stats
**GET** `/admin/stats`

**Success Response (200):**
```json
{
  "success": true,
  "stats": {
    "totalUsers": 156,
    "totalAdmins": 2,
    "activeUsers": 142,
    "totalAllergens": 18,
    "recentUsers": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "name": "John Doe",
        "email": "john@example.com",
        "createdAt": "2024-01-15T10:00:00Z"
      }
    ]
  }
}
```

### Get System Logs
**GET** `/admin/logs?page=1&limit=20`

**Query Parameters:**
- `page` (int, default=1): Page number
- `limit` (int, default=20): Logs per page

**Success Response (200):**
```json
{
  "success": true,
  "activities": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2024-01-15T08:00:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

---

## 🔄 Request/Response Examples

### Example 1: Creating an Allergen

**Frontend Code:**
```javascript
async function addAllergen() {
  const token = localStorage.getItem('token');
  
  const response = await fetch('http://localhost:5000/api/admin/allergens', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: 'Sesame',
      description: 'Sesame seeds and tahini',
      severity: 'moderate',
      category: 'uncommon'
    })
  });
  
  const data = await response.json();
  if (data.success) {
    console.log('Allergen created:', data.allergen);
  }
}
```

### Example 2: Searching Users

**Frontend Code:**
```javascript
async function searchUsers(searchTerm) {
  const token = localStorage.getItem('token');
  
  const url = new URL('http://localhost:5000/api/admin/users');
  url.searchParams.append('search', searchTerm);
  url.searchParams.append('page', 1);
  
  const response = await fetch(url.toString(), {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  const data = await response.json();
  return data.users;
}
```

### Example 3: Deactivating User

**Frontend Code:**
```javascript
async function deactivateUser(userId) {
  const token = localStorage.getItem('token');
  
  const response = await fetch(
    `http://localhost:5000/api/admin/users/${userId}/status`,
    {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  const data = await response.json();
  if (data.success) {
    console.log('User status updated:', data.user.isActive);
  }
}
```

---

## ⚠️ Error Responses

### Unauthorized (401)
```json
{
  "msg": "No token, authorization denied" or "Token is not valid"
}
```

### Forbidden (403)
```json
{
  "msg": "Admin access required"
}
```

### Not Found (404)
```json
{
  "success": false,
  "msg": "User not found" or "Allergen not found"
}
```

### Server Error (500)
```json
{
  "success": false,
  "msg": "Server error"
}
```

---

## 📡 Status Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created |
| 400 | Bad Request | Invalid input |
| 401 | Unauthorized | No/invalid token |
| 403 | Forbidden | Not admin |
| 404 | Not Found | Resource not found |
| 500 | Server Error | Server error |

---

## 🧪 Testing with cURL

### Test Admin Login
```bash
curl -X POST http://localhost:5000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

### Verify Token
```bash
curl -X GET http://localhost:5000/api/admin/verify \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get All Users
```bash
curl -X GET "http://localhost:5000/api/admin/users?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Create Allergen
```bash
curl -X POST http://localhost:5000/api/admin/allergens \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Fish",
    "description": "All types of fish",
    "severity": "moderate",
    "category": "common"
  }'
```

---

## 🛠️ Postman Collection

### Import These Routes into Postman

**Admin Login**
- Method: POST
- URL: `{{base_url}}/api/admin/login`
- Body: `raw JSON` with email and password

**Get Users**
- Method: GET
- URL: `{{base_url}}/api/admin/users?page=1&limit=10`
- Headers: `Authorization: Bearer {{token}}`

**Create Allergen**
- Method: POST
- URL: `{{base_url}}/api/admin/allergens`
- Headers: `Authorization: Bearer {{token}}`
- Body: `raw JSON` with allergen data

---

## 📝 Rate Limiting

Currently **no rate limiting** implemented. Future versions may include:
- Max 100 requests per minute per token
- Max 1000 requests per hour
- IP-based throttling

---

## 🔐 Token Expiration

- Tokens expire in **7 days**
- Admin must login again after expiration
- Token validated on each request
- Invalid tokens return 401 Unauthorized

---

## 📚 Data Types

### User Object
```typescript
{
  _id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  isActive: boolean;
  dietRestrictions?: string[];
  healthProfile?: string (ObjectId);
  createdAt: Date;
  updatedAt: Date;
}
```

### Allergen Object
```typescript
{
  _id: string;
  name: string;
  description?: string;
  severity: "mild" | "moderate" | "severe";
  category: "common" | "uncommon" | "rare";
  createdAt: Date;
  updatedAt: Date;
}
```

### Pagination Object
```typescript
{
  current: number;
  limit: number;
  total: number;
  pages: number;
}
```

---

**Version**: 1.0
**Last Updated**: 2024
