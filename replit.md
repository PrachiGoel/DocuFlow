# DocuFlow - Document Management System

## Overview

DocuFlow is a modern document management system built with a React frontend and Express.js backend. The application enables users to organize, search, and manage different types of documents (contracts, invoices, reports, etc.) with full CRUD operations, advanced filtering, and a responsive user interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with CSS variables for theming and dark mode support
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

### Backend Architecture
- **Framework**: Express.js with TypeScript for the REST API
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Validation**: Zod schemas shared between frontend and backend for consistent validation
- **Storage Layer**: Abstracted storage interface allowing for pluggable storage implementations
- **Development Setup**: Hot module replacement with Vite middleware integration

### Data Storage Solutions
- **Primary Database**: PostgreSQL configured via Drizzle ORM
- **Connection**: Neon Database serverless PostgreSQL for cloud deployment
- **Schema Management**: Drizzle migrations with shared type definitions
- **Fallback Storage**: In-memory storage implementation for development/testing

### Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **Current Implementation**: Basic session handling infrastructure in place
- **Future Extension Points**: Ready for user authentication and role-based access control

### API Design Patterns
- **RESTful Architecture**: Standard HTTP methods for document and document type operations
- **Error Handling**: Centralized error middleware with consistent JSON responses
- **Request Logging**: Custom middleware for API request/response logging
- **Validation**: Request/response validation using shared Zod schemas

### Component Architecture
- **Design System**: Consistent component library with variants and theming
- **Accessibility**: ARIA-compliant components using Radix UI primitives
- **Responsive Design**: Mobile-first approach with Tailwind CSS breakpoints
- **Modal Management**: Centralized modal state management for forms and confirmations

## External Dependencies

### Core Technologies
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Vercel/Replit**: Deployment platform with integrated development environment

### UI and Styling
- **Radix UI**: Unstyled, accessible component primitives
- **Shadcn/ui**: Pre-built component library with consistent design system
- **Tailwind CSS**: Utility-first CSS framework with design tokens
- **Lucide React**: Icon library for consistent iconography

### Development Tools
- **TypeScript**: Type safety across the entire application stack
- **Vite**: Fast development server with hot module replacement
- **ESBuild**: Fast JavaScript bundler for production builds
- **Drizzle Kit**: Database migration and introspection tools

### Runtime Libraries
- **TanStack Query**: Server state management with caching and background updates
- **React Hook Form**: Performance-focused form library with minimal re-renders
- **Date-fns**: Modern date utility library for date formatting and manipulation
- **Wouter**: Lightweight routing library with hooks-based API