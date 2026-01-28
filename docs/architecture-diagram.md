# Architecture Diagrams

## Backend Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   HTTP Routes   │───▶│   Use Cases     │───▶│  Repositories   │
│                 │    │                 │    │                 │
│ • Express.js    │    │ • Business      │    │ • Prisma ORM    │
│ • Validation    │    │   Logic         │    │ • Data Access   │
│ • Error         │    │ • Orchestration │    │ • Type Safety   │
│   Handling      │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Services      │    │   EventEmitter  │    │   Database      │
│                 │    │                 │    │                 │
│ • LLM Service   │    │ • Side Effects  │    │ • PostgreSQL    │
│ • File Storage  │    │ • WebSocket     │    │ • Redis Cache   │
│ • WebSocket     │    │   Events        │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Frontend Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Pages   │───▶│ Custom Hooks    │───▶│   API Layer     │
│                 │    │                 │    │                 │
│ • Route-based   │    │ • Business      │    │ • HTTP Client   │
│ • Composition   │    │   Logic         │    │ • Error         │
│                 │    │ • React Query   │    │   Handling      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Components    │    │ State Mgmt      │    │   Backend API   │
│                 │    │                 │    │                 │
│ • Reusable UI   │    │ • React Query   │    │ • REST API      │
│ • Tailwind CSS  │    │ • Cache         │    │ • WebSocket     │
│ • Atomic Design │    │   Invalidation  │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Data Flow

### Backend Request Flow
```
HTTP Request
    ↓
Route Handler (Validation)
    ↓
Use Case (Business Logic)
    ↓
Repository (Data Access)
    ↓
Database/Service Response
    ↑
JSON Response
```

### Frontend Data Flow
```
User Interaction
    ↓
Component Event
    ↓
Custom Hook (React Query)
    ↓
API Function (HTTP Request)
    ↓
Backend API
    ↑
Data Update (Cache Invalidation)
```

## Component Relationships

```
Case Management Feature
├── Pages
│   ├── CasesList (uses CasesTable)
│   ├── CaseDetail (uses Chat, FilesList)
│   └── CaseForm (uses FileUploadZone)
├── Components
│   ├── CasesTable
│   ├── Chat (uses ChatMessagesList, ChatMessageInput)
│   ├── FilesList (uses FileCard)
│   └── FileUploadZone
└── Hooks
    ├── useCases (listCases API)
    ├── useCase (getCase API)
    ├── useCreateCase (createCase API)
    └── useWebSocketEvents (real-time updates)
```

## External Dependencies

```
Application
├── AI/ML
│   ├── OpenAI (LLM service)
│   └── Pinecone (Vector database)
├── Infrastructure
│   ├── PostgreSQL (Primary database)
│   ├── Redis (Cache & Pub/Sub)
│   └── AWS S3 (File storage)
└── Development
    ├── Docker (Containerization)
    ├── BullMQ (Queue system)
    └── Socket.IO (WebSocket)
```
