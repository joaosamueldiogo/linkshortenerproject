import Link from "next/link";
import { Show, SignUpButton } from "@clerk/nextjs";
import {
  ArrowRightIcon,
  BarChart3Icon,
  LinkIcon,
  PencilLineIcon,
  ShieldCheckIcon,
  ZapIcon,
} from "lucide-react";
import { Suspense } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const features = [
  {
    icon: ZapIcon,
    title: "Instant short links",
    description:
      "Paste a long URL and get a clean, shareable link in a single click.",
  },
  {
    icon: PencilLineIcon,
    title: "Custom slugs",
    description:
      "Pick a memorable slug so your links are easy to read, say and remember.",
  },
  {
    icon: BarChart3Icon,
    title: "Click tracking",
    description:
      "See how often each link is opened so you know what's working.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Private by default",
    description:
      "Your links live in your own account. Only you can manage or delete them.",
  },
];

const steps = [
  { title: "Sign up", description: "Create a free account in seconds." },
  {
    title: "Paste your URL",
    description: "Add any long link and an optional slug.",
  },
  {
    title: "Share it",
    description: "Copy your short link and send it anywhere.",
  },
];

function PrimaryCta() {
  return (
    <Suspense>
      <Show when="signed-out">
        <SignUpButton>
          <Button size="lg">
            Get started for free
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </SignUpButton>
      </Show>
      <Show when="signed-in">
        <Button
          size="lg"
          nativeButton={false}
          render={<Link href="/dashboard" />}
        >
          Go to dashboard
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </Show>
    </Suspense>
  );
}

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto flex w-full max-w-4xl flex-col items-center gap-6 px-6 py-20 text-center sm:py-28">
        <Badge variant="secondary">
          <LinkIcon data-icon="inline-start" />
          Free link shortener
        </Badge>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
          Short links. Big impact.
        </h1>
        <p className="max-w-2xl text-lg text-balance text-muted-foreground">
          Turn long, messy URLs into short, memorable links you can share
          anywhere — and keep track of every click.
        </p>
        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <PrimaryCta />
          <Button
            variant="outline"
            size="lg"
            nativeButton={false}
            render={<a href="#features" />}
          >
            See features
          </Button>
        </div>
      </section>

      <Separator />

      <section
        id="features"
        className="mx-auto flex w-full max-w-5xl scroll-mt-4 flex-col gap-10 px-6 py-20"
      >
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            Everything you need to share smarter
          </h2>
          <p className="text-muted-foreground">
            Simple tools to create, manage and measure your links.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {features.map((feature) => (
            <Card key={feature.title}>
              <CardHeader>
                <feature.icon className="text-primary" />
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <Separator />

      <section className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-20">
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            How it works
          </h2>
          <p className="text-muted-foreground">
            From long URL to short link in three steps.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {steps.map((step, index) => (
            <Card key={step.title}>
              <CardHeader>
                <Badge variant="outline">Step {index + 1}</Badge>
                <CardTitle>{step.title}</CardTitle>
                <CardDescription>{step.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <Separator />

      <section className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-6 py-20 text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-balance">
          Ready to shorten your first link?
        </h2>
        <p className="text-muted-foreground">
          Join for free and start sharing cleaner links today.
        </p>
        <PrimaryCta />
      </section>
    </main>
  );
}
