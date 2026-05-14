# BrandCore Agent 🎨
### Your AI Creative Director — Powered by Claude, ChatGPT, or Gemini

---

## 🚀 Deploy to Render (Free — Publicly Accessible)

### Step 1 — Push to GitHub

1. Go to **github.com** → sign in (or create a free account)
2. Click **"New repository"** → name it `brandcore-agent`
3. Set it to **Public** → click **"Create repository"**
4. Upload all files from this zip (drag & drop onto the GitHub repo page)
5. Click **"Commit changes"**

---

### Step 2 — Deploy on Render

1. Go to **render.com** → sign in with your GitHub account
2. Click **"New +"** → select **"Web Service"**
3. Click **"Connect a repository"** → select `brandcore-agent`
4. Fill in the settings:

| Field | Value |
|---|---|
| **Name** | `brandcore-agent` |
| **Region** | Closest to you |
| **Branch** | `main` |
| **Runtime** | `Node` |
| **Build Command** | *(leave empty)* |
| **Start Command** | `node server.js` |
| **Instance Type** | `Free` |

5. Click **"Deploy Web Service"**
6. Wait ~2 minutes for the build to finish
7. Render gives you a live public URL: `https://brandcore-agent.onrender.com`

That's it — share that URL with anyone in the world.

---

## How It Works

```
User's Browser
      |
      v
Your Render Server  (brandcore-agent.onrender.com)
      |
      |-->  api.anthropic.com                      (Claude)
      |-->  api.openai.com                         (ChatGPT)
      `-->  generativelanguage.googleapis.com      (Gemini)
```

All LLM API calls are made server-side — no CORS issues, no browser restrictions.
Users bring their own API keys, sent over HTTPS and never stored anywhere.

---

## Run Locally (Optional)

Requirements: Node.js 18+ from https://nodejs.org

```bash
node server.js
# then open: http://localhost:3000
```

No npm install needed — zero dependencies.

---

## Getting API Keys

| Provider | Free tier | Where to get |
|---|---|---|
| Claude (Anthropic) | Yes, limited | https://console.anthropic.com/keys |
| ChatGPT (OpenAI) | Pay-as-you-go | https://platform.openai.com/api-keys |
| Gemini (Google) | Yes, generous | https://aistudio.google.com/app/apikey |

---

## File Structure

```
brandcore-agent/
├── server.js        Node.js proxy server (zero npm dependencies)
├── package.json     Project config
├── render.yaml      Render auto-deploy config
├── .gitignore
├── README.md
└── public/
    └── index.html   Full BrandCore Agent UI
```

---

## Free Tier Note

Render free tier spins down after 15 minutes of inactivity.
First visit after idle takes about 30 seconds to wake up.
Upgrade to Render Starter ($7/month) to keep it always on.

---

BrandCore Agent - Intelligent Creativity. Limitless Possibilities.
