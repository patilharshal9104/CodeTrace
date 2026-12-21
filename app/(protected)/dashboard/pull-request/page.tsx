import type { Metadata } from "next";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  GitPullRequest,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Sparkles,
  GitBranch,
  Clock,
} from "lucide-react";

import { requireAuth } from "@/features/auth/actions";
import { getReviewHistory } from "@/features/reviews/server/review-history";
import { DashboardHeader } from "@/features/dashboard/components/dashboard-header";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pull Requests",
};

type PullRequestsPageProps = {
  searchParams: Promise<{
    search?: string;
    status?: string;
    page?: string;
  }>;
};

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "reviewed", label: "Reviewed" },
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "rate_limited", label: "Rate limited" },
  { value: "failed", label: "Failed" },
];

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
        "inline-flex shrink-0 rounded-full px-2.5 py-1 text-xs font-medium capitalize",
        styles[status] ?? "bg-muted text-muted-foreground",
      )}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

function buildPageUrl(page: number, search: string, status: string) {
  const params = new URLSearchParams();

  params.set("page", String(page));

  if (search) {
    params.set("search", search);
  }

  if (status !== "all") {
    params.set("status", status);
  }

  return `${DASHBOARD_ROUTES.pullRequest}?${params.toString()}`;
}

function getGithubPrUrl(repoFullName: string, prNumber: number) {
  const repository = repoFullName.split("/").map(encodeURIComponent).join("/");

  return `https://github.com/${repository}/pull/${prNumber}`;
}

