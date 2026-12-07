---
description: Data mutation rules - all mutations are done via typed, zod-validated Server Actions called from Client Components, which delegate to helper functions in /data that wrap Drizzle ORM queries.
applyTo: "app/**/*.{ts,tsx},components/**/*.{ts,tsx},data/**/*.ts,db/**/*.ts"
---

# Data Mutation Guidelines

**All data mutations (insert, update, delete) in this app MUST be done via Server Actions. No other approach is allowed.**

## Rules

**Server Actions only**
- Do NOT mutate data in Route Handlers (`app/api/**/route.ts`), Server Components, or Client Components directly.
- Server Actions are called from Client Components (`'use client'`), e.g. from event handlers, `useTransition`, or `useActionState`-style flows.
- Server Actions live in colocated `actions.ts` files (with `'use server'` at the top) next to the route/feature that uses them, e.g. `app/dashboard/actions.ts`.
- Reading data is out of scope here; see [data-fetching.instructions.md](./data-fetching.instructions.md).

**Strict argument types**
- Every Server Action MUST declare explicit, strictly typed parameters (e.g. `{ url: string; slug: string }`).
- Do NOT use `FormData` (or `unknown`/`any`) as a parameter type. Client Components pass plain typed objects/values, not form data.
- Define each input schema with zod and derive the parameter type from it: `type CreateLinkInput = z.infer<typeof createLinkSchema>`.
- Give Server Actions explicit return types (e.g. a discriminated result like `{ success: true; data: T } | { success: false; error: string }`) rather than throwing for expected failures.

**Validation with zod**
- ALL data passed to a Server Action MUST be validated with zod inside the action, before any other logic. TypeScript types alone are not enough: Server Actions are public endpoints and client input is untrusted.
- Use `schema.safeParse(input)` and return a failure result when validation fails; only use the parsed `data` afterwards.
- The same zod schema may be shared with the Client Component for client-side form validation.

**Auth (see [auth.instructions.md](./auth.instructions.md))**
- Every Server Action MUST authenticate itself with `await auth()` / `await auth.protect()` from `@clerk/nextjs/server`. Return an unauthorized result when there is no `userId`.
- The `userId` comes from Clerk on the server; never accept it as an argument or from client input.
- Load the `clerk-nextjs-patterns` skill before writing Server Actions that use Clerk.

**Database access via `/data` helpers**
- Server Actions MUST NOT import `db`, `drizzle-orm`, or `@/db/schema`, and MUST NOT run raw SQL (`sql` template, `db.execute`, etc.) or interact with Drizzle in any way.
- All database writes go through helper functions in `/data` (e.g. `data/links.ts`), organised by domain/entity. Server Actions call these helpers after validating input and resolving `userId`.
- `/data` helpers are thin wrappers around Drizzle ORM queries, using `db` from `@/db` and tables from `@/db/schema`, with explicit parameter and return types (infer from schema, e.g. `typeof links.$inferInsert`).
- Raw SQL, where truly needed, is only allowed inside a `/data` helper.
- Helpers that mutate user-owned data must take `userId` and scope the query by it (e.g. `and(eq(links.id, id), eq(links.userId, userId))` for updates/deletes).
- Do not put `'use client'` in `/data` files. Add `import 'server-only'` at the top if the package is installed.

**After mutating**
- Call `revalidatePath` / `revalidateTag` (from `next/cache`) in the Server Action so Server Components re-fetch fresh data.

## Example

```ts
// data/links.ts
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { links } from '@/db/schema';

export async function insertLink(data: typeof links.$inferInsert) {
  const [link] = await db.insert(links).values(data).returning();
  return link;
}

export async function deleteLinkById(id: number, userId: string) {
  await db.delete(links).where(and(eq(links.id, id), eq(links.userId, userId)));
}
```

```ts
// app/dashboard/actions.ts
'use server';

import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { insertLink } from '@/data/links';

const createLinkSchema = z.object({
  url: z.url(),
  slug: z.string().min(3).max(32),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;

type ActionResult = { success: true } | { success: false; error: string };

export async function createLink(input: CreateLinkInput): Promise<ActionResult> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };

  const parsed = createLinkSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: 'Invalid input' };

  await insertLink({ ...parsed.data, userId });
  revalidatePath('/dashboard');
  return { success: true };
}
```

```tsx
// components/create-link-form.tsx (Client Component)
'use client';

import { createLink } from '@/app/dashboard/actions';
// call `await createLink({ url, slug })` from an event handler; never pass FormData
```
