# NexusTrade

A complete multi-device trading platform with global user synchronization, built for Netlify deployment with zero external database configuration.

## Features

- **Global User Registration** — Users can register from any device
- **Admin Dashboard** — Full user management, credit/deduct accounts
- **KYC System** — Submit, approve, and reject KYC documents
- **Deposit Management** — Users create deposits, admin approves/rejects
- **Withdrawal Management** — Users request withdrawals, admin approves/rejects
- **Centralized Wallet Settings** — Admin sets deposit addresses, users see them
- **Real-time Balance Sync** — Balances synchronized across all devices
- **Persistent Transaction History** — Complete ledger of all transactions
- **Secure Admin Setup** — No hardcoded passwords, initial setup flow
- **Password Change** — Admin can change password after first login

## Tech Stack

- **Frontend:** React + Vite + Tailwind CSS + React Router
- **Backend:** Netlify Functions (serverless)
- **Database:** Netlify Blobs (persistent key-value storage, zero config)
- **Auth:** JWT tokens + bcrypt password hashing

## Deployment Instructions

### Option 1: Deploy via GitHub (Recommended)

1. Create a new repository on GitHub
2. Upload all project files to the repository
3. Go to [Netlify](https://app.netlify.com)
4. Click "Add new site" → "Import an existing project"
5. Connect your GitHub repository
6. Build settings will be auto-detected from `netlify.toml`
7. Click "Deploy site"
8. Once deployed, visit your site URL

### Option 2: Deploy via Netlify CLI

1. Install Node.js (https://nodejs.org)
2. Open terminal in the project folder
3. Run:
   ```bash
   npm install
   npm install -g netlify-cli
   netlify login
   netlify deploy --build --prod
   ```
4. Your site will be deployed and the URL shown in the terminal

### Option 3: Manual ZIP Upload

1. Install Node.js
2. Open terminal in the project folder
3. Run:
   ```bash
   npm install
   npm run build
   ```
4. Install Netlify CLI:
   ```bash
   npm install -g netlify-cli
   ```
5. Deploy:
   ```bash
   netlify deploy --prod --dir=dist
   ```

## First Time Setup

After deploying:

1. Visit your deployed site URL
2. You will see an **"Initial Setup"** screen (only appears when no admin exists)
3. Create your admin password (minimum 6 characters)
4. The admin email is: `admin@nexustrade.com`
5. After setup, you will be redirected to login
6. Login with `admin@nexustrade.com` and your password

## Admin Credentials

- **Email:** `admin@nexustrade.com`
- **Password:** The password you created during initial setup
- **Change Password:** Click the lock icon in the admin navbar

## User Flow

1. User visits site and clicks "Create one" to register
2. User logs in and sees their dashboard
3. User can deposit, withdraw, and submit KYC
4. Admin sees all user activity in real-time
5. All data persists across devices and sessions

## Multi-Device Sync Test Checklist

After deployment, verify these scenarios:

- [ ] Register user on Device A → admin sees user on Device B
- [ ] Admin credits user → user sees new balance on Device A
- [ ] Admin deducts user → user sees updated balance
- [ ] User submits KYC → admin sees it in KYC tab
- [ ] Admin approves KYC → user sees approved status
- [ ] Admin changes wallet address → user sees updated address
- [ ] User creates deposit → admin sees it in deposits tab
- [ ] User creates withdrawal → admin sees it in withdrawals tab
- [ ] Refreshing/changing devices does not erase data

## Project Structure

```
nexus-trade/
├── netlify/
│   └── functions/
│       └── api.js          # All backend API endpoints
├── src/
│   ├── pages/
│   │   ├── Login.jsx       # Login + initial setup
│   │   ├── Register.jsx    # User registration
│   │   ├── UserDashboard.jsx
│   │   └── AdminDashboard.jsx
│   ├── utils/
│   │   └── api.js          # API client
│   ├── App.jsx             # Router + auth
│   ├── main.jsx            # Entry point
│   └── index.css           # Tailwind styles
├── netlify.toml            # Netlify config
├── package.json
├── vite.config.js
└── index.html
```

## Important Notes

- **No external database required** — Netlify Blobs is included with your Netlify account
- **Data persists** across deployments and device changes
- **Free tier** — Netlify's free tier includes enough function invocations and blob storage for this app
- **Security** — Passwords are hashed with bcrypt, auth uses JWT tokens
- **No localStorage as database** — Only the JWT token is stored in localStorage; all data lives on the server

## Support

If you encounter issues during deployment:
1. Check the Netlify Functions logs in your Netlify dashboard
2. Ensure all dependencies installed correctly (`npm install`)
3. Verify `netlify.toml` is in the root directory
