# Development Guide - RAG & OpenAI Node Application

## Overview

This document serves as a comprehensive guide for Cursor agents and developers working on the RAG (Retrieval Augmented Generation) application. It outlines the architecture, patterns, conventions, and best practices established in this codebase.

## Table of Contents

1. [Project Structure](#project-structure)
2. [Backend Architecture](#backend-architecture)
3. [Frontend Architecture](#frontend-architecture)
4. [Development Practices](#development-practices)
5. [Code Quality Standards](#code-quality-standards)
6. [Testing Guidelines](#testing-guidelines)
7. [Deployment & DevOps](#deployment--devops)

## Project Structure

```
rag-and-openai-node/
├── docs/                          # Development documentation
├── server/                        # Backend Node.js application
│   ├── src/
│   │   ├── config/               # Configuration files
│   │   ├── container/            # Dependency injection setup
│   │   ├── entities/             # Domain entities
│   │   ├── interfaces/           # Service interfaces
│   │   ├── prompts/              # LLM prompt templates
│   │   ├── queues/               # Background job queues
│   │   ├── repositories/         # Data access layer
│   │   ├── routes/               # HTTP route handlers
│   │   ├── services/             # Business logic services
│   │   ├── tools/                # Utility tools
│   │   ├── types/                # TypeScript type definitions
│   │   ├── usecases/             # Application use cases
│   │   ├── utils/                # Utility functions
│   │   ├── validators/           # Input validation schemas
│   │   └── workers/              # Background job workers
│   ├── prisma/                   # Database schema and migrations
│   └── generated/prisma/         # Generated Prisma client
└── web/                          # Frontend React application
    ├── src/
    │   ├── api/                  # API client functions
    │   ├── components/           # React components
    │   ├── hooks/                # Custom React hooks
    │   ├── pages/                # Page components
    │   ├── services/             # Frontend services
    │   ├── types/                # TypeScript type definitions
    │   └── utils/                # Utility functions
    └── public/                   # Static assets
```

## Backend Architecture

### Architecture Pattern: Clean Architecture with Dependency Injection

The backend follows Clean Architecture principles with clear separation of concerns:

```
HTTP Request → Routes → Use Cases → Repositories → Database
                      ↓
                Services (Business Logic)
                      ↓
               External Services (LLM, Storage, etc.)
```

#### Key Components

##### 1. **Routes Layer** (`src/routes/`)
- HTTP request handlers using Express.js
- Input validation using Zod schemas
- Error handling and response formatting
- Dependency injection for use cases

**Example Pattern:**
```typescript
router.post('/', async (req: Request, res: Response) => {
  const parseBody = createSchema.safeParse(req.body);

  if (!parseBody.success) {
    return res.status(400).json({
      message: 'Invalid data',
      issues: parseBody.error.flatten(),
    });
  }

  try {
    const usecase = container.get<UseCaseType>(TYPES.UseCase);
    const result = await usecase.execute(parseBody.data);
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error message' });
  }
});
```

##### 2. **Use Cases Layer** (`src/usecases/`)
- Business logic orchestration
- Single responsibility principle
- Dependency injection for repositories and services
- Event emission for side effects

**Example Pattern:**
```typescript
@injectable()
export class CreateCaseUseCase {
  constructor(
    @inject(TYPES.CaseRepository)
    private readonly caseRepository: CaseRepository,
    @inject(TYPES.EventEmitterService)
    private readonly eventEmitter: EventEmitterService,
  ) {}

  async execute(input: CreateCaseInput): Promise<Case> {
    const newCase = await this.caseRepository.create(input);

    // Emit event for side effects
    this.eventEmitter.emitCaseCreated(newCase);

    return newCase;
  }
}
```

##### 3. **Repositories Layer** (`src/repositories/`)
- Data access abstraction
- Database operations using Prisma
- Type-safe queries and mutations

**Example Pattern:**
```typescript
@injectable()
export class CaseRepository {
  constructor(
    @inject(TYPES.PrismaClient)
    private readonly prisma: PrismaClient,
  ) {}

  async findById(id: string): Promise<Case | null> {
    return this.prisma.case.findUnique({ where: { id } });
  }

  async create(data: CreateCaseData): Promise<Case> {
    return this.prisma.case.create({ data });
  }
}
```

##### 4. **Services Layer** (`src/services/`)
- External integrations (LLM, file storage, WebSocket, etc.)
- Complex business logic
- Event-driven functionality

##### 5. **Entities Layer** (`src/entities/`)
- Domain models representing business entities
- Type definitions aligned with Prisma schema

### Dependency Injection

- **Framework:** InversifyJS
- **Configuration:** `src/container/inversify.config.ts`
- **Types:** `src/container/types.ts`
- **Singleton Services:** Redis, EventEmitter
- **Transient Services:** Repositories, Use Cases

### Validation

- **Library:** Zod
- **Location:** `src/validators/`
- **Usage:** Input validation in routes, type safety

### Database

- **ORM:** Prisma with PostgreSQL
- **Schema:** `prisma/schema.prisma`
- **Generated Client:** `generated/prisma/`
- **Migrations:** `prisma/migrations/`

### Asynchronous Processing

- **Queue System:** BullMQ with Redis
- **Workers:** `src/workers/`
- **Queues:** `src/queues/`

### Real-time Communication

- **WebSocket:** Socket.IO
- **Pub/Sub:** Redis PubSub
- **Events:** Event-driven architecture with EventEmitter

## Frontend Architecture

### Architecture Pattern: Component-based with Custom Hooks

```
React Components → Custom Hooks → API Layer → HTTP Requests
                        ↓
                 State Management (React Query)
```

#### Key Components

##### 1. **Pages Layer** (`src/pages/`)
- Route-based page components
- Composition of smaller components
- State management coordination

##### 2. **Components Layer** (`src/components/`)
- Reusable UI components
- Atomic design principles
- Tailwind CSS for styling

**Example Pattern:**
```typescript
interface CasesTableProps {
  cases: Case[];
  onDelete: (id: string) => void;
}

export function CasesTable({ cases, onDelete }: CasesTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full table-auto">
        {/* Table implementation */}
      </table>
    </div>
  );
}
```

##### 3. **Custom Hooks Layer** (`src/hooks/`)
- Business logic abstraction
- React Query integration
- WebSocket event handling

**Example Pattern:**
```typescript
export function useCases() {
  return useQuery({
    queryKey: ['cases'],
    queryFn: listCases
  });
}

export function useCreateCase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createCase,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cases'] }),
  });
}
```

##### 4. **API Layer** (`src/api/`)
- HTTP client functions
- Error handling
- Request/response transformation

**Example Pattern:**
```typescript
const BASE_URL = process.env.REACT_APP_API_URL ?? 'http://localhost:3001';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`Request error: ${response.status}`);
  }

  return response.json() as T;
}

export async function listCases(): Promise<Case[]> {
  return request<Case[]>('/cases');
}
```

##### 5. **Services Layer** (`src/services/`)
- WebSocket client
- External service integrations

### State Management

- **Primary:** React Query (TanStack Query)
- **Caching:** Automatic query invalidation
- **Real-time:** WebSocket integration
- **Local State:** React useState/useReducer where needed

### Styling

- **Framework:** Tailwind CSS
- **Approach:** Utility-first CSS
- **Icons:** Custom SVG components
- **Responsive:** Mobile-first design

## Development Practices

### Code Organization

#### Backend
1. **Single Responsibility:** Each class/file has one clear purpose
2. **Dependency Injection:** All dependencies injected via constructor
3. **Interface Segregation:** Use interfaces for service contracts
4. **Error Handling:** Centralized error handling in routes

#### Frontend
1. **Component Composition:** Break down complex components
2. **Custom Hooks:** Extract business logic from components
3. **Type Safety:** Full TypeScript coverage
4. **API Abstraction:** Centralized API calls

### Naming Conventions

#### Backend
- **Files:** camelCase (e.g., `caseRepository.ts`)
- **Classes:** PascalCase (e.g., `CaseRepository`)
- **Methods:** camelCase (e.g., `findById()`)
- **Constants:** UPPER_SNAKE_CASE

#### Frontend
- **Files:** PascalCase for components (e.g., `CasesTable.tsx`)
- **camelCase** for utilities (e.g., `caseApi.ts`)
- **Functions:** camelCase
- **Components:** PascalCase
- **Hooks:** camelCase with `use` prefix

### File Structure Rules

#### Backend
```
src/
├── routes/
│   └── [entity]Routes.ts          # Route handlers
├── usecases/
│   └── [entity]/
│       └── [action][Entity]UseCase.ts
├── repositories/
│   └── [entity]Repository.ts      # Data access
├── services/
│   └── [feature]Service.ts        # Business logic
├── validators/
│   └── [entity]Schemas.ts         # Zod schemas
└── entities/
    └── [entity].ts                # Domain models
```

#### Frontend
```
src/
├── pages/
│   └── [PageName].tsx             # Page components
├── components/
│   ├── [ComponentName].tsx        # Main components
│   └── [feature]/
│       └── [SubComponent].tsx     # Feature-specific components
├── hooks/
│   └── [entity]Hooks.ts           # Custom hooks
├── api/
│   └── [entity]Api.ts             # API functions
└── types/
    └── [Entity].ts                # Type definitions
```

## Code Quality Standards

### TypeScript Configuration

- **Strict Mode:** Enabled
- **No Implicit Any:** Prohibited
- **Strict Null Checks:** Required
- **Exact Optional Properties:** Preferred

### Linting and Formatting

- **ESLint:** Configured for TypeScript
- **Prettier:** Code formatting
- **Import Sorting:** Organized imports

### Error Handling

#### Backend
```typescript
try {
  // Operation
} catch (error) {
  if (error instanceof ValidationError) {
    return res.status(400).json({ message: error.message });
  }
  if (error.code === 'P2025') { // Prisma not found
    return res.status(404).json({ message: 'Resource not found' });
  }
  console.error('Unexpected error:', error);
  return res.status(500).json({ message: 'Internal server error' });
}
```

#### Frontend
```typescript
try {
  await mutation.mutateAsync(data);
} catch (error) {
  if (error instanceof Error) {
    toast.error(error.message);
  } else {
    toast.error('An unexpected error occurred');
  }
}
```

### Logging

- **Backend:** Console logging with structured data
- **Frontend:** Toast notifications for user feedback
- **WebSocket:** Event logging for debugging

## Testing Guidelines

### Backend Testing
- **Unit Tests:** Use cases, services, utilities
- **Integration Tests:** Routes with database
- **Test Framework:** Jest (planned)
- **Mocking:** Dependency injection for test isolation

### Frontend Testing
- **Unit Tests:** Components, hooks, utilities
- **Integration Tests:** API calls, WebSocket events
- **E2E Tests:** User workflows (planned)
- **Testing Library:** React Testing Library

## Deployment & DevOps

### Environment Configuration

#### Backend Environment Variables
```env
DATABASE_URL=postgresql://...
OPENAI_API_KEY=sk-...
PINECONE_API_KEY=...
PINECONE_INDEX=...
REDIS_URL=redis://...
PORT=3001
FRONTEND_URL=http://localhost:3000
```

#### Frontend Environment Variables
```env
REACT_APP_API_URL=http://localhost:3001
```

### Docker Setup

- **Database:** PostgreSQL
- **Cache:** Redis
- **Queue:** Redis (BullMQ)
- **Development:** Docker Compose for local development

### Build Process

#### Backend
```bash
npm run build        # TypeScript compilation
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run migrations
```

#### Frontend
```bash
npm run build        # Production build
npm run start        # Development server
```

## Best Practices

### Performance
1. **Database:** Use appropriate indexes
2. **Caching:** Redis for frequently accessed data
3. **Pagination:** Implement for large datasets
4. **Lazy Loading:** Components and data loading

### Security
1. **Input Validation:** Zod schemas on all inputs
2. **CORS:** Properly configured
3. **Environment Variables:** Sensitive data in env vars
4. **File Upload:** Size limits and type validation

### Maintainability
1. **Code Comments:** Clear, concise comments in English
2. **Documentation:** Update docs with code changes
3. **Consistent Patterns:** Follow established conventions
4. **Refactoring:** Regular code cleanup

### Scalability
1. **Queue System:** Asynchronous processing for heavy operations
2. **WebSocket:** Real-time features with Redis pub/sub
3. **Database:** Connection pooling with Prisma
4. **Caching:** Strategic caching layers

## Development Workflow

### New Feature Implementation

1. **Backend:**
   - Create/update entities if needed
   - Add validation schemas
   - Implement repository methods
   - Create use case
   - Add route handler
   - Update dependency injection
   - Add tests

2. **Frontend:**
   - Define TypeScript types
   - Create API functions
   - Implement custom hooks
   - Build components
   - Update routing if needed
   - Add tests

### Code Review Checklist

- [ ] TypeScript types are correct and complete
- [ ] Dependency injection is properly configured
- [ ] Error handling is appropriate
- [ ] Validation schemas are comprehensive
- [ ] Code follows established patterns
- [ ] Tests are included (if applicable)
- [ ] Documentation is updated

This guide should be updated as the codebase evolves. Always ensure new patterns and practices are documented here.
