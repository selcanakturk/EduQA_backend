# 💬 EduQA Campus Backend

> A secure, modular RESTful API for a modern educational question-and-answer community.

EduQA Campus Backend powers the EduQA Campus platform with authentication, user profiles, questions, answers, comments, reactions, bookmarks, notifications, and file uploads. Built with Express.js and MongoDB, the API follows RESTful conventions and uses JWT-based authentication and authorization.

## ✨ Features

- 🔐 Secure JWT authentication and protected routes
- 👤 User registration, login, and profile management
- ❓ Create, edit, browse, and delete questions
- 💡 Post and manage answers
- ❤️ Like and unlike questions and answers
- 💬 Comment on community content
- 🔖 Save questions with bookmarks
- 🔔 Manage user notifications
- 📁 Upload files and profile images with Multer
- 🛡️ Authentication, authorization, and rate-limiting middleware
- ✅ Request validation and centralized error handling
- 🗄️ Persistent MongoDB storage through Mongoose
- 🧩 Maintainable, modular Express.js architecture

## 🛠️ Tech Stack

| Category | Technologies |
| --- | --- |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB, Mongoose |
| **Authentication & Security** | JSON Web Token (JWT), bcryptjs, CORS, Express Rate Limit |
| **File Handling** | Multer |
| **Validation** | Express Validator |
| **Utilities** | dotenv, Nodemailer, Slugify, express-async-handler |
| **Development** | Nodemon |

## 🏗️ Architecture

The backend follows a modular Express.js architecture. Routes define the public API surface, middleware handles cross-cutting concerns, controllers coordinate application logic, and Mongoose models provide the data-access layer.

```text
Client Application
       │
       ▼
Express REST API
       │
       ▼
Routes & Middleware
       │
       ▼
Controllers
       │
       ▼
Services / Business Logic
       │
       ▼
Mongoose Models
       │
       ▼
MongoDB
```

This separation keeps features isolated, makes the codebase easier to navigate, and supports future testing and scaling.

## 📂 Project Structure

```text
eduqa-campus-backend/
├── config/
│   └── env/                  # Environment configuration
├── controllers/              # Request handlers and application logic
├── dummy/                    # Development seed data
├── helpers/
│   ├── authorization/        # Token utilities
│   ├── database/             # MongoDB connection
│   ├── error/                # Custom errors
│   ├── input/                # Input helpers
│   └── libraries/            # Shared integrations
├── middlewares/
│   ├── authorization/        # Authentication and authorization
│   ├── database/             # Database error helpers
│   ├── errors/               # Central error handler
│   ├── libraries/            # Upload middleware
│   ├── query/                # Query filtering and pagination
│   └── security/             # API rate limiting
├── models/                   # Mongoose data models
├── public/                   # Publicly served assets
├── routers/                  # REST API route definitions
├── uploads/                  # Uploaded files
├── dummy-generator.js        # Seed data utility
├── server.js                 # Application entry point
├── package.json
└── README.md
```

## 🚀 Installation

### Prerequisites

- Node.js 18 or later
- npm
- A local or hosted MongoDB instance

```bash
git clone https://github.com/selcanakturk/eduqa-campus-backend.git
cd eduqa-campus-backend
npm install
```

Create `config/env/config.env` and add the required environment variables:

```env
PORT=5002
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:3000

MONGO_URI=your_mongodb_connection_string
JWT_SECRET_KEY=your_secure_jwt_secret
JWT_EXPIRE=1h
JWT_COOKIE=3600

RESET_PASSWORD_EXPIRE=3600000
SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
```

Start the development server:

```bash
npm run dev
```

The API is available at `http://localhost:5002/api` by default.

## 🔌 API Modules

| Module | Responsibility |
| --- | --- |
| **Authentication** | Registration, login, logout, password recovery, and token management |
| **Users** | Profiles, account updates, and user discovery |
| **Questions** | Question creation, retrieval, editing, deletion, and search |
| **Answers** | Answer creation, editing, deletion, and moderation |
| **Likes** | Like and unlike interactions for questions and answers |
| **Comments** | Discussion and feedback on community content |
| **Uploads** | File and profile-image upload handling |
| **Bookmarks** | Saved-question management |
| **Notifications** | User notification retrieval and management |
| **Admin** | Administrative user and content operations |

## 📜 Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API in development mode with Nodemon |
| `npm start` | Start the API in production mode |
| `npm run import` | Import development seed data |
| `npm run delete` | Remove development seed data |

## 📈 Future Improvements

- 📘 Interactive Swagger / OpenAPI documentation
- 🐳 Docker and Docker Compose support
- 🧪 Automated unit and integration testing
- ⚙️ Continuous integration and deployment pipeline
- 🐘 Optional PostgreSQL persistence layer
- ⚡ Redis caching for frequently accessed data
- 🚦 Extended endpoint-specific rate limiting
- ✉️ Complete email verification workflow

## 👨‍💻 Author

**Selcan Aktürk**  
Software Engineer

[![GitHub](https://img.shields.io/badge/GitHub-selcanakturk-181717?style=flat-square&logo=github)](https://github.com/selcanakturk)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Selcan%20Aktürk-0A66C2?style=flat-square&logo=linkedin)](https://linkedin.com/in/selcan-akt%C3%BCrk)

---

If you find this project useful, consider giving it a ⭐.
