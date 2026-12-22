import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { saveInstallation } from "@/features/github/server/installation";
import { getServerSession } from "@/features/auth/actions";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";

function buildSignInCallbackUrl(installationId: string | null): string {
  if (installationId) {
    return `/api/github/callback?installation_id=${encodeURIComponent(installationId)}`;
  }

  return DASHBOARD_ROUTES.github;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const installationId = searchParams.get("installation_id");

  if (
    installationId !== null &&
    (!/^\d+$/.test(installationId) ||
      !Number.isSafeInteger(Number(installationId)) ||
      Number(installationId) <= 0)
  ) {
    return NextResponse.json(
      { error: "Invalid installation ID" },
      { status: 400 },
    );
  }

  const session = await getServerSession();

  if (!session) {
    const callbackUrl = buildSignInCallbackUrl(installationId);

    redirect(`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  if (installationId) {
    const saved = await saveInstallation(
      session.user.id,
      Number(installationId),
    );

    if (!saved) {
      return NextResponse.json(
        { error: "You do not own this GitHub installation" },
        { status: 403 },
      );
    }
  }

  redirect(DASHBOARD_ROUTES.github);
}
