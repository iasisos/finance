# MyFinance — Personal Money Manager

A React + Vite starter app for tracking income, monthly savings targets, daily spending budgets, expenses and custom categories.

## Run locally

1. Install Node.js (LTS).
2. Open a terminal in this folder.
3. Run:

   ```bash
   npm install
   npm run dev
   ```

4. Open the local URL printed by Vite (usually http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

Vite creates the production website in `dist/`.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Framework preset: **Vite**.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Deploy.

## Push to GitHub

Create an empty repository on GitHub, then run these commands from this folder (replace the URL):

```bash
git init
git add .
git commit -m "Initial MyFinance app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

## Important data and security notes

- This starter stores data in the current browser's `localStorage`. It does not yet have login, cloud sync, or a shared database.
- Browser data is not automatically synchronized between devices or browsers. Use **Customize → Export data backup** to save a JSON backup.
- Do not treat this starter as a secure financial records vault. Before using it for sensitive or multi-user financial data, add authentication, per-user database access controls, secure backups, and review the security configuration.
- The daily spending target is calculated from monthly income minus the savings target and fixed monthly expenses, then divided by the remaining calendar days in the current month. Enter actual fixed expenses and record expenses consistently for a useful estimate.
