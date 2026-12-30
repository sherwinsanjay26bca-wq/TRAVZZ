# NestBox Containers

A Next.js catalog and quote-request application for shipping containers,
modular units, storage containers and food-packaging units.

## Setup

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

## Validation

```powershell
npm run lint
npm test
npm run build
```

## Environment

No environment variables are required locally. Quote submissions persist in
`data/quotes.json`; the application process needs write access to the project
directory.
