# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

PresuSoft is a Next.js 15 application for generating software project quotes and estimates. It manages quotes, technical components catalog, project templates, and team roles with automatic cost calculations.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui (Radix UI components)
- **Database**: PostgreSQL with Prisma ORM
- **Auth**: NextAuth.js v5 (beta) with Credentials provider + JWT
- **Validation**: Zod + React Hook Form

## Common Commands

```bash
# Development
npm run dev          # Start development server (http://localhost:3000)

# Build & Production
npm run build        # Build for production
npm run start        # Start production server

# Linting
npm run lint         # Run ESLint

# Database
npm run db:push      # Sync Prisma schema to database
npm run db:migrate   # Create and run migrations
npm run db:seed      # Seed initial data (categories, components, roles, templates)
npm run db:studio    # Open Prisma Studio
```

## Architecture

### Route Structure

The app uses Next.js route groups (parentheses denote groups, not URL segments):

- `(auth)/` - Public authentication pages (login, register)
- `(dashboard)/` - Protected routes requiring authentication
- `api/` - API routes (auth endpoints, quotes CRUD)

### Module Pattern

Business logic is organized in `src/modules/*/`:

```
src/modules/
  ├── quotes/services/   # Quote CRUD, calculations, totals
  ├── users/services/    # User management
  ├── catalog/services/  # Tech components & categories
  └── templates/services/ # Project templates
```

### Data Flow

1. **Pages** in `(dashboard)/` render client components
2. **Components** call API routes in `api/` (or server actions)
3. **API routes** use **services** from `src/modules/*/services/`
4. **Services** interact with Prisma (via `db` singleton in `lib/db.ts`)
5. **Validations** use Zod schemas in `lib/validations/`

### Key Patterns

- **Authentication**: JWT via NextAuth.js v5. Use `auth()` from `@/lib/auth` in server components and `signIn()`/`signOut()` for client components.
- **Protection**: `src/middleware.ts` protects all `/dashboard`, `/quotes`, `/catalog`, `/templates`, `/profile` routes and API endpoints.
- **Forms**: React Hook Form + Zod resolvers for validation.
- **DB Access**: Import `db` from `@/lib/db` (Prisma client singleton).

### Database Schema (Prisma)

Key models in `prisma/schema.prisma`:

- **User**, **Account**, **Session** - NextAuth tables
- **Quote** - Main quote with calculated totals (subtotals, contingency, margin)
- **QuoteItem** - Infrastructure/license line items
- **QuoteTeamMember** - Team roles with rates
- **TechCategory**, **TechComponent** - Technology catalog
- **Role** - Team roles with default rates
- **Template** - Project type templates

### Enums

Defined in Prisma schema: `QuoteStatus`, `ComplexityLevel`, `RiskLevel`, `UrgencyLevel`, `DurationUnit`, `Currency`, `SeniorityLevel`, `PricingModel`.

## Environment Variables

Required in `.env`:

```env
DATABASE_URL="postgresql://..."
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="生成-key"
```

Generate secret: `openssl rand -base64 32`