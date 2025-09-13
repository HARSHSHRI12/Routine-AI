# Time Table & Task Management System

A complete MERN stack application for managing tasks and schedules with natural language input and automated email reminders.

## 🚀 Features

- **Secure Authentication**: JWT-based auth with bcrypt password hashing
- **Natural Language Task Creation**: Parse tasks from natural language input
- **Task Management**: Complete, postpone, and track task status
- **Email Reminders**: Automated reminders 20 minutes before task start
- **Responsive Design**: Works seamlessly on mobile and desktop
- **Real-time Updates**: Context API for state management

## 🛠 Tech Stack

- **Frontend**: React.js, Context API, TailwindCSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT + bcrypt
- **Email Service**: Nodemailer
- **Scheduling**: node-cron

## 📁 Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── context/        # Context API
│   │   ├── pages/          # Main pages
│   │   └── utils/          # Utility functions
├── server/                 # Express backend
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── controllers/        # Route controllers
│   └── utils/              # Backend utilities
└── README.md
```

## ⚡ Quick Start

1. **Clone and Install Dependencies**
   ```bash
   npm run install-deps
   ```

2. **Environment Setup**
   
   Create `server/.env`:
   ```
   JWT_SECRET=your_super_secret_jwt_key_here
   MONGO_URI=mongodb://localhost:27017/timetable_db
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_EMAIL=your_email@gmail.com
   SMTP_PASS=your_app_password
   CLIENT_URL=http://localhost:5173
   ```

3. **Start Development**
   ```bash
   npm run dev
   ```

4. **Access Application**
   - Frontend: http://localhost:5173
   - Backend: http://localhost:5000

## 📱 Usage

### Natural Language Task Input
Enter tasks in natural language:
- "2-3 DSA padhna hai and 3-4 react and 5-6 interview questions"
- "9-10 meeting with team and 11-12 coding practice"

### Task Management
- ✅ Mark tasks as complete
- ⏳ Postpone tasks to later
- 📧 Receive email reminders

## 🔧 Configuration

### MongoDB Setup
- Install MongoDB locally or use MongoDB Atlas
- Update MONGO_URI in .env file

### Email Setup (Gmail)
1. Enable 2FA on Gmail
2. Generate App Password
3. Use App Password as SMTP_PASS

## 🚀 Production Deployment

1. Build the client:
   ```bash
   cd client && npm run build
   ```

2. Set production environment variables
3. Deploy to your preferred hosting platform

## 📝 API Endpoints

### Authentication
- POST `/api/auth/signup` - User registration
- POST `/api/auth/login` - User login

### Tasks
- GET `/api/tasks` - Get all user tasks
- POST `/api/tasks/create` - Create tasks from natural language
- PUT `/api/tasks/:id/complete` - Mark task complete
- PUT `/api/tasks/:id/postpone` - Postpone task

### User
- GET `/api/user/profile` - Get user profile
- PUT `/api/user/profile` - Update profile

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

imp for jwt_secreat key gen cmd

-> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"