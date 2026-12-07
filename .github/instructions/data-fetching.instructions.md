---
description: Data fetching rules - all data is fetched in Server Components via helper functions in /data that wrap Drizzle ORM queries.
applyTo: "app/**/*.{ts,tsx},components/**/*.{ts,tsx},data/**/*.ts,db/**/*.ts"
---

# Data Fetching Guidelines

**All data fetching in this app MUST be done in Server Components, via helper functions in the `/data` directory. No other approach is allowed.**

## Rules

**Server Components only**
- Fetch data exclusively in Server Components (`async` components that call `/data` helpers directly).
- Do NOT fetch data in Client Components (`'use client'`): no `useEffect` + `fetch`, SWR, React Query, or similar.
- Do NOT create Route Handlers (`app/api/**/route.ts`) to serve data to the app's own UI.
- Do NOT use Server Actions for reading data. (Mutations are outside the scope of this file, but they must also go through `/data` helpers for any database access.)
- Client Components that need data receive it as props from a Server Component.

**Helper functions in `/data`**
- All database access lives in helper functions under `/data` (e.g. `data/links.ts`), organised by domain/entity.
- Helpers are thin wrappers around Drizzle ORM queries, using `db` from `@/db` and tables from `@/db/schema`.
- Server Components MUST call these helpers; they MUST NOT import `db`, `drizzle-orm`, or `@/db/schema` themselves, and MUST NOT use raw SQL (`sql` template, `db.execute`, etc.) directly.
- Raw SQL, where truly needed, is only allowed inside a `/data` helper.
- Helpers must have explicit parameter and return types (infer from schema, e.g. `typeof links.$inferSelect`).
- Do not put `'use client'` in `/data` files. Add `import 'server-only'` at the top if the package is installed.

**User scoping (see [auth.instructions.md](./auth.instructions.md))**
- Any helper returning user-owned data must take `userId` as an argument and filter by it in the query.
- The `userId` comes from `await auth()` (Clerk) in the Server Component; never from client input.

## Example

```ts
// data/links.ts
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { links } from '@/db/schema';

export async function getLinksByUserId(userId: string) {
  return db
    .select()
    .from(links)
    .where(eq(links.userId, userId))
    .orderBy(desc(links.createdAt));
}
```

```tsx
// app/dashboard/page.tsx (Server Component)
import { auth } from '@clerk/nextjs/server';
import { getLinksByUserId } from '@/data/links';

export default async function DashboardPage() {
  const { userId } = await auth.protect();
  const links = await getLinksByUserId(userId);
  return <LinkList links={links} />;
}
```
