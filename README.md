# Python Task Manager API

A full-stack task management application built with **FastAPI, PostgreSQL, React, and TypeScript**. The project combines a RESTful API with a responsive frontend, user authentication, and individual task management.

## Overview

Python Task Manager is a portfolio project developed to practice and demonstrate full-stack software development, including API design, database modeling, authentication, frontend integration, automated testing, and containerization.

Users can create an account, authenticate, and manage their own tasks through an interactive dashboard.

## Features

### Authentication and user management
- User registration and login.
- JWT-based authentication.
- Secure password hashing with Argon2.
- Protected API endpoints.
- Individual task ownership and user data isolation.
- Current user endpoint.

### Task management
- Create, retrieve, update, and delete tasks.
- Task categories and descriptions.
- Priority levels: low, medium, and high.
- Completion status tracking.
- Creation and completion timestamps.
- Optional due dates.

### Search, filtering, and pagination
- Search tasks by title or description.
- Filter by priority.
- Filter by completion status.
- Filter by due date range.
- Backend pagination.

### Frontend
- Login and registration pages.
- Responsive task management dashboard.
- Task creation and editing forms.
- Task deletion.
- Dashboard statistics.
- Search, filters, and pagination.
- Protected dashboard access.

## Technologies

| Area | Technologies |
|---|---|
| Backend | Python 3.12, FastAPI |
| Database | PostgreSQL 17 |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Authentication | JWT, PyJWT |
| Password hashing | Argon2, pwdlib |
| Validation | Pydantic |
| Testing | Pytest, HTTPX |
| Frontend | React 19, TypeScript |
| Build tool | Vite |
| Routing | React Router |
| Icons | Lucide React |
| Containerization | Docker, Docker Compose |

## Project structure

```text
python-task-manager-api/
├── app/
│   ├── database.py
│   ├── dependencies.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   └── security.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard/
│   │   │   ├── auth/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Login.tsx
│   │   │   └── Register.tsx
│   │   ├── services/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── migrations/
│   └── versions/
│
├── tests/
│   ├── conftest.py
│   ├── test_auth.py
│   └── test_tasks.py
│
├── .env.example
├── .gitignore
├── alembic.ini
├── docker-compose.yml
├── Dockerfile
├── requirements.txt
└── README.md
```

## Getting started

### Prerequisites

Make sure you have the following installed:

- [Git](https://git-scm.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Node.js](https://nodejs.org/) (compatible with the Vite version used by the project)
- Python 3.12 (optional for running backend tests outside Docker)

### 1. Clone the repository

```bash
git clone https://github.com/eduardo-cgf/python-task-manager-api.git

cd python-task-manager-api
```

### 2. Configure environment variables

Create a `.env` file in the project root using the example:

```bash
cp .env.example .env
```

On Windows PowerShell, you can use:

```powershell
Copy-Item .env.example .env
```

Update the values in `.env`:

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_database_password
POSTGRES_DB=task_manager

JWT_SECRET_KEY=your_generated_secret_key
JWT_ALGORITHM=HS256
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=30

DATABASE_URL=postgresql+psycopg://postgres:your_database_password@localhost:5432/task_manager
TEST_DATABASE_URL=postgresql+psycopg://postgres:your_database_password@localhost:5432/task_manager_test
```

Generate a secure JWT secret key with Python:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

Use the generated value for `JWT_SECRET_KEY`.

**Important:** Never commit your `.env` file or expose your secret keys and database credentials.

### 3. Start the backend and database

Build and start the Docker services:

```bash
docker compose up --build -d
```

The application uses PostgreSQL 17 and Docker Compose to run the database and API.

### 4. Run database migrations

Apply the database migrations:

```bash
docker compose run --rm api alembic upgrade head
```

This creates the database schema using Alembic.

### 5. Access the backend

The API will be available at:

```text
http://localhost:8000
```

Interactive API documentation:

```text
http://localhost:8000/docs
```

Health check:

```text
http://localhost:8000/health
```

### 6. Configure and run the frontend

Open a new terminal:

```bash
cd frontend
```

Install the dependencies:

```bash
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_URL=http://localhost:8000
```

Start the development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

## API endpoints

All task endpoints require a valid JWT bearer token.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/users` | Register a new user |
| POST | `/login` | Authenticate a user |
| GET | `/users/me` | Retrieve the authenticated user |
| GET | `/tasks` | List tasks with filters and pagination |
| POST | `/tasks` | Create a task |
| GET | `/tasks/{task_id}` | Retrieve a task |
| PUT | `/tasks/{task_id}` | Update a task |
| DELETE | `/tasks/{task_id}` | Delete a task |
| GET | `/health` | Check API health |

### Authentication example

Register a user:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "your_password"
}
```

Log in:

```json
{
  "email": "john@example.com",
  "password": "your_password"
}
```

The login endpoint returns an access token:

```json
{
  "access_token": "your_jwt_token",
  "token_type": "bearer"
}
```

Include the token in protected requests:

```http
Authorization: Bearer your_jwt_token
```

### Task creation example

```json
{
  "title": "Study Python",
  "description": "Practice FastAPI and SQLAlchemy",
  "category": "Studies",
  "priority": "high",
  "due_date": "2026-12-20"
}
```

### Task filtering

The `GET /tasks` endpoint supports the following query parameters:

| Parameter | Description |
|---|---|
| `search` | Search by title or description |
| `priority` | Filter by task priority |
| `completed` | Filter by completion status |
| `due_date_from` | Minimum due date |
| `due_date_to` | Maximum due date |
| `skip` | Number of records to skip |
| `limit` | Maximum number of records to return |

Filters can be combined in a single request.

Example:

```http
GET /tasks?priority=high&completed=false&skip=0&limit=10
```

## Database migrations

Database schema changes are managed with Alembic.

Apply migrations:

```bash
docker compose run --rm api alembic upgrade head
```

Check the current migration revision:

```bash
docker compose run --rm api alembic current
```

## Running tests

The backend test suite uses Pytest and HTTPX.

Configure a separate test database using `TEST_DATABASE_URL` in the root `.env` file. Make sure the test database exists and is accessible before running the tests.

Install the Python dependencies if running tests locally:

```bash
pip install -r requirements.txt
```

Run the tests:

```bash
python -m pytest -v
```

The tests cover:

- Task CRUD operations.
- Input validation and error handling.
- User registration and duplicate email handling.
- Successful and unsuccessful authentication.
- Protected endpoints.
- User-specific task access and isolation.

## Frontend quality checks

From the `frontend` directory, run:

```bash
npm run lint
```

Build the production frontend:

```bash
npm run build
```

## Security considerations

- Passwords are hashed using Argon2.
- Authentication uses signed JWT access tokens.
- Protected endpoints require bearer authentication.
- Task queries are scoped to the authenticated user.
- Environment variables are used for sensitive configuration.
- The frontend stores the access token in session storage.

This project is intended as a learning and portfolio application. Before production deployment, additional security hardening and environment-specific configuration should be reviewed.

## Future improvements

Potential improvements include:

- Automated frontend tests.
- Production deployment.
- More comprehensive integration testing.
- Enhanced authentication and session management.
- CI/CD automation.

## Author

**Eduardo Filho**

Computer Engineering student interested in software development, backend engineering, and full-stack applications.

- GitHub: [@eduardo-cgf](https://github.com/eduardo-cgf)
- Project repository: [Python Task Manager API](https://github.com/eduardo-cgf/python-task-manager-api)
---

*Built as a portfolio project to explore backend engineering, frontend integration, database management, and software development practices.*
