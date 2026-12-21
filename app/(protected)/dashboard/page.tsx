import type { Metadata } from "next";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

import {
  GitBranch,
  Database,
  GitPullRequest,
  CreditCard,
  ArrowUpRight,
  ArrowRight,
} from "lucide-react";

import { requireAuth } from "@/features/auth/actions";
import { getDashboardOverview } from "@/features/dashboard/server/overview";
import { DashboardHeader } from "@/features/dashboard/components/dashboard-header";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Overview",
};

function ReviewStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    reviewed: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    processing: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    pending: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    rate_limited: "bg-red-500/10 text-red-600 dark:text-red-400",
    failed: "bg-red-500/10 text-red-600 dark:text-red-400",
  };

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize",
        styles[status] ?? "bg-muted text-muted-foreground",
      )}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

export default async function DashboardPage() {
  const session = await requireAuth();

  const overview = await getDashboardOverview(session.user.id);

  const {
    connected,
    totalRepos,
    syncedRepos,
    subscription,
    usage,
    recentPullRequests,
  } = overview;

  const isPro = subscription.plan === "pro";

  const remainingReviews =
    usage.limit === null ? null : Math.max(0, usage.limit - usage.used);

  const usagePercentage =
    usage.limit === null ? 0 : Math.min(100, (usage.used / usage.limit) * 100);

  const firstName = session.user.name.split(" ")[0];

  return (
    <>
      <DashboardHeader
        title="Overview"
        description="Track your repositories, AI reviews and subscription."
      />

      <div className="flex flex-1 flex-col gap-8 p-6">
        {/* Welcome Section */}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Welcome back, {firstName}
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Here&apos;s what&apos;s happening with your code reviews.
            </p>
          </div>

          <Link
            href={DASHBOARD_ROUTES.repos}
            className={buttonVariants({ variant: "outline" })}
          >
            View repositories
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {/* GitHub Connection Warning */}

        {!connected && (
          <Card className="border-amber-500/30 bg-amber-500/5">
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <p className="font-medium">Connect your GitHub account</p>

                <p className="mt-1 text-sm text-muted-foreground">
                  Install the GitHub App to start reviewing your repositories.
                </p>
              </div>

              <Link href={DASHBOARD_ROUTES.github} className={buttonVariants()}>
                Connect GitHub
                <ArrowRight className="size-4" />
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Statistics Cards */}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* Connected Repositories */}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Connected repositories
              </CardTitle>

              <GitBranch className="size-5 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="text-3xl font-semibold tracking-tight">
                {totalRepos ?? "—"}
              </div>

              <p className="mt-2 text-xs text-muted-foreground">
                {totalRepos === null
                  ? "GitHub count temporarily unavailable"
                  : "Repositories accessible to CodeTrace"}
              </p>
            </CardContent>
          </Card>

          {/* Synced Repositories */}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Synced repositories
              </CardTitle>

              <Database className="size-5 text-emerald-500" />
            </CardHeader>

            <CardContent>
              <div className="text-3xl font-semibold tracking-tight">
                {syncedRepos}
              </div>

              <p className="mt-2 text-xs text-muted-foreground">
                Indexed codebases for contextual reviews
              </p>
            </CardContent>
          </Card>

          {/* Review Usage */}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Reviews this month
              </CardTitle>

              <GitPullRequest className="size-5 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="text-3xl font-semibold tracking-tight">
                {usage.used}

                <span className="ml-1 text-lg font-normal text-muted-foreground">
                  / {usage.limit ?? "∞"}
                </span>
              </div>

              {usage.limit !== null ? (
                <>
                  <div
                    className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-label="Monthly review usage"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={usagePercentage}
                  >
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        usagePercentage >= 100
                          ? "bg-red-500"
                          : "bg-emerald-500",
                      )}
                      style={{
                        width: `${usagePercentage}%`,
                      }}
                    />
                  </div>

                  <p className="mt-2 text-xs text-muted-foreground">
                    {remainingReviews} reviews remaining
                  </p>
                </>
              ) : (
                <p className="mt-2 text-xs text-muted-foreground">
                  Unlimited reviews on your Pro plan
                </p>
              )}
            </CardContent>
          </Card>

          {/* Subscription Plan */}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Current plan
              </CardTitle>

              <CreditCard className="size-5 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="text-3xl font-semibold tracking-tight capitalize">
                {subscription.plan}
              </div>

              <Link
                href={DASHBOARD_ROUTES.settings}
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
              >
                {isPro ? "Manage subscription" : "Upgrade to Pro"}
                <ArrowUpRight className="size-3" />
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Recent Pull Requests */}

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <CardTitle className="text-lg">Recent pull requests</CardTitle>

              <Link
                href={DASHBOARD_ROUTES.pullRequest}
                className={buttonVariants({
                  variant: "ghost",
                  size: "sm",
                })}
              >
                View all
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <p className="text-sm text-muted-foreground">
              Your latest pull requests and their review status.
            </p>
          </CardHeader>

          <CardContent>
            {recentPullRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                <div className="flex size-12 items-center justify-center rounded-xl bg-muted">
                  <GitPullRequest className="size-6 text-muted-foreground" />
                </div>

                <p className="font-medium">No pull requests yet</p>

                <p className="max-w-sm text-sm text-muted-foreground">
                  Create a pull request in a connected GitHub repository to
                  receive your first AI review.
                </p>

                <Link
                  href={
                    connected ? DASHBOARD_ROUTES.repos : DASHBOARD_ROUTES.github
                  }
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                  })}
                >
                  {connected ? "View repositories" : "Connect GitHub"}
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {recentPullRequests.map((pr) => (
                  <div
                    key={pr.id}
                    className="flex flex-wrap items-center justify-between gap-4 py-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/50">
                        <GitPullRequest className="size-5 text-muted-foreground" />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {pr.title}
                        </p>

                        <p className="truncate text-xs text-muted-foreground">
                          {pr.repoFullName} #{pr.prNumber}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(pr.updatedAt), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <ReviewStatusBadge status={pr.status} />

                      <a
                        href={`https://github.com/${pr.repoFullName
                          .split("/")
                          .map(encodeURIComponent)
                          .join("/")}/pull/${pr.prNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="View pull request on GitHub"
                        className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <ArrowUpRight className="size-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
