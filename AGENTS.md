# AGENTS.md - Presusoft Development Guide

## Project Overview

Presusoft is a Next.js 15 application with TypeScript, Tailwind CSS, Prisma ORM, and NextAuth v5. It uses the App Router, Spanish-language UI, and follows a modular architecture.

---

## Build, Lint, and Test Commands

### Development
```bash
npm run dev          # Start Next.js development server
```

### Building
```bash
npm run build       # Build for production
npm run start       # Start production server
```

### Linting
```bash
npm run lint        # Run ESLint (Next.js config with TypeScript)
```

### Database
```bash
npm run db:push     # Push Prisma schema to database
npm run db:migrate  # Run Prisma migrations (development)
npm run db:seed     # Seed database with initial data
npm run db:studio   # Open Prisma Studio GUI
```

### Single Test Execution
This project does **not** currently have a test framework configured. To add tests, install Vitest or Jest and configure a test script. There is no `npm test` command.

---

## Code Style Guidelines

### TypeScript
- Strict mode is enabled in `tsconfig.json`
- Always define explicit return types for functions when not obvious
- Use `type` for unions/interfaces, `interface` for object shapes
- Never use `any` - use `unknown` if type is truly unknown

### Imports
- Use `@/*` alias for imports from `src/` directory (e.g., `@/lib/utils`)
- Order imports: external libs → internal modules → local components
- Use absolute imports, avoid relative paths (`../`)
- Example:
  ```typescript
  import { z } from "zod"
  import NextAuth from "next-auth"
  import { db } from "@/lib/db"
  import { Button } from "@/components/ui/button"
  ```

### Formatting
- 2-space indentation
- Trailing commas
- Single quotes for strings (except JSX attributes)
- Semicolons at end of statements
- ESLint will auto-fix most issues: `npm run lint -- --fix`

### Naming Conventions
- **Files**: kebab-case for utilities (`auth-utils.ts`), PascalCase for components (`Button.tsx`)
- **Functions**: camelCase, use verb prefixes (`getUserById`, `createQuote`)
- **Types/Interfaces**: PascalCase (`User`, `QuoteInput`)
- **Constants**: SCREAMING_SNAKE_CASE for config values
- **Components**: PascalCase (`QuoteForm`, `LoginForm`)

### React/Next.js Patterns
- Use Server Components by default in `app/` directory
- Mark client components with `"use client"` directive at top
- Use `React.forwardRef` for components that need ref forwarding
- Use `cva` (class-variance-authority) for component variants
- Prefer composition over inheritance

### Component Structure
```typescript
import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost"
  size?: "default" | "sm" | "lg"
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
```

### Error Handling
- Use Zod for input validation with Spanish error messages
- Wrap async operations in try/catch for graceful error handling
- Return appropriate HTTP status codes in API routes
- Use Next.js error boundaries for component-level errors

### Database (Prisma)
- Use Prisma Client singleton pattern (see `src/lib/db.ts`)
- Always use parameterized queries (Prisma does this automatically)
- Include `select` to limit returned fields when possible
- Use transactions for multi-step operations

### Styling (Tailwind CSS v4)
- Use `@/lib/utils` `cn()` helper combining clsx + tailwind-merge
- Keep custom styles minimal - leverage Tailwind utility classes
- Use CSS variables for theming in globals.css
- Follow mobile-first responsive design

### API Routes
- Use Route Handlers (`route.ts`) in `app/api/`
- Return JSON responses with proper status codes
- Validate request bodies with Zod schemas
- Example structure:
  ```typescript
  import { NextResponse } from "next/server"
  import { z } from "zod"
  
  const schema = z.object({ ... })
  
  export async function POST(request: Request) {
    const body = schema.parse(await request.json())
    // ... logic
    return NextResponse.json(data, { status: 201 })
  }
  ```

### Authentication
- Uses NextAuth v5 with Credentials provider
- Passwords hashed with bcrypt (12 rounds)
- JWT session strategy
- Auth utilities exported from `@/lib/auth`

### Module Architecture
- Business logic in `src/modules/{domain}/services/`
- Domain examples: `quotes`, `users`, `templates`, `catalog`
- Validations in `src/lib/validations/{domain}.ts`

---

## Project Structure

```
presusoft/
├── src/
│   ├── app/              # Next.js App Router pages & API
│   ├── components/       # React components
│   │   └── ui/          # Reusable UI components (shadcn-style)
│   ├── lib/             # Utilities, auth, db, validations
│   │   └── validations/ # Zod schemas
│   ├── modules/         # Domain services
│   └── middleware.ts    # Next.js middleware
├── prisma/
│   └── schema.prisma   # Database schema
├── public/              # Static assets
└── package.json
```

---

## Important Notes

- Spanish language is used for user-facing messages and validation errors
- Prisma generate runs automatically on `npm install` (postinstall)
- Use `bcryptjs` (not bcrypt) for password hashing
- All API routes and service functions are async