export default async function PullRequestsPage({
  searchParams,
}: PullRequestsPageProps) {
  const session = await requireAuth();

  const params = await searchParams;

  const search =
    typeof params.search === "string" ? params.search.trim().slice(0, 200) : "";

  const status =
    typeof params.status === "string" &&
    STATUS_OPTIONS.some((option) => option.value === params.status)
      ? params.status
      : "all";

  const requestedPage = Number(params.page ?? "1");

  const { connected, pullRequests, totalCount, totalPages, page } =
    await getReviewHistory(session.user.id, {
      search,
      status,
      page: requestedPage,
    });

  return (
    <>
      <DashboardHeader
        title="Pull Requests"
        description="Explore your pull requests and AI-generated code reviews."
      />

      <div className="flex flex-1 flex-col gap-6 p-6">
        {/* Page Heading */}

        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Review history
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {totalCount} pull requests found
          </p>
        </div>

        {/* Search and Filter */}

        {connected && (
          <form
            action={DASHBOARD_ROUTES.pullRequest}
            method="GET"
            className="flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative w-full sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                name="search"
                aria-label="Search pull requests"
                placeholder="Search repositories or PR titles..."
                defaultValue={search}
                maxLength={200}
                className="pl-9"
              />
            </div>

            <select
              name="status"
              aria-label="Filter by review status"
              defaultValue={status}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <Button type="submit" variant="outline">
              Apply filters
            </Button>

            {(search || status !== "all") && (
              <Link
                href={DASHBOARD_ROUTES.pullRequest}
                className={buttonVariants({
                  variant: "ghost",
                })}
              >
                Clear filters
              </Link>
            )}
          </form>
        )}

        {/* GitHub Not Connected */}

        {!connected ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
              <GitPullRequest className="size-10 text-muted-foreground" />

              <h2 className="font-semibold">Connect your GitHub account</h2>

              <p className="max-w-sm text-sm text-muted-foreground">
                Install the CodeTrace GitHub App to receive automatic pull
                request reviews.
              </p>

              <Link href={DASHBOARD_ROUTES.github} className={buttonVariants()}>
                Connect GitHub
              </Link>
            </CardContent>
          </Card>
        ) : pullRequests.length === 0 ? (
          /* Empty State */

          <Card>
            <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
              <GitPullRequest className="size-10 text-muted-foreground" />

              <h2 className="font-semibold">No pull requests found</h2>

              <p className="max-w-sm text-sm text-muted-foreground">
                {search || status !== "all"
                  ? "Try changing your search or review status."
                  : "Create a pull request in a connected repository to receive your first AI review."}
              </p>
            </CardContent>
          </Card>
        ) : (
          /* Pull Request Cards */

          <div className="space-y-4">
            {pullRequests.map((pr) => (
              <Card key={pr.id} className="overflow-hidden py-0">
                <details className="group">
                  {/* Collapsed Header */}

                  <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden">
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/50">
                        <GitPullRequest className="size-5 text-emerald-500" />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold">
                          {pr.title}
                        </h3>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {pr.repoFullName} #{pr.prNumber}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          {pr.authorLogin && <span>@{pr.authorLogin}</span>}

                          <span className="flex items-center gap-1">
                            <GitBranch className="size-3" />
                            {pr.baseBranch}
                          </span>

                          <span className="flex items-center gap-1">
                            <Clock className="size-3" />
                            {formatDistanceToNow(new Date(pr.updatedAt), {
                              addSuffix: true,
                            })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <ReviewStatusBadge status={pr.status} />

                      <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
                    </div>
                  </summary>

                  {/* Expanded Review */}

                  <div className="border-t border-border p-5 sm:p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Sparkles className="size-5 text-emerald-500" />

                        <h3 className="font-semibold">AI-generated review</h3>
                      </div>

                      <a
                        href={getGithubPrUrl(pr.repoFullName, pr.prNumber)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        View on GitHub
                        <ArrowUpRight className="size-3.5" />
                      </a>
                    </div>

                    {pr.reviewComment ? (
                      /* Render AI Markdown */

                      <div
                        className="
                          overflow-hidden text-sm leading-relaxed
                          [&_h1]:mb-4 [&_h1]:mt-6 [&_h1]:text-2xl
                          [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-xl
                          [&_h3]:mb-3 [&_h3]:mt-5 [&_h3]:text-lg
                          [&_h1]:font-semibold
                          [&_h2]:font-semibold
                          [&_h3]:font-semibold
                          [&_p]:my-3
                          [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6
                          [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6
                          [&_li]:my-1
                          [&_strong]:font-semibold
                          [&_pre]:my-4 [&_pre]:overflow-x-auto
                          [&_pre]:rounded-lg [&_pre]:bg-muted
                          [&_pre]:p-4
                          [&_code]:rounded [&_code]:bg-muted
                          [&_code]:px-1 [&_code]:font-mono
                          [&_pre_code]:bg-transparent
                          [&_pre_code]:px-0
                          [&_blockquote]:my-4
                          [&_blockquote]:border-l-2
                          [&_blockquote]:border-emerald-500
                          [&_blockquote]:pl-4
                          [&_hr]:my-5 [&_hr]:border-border
                          [&_a]:break-all
                          [&_table]:my-4
                          [&_th]:border [&_th]:p-2
                          [&_td]:border [&_td]:p-2
                          [&_table]:block [&_table]:overflow-x-auto
                        "
                      >
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          skipHtml
                          disallowedElements={["img"]}
                          components={{
                            a: ({ children }) => <span>{children}</span>,
                          }}
                        >
                          {pr.reviewComment}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      /* Review Pending / Unavailable */

                      <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                        {pr.status === "rate_limited"
                          ? "The monthly review limit has been reached."
                          : pr.status === "failed"
                            ? "The AI review could not be generated."
                            : pr.status === "reviewed"
                              ? "No review content was recorded for this pull request."
                              : "The AI review is not available yet."}
                      </div>
                    )}

                    {pr.reviewedAt && (
                      <p className="mt-6 border-t border-border pt-4 text-xs text-muted-foreground">
                        Reviewed{" "}
                        {formatDistanceToNow(new Date(pr.reviewedAt), {
                          addSuffix: true,
                        })}
                      </p>
                    )}
                  </div>
                </details>
              </Card>
            ))}
          </div>
        )}

        {/* Pagination */}

        {connected && totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              Page {page} of {totalPages}
            </p>

            <div className="flex items-center gap-2">
              {page > 1 ? (
                <Link
                  href={buildPageUrl(page - 1, search, status)}
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                  })}
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Link>
              ) : (
                <Button variant="outline" size="sm" disabled>
                  <ChevronLeft className="size-4" />
                  Previous
                </Button>
              )}

              {page < totalPages ? (
                <Link
                  href={buildPageUrl(page + 1, search, status)}
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                  })}
                >
                  Next
                  <ChevronRight className="size-4" />
                </Link>
              ) : (
                <Button variant="outline" size="sm" disabled>
                  Next
                  <ChevronRight className="size-4" />
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
