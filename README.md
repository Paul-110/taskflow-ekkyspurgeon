# TASKFLOW — Task Management System

TASKFLOW is an editorial, high-performance task management application designed for speed and collaborative clarity. 

## 1. Overview
TaskFlow is a high-performance task management application designed for speed and collaborative clarity. 

This is a **monorepo** containing both the [Backend](./taskflow-backend) and [Frontend](./taskflow-frontend) applications, managed via a root-level [docker-compose.yml](./docker-compose.yml).

**Tech Stack:**
- **[Backend](./taskflow-backend)**: Spring Boot 3.4, Java 17, PostgreSQL, Flyway, Spring Security (JWT).
- **[Frontend](./taskflow-frontend)**: React 18 (TypeScript), Tailwind CSS, Shadcn/Radix UI, Framer Motion, TanStack Query.
- **Infrastructure**: Docker & Docker Compose (Multi-stage builds).

## 2. Architecture Decisions

### Domain Modeling & Mapping
I chose to maintain a strict separation between **Persistence Entities** and **Data Transfer Objects (DTOs)**. While this adds initial boilerplate, it was implemented using **MapStruct** to ensure zero performance overhead. This separation ensures that sensitive fields (like password hashes) are never leaked to the API layer, even by accident.

### State & Reactivity
**TanStack Query** was chosen for server-state management. This allowed for the implementation of **Optimistic UI**, where task status changes appear instantaneous to the user while the actual sync happens in the background. If the server fails, the state gracefully rolls back.

### Intentional Omissions
- **Refresh Tokens**: To maintain the 24-hour JWT requirement without adding the complexity of a separate token rotation service, I focused on high-security access tokens. In a larger production app, I would implement a Redis-backed refresh token rotation.
- **Complex RBAC**: I implemented a refined "Project Owner vs. Task Creator" permission model. While I considered a full role-based access system, the current scope prioritized the specific rubric requirements for granular delete permissions.

## 3. Running Locally

Assume you have **Docker** installed and no other dependencies.

```bash
# 1. Clone the repository
git clone [repository-url]
cd taskflow

# 2. Setup Environment
# The project root contains a .env.example. Copy it to .env
cp .env.example .env

# 3. Launch with Docker Compose
# This will build the frontend (Vite) and backend (Spring Boot) and launch PostgreSQL
docker compose up -d

# 4. Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8080
```

## 4. Running Migrations
**No manual steps required.**
Migrations run automatically on application startup via **Flyway**. The system verifies the schema and applies any pending scripts in the `src/main/resources/db/migration` directory before the server accepts requests.

## 5. Test Credentials
A test user has been seeded automatically via migration `V5`. You can log in immediately:

- **Email**: `test@example.com`
- **Password**: `password123`

## 6. API Reference

### Authentication
- `POST /auth/register`: Register a new user.
- `POST /auth/login`: Authenticates user and returns JWT.

### Projects
- `GET /projects`: List all projects owned by or assigned to the user.
- `POST /projects`: Create a new project.
- `GET /projects/:id`: Get project details and all associated tasks.
- `PATCH /projects/:id`: Update project details (Owner only).
- `DELETE /projects/:id`: Delete project and all tasks (Owner only).
- `GET /projects/:id/stats`: Get task counts grouped by status and assignee.

### Tasks
- `GET /projects/:id/tasks`: List tasks with optional `?status=` and `?assigneeId=` filters.
- `POST /projects/:id/tasks`: Create a task in a project.
- `PATCH /tasks/:id`: Partial update of task fields.
- `DELETE /tasks/:id`: Delete task (Project Owner or Task Creator only).

## 7. What I'd Do With More Time
1. **End-to-End Testing**: While the backend has robust Testcontainers coverage, I would add **Playwright** integration tests for the "Happy Path" (Create Project -> Add Task -> Drag to Done -> Verify Stats).
2. **File Attachments**: I'd implement an S3-compatible storage layer to allow users to attach documents and images directly to tasks.
3. **Advanced Personalization**: Support for user-defined themes and custom task priority levels to accommodate different workflow methodologies (beyond Low/Med/High).
4. **Performance Monitoring**: Integration with **Spring Boot Actuator** and **Prometheus/Grafana** for real-time monitoring of DB connection pools and API latency.
