# Risen Logins

**A customizable account portal with email/password authentication, Google sign-in, and practical account-security features.**

Risen Logins is a Node.js web application for teams or independent developers who need a branded starting point for registration, sign-in, password recovery, and a simple account dashboard. It combines a responsive interface with a MongoDB-backed authentication API and can be adapted to a client portal, membership site, or internal application.

> This is a customizable software foundation, not a hosted service. Before using it with real customers, configure your own database, email provider, OAuth client, domain, and operational safeguards.

## Highlights

- **Branded account experience** — registration and login screens, animated background, responsive layout, and account dashboard with a profile header and Light, Dark, and Custom themes that reset to Custom for each fresh session.
- **Account preferences** — dark-mode switch and an account-saved preference for future optional email notices; required security and recovery emails remain enabled.
- **Email and password accounts** — each email can register once (case-insensitive); password hashes are stored with bcrypt, and passwords are never emailed.
- **Google OAuth sign-in** — verifies Google identity and verified email, supports account linking, and protects the authorization flow with state and nonce checks.
- **Password recovery** — expiring, single-use email codes with attempt limits and request cooldowns.
- **Optional email two-step verification** — users can enable an additional email code for local password accounts.
- **Account session handling** — signed, HTTP-only authentication cookies and a dashboard session check.
- **MongoDB persistence** — MongoDB Atlas or another compatible MongoDB deployment.
- **Lightweight deployment** — Express server suitable for a Node.js host such as Render.
- **Existing-account migration** — optional one-time migration from the earlier SQLite database.

## Built with

- Node.js and Express
- MongoDB
- bcrypt and JSON Web Tokens
- Google OAuth via `google-auth-library`
- Nodemailer for Gmail SMTP
- HTML, CSS, and browser JavaScript

## Quick start

### Requirements

- Node.js **20.19 or newer**
- A MongoDB database
- Google OAuth credentials and Gmail SMTP credentials if you want to enable those optional features

### Install

```sh
git clone <your-repository-url>
cd login-project
npm install
```

Copy `.env.example` to `.env`, then set the required values:

```env
PORT=3000
APP_NAME="Your Portal"
DATABASE_URL="mongodb+srv://<username>:<password>@<cluster-host>/login_project?retryWrites=true&w=majority"
DATABASE_NAME=login_project
JWT_SECRET=<a-random-secret-of-at-least-32-bytes>
SUPPORT_EMAIL=support@example.com
```

Generate a strong JWT secret with:

```sh
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Start the application:

```sh
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## Optional integrations

### Google sign-in

Google sign-in is implemented in the app's `/auth/google` and `/auth/google/callback` routes. To connect it to your Google project:

