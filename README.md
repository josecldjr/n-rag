# RAG Node - Document Intelligence System

A Retrieval-Augmented Generation (RAG) system that enables intelligent document processing and contextual chat interactions. Upload documents, extract insights, and engage in AI-powered conversations with contextual awareness.

## 🚀 Features

- **Document Upload & Processing**: Support for multiple file types (PDF, DOCX, TXT, images, etc.)
- **Intelligent Text Extraction**: Automatic content extraction from various document formats
- **Vector Search**: Semantic search using embeddings stored in Pinecone
- **Contextual Chat**: AI-powered conversations with document-aware responses
- **Case Management**: Organize documents and conversations by cases/projects
- **Real-time Processing**: Background job processing with progress tracking
- **Admin Dashboard**: Monitor processing queues with BullMQ dashboard

## 🏗️ Architecture

### Backend (Node.js + TypeScript)
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis for session management and queues
- **File Storage**: AWS S3 for document storage
- **Vector Database**: Pinecone for embeddings
- **AI Services**: OpenAI GPT models for text generation
- **Job Queue**: BullMQ for background processing
- **Dependency Injection**: Inversify for clean architecture

### Frontend (React + TypeScript)
- **Framework**: React 19 with TypeScript
- **State Management**: TanStack Query for server state
- **Styling**: Tailwind CSS for responsive design
- **Routing**: React Router for navigation
- **Notifications**: React Hot Toast for user feedback

## 📋 Prerequisites

- Node.js 18+ and npm
- PostgreSQL 15+
- Redis 7+
- Docker and Docker Compose (recommended)
- AWS Account (for S3 storage)
- OpenAI API Key
- Pinecone Account

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd rag-node
   ```

2. **Install backend dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../web
   npm install
   cd ..
   ```

## ⚙️ Environment Configuration

Copy the example environment file and configure your variables:

```bash
cd server
cp env.example .env
```

Then edit the `.env` file with your actual values. An example configuration file (`env.example`) is provided with all required variables:

### Database Configuration
```env
# PostgreSQL Connection
DATABASE_URL=postgresql://username:password@localhost:5433/assist

# Alternative individual database settings (used by docker-compose)
DATABASE_NAME=assist
DATABASE_USER=postgres
DATABASE_PASSWORD=password
```

### AI & Vector Services
```env
# OpenAI API Key (required for chat and text processing)
OPENAI_API_KEY=your_openai_api_key_here

# Pinecone Configuration (required for vector search)
PINECONE_API_KEY=your_pinecone_api_key_here
PINECONE_INDEX=your_pinecone_index_name
```

### AWS S3 Configuration (required for file storage)
```env
# AWS Credentials
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_REGION=us-east-1

# S3 Bucket
AWS_S3_BUCKET=your-s3-bucket-name
```

### Application Configuration
```env
# Server Port
PORT=3001

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

## 🚀 Running the Application

### Option 1: Using Docker Compose (Recommended)

1. **Start infrastructure services** (PostgreSQL, Redis)
   ```bash
   cd server
   docker-compose up -d
   ```

2. **Run database migrations**
   ```bash
   npm run prisma:migrate
   npm run prisma:generate
   ```

3. **Start the backend server**
   ```bash
   npm run dev
   ```

4. **Start the frontend** (in a new terminal)
   ```bash
   cd ../web
   npm start
   ```

### Option 2: Manual Setup

1. **Ensure PostgreSQL and Redis are running locally**

2. **Run database migrations**
   ```bash
   cd server
   npm run prisma:migrate
   npm run prisma:generate
   ```

3. **Start the backend server**
   ```bash
   npm run dev
   ```

4. **Start the frontend**
   ```bash
   cd ../web
   npm start
   ```

## 📊 Accessing the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Admin Dashboard** (BullMQ): http://localhost:3001/admin
- **Prisma Studio** (Database): `npm run prisma:studio`

## 🔧 Development Scripts

### Backend Scripts
```bash
cd server

# Development server with auto-reload
npm run dev

# Build for production
npm run build

# Database operations
npm run prisma:migrate    # Run migrations
npm run prisma:generate   # Generate Prisma client
npm run prisma:studio     # Open database GUI
```

### Frontend Scripts
```bash
cd web

# Development server
npm start

# Build for production
npm run build

# Run tests
npm test
```

## 📁 Project Structure

```
rag-node/
├── server/                 # Backend Node.js application
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── container/      # Dependency injection setup
│   │   ├── entities/       # Domain entities
│   │   ├── interfaces/     # Interface definitions
│   │   ├── prompts/        # AI prompt templates
│   │   ├── queues/         # Job queue definitions
│   │   ├── repositories/   # Data access layer
│   │   ├── routes/         # API route handlers
│   │   ├── services/       # Business logic services
│   │   ├── types/          # TypeScript type definitions
│   │   ├── usecases/       # Application use cases
│   │   ├── utils/          # Utility functions
│   │   ├── validators/     # Input validation schemas
│   │   └── workers/        # Background job workers
│   ├── prisma/             # Database schema
│   └── docker-compose.yml  # Infrastructure services
├── web/                    # Frontend React application
│   ├── src/
│   │   ├── api/            # API client functions
│   │   ├── components/     # React components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Page components
│   │   └── types/          # TypeScript types
│   └── public/             # Static assets
└── README.md              # This file
```

## 🔍 How It Works

1. **Document Upload**: Users upload files through the web interface
2. **File Processing**: Background workers extract text content and generate embeddings
3. **Vector Storage**: Embeddings are stored in Pinecone for semantic search
4. **Chat Interaction**: Users ask questions, system finds relevant document chunks
5. **AI Response**: OpenAI generates contextual responses using retrieved information

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Troubleshooting

### Common Issues

**Database Connection Error**
- Ensure PostgreSQL is running and credentials are correct
- Check `DATABASE_URL` format

**OpenAI API Errors**
- Verify `OPENAI_API_KEY` is set correctly
- Check API key has sufficient credits

**Pinecone Connection Issues**
- Confirm `PINECONE_API_KEY` and `PINECONE_INDEX` are correct
- Ensure Pinecone index exists and is in the correct region

**File Upload Failures**
- Check AWS credentials and S3 bucket permissions
- Verify bucket exists and is in the correct region

### Logs and Monitoring

- **Application Logs**: Check console output from backend server
- **Queue Monitoring**: Visit `/admin` for BullMQ dashboard
- **Database**: Use `npm run prisma:studio` to inspect data

For additional help, check the issues section or create a new issue with detailed information about your problem.
