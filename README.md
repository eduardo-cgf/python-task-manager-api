# Python Task Manager

A full-stack task management application built with **FastAPI, PostgreSQL, React, and TypeScript**.

Python Task Manager combines a RESTful API with a responsive web interface, JWT authentication, user-specific task management, automated tests, and Docker-based development.

## Preview

### User registration

![User registration](docs/screenshots/creating_user.png)

### Login

![Login page](docs/screenshots/login_user.png)

### Task dashboard

![Task dashboard](docs/screenshots/task_view.png)

### Task creation

![Task creation form](docs/screenshots/task_creation.png)

### Search and filters

![Task search and filters](docs/screenshots/task_filters.png)

## Features

### Authentication and security

- User registration and login.
- JWT-based authentication.
- Password hashing with Argon2.
- Protected API endpoints.
- User-specific task ownership and data isolation.
- Current authenticated user endpoint.
- Environment-based application configuration.

### Task management

- Create, retrieve, update, and delete tasks.
- Task descriptions and categories.
- Three priority levels: low, medium, and high.
- Completion status tracking.
- Creation and completion timestamps.
- Optional due dates.
- Automatic completion timestamp updates.

### Search, filtering, and pagination

- Search tasks by title or description.
- Filter by priority.
- Filter by completion status.
- Filter by due date range.
- Combine multiple filters in a single request.
- Backend pagination with configurable limits.

### Input validation

- Task titles are trimmed and validated.
- Description and category length limits.
- User name and email validation.
- Password length requirements.
- Priority restricted to supported values.
- Query parameter validation.
- Consistent handling of invalid requests.

### Frontend

- Login and registration pages.
- Responsive task management dashboard.
- Task creation and editing.
- Task deletion.
- Dashboard statistics.
- Search and filtering interface.
- Pagination.
- Protected dashboard access.
- API integration through a configurable base URL.

## Technology stack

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
| CI | GitHub Actions |

## Project structure

```text
python-task-manager-api/
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── app/
│   ├── config.py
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
├── docs/
│   └── screenshots/
│       ├── creating_user.png
│       ├── login_user.png
│       ├── task_creation.png
│       ├── task_filters.png
│       └── task_view.png
│
├── migrations/
│   └── versions/
│
├── tests/
│   ├── conftest.py
│   ├── test_auth.py
│   ├── test_tasks.py
│   ├── test_task_workflow.py
│   └── test_validation.py
│
├── .dockerignore
├── .env.example
├── .env.production.example
├── .gitignore
├── alembic.ini
├── docker-compose.yml
├── docker-compose.prod.yml
├── Dockerfile
├── requirements.txt
└── README.md
```

## Getting started

### Prerequisites

Make sure you have the following installed:

- [Git](https://git-scm.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Node.js](https://nodejs.org/) (Node.js 22 recommended)
- Python 3.12 (for running backend tests locally)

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

On Windows PowerShell:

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

**Important:** Never commit your `.env` file or expose secret keys and database credentials.

### 3. Start the backend and database

Build and start the Docker services:

```bash
docker compose up --build -d
```

The application uses Docker Compose to run the FastAPI backend and PostgreSQL database.

### 4. Run database migrations

Apply the database migrations:

```bash
docker compose run --rm api alembic upgrade head
```

Alembic manages database schema changes and applies the migrations in order.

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

## API documentation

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

### Authentication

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
| `priority` | Filter by priority (`low`, `medium`, `high`) |
| `completed` | Filter by completion status |
| `due_date_from` | Minimum due date |
| `due_date_to` | Maximum due date |
| `skip` | Number of records to skip |
| `limit` | Maximum number of records to return (up to 100) |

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

Configure a separate test database using `TEST_DATABASE_URL` in the root `.env` file. The test configuration includes a safety check to ensure destructive test database operations target the dedicated `task_manager_test` database.

Install the Python dependencies if running tests locally:

```bash
pip install -r requirements.txt
```

Run the tests:

```bash
python -m pytest -v
```

The test suite covers:

- User registration and duplicate email handling.
- Successful and unsuccessful authentication.
- Protected endpoints.
- Task CRUD operations.
- Task workflow behavior.
- User-specific task access and isolation.
- Input validation and error handling.
- Invalid query parameters.

### Frontend quality checks

From the `frontend` directory, run:

```bash
npm run lint
```

Build the production frontend:

```bash
npm run build
```

## Continuous integration

GitHub Actions automates backend and frontend quality checks.

The workflow runs on:

- Pushes to `main` and `refactor`.
- Pull requests targeting `main`.
- Manual workflow dispatch.

The pipeline includes two jobs:

**Backend Tests**
- Sets up Python 3.12.
- Starts a PostgreSQL 17 service.
- Installs Python dependencies.
- Runs the Pytest suite.

**Frontend Checks**
- Sets up Node.js 22.
- Installs dependencies with `npm ci`.
- Runs ESLint.
- Builds the frontend with Vite and TypeScript.

Workflow configuration: `.github/workflows/ci.yml`.

## Security considerations

- Passwords are hashed using Argon2.
- Authentication uses signed JWT access tokens.
- Protected endpoints require bearer authentication.
- Task queries are scoped to the authenticated user.
- Database and authentication settings are environment-based.
- The Docker image runs the application as a non-root user.
- The frontend stores the access token in session storage.

This project is intended as a learning and portfolio application. A production deployment should include additional security reviews and environment-specific configuration.

## Production configuration

The repository includes a separate production-oriented Docker Compose configuration:

- `docker-compose.prod.yml`
- `.env.production.example`
- `frontend/.env.production.example`

The production Compose configuration runs database migrations before starting the API and includes an API health check.

Actual deployment still requires configuring a hosting provider, an external PostgreSQL database, environment variables, and the frontend/API domains.

## Author

**Eduardo Filho**

Computer Engineering student at the Federal University of Goiás (UFG), Brazil.

Interested in software development, backend engineering, and full-stack applications.

- GitHub: [@eduardo-cgf](https://github.com/eduardo-cgf)
- Project repository: [Python Task Manager](https://github.com/eduardo-cgf/python-task-manager-api)

---

*Built as a portfolio project to explore backend engineering, frontend development, database management, testing, and software engineering practices.*
