import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  GitPullRequest,
  GitBranch,
  Database,
  Sparkles,
  Bug,
  Code,
  Check,
  CircleCheck,
} from "lucide-react";

import { getServerSession } from "@/features/auth/actions";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: GitPullRequest,
    title: "Automatic PR Reviews",
    description:
      "Create a pull request on GitHub and CodeTrace automatically generates an AI-powered code review.",
  },
  {
    icon: Database,
    title: "Codebase Understanding",
    description:
      "Sync your repositories to provide AI with relevant context from your existing codebase.",
  },
  {
    icon: Bug,
    title: "Detect Potential Issues",
    description:
      "Identify potential bugs, security vulnerabilities, performance issues and edge cases.",
  },
  {
    icon: Code,
    title: "Actionable Suggestions",
    description:
      "Receive practical suggestions explaining what could be improved and why.",
  },
  {
    icon: GitBranch,
    title: "GitHub Integration",
    description:
      "Connect selected public and private repositories and receive reviews directly on GitHub.",
  },
  {
    icon: Sparkles,
    title: "Context-Aware AI",
    description:
      "Retrieval-augmented generation helps reviews understand code beyond the current changes.",
  },
];

const steps = [
  {
    title: "Connect GitHub",
    description: "Sign in with GitHub and install the CodeTrace GitHub App.",
  },
  {
    title: "Sync your repository",
    description:
      "Index your codebase to give AI additional context about your project.",
  },
  {
    title: "Create a pull request",
    description:
      "CodeTrace analyzes your changes and posts an AI review directly on GitHub.",
  },
];

const faqs = [
  {
    question: "Does CodeTrace support private repositories?",
    answer:
      "Yes. You can install the GitHub App on the public or private repositories you choose to connect.",
  },
  {
    question: "Do I need to change my existing workflow?",
    answer:
      "No. Continue creating pull requests on GitHub as usual. CodeTrace receives the event and generates a review automatically.",
  },
  {
    question: "Why should I sync my repository?",
    answer:
      "Syncing allows CodeTrace to retrieve relevant existing code and provide more context-aware AI reviews.",
  },
  {
    question: "Can I use CodeTrace for free?",
    answer: "Yes. The Free plan includes up to 5 AI code reviews per month.",
  },
];

