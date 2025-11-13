# EduMaster - Educational Platform

## Quick Start

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Install Frontend Dependencies
```bash
cd frontend
npm install
```

### 3. Start MongoDB
Make sure MongoDB is running on localhost:27017

### 4. Start Backend Server
```bash
cd backend
npm run dev
```

### 5. Start Frontend (in new terminal)
```bash
cd frontend
npm start
```

### 6. Create Admin User
Run this in MongoDB shell:
```javascript
use edumaster
db.users.insertOne({
  name: "Admin",
  email: "admin@edumaster.com",
  password: "$2a$10$rJ5Z.vGZ9Z8hZ9Z8Z9Z8ZOZqZqZqZqZqZqZqZqZqZqZqZqZqZqZqZ",
  role: "admin",
  isActive: true,
  createdAt: new Date()
})
```

Or use bcryptjs to hash "admin123" and insert manually.

## Access

- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## Default Login
- Student: Register via /register
- Admin: Create manually in MongoDB

Enjoy! 🎓
