import { isValid } from "date-fns";
import { getGithubApp } from "../utils/github-app";
import { savePullRequest } from "@/features/reviews/server/save-pull-request";

const REVIEWABLE_ACTIONS = ["opened", "synchronize", "reopened"];

export type PullRequestWebhookPayload = {
  /** Webhook action, e.g. `opened`, `synchronize`, `reopened` */
  action: string;
  /** GitHub App installation that received the event */
  installation: { id: number };
  repository: { full_name: string };
  pull_request: {
    number: number;
    title: string;
    user: { login: string } | null;
    head: { sha: string };
    base: { ref: string };
  };
};

async function isSignatureValid(payload: string, signature: string | null) {
  if (!signature) {
    return false;
  }
  const app = getGithubApp();
  return app.webhooks.verify(payload, signature);
}

export async function handleGithubwebhook(request: Request) {
  const payload = await request.text();
  const signature = request.headers.get("x-hub-signature-256");
  const eventName = request.headers.get("x-github-event");

  const invalid = await isSignatureValid(payload, signature);

  if (!isValid) {
    return Response.json(
      { error: "Invalid signature" },
      {
        status: 401,
      },
    );
  }
  if (eventName !== "pull_request") {
    return Response.json({ received: true });
  }
  const event = JSON.parse(payload) as PullRequestWebhookPayload;
  console.log("event", event);
  if (!REVIEWABLE_ACTIONS.includes(event.action)) {
    return Response.json({ received: true });
  }
  const pullRequest = await savePullRequest(event);
  console.log("PR saved successfully");
  //todo-: map github's installation id
  //todo-: reviewedjobs
  return Response.json({ received: true });
}
