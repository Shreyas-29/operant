# Software Engineer Screening Task - Submission Summary

## 🎯 Project Overview
Operant is a full-stack, multi-tenant project management software.

## 🛠️ Tech Stack
- **Frontend**: Next.js 16 (App Router), TypeScript, Apollo Client, Tailwind CSS, Shadcn UI
- **Backend**: Django 4.x, Graphene (GraphQL), PostgreSQL
- **Auth**: Clerk

## ✨ Implemented Features

### 1. Robust Data Modeling & API
- **Hierarchical Structure**: Organization → Project → Task → Comment.
- **Strict Isolation**: Multi-tenancy is enforced at the database level through organization slugs and member relationship checks.
- **Project Stats**: Real-time calculation of task counts and completion rates via GraphQL resolvers.

### 2. Premium Frontend Experience
- **Interactive Kanban**: Drag-and-drop task management 
- **Dynamic Dashboard**: KPI-driven org overview
- **Full CRUD**: Users can create, update, and delete both Projects and Tasks
- **Polished UI**: Dark/Light mode support and consistent design system

### 3. Engineering
- **GraphQL Best Practices**: Used Apollo Cache to prevent redundant network requests
- **Error Handling**: Graceful error states and toast notifications 
- **Clean Code**: Scalable component architecture with TypeScript

## 🚀 Future Roadmap
- **Testing**: Implementation of Pytest for resolvers and Vitest for UI components
- **History Tracking**: Audit logs for every task movement
- **Complex Filtering**: Advanced GraphQL filtering for large-scale project lists
- **Payments**: Integration of Stripe for subscription-based pricing
- **Teams**: Enable admin to invite users to their org
