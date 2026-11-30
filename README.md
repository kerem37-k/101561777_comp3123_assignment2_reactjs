# COMP3123 Assignment 2 - Employee Management System

## Student Information

- Name: Kerem Bas
- Student ID: 101561777
- Course: COMP3123 - Full Stack Development
- College: George Brown College

## Project Overview

For this assignment, I developed a full-stack Employee Management System using React, Node.js, Express, and MongoDB.

My application allows users to register, log in, and manage their own employee records. I also added employee search, profile picture upload, and JWT authentication.

## Technologies Used

- Frontend: ReactJS, Vite, Bootstrap, Axios, React Router
- Backend: Node.js, Express.js, Mongoose
- Database: MongoDB
- Authentication: JWT and bcryptjs
- File Upload: Multer
- Deployment: Docker and Docker Compose
- Testing: Postman

## Main Features

- User registration, login, and logout
- Add, view, update, and delete employees
- Search employees by department and position
- Profile picture upload and preview
- JPEG, PNG, and WebP support with a 2 MB limit
- Protected routes and persistent login sessions
- Input validation and error messages
- Responsive user interface
- Custom 404 page

## Environment Setup

Create a `.env` file inside the backend folder:

```env
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/comp3123_assignment2
JWT_SECRET=your_secure_secret
CORS_ORIGIN=http://localhost:3000
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://127.0.0.1:5001/api/v1
```

Create a `.env` file in the root folder:

```env
MONGO_EXPRESS_PASSWORD=your_password
```

I excluded the actual `.env` files from GitHub for security reasons.

## Running with Docker

I used Docker Compose to run four services: frontend, backend, MongoDB, and Mongo Express.

To start the application, open Docker Desktop and run the following commands from the project root:

```bash
docker compose up --build -d
docker compose ps
```

### Application URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend Health | http://127.0.0.1:5001/health |
| Mongo Express | http://localhost:8082 |
| MongoDB | mongo:27017 (internal) |

Mongo Express username is `admin`. The password is set in the root `.env` file.

Docker Compose automatically uses the internal MongoDB connection. A new database requires a new user account.

To stop the application:

```bash
docker compose down
```

I used Docker volumes to keep database records and uploaded pictures.

## Running Without Docker

Start a local MongoDB instance and update the backend connection string if needed.

Run the backend:

```bash
cd backend
npm install
npm start
```

Open another terminal from the project root and run the frontend:

```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/v1/user/signup | Register user |
| POST | /api/v1/user/login | Login user |
| GET | /api/v1/emp/employees | List employees |
| POST | /api/v1/emp/employees | Add employee |
| GET | /api/v1/emp/employees/:eid | View employee |
| PUT | /api/v1/emp/employees/:eid | Update employee |
| DELETE | /api/v1/emp/employees?eid=ID | Delete employee |
| GET | /api/v1/emp/employees/search | Search employees |
| GET | /health | Check server status |

All employee endpoints require a valid JWT Bearer token.

### Search Examples

```text
/api/v1/emp/employees/search?department=engineering
/api/v1/emp/employees/search?position=developer
```

For profile picture uploads, I used multipart/form-data with the field name `profile_picture`.

## Frontend Routes

- /login
- /signup
- /employees
- /employees/add
- /employees/:id
- /employees/:id/edit

## Security

I used JWT authentication, password hashing, ownership-based authorization, input validation, Helmet, CORS, and rate limiting.

Each user can only access and manage their own employee records.

## Testing

I tested my backend using Postman and my frontend using the browser.

| Test | Status Code | Result |
|---|---|---|
| Signup | 201 | Pass |
| Login | 200 | Pass |
| Create Employee | 201 | Pass |
| List and View Employees | 200 | Pass |
| Update Employee | 200 | Pass |
| Delete Employee | 204 | Pass |
| Employee Search | 200 | Pass |
| Profile Picture Upload | 200 | Pass |
| Invalid File Type and Size | 400 | Pass |
| Invalid Employee Data | 400 | Pass |
| Missing or Invalid Token | 401 | Pass |
| Invalid Login | 401 | Pass |
| Unauthorized Employee Access | 404 | Pass |
| Rate Limiting | 429 | Pass |

### Two-User Testing

I created two different user accounts to test employee ownership.

User A could access John Smith, and User B could access Sarah Wilson. I also tested unauthorized access between these accounts.

### Docker Testing

I successfully started all four Docker containers. I created an employee with a profile picture through the frontend and verified the record in Mongo Express.