export default async function Home() {
  const session = await getServerSession();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navbar */}

      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-xl">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-lg bg-emerald-500 text-white">
              <GitPullRequest className="size-5" />
            </span>

            <span className="text-xl font-semibold tracking-tight">
              CodeTrace
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a
              href="#features"
              className="transition-colors hover:text-foreground"
            >
              Features
            </a>

            <a
              href="#how-it-works"
              className="transition-colors hover:text-foreground"
            >
              How it works
            </a>

            <a
              href="#pricing"
              className="transition-colors hover:text-foreground"
            >
              Pricing
            </a>
          </div>

          <div className="flex items-center gap-3">
            <ModeToggle />

            <Link
              href="/sign-in"
              className={buttonVariants({ variant: "outline" })}
            >
              Sign in
            </Link>
          </div>
        </nav>
      </header>

      <main>
        {/* Hero Section */}

        <section className="relative overflow-hidden border-b border-border">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.12),transparent_65%)]" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 py-24 lg:grid-cols-2 lg:py-32">
            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <Sparkles className="size-4" />
                AI-powered code reviews
              </div>

              <h1 className="text-5xl font-semibold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
                Ship better code.
                <span className="block text-emerald-600 dark:text-emerald-400">
                  Review smarter.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
                CodeTrace understands your codebase and automatically reviews
                your GitHub pull requests. Find potential bugs, improve code
                quality, and spend more time building.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/sign-in"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "bg-emerald-600 text-white hover:bg-emerald-700",
                  )}
                >
                  Get started for free
                  <ArrowRight className="size-4" />
                </Link>

                <a
                  href="#how-it-works"
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                  })}
                >
                  See how it works
                </a>
              </div>

              <p className="mt-5 text-sm text-muted-foreground">
                5 free AI reviews every month.
              </p>
            </div>

            {/* Illustrative Review Preview */}

            <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-100 shadow-2xl">
              <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
                <div className="flex items-center gap-2">
                  <GitPullRequest className="size-5 text-emerald-400" />
                  <span className="text-sm font-medium">Pull request #42</span>
                </div>

                <span className="text-xs text-zinc-400">Example review</span>
              </div>

              <div className="border-b border-zinc-800 p-5">
                <p className="mb-3 text-xs text-zinc-400">
                  src/services/user.ts
                </p>

                <pre className="overflow-x-auto font-mono text-xs leading-7 sm:text-sm">
                  <code>
                    <span className="text-violet-400">{"async function "}</span>
                    <span className="text-blue-300">{"getUser(id) "}</span>
                    {"{\n"}
                    <span className="text-zinc-300">
                      {"  const user = await db.findUser(id);\n"}
                    </span>
                    <span className="text-red-400">
                      {"- return user.email;\n"}
                    </span>
                    <span className="text-emerald-400">
                      {"+ return user?.email ?? null;\n"}
                    </span>
                    {"}"}
                  </code>
                </pre>
              </div>

              <div className="space-y-5 p-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/15">
                    <Sparkles className="size-5 text-emerald-400" />
                  </div>

                  <div>
                    <p className="text-sm font-medium">CodeTrace AI</p>
                    <p className="text-xs text-zinc-400">
                      Automated code review
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
                  <p className="text-sm font-medium text-amber-400">
                    Potential runtime error
                  </p>

                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    If the requested user does not exist, accessing user.email
                    could cause an error. Consider handling the missing user
                    explicitly.
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-emerald-400">
                  <CircleCheck className="size-4" />
                  Review completed
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}

        <section
          id="features"
          className="mx-auto max-w-7xl scroll-mt-24 px-6 py-24"
        >
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Everything you need for smarter code reviews
            </h2>

            <p className="mt-4 text-muted-foreground">
              Built to fit into your existing GitHub workflow.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-xl border border-border bg-card p-7 transition-colors hover:border-emerald-500/50"
                >
                  <div className="mb-5 flex size-11 items-center justify-center rounded-lg bg-emerald-500/10">
                    <Icon className="size-5 text-emerald-600 dark:text-emerald-400" />
                  </div>

                  <h3 className="text-lg font-semibold">{feature.title}</h3>

                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How It Works */}

        <section
          id="how-it-works"
          className="scroll-mt-24 border-y border-border bg-muted/30"
        >
          <div className="mx-auto max-w-7xl px-6 py-24">
            <div className="mb-14 text-center">
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                From repository to review
              </h2>

              <p className="mt-4 text-muted-foreground">
                Get started in three simple steps.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {steps.map((step, index) => (
                <div key={step.title} className="text-center">
                  <div className="mx-auto mb-6 flex size-14 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-xl font-semibold text-emerald-600 dark:text-emerald-400">
                    {index + 1}
                  </div>

                  <h3 className="text-xl font-semibold">{step.title}</h3>

                  <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}

        <section
          id="pricing"
          className="mx-auto max-w-5xl scroll-mt-24 px-6 py-24"
        >
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Simple, transparent pricing
            </h2>

            <p className="mt-4 text-muted-foreground">
              Start for free and upgrade when you need more.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Free Plan */}

            <div className="flex flex-col rounded-2xl border border-border bg-card p-8">
              <h3 className="text-xl font-semibold">Free</h3>

              <p className="mt-2 text-sm text-muted-foreground">
                For individual developers getting started.
              </p>

              <div className="my-8 flex items-baseline gap-2">
                <span className="text-5xl font-semibold">₹0</span>

                <span className="text-muted-foreground">/month</span>
              </div>

              <ul className="mb-8 flex-1 space-y-4 text-sm">
                {[
                  "5 AI code reviews per month",
                  "GitHub integration",
                  "Repository synchronization",
                  "Context-aware AI reviews",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <Check className="size-4 shrink-0 text-emerald-500" />
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                href="/sign-in"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                })}
              >
                Get started
              </Link>
            </div>

            {/* Pro Plan */}

            <div className="flex flex-col rounded-2xl border border-emerald-500/50 bg-emerald-500/5 p-8">
              <h3 className="text-xl font-semibold">Pro</h3>

              <p className="mt-2 text-sm text-muted-foreground">
                For developers who review code regularly.
              </p>

              <div className="my-8">
                <span className="text-3xl font-semibold">
                  Pricing coming soon
                </span>
              </div>

              <ul className="mb-8 flex-1 space-y-4 text-sm">
                {[
                  "Everything in Free",
                  "Unlimited AI code reviews",
                  "GitHub integration",
                  "Context-aware AI reviews",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <Check className="size-4 shrink-0 text-emerald-500" />
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                href="/sign-in"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "bg-emerald-600 text-white hover:bg-emerald-700",
                )}
              >
                Create an account
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ Section */}

        <section className="border-t border-border bg-muted/20">
          <div className="mx-auto max-w-3xl px-6 py-24">
            <h2 className="mb-12 text-center text-3xl font-semibold tracking-tight">
              Frequently asked questions
            </h2>

            <div className="space-y-3">
              {faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="rounded-xl border border-border bg-card p-5"
                >
                  <summary className="cursor-pointer text-sm font-medium">
                    {faq.question}
                  </summary>

                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}

        <section className="mx-auto max-w-5xl px-6 py-24 text-center">
          <h2 className="text-4xl font-semibold tracking-tight">
            Ready to improve your code reviews?
          </h2>

          <p className="mt-4 text-muted-foreground">
            Connect your GitHub account and let CodeTrace review your next pull
            request.
          </p>

          <Link
            href="/sign-in"
            className={cn(
              buttonVariants({ size: "lg" }),
              "mt-8 bg-emerald-600 text-white hover:bg-emerald-700",
            )}
          >
            Get started for free
            <ArrowRight className="size-4" />
          </Link>
        </section>
      </main>

      {/* Footer */}

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-6 py-8 sm:flex-row">
          <Link href="/" className="flex items-center gap-2">
            <GitPullRequest className="size-5 text-emerald-500" />
            <span className="font-semibold">CodeTrace</span>
          </Link>

          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} CodeTrace.
          </p>

          <div className="flex gap-5 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground">
              Features
            </a>

            <a href="#pricing" className="hover:text-foreground">
              Pricing
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
