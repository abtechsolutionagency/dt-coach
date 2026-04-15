## dt-coach (static HTML + MailerLite capture)

This folder contains two static HTML pages plus an email capture step on the assessment that sends subscribers to MailerLite via serverless functions.

### Local testing (recommended)

The email capture submits to serverless endpoints, so opening the HTML file directly (`file://...`) or using a simple static server (like VSCode Live Server on `:5500`) will not work for the subscribe call.

#### Simple local dev server (works with MailerLite)

1. Install dependencies:

```bash
npm install
```

2. Set your env var (example):

```bash
export MAILERLITE_API_KEY="YOUR_KEY_HERE"
```

3. Run:

```bash
npm run dev
```

Open `http://127.0.0.1:3000/` (and `/profile/` works too).

#### Netlify (recommended for local dev)

1. Install dependencies:

```bash
npm i -g netlify-cli
```

2. From this folder, run:

```bash
netlify dev
```

3. Add `MAILERLITE_API_KEY` in your Netlify site environment variables (or via Netlify CLI env workflow).

#### Vercel (alternative)

Run:

```bash
npm i -g vercel
vercel dev
```

Then set `MAILERLITE_API_KEY` in the Vercel project env vars.

### Serverless endpoints

- **Vercel**: `POST /api/subscribe` (`api/subscribe.js`)
- **Netlify**: `POST /.netlify/functions/subscribe` (`netlify/functions/subscribe.js`)

Both accept:

```json
{ "firstName": "Darren", "email": "darren@example.com", "resultType": "N" }
```

