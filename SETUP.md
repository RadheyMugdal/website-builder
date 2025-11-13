# Drizzle ORM + tRPC + React Query Setup

This project is configured with Drizzle ORM (PostgreSQL/Supabase), tRPC, and React Query for type-safe, end-to-end API development.

## 📁 Project Structure

```
├── db/
│   ├── index.ts          # Database client configuration
│   └── schema.ts         # Database schema definitions
├── server/
│   ├── trpc.ts          # tRPC initialization & context
│   └── routers/
│       ├── _app.ts      # Main app router
│       └── project.ts   # Example project router
├── app/
│   └── api/
│       └── trpc/
│           └── [trpc]/
│               └── route.ts  # tRPC API route handler
├── lib/
│   └── trpc/
│       ├── client.ts    # tRPC HTTP client factory & base URL helpers
│       ├── Provider.tsx # TanStack React Query + tRPC provider setup
│       └── hooks.ts     # Re-export useTRPC / helpers for components
├── drizzle.config.ts    # Drizzle Kit configuration
└── .env.local          # Environment variables
```

## 🚀 Getting Started

### 1. Set Up Supabase Database

1. Go to [Supabase](https://supabase.com) and create a new project
2. Once created, go to **Project Settings > Database**
3. Copy your connection string (it looks like):
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres
   ```

### 2. Configure Environment Variables

Update the `.env.local` file with your Supabase connection string:

```env
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres
```

### 3. Push Schema to Database

Run the following command to push your schema to the database:

```bash
npm run db:push
```

This will create the tables defined in `db/schema.ts` in your Supabase database.

### 4. Start Development Server

```bash
npm run dev
```

## 📝 Usage Examples

### Using tRPC in Client Components

```tsx
'use client';

import { useTRPC } from '@/lib/trpc/hooks';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export function ProjectList() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const projectQuery = useQuery(
    trpc.project.getAll.queryOptions()
  );

  const createProject = useMutation({
    ...trpc.project.create.mutationOptions(),
    onSuccess: async () => {
      await queryClient.invalidateQueries(
        trpc.project.getAll.queryKey()
      );
    },
  });

  if (projectQuery.isLoading) return <div>Loading...</div>;

  return (
    <div>
      <button
        onClick={() =>
          createProject.mutate({
            name: 'My New Project',
            description: 'Project description',
          })
        }
      >
        Create Project
      </button>
      <ul>
        {projectQuery.data?.map((project) => (
          <li key={project.id}>{project.name}</li>
        ))}
      </ul>
    </div>
  );
}
```

### Using tRPC in Server Components

```tsx
import { appRouter } from '@/server/routers/_app';
import { createTRPCContext } from '@/server/trpc';

export default async function ProjectPage() {
  const ctx = await createTRPCContext();
  const caller = appRouter.createCaller(ctx);
  
  const projects = await caller.project.getAll();

  return (
    <div>
      <h1>Projects</h1>
      <ul>
        {projects.map((project) => (
          <li key={project.id}>{project.name}</li>
        ))}
      </ul>
    </div>
  );
}
```

## 🗄️ Database Commands

```bash
# Generate migrations from schema changes
npm run db:generate

# Apply migrations to database
npm run db:migrate

# Push schema directly to database (development)
npm run db:push

# Open Drizzle Studio (database GUI)
npm run db:studio
```

## 📊 Adding New Tables

1. Add a new table to `db/schema.ts`:

```typescript
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: text('name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
```

2. Push schema to database:

```bash
npm run db:push
```

## 🔌 Adding New tRPC Routers

1. Create a new router file in `server/routers/`:

```typescript
// server/routers/user.ts
import { z } from 'zod';
import { router, publicProcedure } from '../trpc';
import { users } from '@/db/schema';

export const userRouter = router({
  getAll: publicProcedure.query(async ({ ctx }) => {
    return ctx.db.select().from(users);
  }),
  
  create: publicProcedure
    .input(z.object({
      email: z.string().email(),
      name: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const [user] = await ctx.db
        .insert(users)
        .values(input)
        .returning();
      return user;
    }),
});
```

2. Add the router to `server/routers/_app.ts`:

```typescript
import { userRouter } from './user';

export const appRouter = router({
  project: projectRouter,
  user: userRouter, // Add new router here
});
```

3. Use it in your components:

```typescript
const trpc = useTRPC();
const usersQuery = useQuery(trpc.user.getAll.queryOptions());
```

## 🔒 Authentication (Optional)

To add authentication, you can:
1. Use Supabase Auth
2. Modify `createTRPCContext` to include user session
3. Create protected procedures in `server/trpc.ts`

## 📚 Resources

- [Drizzle ORM Docs](https://orm.drizzle.team/docs/overview)
- [tRPC Docs](https://trpc.io/docs)
- [React Query Docs](https://tanstack.com/query/latest)
- [Supabase Docs](https://supabase.com/docs)

## 🐛 Troubleshooting

### Database Connection Issues

- Ensure your `.env.local` file has the correct `DATABASE_URL`
- Check that your Supabase project is active
- Verify your IP is allowed in Supabase (or disable IP restrictions for development)

### Type Errors

- Make sure to restart your TypeScript server after adding new routers
- Run `npm run dev` to ensure types are generated

### Migration Issues

- Use `npm run db:push` for quick schema updates in development
- Use `npm run db:generate` and `npm run db:migrate` for production-ready migrations

