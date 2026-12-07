---
description: Auth rules - all authentication and authorization in this app is handled exclusively by Clerk.
applyTo: "app/**/*.{ts,tsx},components/**/*.{ts,tsx},lib/**/*.ts,db/**/*.ts,proxy.ts"
---

# Auth Guidelines (Clerk)

**All auth in this app is handled via Clerk (`@clerk/nextjs`). Auth MUST NOT be handled any other way.** Do not add or suggest NextAuth/Auth.js, Better Auth, Lucia, Supabase Auth, custom JWT/session/cookie logic, hand-rolled login or password handling, or any other auth library or home-grown mechanism.

## Required skill

Any time Clerk-related code is generated or changed (middleware/`proxy.ts`, `auth()`, `currentUser()`, hooks, `<Show>`, sign-in/up UI, Server Actions, Route Handlers, caching, token handling), load the `clerk-nextjs-patterns` skill ([.agents/skills/clerk-nextjs-patterns/SKILL.md](../../.agents/skills/clerk-nextjs-patterns/SKILL.md)) first and follow it. Use its references as the source of truth:
[server-vs-client](../../.agents/skills/clerk-nextjs-patterns/references/server-vs-client.md), [middleware-strategies](../../.agents/skills/clerk-nextjs-patterns/references/middleware-strategies.md), [server-actions](../../.agents/skills/clerk-nextjs-patterns/references/server-actions.md), [api-routes](../../.agents/skills/clerk-nextjs-patterns/references/api-routes.md), [caching-auth](../../.agents/skills/clerk-nextjs-patterns/references/caching-auth.md).

For initial setup, custom flows, orgs, webhooks, or testing, use the matching skills (`clerk-setup`, `clerk-custom-ui`, `clerk-orgs`, `clerk-webhooks`, `clerk-testing`).

## Project setup

- Next.js App Router; `<ClerkProvider>` wraps the app in `app/layout.tsx`.
- Middleware lives in `proxy.ts` (not `middleware.ts`) and uses `clerkMiddleware()` from `@clerk/nextjs/server`. Keep it bare; do not add `createRouteMatcher` (deprecated).
- Env vars: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` in `.env.local`. Never commit keys or hardcode them.

## Rules

**Protecting resources**
- Protect each page, Route Handler, and Server Action individually: call `await auth.protect()` (or check `await auth()`) in the resource itself. Middleware alone is not protection.
- Route Handlers / Server Actions: return `401` when not signed in, `403` when signed in without permission.
- Every database query for user data must be scoped by the Clerk `userId` from `await auth()` — never trust a user ID sent from the client.

**Server vs client**
- Server: `await auth()` / `currentUser()` from `@clerk/nextjs/server` (always `await`).
- Client: `useAuth()` / `useUser()` hooks from `@clerk/nextjs`. Never mix the two.
- Conditional rendering: use `<Show when="signed-in" | "signed-out">`, not `<SignedIn>`/`<SignedOut>`.

**Cache Components / Suspense**
- Wrap `<Show>` in Server Components, and any Server Component calling `auth()`/`currentUser()`, in `<Suspense>`. Keep the default-export page synchronous when it reads auth data.
- Never call `auth()` inside `'use cache'`; read `userId` outside and pass it in as an argument.

**UI**
- Use Clerk's prebuilt components (`SignInButton`, `SignUpButton`, `UserButton`, `<SignIn />`, `<SignUp />`) for auth UI; do not build custom credential forms unless using Clerk's custom flow hooks per `clerk-custom-ui`.
- Any surrounding UI (buttons, layout, cards) must still follow [ui.instructions.md](./ui.instructions.md) (shadcn/ui only).
