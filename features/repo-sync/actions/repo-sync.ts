"use server";

import { getServerSession } from "@/features/auth/actions";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { getUserInstallationId } from "@/features/github/server/installation";
import { getInstallationReposPage } from "@/features/github/server/repos";
import { redirect } from "next/navigation";
import { triggerRepoSync } from "../server/repo-sync";

export async function syncRepoCodebase(repoFullName: string, branch: string) {
  const session = await getServerSession();

  if (!session) {
    redirect("/sign-in");
  }

  const installationId = await getUserInstallationId(session.user.id);

  if (!installationId) {
    redirect(DASHBOARD_ROUTES.github);
  }

  let page = 1;

  while (true) {
    const result = await getInstallationReposPage(installationId, page);

    const repo = result.repos.find((repo) => repo.fullName === repoFullName);

    if (repo) {
      if (repo.defaultBranch !== branch) {
        throw new Error("Invalid repository branch.");
      }

      await triggerRepoSync(installationId, repo.fullName, repo.defaultBranch);

      return;
    }

    if (!result.hasMore) {
      break;
    }

    page++;
  }

  throw new Error("You do not have access to this repository.");
}
