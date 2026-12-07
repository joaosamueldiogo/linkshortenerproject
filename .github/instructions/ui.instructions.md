---
description: UI rules - all UI must be built with shadcn/ui components (Base UI, base-nova style, Tailwind v4, Lucide icons).
applyTo: "app/**/*.tsx,components/**/*.tsx,app/**/*.css"
---

# UI Guidelines (shadcn/ui)

**All UI in this app MUST be built with shadcn/ui components.** Do not create custom components unless absolutely necessary — i.e. no shadcn component, block or registry item can do the job, even composed. When in doubt, compose existing shadcn components instead.

Before writing or changing any UI, load the `shadcn` skill ([.agents/skills/shadcn/SKILL.md](../../.agents/skills/shadcn/SKILL.md)) and follow it. Its rule files are the source of truth for up-to-date usage:
[styling](../../.agents/skills/shadcn/rules/styling.md), [forms](../../.agents/skills/shadcn/rules/forms.md), [composition](../../.agents/skills/shadcn/rules/composition.md), [icons](../../.agents/skills/shadcn/rules/icons.md), [base-vs-radix](../../.agents/skills/shadcn/rules/base-vs-radix.md).

## Project setup (see `components.json`)

- Style `base-nova`, **base: Base UI** (`@base-ui/react`) — not Radix.
- Tailwind v4; global CSS and theme variables live in `app/globals.css` (edit it, never create another CSS file).
- Icons: `lucide-react`. Utils: `cn()` from `@/lib/utils`.
- Aliases: `@/components`, `@/components/ui`, `@/lib`, `@/hooks`. Never hardcode other prefixes.
- Next.js App Router with RSC: add `"use client"` only to files using state, effects, event handlers or browser APIs.

## Workflow

1. Check what is installed in `components/ui/` (or `npx shadcn@latest info`) before importing. Don't import components that haven't been added; don't re-add ones that exist.
2. Find components with `npx shadcn@latest search`; read docs with `npx shadcn@latest docs <component>` and fetch the URLs **before** using a component.
3. Install with `npx shadcn@latest add <component>`. Never hand-write files in `components/ui/`, and never fetch shadcn source from GitHub manually.
4. If no registry is specified for a block, ask which one to use; don't guess.
5. After adding, read the generated files: verify imports, composition, and the rules below. Never use `--overwrite` without explicit approval.
6. Don't edit files in `components/ui/` for one-off styling; use variants/props and `className` for layout at the call site. Change them only for deliberate, app-wide design changes.

## Rules

**Composition**
- Compose, don't reinvent: settings = `Tabs` + `Card` + form controls; lists = `Table`/`Card`/`Badge`; etc.
- Use the full `Card` structure (`CardHeader`/`CardTitle`/`CardDescription`/`CardContent`/`CardFooter`).
- Items live inside their group (`SelectItem` in `SelectGroup`, `DropdownMenuItem` in `DropdownMenuGroup`, `CommandItem` in `CommandGroup`).
- `Dialog`, `Sheet`, `Drawer`, `AlertDialog` always need a Title (`sr-only` if hidden). `TabsTrigger` only inside `TabsList`. `Avatar` always has `AvatarFallback`.
- Use `Alert` for callouts, `Empty` for empty states, `Separator` instead of `<hr>`/border divs, `Skeleton` for loading, `Badge` for status/labels, `Spinner` for pending state.
- Button has no `isLoading`: compose `Spinner` + `data-icon` + `disabled`.
- Base UI: custom triggers use the `render` prop, **not** `asChild` (check [base-vs-radix.md](../../.agents/skills/shadcn/rules/base-vs-radix.md) for exact usage, plus Select/ToggleGroup/Slider/Accordion differences).
- Toasts: use the `toast` component for Base UI (`toast.add()`), not `sonner`.

**Forms**
- Layout with `FieldGroup` + `Field` (+ `FieldLabel`, `FieldDescription`, `FieldError`); never `div` with `space-y-*`/`grid gap-*`.
- Validation: `data-invalid` on `Field` and `aria-invalid` on the control. Disabled: `data-disabled` on `Field`, `disabled` on the control.
- Inputs with addons/buttons: `InputGroup` + `InputGroupInput`/`InputGroupTextarea` + `InputGroupAddon`.
- 2–7 options: `ToggleGroup`. Related checkboxes/radios: `FieldSet` + `FieldLegend`.

**Styling**
- Semantic tokens only (`bg-background`, `text-muted-foreground`, `bg-primary`) — no raw colors (`bg-blue-500`) and no manual `dark:` color overrides.
- Prefer built-in variants/sizes (`variant="outline"`, `size="sm"`) over custom styles.
- `className` is for layout (spacing, sizing, positioning), not for overriding component colors or typography.
- Use `flex` + `gap-*` (never `space-x-*`/`space-y-*`); `size-*` when width = height; `truncate` shorthand; `cn()` for conditional classes.
- No manual `z-index` on overlay components.

**Icons**
- Lucide icons only. Inside `Button` use `data-icon="inline-start"`/`"inline-end"`.
- No sizing classes (`size-4`, `w-4 h-4`) on icons inside shadcn components.
- Pass icons as component objects (`icon={CheckIcon}`), not string keys.

## Allowed custom components

A custom component is acceptable only when it composes shadcn components into a reusable app-specific unit (e.g. a `LinkForm` built from `Field`, `Input`, `Button`) or wraps behavior shadcn doesn't provide. It must still:

- Be built entirely from shadcn components for its markup (no hand-rolled buttons, inputs, cards, modals, etc.).
- Live in `components/` (not `components/ui/`, which is reserved for shadcn-managed files).
- Follow every rule above.
