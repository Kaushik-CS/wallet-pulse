#WALLET PULSE

A privacy-first personal finance dashboard built with React, Vite and Recharts.

## Features
- Dashboard with balance, income, spending and savings metrics
- Add, edit and delete transactions
- Paste transaction SMS text for lightweight local parsing
- Search and filter transactions
- Category spending chart and monthly cashflow chart
- Category budgets with progress indicators
- Spending insights and budget alerts
- CSV import and export
- Bank accounts tab: add, edit and delete accounts (only last 4 digits stored) with combined balance
- UPI transaction log: sent/received, UPI app, linked account, status, reference no., search and filters; successful payments update the linked balance
- Local browser storage; no bank connection or API key required
- Responsive layout, purple glow, animated intro and cursor-following light

## Run locally
```bash
npm install
npm run dev
```
Open the URL printed by Vite (usually http://localhost:5173).

## Production build
```bash
npm run build
npm run preview
```

## Privacy & accuracy
This is a demo/personal tracking tool, not a banking app. It does not connect to banks. Transactions are stored in the browser's localStorage on this device. SMS parsing is heuristic: review and correct every imported transaction. Do not paste OTPs, PINs, full account numbers, card numbers or other secrets. Clear browser data to remove locally stored demo data.

## Deploy
Import the repository into Vercel. Set the root directory to the repository root, framework to Vite, build command to `npm run build`, output directory to `dist`.
