import { prisma } from "@/lib/db";
import { getUserInstallationId } from "@/features/github/server/installation";
import { getInstallationReposPage } from "@/features/github/server/repos";
import { getUserSubscription } from "@/features/billing/server/subscription";
import { getUsageSummary } from "@/features/billing/server/usage";

export async function getDashboardOverview(userId: string) {
  const [installationId, subscription, usage] = await Promise.all([
    getUserInstallationId(userId),
    getUserSubscription(userId),
    getUsageSummary(userId),
  ]);

  if (!installationId) {
    return {
      connected: false,
      totalRepos: 0,
      syncedRepos: 0,
      subscription,
      usage,
      recentPullRequests: [],
    };
  }

  const [totalRepos, syncedRepos, recentPullRequests] = await Promise.all([
    getInstallationReposPage(installationId)
      .then((data) => data.totalCount)
      .catch(() => null),

    prisma.repoSync.count({
      where: {
        installationId,
        status: "synced",
      },
    }),

    prisma.pullRequest.findMany({
      where: {
        installationId,
      },
      orderBy: {
        updatedAt: "desc",
      },
      take: 5,
      select: {
        id: true,
        repoFullName: true,
        prNumber: true,
        title: true,
        authorLogin: true,
        status: true,
        reviewedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
  ]);

  return {
    connected: true,
    totalRepos,
    syncedRepos,
    subscription,
    usage,
    recentPullRequests,
  };
}