1. Open [Google Cloud Console – Credentials](https://console.cloud.google.com/apis/credentials) and select or create a Google Cloud project.
2. Configure the [OAuth consent screen](https://console.cloud.google.com/apis/credentials/consent) with your app name, support email, and audience. While the app is in testing mode, add the Google accounts that will test it.
3. Create an OAuth 2.0 client ID with application type **Web application**.
4. Add the exact callback URL to **Authorized redirect URIs**:
   - Local development: `http://localhost:3000/auth/google/callback`
   - Production: `https://<your-domain>/auth/google/callback`
5. Copy the client ID and client secret into `.env` for local work, or into your hosting provider's environment settings for production:

```env
GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret
GOOGLE_REDIRECT_URI=https://<your-domain>/auth/google/callback
```

For local development, set `GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback`. The redirect URI must match exactly in Google Cloud Console and the application environment, including scheme, hostname, port, path, and trailing slash. Restart the server after changing `.env`. Never commit the client secret or share it publicly.

Google sign-in is unavailable until all three values are configured. The email typed into the registration form may preselect a Google account, but it does not sign the person in—the user must authenticate with Google. If Google reports `invalid_client`, confirm that the client ID and secret belong to the same Web application OAuth client and that the redirect URI matches exactly.

See Google's [OAuth 2.0 for Web Server Applications guide](https://developers.google.com/identity/protocols/oauth2/web-server) for provider-side details.

### Gmail email delivery

Password recovery and optional email two-step verification need an SMTP sender. For Gmail, enable 2-Step Verification and create an **App Password** for the sender account:

```env
GMAIL_USER=your-sender@gmail.com
GMAIL_APP_PASSWORD=your-google-app-password
```

Do not use your normal Google account password. Keep the sender account and its credentials under the project owner's control.

## Deploying

Deploy to a Node.js host that supports persistent environment variables and outbound connections to MongoDB and your email provider. For Render:

1. Create a Web Service connected to your repository.
2. Use `npm install` as the build command and `npm start` as the start command.
3. Add the required MongoDB and JWT variables in the service's environment settings.
4. Add Google OAuth and Gmail variables if you are enabling those integrations.
5. Set `NODE_ENV=production` and set `GOOGLE_REDIRECT_URI` to the deployed HTTPS callback URL.
6. Add the exact deployed callback URL to your Google OAuth client.
7. Test registration, sign-in, sign-out, recovery email delivery, and Google sign-in on the deployed domain.

Use a unique, strong JWT secret for each environment. Restrict MongoDB network access and use a least-privilege database user. Never put production secrets in source code, screenshots, issue trackers, or a committed `.env` file.

## Account and security behavior

- Authentication cookies are HTTP-only and expire after one hour.
- Password recovery codes expire after 10 minutes, allow up to five attempts, and are rate-limited per account.
- Email two-step verification codes expire after 10 minutes and have an attempt limit.
- Google OAuth accepts verified Google email addresses and creates or links an account using that verified address.
- Google authentication confirms identity; it does **not** back up application data. Back up MongoDB independently.

Review the implementation and deployment configuration for your own requirements before onboarding real users. In particular, arrange database backups, monitoring, email deliverability, privacy disclosures, and incident-response procedures appropriate to your service.

The Preferences panel's **Two-Factor Authentication** switch is a UI preview only; it does not change account security. Configure real email two-step verification under **Info → Password and security**. The Email Notifications preference is stored for future optional notices; this version does not send marketing or other optional notification emails.

## Migrate an existing SQLite database

If you have accounts in the earlier `database.db`, configure `.env` with the target MongoDB settings and run the migration before deploying:

```sh
npm run migrate:sqlite
```

The script copies email addresses, bcrypt password hashes, and pending reset-code state; it does not migrate plaintext passwords. Existing MongoDB accounts with the same email are left unchanged. Conflicting SQLite email addresses that differ only by letter case stop the migration instead of being merged. Keep a secure backup of `database.db` until you have verified the migrated accounts.

## Project structure

```text
.
├── app.js       # Browser-side forms, account dashboard, and interactions
├── index.html   # Account screens and dashboard markup
├── style.css    # Responsive layout and visual styling
├── server.js    # Express API, authentication, and OAuth callback
├── scripts/     # Database migration utility
├── .env.example # Environment-variable template (contains placeholders)
└── background.jpg
```

## Customization ideas

- Replace the name, colors, background, and copy with your brand.
- Add the portal's product-specific pages and account settings.
- Integrate your own transactional email provider and domain.
- Add account deletion, email changes, administrative tools, and audit logging as required.
- Extend the deployment with automated tests, monitoring, backup policies, and a documented support process.

## Scope and limitations

This repository provides authentication and a sample account dashboard; it does not include a billing system, customer-support operations, account administration, or a complete privacy/compliance program. Review the current UI and API before advertising specific capabilities. You are responsible for configuring providers, validating the deployment, and meeting the legal and security obligations applicable to your use.

## Licensing and resale

The project metadata currently labels the application code **ISC**. Third-party dependencies retain their own licenses. Confirm that you have the right to commercially use and redistribute every bundled image, font, logo, and other asset before selling or transferring the project; replace any asset whose rights are unclear. A README or code license does not itself guarantee ownership of third-party material or a particular sale price.

