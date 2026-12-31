# Library Management System Backend API

A RESTful backend API built with **Node.js**, **Express.js**, and **MongoDB** for managing a library's book collection, member onboarding, email verification, role-based access control, and book borrowing/returning transactions.

## Features

- **Authentication & Onboarding:** User registration, 6-digit email verification via Brevo, and JWT-based login.
- **Role-Based Access Control (RBAC):** Three distinct roles (`user`, `librarian`, `admin`) enforced via custom authentication and authorization middlewares.
- **Book Management:** Full CRUD operations for books, inventory tracking (`totalCopies` and `availableCopies`), and cover image uploads via **Multer** and **Cloudinary**.
- **Borrowing & Returns:** Automated due date calculation (14 days), automatic overdue detection, duplicate-borrow checks, and real-time copy count updates.
- **Member Management:** Personal profile viewing/updating for members, plus account suspension/activation and role assignment for administrators.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB & Mongoose
- **Authentication:** JSON Web Tokens (JWT) & bcrypt
- **File Uploads:** Multer & Cloudinary
- **Email Service:** Brevo REST API

## Project Setup

### 1. Clone the repository
```bash
git clone <your-repository-url>
cd Library-Management_System_API
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Create a `.env` file in the root directory and add the following variables:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key

BREVO_API_KEY=your_brevo_api_key
SENDER_EMAIL=your_verified_sender_email
SENDER_NAME=Library System

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

### 4. Start the server
```bash
npm start
```

## API Endpoints

### Authentication & Users

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/user/register` | Register a new member and send verification OTP | Public |
| `POST` | `/api/user/verify` | Verify email using the 6-digit OTP | Public |
| `POST` | `/api/user/login` | Authenticate user and return a JWT token | Public |
| `GET` | `/api/users/profile` | Retrieve logged-in user's profile | Authenticated |
| `PATCH` | `/api/users/profile` | Update logged-in user's profile | Authenticated |
| `GET` | `/api/users` | Get all registered users | Admin |
| `GET` | `/api/users/:id` | Get a single user by ID | Admin |
| `PATCH` | `/api/users/:id/status` | Activate or suspend a member (`active` / `suspended`) | Admin |
| `PATCH` | `/api/users/:id/role` | Update a user's role (`user` / `librarian` / `admin`) | Admin |

### Books

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/books` | Get all books (supports `?search=` and `?category=`) | Public |
| `GET` | `/api/books/:id` | Get a single book by ID | Public |
| `POST` | `/api/books` | Add a new book with optional `coverImage` upload | Librarian / Admin |
| `PATCH` | `/api/books/:id` | Update book details or cover image | Librarian / Admin |
| `DELETE` | `/api/books/:id` | Delete a book (blocked if copies are currently borrowed) | Librarian / Admin |

### Borrowings

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/borrowings` | Borrow an available book (`bookId`) | Authenticated |
| `GET` | `/api/borrowings/my` | View logged-in user's borrowing history | Authenticated |
| `PATCH` | `/api/borrowings/:id/return` | Return a borrowed book and restore available copies | Authenticated |
| `GET` | `/api/borrowings` | View all library borrowing transactions | Librarian / Admin |
| `GET` | `/api/borrowings/overdue` | View all overdue borrowing records | Librarian / Admin |
