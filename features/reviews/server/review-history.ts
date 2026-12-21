import { prisma } from "@/lib/db";
import { getUserInstallationId } from "@/features/github/server/installation";

const PAGE_SIZE = 10;

const REVIEW_STATUSES = [
  "pending",
  "processing",
  "reviewed",
  "rate_limited",
  "failed",
];

type ReviewHistoryOptions = {
  page?: number;
  search?: string;
  status?: string;
};

export async function getReviewHistory(
  userId: string,
  options: ReviewHistoryOptions = {},
) {
  const installationId = await getUserInstallationId(userId);

  if (!installationId) {
    return {
      connected: false,
      pullRequests: [],
      totalCount: 0,
      totalPages: 1,
      page: 1,
    };
  }

  const search = options.search?.trim().slice(0, 200) ?? "";

  const status = REVIEW_STATUSES.includes(options.status ?? "")
    ? options.status
    : undefined;

  const where = {
    installationId,

    ...(status ? { status } : {}),

    ...(search
      ? {
          OR: [
            {
              title: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              repoFullName: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),
  };

  const totalCount = await prisma.pullRequest.count({
    where,
  });

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const requestedPage = options.page ?? 1;

  const page = Number.isSafeInteger(requestedPage)
    ? Math.min(Math.max(1, requestedPage), totalPages)
    : 1;

  const pullRequests = await prisma.pullRequest.findMany({
    where,

    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],

    skip: (page - 1) * PAGE_SIZE,

    take: PAGE_SIZE,

    select: {
      id: true,
      repoFullName: true,
      prNumber: true,
      title: true,
      authorLogin: true,
      baseBranch: true,
      status: true,
      reviewComment: true,
      reviewedAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return {
    connected: true,
    pullRequests,
    totalCount,
    totalPages,
    page,
  };
}
