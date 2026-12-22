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

## Post-demo invitation

The invitation defaults to **off**. The existing footer waitlist link is always available. Set `DEMO_INVITE_MODE` in the target deployment’s server environment and redeploy after changing it. Use the Preview environment for testing. Keep Production unset or `off` until launch.

| Mode | Behavior |
| --- | --- |
| Unset or `off` | Results stay visible without an invitation. Unknown modes and incomplete configuration also stay off. |
| `waitlist` | Requests a name and email and posts to the existing `/api/waitlist` as a trader. Requires `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Use a test database for preview submissions. |
| `app` | Shows a link to `DEMO_INVITE_APP_URL`. Use a public HTTPS signup URL without secrets. Navigation requires a click. |

The site describes the planned 5,000–25,000 rUSDC practice balance and trader points. Sign-in, balance allocation and points belong to the destination app. This site only collects waitlist entries or presents the link.

### Verify before launch

1. Check `/api/demo-invite` on the target deployment. With the switch off it returns `{"mode":"off"}`. A query string cannot enable it.
2. In a fresh tab, finish a market at `/play#spx`. In an enabled mode the dialog appears four seconds after settlement. Opening the comparison, reviewing news, switching markets or rewinding during the delay cancels it.
3. Leave the prompt untouched for 30 seconds to verify dismissal. Repeat in a fresh browser session and interact with the form to stop the timer. Check Escape and Back to results. The prompt appears at most once per tab session.
4. In waitlist mode, confirm a test entry and retry the same email. In app mode, check the signup destination. Restore `off` and verify the recap again.
