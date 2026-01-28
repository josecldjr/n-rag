# Documentation

This directory contains development documentation for the RAG & OpenAI Node application.

## Files

- **[development-guide.md](development-guide.md)** - Comprehensive development guide covering architecture, patterns, conventions, and best practices

## Quick Start

For new developers joining the project:

1. **Read the Development Guide** - Start with `development-guide.md` to understand the architecture and patterns
2. **Set up your development environment** - Follow the setup instructions in the main README
3. **Familiarize yourself with the codebase structure** - Use the guide as a reference for where to find and place code

## Contributing to Documentation

When making changes to the codebase that affect architecture or patterns:

1. Update the relevant sections in `development-guide.md`
2. Ensure new patterns are documented
3. Keep examples current and accurate

## Architecture Overview

This application follows Clean Architecture principles with:

- **Backend**: Node.js/TypeScript with dependency injection, use cases, repositories, and services
- **Frontend**: React/TypeScript with custom hooks and React Query
- **Database**: PostgreSQL with Prisma ORM
- **Real-time**: WebSocket with Redis pub/sub
- **AI/ML**: OpenAI integration with Pinecone vector database

See [development-guide.md](development-guide.md) for detailed information.
