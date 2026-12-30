# PixelMart Client

PixelMart is a digital-goods marketplace where buyers discover and purchase creator-made products and sellers publish and manage their work. This repository contains the responsive Next.js web application.

## Live services

- Client: [pixelmart-client-red.vercel.app](https://pixelmart-client-red.vercel.app)
- API server: [pixelmart-server-seven.vercel.app](https://pixelmart-server-seven.vercel.app)

## Key features

- Public catalog with product search, categories, price and rating filters, featured products, and creator discovery.
- Product details, verified reviews, secure checkout, and downloads for paid purchases.
- Buyer, seller, and admin dashboards for purchases, products, sales, moderation, and marketplace activity.
- Seller product management and profile editing, including device-based profile photo upload.
- Better Auth email/password sign-in and optional Google sign-in.
- Responsive marketplace pages, including the Build Studio hero animation and reduced-motion support.

## API and authentication

The browser uses the current site origin for Better Auth and API requests. Next.js rewrites `/api/:path*` to the server configured by `API_URL`, forwarding the browser request, including its authentication cookie. The server validates Better Auth sessions and reads the current role and account status from MongoDB.

## Environment variables

Configure these in a local `.env.local` file. Do not commit that file.

| Name | Purpose |
| --- | --- |
| `API_URL` | Optional server base URL used by the `/api/*` rewrite. If omitted, the rewrite targets the local server. |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Optional ImgBB key for profile image uploads. |

## Local setup

Use a Node.js version supported by Next.js 16 and npm. The API server and a reachable MongoDB database must also be configured; see the server repository README.

1. Install dependencies with `npm install`.
2. Configure `API_URL` to point to the running server. Add `NEXT_PUBLIC_IMGBB_API_KEY` if image uploads are needed.
3. Start the development server with `npm run dev`.
4. Open the local Next.js development site in a browser.

Available scripts:

```text
npm run dev
npm run build
npm start
npm run lint
```

Run `npm run build` before `npm start`.

## npm packages

Direct runtime dependencies: `@base-ui/react`, `better-auth`, `class-variance-authority`, `cn`, `lucide-react`, `motion`, `next`, `react`, `react-dom`, `recharts`, `shadcn`, `sonner`, and `tw-animate-css`.

Development dependencies: `@tailwindcss/turbopack`, `@types/node`, `@types/react`, `@types/react-dom`, `eslint`, `eslint-config-next`, `tailwindcss`, and `typescript`.
