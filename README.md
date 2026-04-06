# Poseidon-Sec

## Run the frontend locally

The Next.js app lives in [`frontend/`](./frontend/).

### Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer (LTS recommended)
- npm (bundled with Node)

### Steps

From the **repository root** (`Poseidon-Sec/`):

```bash
cd frontend
npm install
npm run dev
```

Configure environment variables (required for Privy auth):

```bash
cp .env.example .env.local
```

Edit `.env.local` and set `NEXT_PUBLIC_PRIVY_APP_ID` from the [Privy dashboard](https://dashboard.privy.io) (enable Solana devnet and your chosen login methods as needed).

Start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Other commands (from `frontend/`)

| Command        | Description              |
| -------------- | ------------------------ |
| `npm run dev`  | Development server (Turbopack) |
| `npm run build` | Production build        |
| `npm run start` | Run production server   |
| `npm run lint`  | ESLint                  |

More Next.js-specific notes live in [frontend/README.md](./frontend/README.md).
