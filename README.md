This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Python + Playwright course

The Python track includes 153 lessons across levels 0–10, covering Python foundations, browser interactions, Page Objects, API mocking, and tracing. Select Python during account setup to open its curriculum. Existing TypeScript lessons and certificates keep their default course assignment.

To activate the course in an environment:

1. Set `DATABASE_URL` to that environment's MySQL database and run `npm run db:install-python`. Run it against a database containing the active TypeScript catalog. The installer checks counts by level and adds missing Python lessons without replacing existing certificates or tasks.
2. Run `vercel env run -- npm run runner:prepare-python` in the linked Vercel project. The command checks that Chromium launches with external network access disabled before it creates the snapshot. Add the printed `PYTHON_RUNNER_SNAPSHOT_ID` to the target environment.
3. Deploy the app after the database and runner are ready. Python submissions run in separate Vercel Sandboxes restored from the snapshot. Mentor approval credits a task toward the Python certificates.
