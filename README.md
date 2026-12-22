# CodeTrace — AI-Powered Code Review

CodeTrace is a GitHub-integrated AI code reviewer that automatically analyzes pull requests, retrieves relevant repository context using Retrieval-Augmented Generation (RAG), and publishes actionable code reviews directly on GitHub.

It combines a Next.js application, GitHub Apps and webhooks, durable background workflows, PostgreSQL, and a vector database to automate the review process without requiring developers to leave their existing GitHub workflow.

[Live Demo](https://code-trace-ten.vercel.app) · [GitHub Repository](https://github.com/patilharshal9104/CodeTrace)

> CodeTrace is a deployed MVP. GitHub authentication, repository synchronization, automatic PR reviews, and review history have been tested on the deployed application. Subscription billing is in test mode and has not yet passed end-to-end payment testing. Use a test repository for demonstrations; production-grade security and billing hardening are ongoing.

## Table of Contents

- [Why CodeTrace?](#why-codetrace)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [How CodeTrace Works](#how-codetrace-works)
- [Repository Indexing and RAG](#repository-indexing-and-rag)
- [Background Workflows](#background-workflows)
- [Data Model](#data-model)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Deployment](#deployment)
- [Security and Limitations](#security-and-limitations)
- [Roadmap](#roadmap)

## Why CodeTrace?

Reviewing pull requests requires more than simply reading the changed lines. A reviewer often needs to understand the existing codebase, related functions, conventions, and how the changes interact with other parts of the application.

A basic LLM integration can review a pull request by sending its diff to a model, but that approach may miss relevant information outside the changed files.

CodeTrace addresses this through:

- **Automated reviews:** GitHub webhooks initiate the review workflow whenever a supported pull request event is received.
- **Context-aware analysis:** RAG retrieves semantically related code from indexed PR changes and, when available, a previously synchronized repository.
- **Background execution:** Inngest handles multi-step workflows independently of the user-facing request.
- **Integrated feedback:** AI-generated Markdown reviews are published directly to GitHub and stored for later viewing in the dashboard.

CodeTrace is designed to assist developers, not replace human code review or automated tests.

## Features

| Feature | Description |
| --- | --- |
| GitHub authentication | Sign in with GitHub through Better Auth and session-based authentication. |
| GitHub App integration | Connect a personal GitHub installation and access its selected repositories. |
| Repository dashboard | Browse repositories, search by name, filter by visibility, and inspect sync status. |
| On-demand codebase sync | Fetch eligible files from a repository's default branch, split them into chunks, and store them in Pinecone. |
| Automated PR reviews | Trigger review generation from GitHub webhook events. |
| RAG-based context retrieval | Retrieve semantically relevant PR chunks and repository snippets for the LLM. |
| Durable workflows | Use Inngest to orchestrate background steps, retries, and execution traces. |
| GitHub review comments | Publish AI-generated feedback on the pull request itself. |
| Review history | Store and display completed reviews, associated repositories, and PR information. |
| Usage tracking | Display monthly completed-review usage and subscription plan information. |
| Billing foundation | Razorpay subscription integration in test mode; successful payment activation is pending verification. |

## Technology Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Application | Next.js (App Router), React, TypeScript | Full-stack web application, server actions, and API routes |
| UI | Tailwind CSS, shadcn/ui, Lucide | Responsive dashboard and reusable components |
| Client data fetching | TanStack Query | Repository pagination, caching, and sync mutations |
| Authentication | Better Auth, GitHub OAuth | Sign-in, sessions, and account identity |
| GitHub integration | GitHub Apps, Octokit, GitHub REST API | Installation authentication, repository content, PR files, and comments |
| Database | PostgreSQL (Neon), Prisma ORM | Users, sessions, GitHub installations, PR reviews, and sync metadata |
| Workflow engine | Inngest | Event-driven background workflows, retries, and step execution |
| Vector database | Pinecone | Code indexing, integrated embeddings, namespaces, and semantic search |
| AI inference | OpenRouter, Vercel AI SDK | LLM-powered review generation |
| Billing | Razorpay | Subscription checkout and webhook integration (test mode) |
| Hosting | Vercel | Application hosting and serverless API execution |

## System Architecture

```mermaid
flowchart TD
    Developer[Developer] --> Dashboard[Next.js Dashboard]
    Developer --> GitHub[GitHub Repository and Pull Requests]

    Dashboard --> Auth[Better Auth]
    Dashboard --> Actions[Server Actions and API Routes]
    Auth --> DB[(PostgreSQL / Prisma)]
    Actions --> DB
    Actions --> GitHubAPI[Octokit / GitHub API]
    Actions --> Events[Inngest Events]

    GitHub --> Webhook[GitHub Webhook Endpoint]
    Webhook --> DB
    Webhook --> Events

    Events --> Sync[Repository Sync Workflow]
    Events --> Review[PR Review Workflow]

    Sync --> GitHubAPI
    Sync --> Pinecone[(Pinecone)]
    Sync --> DB

    Review --> GitHubAPI
    Review --> Pinecone
    Review --> LLM[OpenRouter / LLM]
    LLM --> Comment[Post Review to GitHub]
    Comment --> GitHub
    Review --> DB

    Dashboard --> Billing[Razorpay - Test Mode]
```

The web application handles authentication, display, and requests to start workflows. Inngest orchestrates the longer-running code indexing and review operations, while PostgreSQL persists application state and Pinecone stores searchable code context.

## How CodeTrace Works

### 1. Authentication and GitHub App installation

1. A developer signs in using GitHub OAuth.
2. Better Auth establishes a session and stores the linked GitHub identity.
3. The developer installs the GitHub App for selected repositories.
4. GitHub redirects to the installation callback.
5. The server checks that the personal installation belongs to the authenticated GitHub account before saving its installation ID.
6. CodeTrace uses the GitHub App installation to request authorized repository data.

The application supports personal GitHub installations in the current MVP. Organization-level authorization is a future extension.

### 2. Repository synchronization

When a developer clicks **Sync**:

1. A server action authenticates the user and resolves their GitHub installation ID.
2. Repository access and the default branch are validated against the GitHub API.
3. CodeTrace creates or updates a repository sync record in PostgreSQL.
4. The action emits the Inngest event `repo/sync.requested` with the sync record ID.
5. The background workflow retrieves eligible files from GitHub, chunks them, and uploads the records to a repository namespace in Pinecone.
6. The workflow records the sync status, chunk count, and completion time.

Repository synchronization is optional for basic PR review. It enables the additional repository-wide context retrieval path.

### 3. Automatic pull request review

When a supported pull request event arrives:

1. GitHub sends a webhook request to `/api/github/webhook`.
2. The application processes the event, records PR metadata, and checks review eligibility.
3. An Inngest event named `github/pr.received` starts the review workflow.
4. The workflow fetches pull request files and breaks their diffs into chunks.
5. PR chunks are stored in a PR-specific Pinecone namespace.
6. The workflow searches for context relevant to the PR title in the PR namespace and, if available, the synchronized repository namespace.
7. The retrieved snippets are passed to the LLM through OpenRouter.
8. The generated review is published as a GitHub PR comment.
9. The review is saved in PostgreSQL and becomes available in the dashboard history.

```mermaid
sequenceDiagram
    participant GH as GitHub
    participant API as Next.js Webhook
    participant DB as PostgreSQL
    participant I as Inngest
    participant P as Pinecone
    participant AI as OpenRouter / LLM

    GH->>API: Pull request event
    API->>DB: Save PR metadata and check eligibility
    API->>I: github/pr.received
    API-->>GH: Acknowledge webhook
    I->>DB: Mark PR as processing
    I->>GH: Fetch PR files and diffs
    I->>P: Upsert PR chunks
    Note over I,P: Wait briefly for indexing
    I->>P: Search PR and synced repo context
    P-->>I: Ranked code snippets
    I->>AI: PR metadata and retrieved context
    AI-->>I: AI-generated review
    I->>GH: Publish PR comment
    I->>DB: Save review and mark reviewed
```

## Repository Indexing and RAG

Retrieval-Augmented Generation (RAG) gives the language model access to relevant source-code context during review generation without including the entire repository in every prompt.

### Indexing pipeline

```text
GitHub repository
    -> Fetch Git tree and eligible file contents
    -> Filter unsupported and generated files
    -> Split source code into chunks
    -> Attach chunk ID and file path
    -> Generate embeddings through Pinecone integrated inference
    -> Store records in the repository namespace
```

The repository sync implementation uses these limits:

| Setting | Value |
| --- | --- |
| Maximum files processed per sync | 200 |
| Maximum eligible file size | 100,000 bytes |
| Maximum lines per repository chunk | 80 |
| Repository upsert batch size | 90 records |

The file selection logic excludes common generated and dependency directories, such as `node_modules/`, `dist/`, `build/`, and `.next/`, and supports selected source, configuration, and documentation extensions.

These bounds help control execution time and input size. They also mean the synchronized index is not necessarily a complete copy of a larger repository.

### Namespace isolation

CodeTrace uses separate namespaces for repository-level code and PR-level changes.

| Context | Example namespace |
| --- | --- |
| Repository | `owner--repository--codebase` |
| Pull request #7 | `owner--repository--pr-7` |

An indexed code record contains a unique chunk identifier, its file path, and the code text.

```ts
{
  id: "repo--src/index.ts--part-0",
  chunk_text: "// Source code for this chunk",
  filePath: "src/index.ts"
}
```

The Pinecone integrated embedding field mapping must correspond to `chunk_text`. Using a different name in the upsert payload without updating the index configuration will cause ingestion to fail.

### Semantic retrieval

At review time, the current implementation uses the pull request title as its search query.

1. Pinecone embeds the query using its configured inference model.
2. The search returns up to 10 ranked records from the PR namespace.
3. If the repo is marked as synced, up to 10 additional records are retrieved from its codebase namespace.
4. CodeTrace extracts the original `chunk_text` and `filePath` fields from the hits.
5. These source-code snippets are supplied to the LLM, which generates the final review.

The model receives readable code snippets, not raw embedding vectors.

A short delay is used after upserting PR chunks to give Pinecone time to index the new records. Retrieval quality depends on the search query, indexed files, embedding model, and LLM. The title-based query and fixed top-K retrieval are MVP design choices, not guarantees that every important change will be reviewed.

## Background Workflows

Inngest handles event-driven execution so repository sync and AI review generation do not have to finish within the original browser request or webhook handler.

| Function | Trigger |
| --- | --- |
| `sync-repo-codebas` | `repo/sync.requested` |
| `review-pull-request` | `github/pr.received` |
| `process-task` | `app/task.created` (development/test workflow) |

The sync workflow has a failure handler that updates the repository sync status when the workflow exhausts its attempts.

### Repository sync steps

```text
pending
  -> mark-syncing
  -> fetch-and-chunk-codebase
  -> delete-old-vectors (on re-sync, if previously indexed)
  -> save-vectors-to-pinecone
  -> mark-synced

On terminal workflow failure -> failed
```

### PR review steps

```text
pending
  -> mark-processing
  -> breakdown-code
  -> save-vectors-to-pinecone
  -> wait-for-vectors-to-index
  -> search-repo-context
  -> generate-ai-review
  -> post-pr-comment
  -> mark-reviewed
```

The workflow skips generation for an empty diff. Review failures and interrupted-job recovery are areas for further hardening.

## Data Model

The application uses Prisma and PostgreSQL for persistent relational data. The principal models are:

| Model | Responsibility |
| --- | --- |
| `User` | User identity, plan, and subscription metadata |
| `Session` | Authentication sessions |
| `Account` | Linked OAuth provider accounts |
| `Verification` | Authentication verification data |
| `GithubInstallation` | Association between a user and a GitHub App installation |
| `PullRequest` | PR metadata, review status, generated review, and timestamps |
| `RepoSync` | Repository sync status, branch, chunk count, and timestamps |

The current schema stores one review record per repository and PR number, and one sync record per repository full name. Monthly usage is derived from completed review records for the user's installation, with an MVP free-plan limit of five reviewed PR records per month. Active Pro subscriptions are designed to remove that limit; live billing is not enabled.

## Project Structure

Selected application directories and key files:

```text
CodeTrace/
├── app/
│   ├── (auth)/sign-in/
│   ├── (protected)/dashboard/
│   │   ├── github/
│   │   ├── repos/
│   │   ├── pull-request/
│   │   └── settings/
│   ├── api/
│   │   ├── auth/[...all]/
│   │   ├── github/
│   │   │   ├── callback/
│   │   │   ├── repos/
│   │   │   └── webhook/
│   │   ├── inngest/
│   │   └── razorpay/webhook/
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── providers/
│   └── ui/
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── github/
│   │   ├── lib/repos-query.ts
│   │   ├── server/installation.ts
│   │   ├── server/repos.ts
│   │   └── utils/github-app.ts
│   ├── inngest/
│   │   └── client.ts
│   ├── pinecone/
│   │   └── client.ts
│   ├── repo-sync/
│   │   ├── actions/repo-sync.ts
│   │   ├── components/sync-repo-button.tsx
│   │   └── server/
│   │       ├── repo-sync.ts
│   │       └── repo-sync-function.ts
│   ├── reviews/
│   │   ├── server/
│   │   │   ├── review-pr-function.ts
│   │   │   ├── pr-files.ts
│   │   │   ├── generate-review.ts
│   │   │   ├── post-pr-comment.ts
│   │   │   ├── vector.ts
│   │   │   └── review-history.ts
│   │   └── utils/chunk-code.ts
│   └── billing/
├── lib/
│   ├── auth.ts
│   └── db.ts
├── prisma/
│   └── schema.prisma
├── prisma7.config.ts
├── proxy.ts
└── package.json
```

Business logic is grouped into feature-specific modules rather than placing the entire implementation inside API routes. Server actions and routes connect the UI to authentication, repository management, billing, and background workflows.

### API endpoints

| Endpoint | Purpose |
| --- | --- |
| `/api/auth/[...all]` | Better Auth endpoint |
| `GET /api/github/callback` | GitHub App installation callback |
| `GET /api/github/repos` | Authenticated repository listing |
| `POST /api/github/webhook` | Receive GitHub events |
| `/api/inngest` | Inngest function registration and execution |
| `POST /api/razorpay/webhook` | Receive payment/subscription events |

## Getting Started

### Prerequisites

- A Node.js version compatible with the project's Next.js and Prisma dependencies, and npm.
- A PostgreSQL database.
- A GitHub App with the required OAuth credentials, installation credentials, repository permissions, and pull request webhook configuration.
- An OpenRouter API key.
- A Pinecone index configured for integrated embedding and semantic search.
- Inngest CLI for local workflow development.
- Optional: Razorpay test credentials and a test subscription plan for billing development.

### 1. Clone and install

```bash
git clone https://github.com/patilharshal9104/CodeTrace.git
cd CodeTrace
npm ci
```

If npm reports a peer dependency resolution conflict, inspect the dependency versions first. This project has previously used `npm ci --legacy-peer-deps` as its installation override on Vercel.

### 2. Configure environment variables

Create a local `.env` file in the project root using the following template. Replace placeholder values with your own credentials.

```dotenv
DATABASE_URL=""
BETTER_AUTH_SECRET=""
BETTER_AUTH_URL="http://localhost:3000"

GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
GITHUB_APP_ID=""
GITHUB_APP_NAME=""
GITHUB_APP_PRIVATE_KEY=""
GITHUB_WEBHOOK_SECRET=""

OPENROUTER_API_KEY=""
PINECONE_API_KEY=""
PINECONE_INDEX=""

INNGEST_DEV=1

RAZORPAY_PLAN_ID=""
NEXT_PUBLIC_RAZORPAY_KEY_ID=""
RAZORPAY_KEY_SECRET=""
RAZORPAY_WEBHOOK_SECRET=""
```

- Use a strong, randomly generated Better Auth secret.
- Preserve the GitHub private key's PEM format, including its newlines, in the format expected by your GitHub App client.
- Only use `INNGEST_DEV=1` for local development. Production uses the Inngest Cloud event and signing keys instead.
- The Razorpay key ID is intended for client-side checkout use. The key secret and webhook secret must remain server-side.
- Keep `.env` and private key files out of version control. Never paste credentials into repository documentation.

### 3. Set up Prisma

Generate the Prisma client using the project's configuration:

```bash
npx prisma generate --config prisma7.config.ts
```

For a new development database, apply the repository's migrations if included:

```bash
npx prisma migrate dev --config prisma7.config.ts
```

If the repository does not include migration history, establish and review it before applying the schema to a shared database. For an existing production database, use reviewed migrations instead of a destructive schema reset.

### 4. Configure the GitHub App

The GitHub App must have access to the repositories that CodeTrace will review, including the relevant read permissions for repository contents and pull requests, and write permission to post the chosen type of pull request comment.

Set these URLs in the GitHub App settings:

| Setting | URL |
| --- | --- |
| Homepage | `<APP_URL>` |
| User authorization callback | `<APP_URL>/api/auth/callback/github` |
| Post-installation setup URL | `<APP_URL>/api/github/callback` |
| Webhook URL | `<APP_URL>/api/github/webhook` |

Replace `<APP_URL>` with your application's base URL. For local webhook testing, a public HTTPS tunnel such as ngrok can be used. If using a tunnel for authentication, use the same hostname in Better Auth, GitHub's callback settings, and the browser.

Keep webhook secrets consistent between GitHub and your application.

### 5. Configure Pinecone

Create or choose an integrated-embedding index compatible with the SDK's record upsert and search APIs. Configure its embedding input field as `chunk_text`.

Set the index name and API key in `.env`. The application creates repository and PR namespaces as records are uploaded. An incompatible document-only or vector-only index configuration will not work with this particular record-based integration.

### 6. Start the application and workflow dev server

Terminal 1:

```bash
npm run dev
```

Terminal 2:

```bash
npx inngest-cli@latest dev -u http://localhost:3000/api/inngest
```

Open:

- Application: http://localhost:3000
- Inngest Dev Server: http://localhost:8288

For GitHub webhook testing, expose the application using your configured public HTTPS tunnel. A tunnel is not needed when using the deployed production domain.

### 7. Test the complete workflow

1. Sign in and install the GitHub App on a disposable test repository.
2. Open the Repositories dashboard and click **Sync**.
3. Inspect the sync run in Inngest and verify the index contains records in the expected repository namespace.
4. Create a new branch containing a change in the test repository.
5. Open a pull request.
6. Watch the review workflow in Inngest.
7. Confirm that GitHub receives a review comment and that the dashboard displays it.
8. Inspect retrieved context in the review workflow to validate that RAG actually returned relevant snippets.

### Available npm scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Generate the Prisma client and create a production build |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Run ESLint |

## Deployment

CodeTrace is deployed on Vercel and uses hosted PostgreSQL, Inngest Cloud, Pinecone, GitHub, and OpenRouter. Once production services are correctly configured, these workflows run independently of a local machine.

Deployment outline:

1. Connect the GitHub repository to a Vercel project.
2. Add the required production environment variables, including `BETTER_AUTH_URL` pointing to the production domain.
3. Ensure the production build generates the Prisma client before building Next.js.
4. Connect the Inngest Vercel integration or configure the production `INNGEST_EVENT_KEY` and `INNGEST_SIGNING_KEY` securely. Do not enable local development mode in production.
5. Deploy and verify the build.
6. Confirm that Inngest has registered the application's `/api/inngest` endpoint. If automatic registration cannot reach the generated deployment URL, synchronize the accessible production endpoint manually and investigate the integration configuration.
7. Update GitHub App callback, setup, and webhook URLs to use the production domain.
8. If testing billing, configure the Razorpay test webhook URL as `<APP_URL>/api/razorpay/webhook`.
9. Verify a new repository sync and PR review with the local development servers turned off.

Live deployment: https://code-trace-ten.vercel.app

## Security and Limitations

The current implementation includes GitHub OAuth/session authentication, protected dashboard routes, personal installation ownership checks, server-side repository access validation, and environment-based credential configuration.

However, this is a project MVP rather than a security-audited commercial service.

- **Private code:** Indexed repository snippets and PR changes may be processed by external AI and vector database services. Use repositories you own or are authorized to process. Avoid indexing credentials and sensitive files.
- **Tenant isolation:** Personal installation ownership is checked, but namespace and database isolation should receive additional testing before broad multi-user deployment, especially for repository transfers or permission changes.
- **Organizations:** Organization-installation authorization is not supported by the MVP ownership guard.
- **Asynchronous state:** The dashboard may require a refresh after background work finishes. Better polling and stuck-job recovery are planned.
- **Review accuracy:** AI output may contain false positives, omit issues, or propose incomplete fixes. All suggestions require human review.
- **Context and freshness:** Fixed-size chunks, file limits, title-based searches, and on-demand synchronization limit retrieval coverage. A recently changed repository may need re-syncing.
- **Billing:** Razorpay is integrated in test mode; end-to-end payments and paid plan activation are not verified.
- **Production hardening:** Abuse prevention, quota enforcement under concurrency, webhook validation/replay testing, and observability require further work before a public commercial launch.

## Roadmap

- [ ] Redis-backed rate limiting and usage enforcement.
- [ ] Stronger tenant isolation, authorization, and webhook security tests.
- [ ] Cloudflare or equivalent edge-layer abuse protection.
- [ ] Automatic sync-status polling and recovery from interrupted workflows.
- [ ] Improve retrieval queries using changed paths, diff content, and symbols.
- [ ] Evaluate review accuracy and RAG relevance with reproducible test cases.
- [ ] Add inline, line-specific GitHub review comments.
- [ ] Add organization installation support with appropriate access controls.
- [ ] Complete Razorpay recurring payment testing and live billing configuration.
- [ ] Automated integration tests, monitoring, and CI/CD checks.

## Author

**Harshal Patil**

A backend-focused full-stack and applied AI engineering project, built to explore how authentication, external APIs, event-driven workflows, retrieval-augmented generation, and cloud deployment work together in a practical developer tool.

[GitHub Profile](https://github.com/patilharshal9104)
