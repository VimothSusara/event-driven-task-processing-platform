# Event-Driven Task Processing Platform

A scalable microservices-based task processing platform built with event-driven architecture using NestJS, Kafka, PostgreSQL, and Prisma ORM.

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Services](#services)
- [Features](#features)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Event System](#event-system)
- [Database Schema](#database-schema)
- [Development](#development)
- [Testing](#testing)
- [Deployment](#deployment)
- [Roadmap](#roadmap)

## 🎯 Overview

This platform demonstrates a modern event-driven microservices architecture for asynchronous task processing. It allows users to create tasks that are processed asynchronously through a message queue system, with real-time status updates propagated back through events.

The system is designed to be scalable, resilient, and maintainable, following best practices for distributed systems.

## 🏗️ Architecture

The platform follows a microservices architecture with event-driven communication:

```
┌─────────────┐
│   Client    │  (Future)
│ Application │
└──────┬──────┘
       │ HTTP
       ▼
┌─────────────────────────────────────────────┐
│           API Service (Gateway)             │
│  - REST API                                 │
│  - Authentication & Authorization           │
│  - Task Management                          │
│  - Swagger Documentation                    │
└──────┬──────────────────────┬───────────────┘
       │                      │
       │ PostgreSQL           │ Kafka Events
       │                      │
       ▼                      ▼
┌──────────┐        ┌─────────────────┐
│ Database │        │      Kafka      │
│(Postgres)│        │   Message Bus   │
└──────────┘        └────────┬────────┘
                             │
          ┌──────────────────┼──────────────────┐
          │                  │                  │
          ▼                  ▼                  ▼
┌──────────────────┐  ┌──────────────┐  ┌───────────────┐
│Processing Service│  │ Notification │  │ Future        │
│- Task Processing │  │   Service    │  │ Services      │
│- Event Emission  │  │  (Scaffold)  │  │               │
└──────────────────┘  └──────────────┘  └───────────────┘
```

### Communication Flow

1. **Client → API Service**: HTTP/REST requests for task creation and management
2. **API Service → Kafka**: Emit `task.created` events
3. **Kafka → Processing Service**: Consume `task.created` events
4. **Processing Service → Kafka**: Emit `task.processing`, `task.completed`, or `task.failed` events
5. **Kafka → API Service**: Consume status update events and update database

## 🛠️ Tech Stack

### Backend Services

- **Framework**: NestJS 11.x (Node.js/TypeScript)
- **Message Broker**: Apache Kafka 3.x (KRaft mode)
- **Database**: PostgreSQL 16
- **ORM**: Prisma 7.x
- **Authentication**: JWT with Passport.js
- **API Documentation**: Swagger/OpenAPI
- **Validation**: class-validator & class-transformer

### DevOps & Tools

- **Containerization**: Docker & Docker Compose
- **Process Manager**: PM2 (for production)
- **Testing**: Jest
- **Code Quality**: ESLint, Prettier
- **Kafka UI**: Provectus Kafka UI

## 📁 Project Structure

```
event-driven-task-processing-platform/
├── client/                          # Future: Client application
├── server/
│   ├── docker-compose.dev.yml       # Development infrastructure
│   ├── docker-compose.stage.yml     # Staging infrastructure
│   │
│   ├── api-service/                 # Main API Gateway Service
│   │   ├── prisma/
│   │   │   ├── schema.prisma        # Database schema
│   │   │   └── migrations/          # Database migrations
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── auth/           # Authentication module
│   │   │   │   │   ├── strategies/  # JWT & Refresh strategies
│   │   │   │   │   ├── guards/      # Auth guards
│   │   │   │   │   └── decorators/  # Custom decorators
│   │   │   │   ├── tasks/          # Task management module
│   │   │   │   │   ├── tasks.controller.ts
│   │   │   │   │   ├── tasks.service.ts
│   │   │   │   │   └── tasks.events.controller.ts
│   │   │   │   └── kafka/          # Kafka module
│   │   │   ├── prisma/             # Prisma service
│   │   │   ├── dtos/               # Data Transfer Objects
│   │   │   ├── types/              # TypeScript types & interfaces
│   │   │   ├── selects/            # Prisma select objects
│   │   │   ├── generated/          # Prisma generated client
│   │   │   └── main.ts             # Application entry point
│   │   ├── Dockerfile              # Multi-stage Docker build
│   │   └── package.json
│   │
│   ├── processing-service/          # Async Task Processing Service
│   │   ├── src/
│   │   │   ├── consumers/          # Kafka consumers
│   │   │   │   └── task.consumer.ts
│   │   │   ├── processors/         # Task processors
│   │   │   │   └── task.processor.ts
│   │   │   ├── controllers/        # Event controllers
│   │   │   ├── kafka/              # Kafka module
│   │   │   ├── constants/          # Kafka topics & constants
│   │   │   ├── types/              # Event types
│   │   │   └── main.ts
│   │   └── package.json
│   │
│   └── notification-service/        # Notification Service (Scaffold)
│       └── src/
│           └── main.ts
│
└── README.md                        # This file
```

## 🚀 Services

### 1. API Service (Port: 35001)

**Main REST API Gateway**

- User authentication and authorization (JWT-based)
- Task CRUD operations
- Event producer for task creation
- Event consumer for task status updates
- Swagger API documentation at `/api`
- Database management with Prisma

**Key Features:**

- JWT access token + HTTP-only refresh token cookie
- Role-based access control (USER, ADMIN, SUPER_ADMIN)
- Global validation pipes
- Comprehensive error handling
- API documentation with Swagger

### 2. Processing Service

**Asynchronous Task Processor**

- Consumes `task.created` events from Kafka
- Simulates task processing (currently 2-second delay)
- Emits status events: `task.processing`, `task.completed`, `task.failed`
- Runs as a pure microservice (no HTTP server)

**Processing Flow:**

1. Receives `task.created` event
2. Emits `task.processing` event
3. Processes the task
4. Emits `task.completed` or `task.failed` event

### 3. Notification Service (Scaffold)

**Future: Notification Handling**

- Email notifications
- Push notifications
- Webhook integrations
- Event-driven notification dispatch

## ✨ Features

### Current Features

- ✅ User registration and authentication
- ✅ JWT-based authorization with refresh tokens
- ✅ Secure password hashing with bcrypt
- ✅ Task creation, retrieval, update, and soft deletion
- ✅ Event-driven task processing
- ✅ Real-time task status updates via Kafka
- ✅ Role-based access control
- ✅ Comprehensive API documentation (Swagger)
- ✅ Database migrations with Prisma
- ✅ Docker Compose setup for development and staging
- ✅ Kafka UI for message monitoring
- ✅ Global validation and error handling

### Planned Features

- 🔄 Notification service implementation
- 🔄 Enhanced task processing with retries
- 🔄 Task scheduling
- 🔄 WebSocket support for real-time updates
- 🔄 Client application
- 🔄 Rate limiting
- 🔄 API versioning
- 🔄 Comprehensive test coverage
- 🔄 Monitoring and observability (Prometheus, Grafana)
- 🔄 CI/CD pipeline

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v20.x or higher
- **npm**: v10.x or higher
- **Docker**: v24.x or higher
- **Docker Compose**: v2.x or higher

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd event-driven-task-processing-platform
   ```

2. **Install dependencies for all services**

   ```bash
   # API Service
   cd server/api-service
   npm install

   # Processing Service
   cd ../processing-service
   npm install

   # Notification Service
   cd ../notification-service
   npm install
   ```

3. **Set up environment variables**

   Create `.env.development` files in each service directory:

   **server/api-service/.env.development**:

   ```env
   NODE_ENV=development
   PORT=35001

   # Database
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/tasks_db?schema=public"

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   JWT_EXPIRY=15m
   JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
   REFRESH_TOKEN_EXPIRY=7d

   # Kafka
   KAFKA_BROKER=localhost:29092

   # Client
   CLIENT_URL=http://localhost:36001
   ```

   **server/processing-service/.env.development**:

   ```env
   NODE_ENV=development

   # Kafka
   KAFKA_BROKER=localhost:29092
   ```

   **server/notification-service/.env.development**:

   ```env
   NODE_ENV=development
   ```

   > **Note**: For production, use strong secrets and secure configurations!

4. **Start infrastructure services**

   ```bash
   cd server
   docker-compose -f docker-compose.dev.yml up -d
   ```

   This starts:
   - PostgreSQL (port 5432)
   - Kafka (ports 9092, 29092, 9093)
   - Kafka UI (port 8090)

5. **Run database migrations**
   ```bash
   cd api-service
   npm run prisma:migrate:dev
   ```

## 🔧 Environment Configuration

Each service supports environment-specific configuration files:

- `.env.development` - Development environment
- `.env.production` - Production environment
- `.env.staging` - Staging environment

The application automatically loads the correct file based on `NODE_ENV`.

## ▶️ Running the Application

### Development Mode

Run each service in a separate terminal:

```bash
# Terminal 1: API Service
cd server/api-service
npm run start:dev

# Terminal 2: Processing Service
cd server/processing-service
npm run start:dev

# Terminal 3: Notification Service (optional)
cd server/notification-service
npm run start:dev
```

### Production Mode

```bash
# Build all services
cd server/api-service
npm run build

cd ../processing-service
npm run build

cd ../notification-service
npm run build

# Start services
cd ../api-service
npm run start:prod
```

### Using Docker

```bash
# Build and run with Docker Compose
cd server
docker-compose -f docker-compose.stage.yml up --build
```

### Access Points

- **API Service**: http://localhost:35001
- **Swagger Documentation**: http://localhost:35001/api
- **Kafka UI**: http://localhost:8090
- **PostgreSQL**: localhost:5432

## 📚 API Documentation

### Interactive Documentation

Visit http://localhost:35001/api when the API service is running for interactive Swagger UI.

### Authentication Endpoints

#### Register

```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

#### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response**:

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "USER",
    "active": true,
    "createdAt": "2026-02-14T00:00:00.000Z",
    "updatedAt": "2026-02-14T00:00:00.000Z"
  }
}
```

_Also sets `refreshToken` as HTTP-only cookie_

#### Refresh Token

```http
POST /auth/refresh
Cookie: refreshToken=<refresh-token>
```

#### Logout

```http
POST /auth/logout
Authorization: Bearer <access-token>
```

### Task Endpoints

All task endpoints require authentication via Bearer token.

#### Create Task

```http
POST /tasks
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "title": "Complete project documentation"
}
```

#### Get All Tasks

```http
GET /tasks
Authorization: Bearer <access-token>
```

#### Get Task by ID

```http
GET /tasks/:id
Authorization: Bearer <access-token>
```

#### Update Task

```http
PATCH /tasks/:id
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "title": "Updated task title",
  "status": "COMPLETED"
}
```

**Status values**: `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`

#### Delete Task (Soft Delete)

```http
DELETE /tasks/:id
Authorization: Bearer <access-token>
```

## 📡 Event System

The platform uses Kafka for event-driven communication between microservices.

### Kafka Topics

| Topic             | Producer           | Consumer           | Purpose                           |
| ----------------- | ------------------ | ------------------ | --------------------------------- |
| `task.created`    | API Service        | Processing Service | Notify when a new task is created |
| `task.processing` | Processing Service | API Service        | Update task status to PROCESSING  |
| `task.completed`  | Processing Service | API Service        | Update task status to COMPLETED   |
| `task.failed`     | Processing Service | API Service        | Update task status to FAILED      |

### Event Schemas

#### TaskCreatedEvent

```typescript
{
  taskId: string;
  userId: string;
  title: string;
  status: string;
  occurredAt: string; // ISO 8601
}
```

#### TaskProcessingEvent

```typescript
{
  taskId: string;
  userId: string;
  title: string;
  occurredAt: string;
}
```

#### TaskCompletedEvent

```typescript
{
  taskId: string;
  userId: string;
  title: string;
  occurredAt: string;
}
```

#### TaskFailedEvent

```typescript
{
  taskId: string;
  userId: string;
  title: string;
  error: string;
  occurredAt: string;
}
```

### Message Flow Example

```
1. User creates task via POST /tasks
   └─> API Service saves task to DB (status: PENDING)
   └─> API Service emits task.created event

2. Processing Service receives task.created event
   └─> Emits task.processing event
   └─> API Service updates DB (status: PROCESSING)
   └─> Processing Service processes the task

3. On success:
   └─> Processing Service emits task.completed event
   └─> API Service updates DB (status: COMPLETED)

   On failure:
   └─> Processing Service emits task.failed event
   └─> API Service updates DB (status: FAILED)
```

## 🗄️ Database Schema

### User Model

```prisma
model User {
  id           String   @id @default(uuid())
  email        String   @unique
  password     String
  role         Role     @default(USER)
  refreshToken String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  active       Boolean  @default(true)
  tasks        Task[]
}

enum Role {
  USER
  ADMIN
  SUPER_ADMIN
}
```

### Task Model

```prisma
model Task {
  id        String     @id @default(uuid())
  title     String
  status    TaskStatus @default(PENDING)
  userId    String
  user      User       @relation(fields: [userId], references: [id])
  createdAt DateTime   @default(now())
  updatedAt DateTime   @updatedAt
  active    Boolean    @default(true)
}

enum TaskStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
}
```

## 💻 Development

### Code Quality

```bash
# Linting
npm run lint

# Format code
npm run format

# Type checking
npx tsc --noEmit
```

### Database Management

```bash
# Generate Prisma Client
npm run prisma:generate

# Create migration
npm run prisma:migrate:dev

# Open Prisma Studio
npm run prisma:studio

# Deploy migrations (production)
npm run prisma:migrate:prod
```

### Monitoring Kafka

Access Kafka UI at http://localhost:8090 to:

- View topics and messages
- Monitor consumer groups
- Inspect message payloads
- Check partition assignments

## 🧪 Testing

```bash
# Unit tests
npm run test

# Watch mode
npm run test:watch

# Test coverage
npm run test:cov

# E2E tests
npm run test:e2e
```

### Test Structure

```
test/
├── unit/               # Unit tests
├── integration/        # Integration tests
└── e2e/               # End-to-end tests
```

## 🚢 Deployment

### Docker Deployment

1. **Build images**

   ```bash
   docker build -t api-service:latest ./server/api-service
   docker build -t processing-service:latest ./server/processing-service
   ```

2. **Run with Docker Compose**
   ```bash
   cd server
   docker-compose -f docker-compose.stage.yml up -d
   ```

### Production Considerations

- [ ] Use environment variables for all secrets
- [ ] Set up proper logging and monitoring
- [ ] Configure Kafka replication and partitioning
- [ ] Set up database backups
- [ ] Use a reverse proxy (Nginx/Traefik)
- [ ] Enable HTTPS/TLS
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Implement health checks
- [ ] Configure resource limits
- [ ] Set up CI/CD pipeline

### Environment Variables for Production

```env
NODE_ENV=production
PORT=35001
DATABASE_URL=<production-database-url>
JWT_SECRET=<strong-secret-key>
JWT_REFRESH_SECRET=<strong-refresh-secret>
KAFKA_BROKER=<kafka-broker-url>
```

## 🗺️ Roadmap

### Phase 1: Core Platform (Current)

- [x] Basic authentication and authorization
- [x] Task CRUD operations
- [x] Event-driven processing architecture
- [x] Kafka integration
- [x] Database schema and migrations

### Phase 2: Enhanced Features (In Progress)

- [ ] Notification service implementation
- [ ] WebSocket support for real-time updates
- [ ] Task retry mechanism
- [ ] Task scheduling
- [ ] Enhanced error handling and logging

### Phase 3: Client Application

- [ ] React/Next.js frontend
- [ ] Real-time task status updates
- [ ] User dashboard
- [ ] Admin panel

### Phase 4: Production Ready

- [ ] Comprehensive test coverage (>80%)
- [ ] Monitoring and observability
- [ ] Performance optimization
- [ ] Security hardening
- [ ] Documentation completion
- [ ] CI/CD pipeline

### Phase 5: Advanced Features

- [ ] Task dependencies and workflows
- [ ] Batch task processing
- [ ] Task priority queues
- [ ] Analytics and reporting
- [ ] Multi-tenancy support
- [ ] API rate limiting per user
- [ ] Webhook integrations

## 📄 License

This project is private and proprietary.

## 👥 Contributing

This is a private project. Contributions are limited to authorized team members.

## 📞 Support

For issues or questions, please contact the development team.

---

**Built with ❤️ using NestJS, Kafka, and PostgreSQL**
