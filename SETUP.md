# HAAI — Local Setup Guide

## Prerequisites

Install these once (skip if already installed):

| Tool | Download | Check |
|------|----------|-------|
| Node.js 20+ | https://nodejs.org (LTS version) | `node --version` |
| Docker Desktop | https://docker.com/products/docker-desktop | `docker --version` |

---

## One-Time Setup (5 minutes)

### Step 1 — Extract project
```
Unzip haai_project_v3.zip somewhere on your computer
Open that folder in VS Code or a terminal
```

### Step 2 — Create your .env file
Copy the example file:
```bash
# Windows Command Prompt:
copy .env.example .env

# Mac/Linux:
cp .env.example .env
```

Then open `.env` and add your Anthropic API key:
```
ANTHROPIC_API_KEY=sk-ant-api03-...
```
Get a free API key at: https://console.anthropic.com

### Step 3 — Start Docker Desktop
Open Docker Desktop and wait until it says "Docker is running"

### Step 4 — Run the setup command
```bash
npm run setup
```
This does 4 things automatically:
1. Starts PostgreSQL in Docker
2. Generates Prisma types
3. Creates all database tables
4. Done ✅

### Step 5 — Start the app
```bash
npm run dev
```

Open **http://localhost:3000** in your browser 🎉

---

## Login (Dev Mode)

1. Enter any 10-digit phone number e.g. `9876543210`
2. Click **Send OTP**
3. Look in your **terminal** — the OTP prints there
4. Also shown on screen in an orange box
5. Enter the OTP → logged in, account auto-created

---

## Test the Full Flow

1. **Upload CV** — click the upload banner on the Profile page
2. Drop a real PDF/DOCX resume → Claude AI parses it automatically
3. All sections fill: Experience, Skills, Education, Projects, Certs
4. Click **AI Enhance** on any bullet → Claude rewrites it
5. Click **Live Preview** → see your CV rendered in the template
6. Click **Download PDF** or **Download .doc**

---

## Common Issues

**"Cannot connect to Docker"**
→ Make sure Docker Desktop is running (look for the whale icon in system tray)

**"DATABASE_URL not set"**
→ Make sure you created the `.env` file and it has `DATABASE_URL="postgresql://haai_user:haai_pass@localhost:5432/haai_db"`

**"Port 5432 already in use"**
→ Another PostgreSQL is running. Stop it or change the port in `docker-compose.yml` and `.env`

**"OTP not showing"**
→ Look in the terminal where you ran `npm run dev` — it prints there

**"AI Enhance not working"**
→ Check your `ANTHROPIC_API_KEY` in `.env` is valid

---

## Stop / Restart

```bash
# Stop the app: Ctrl+C in terminal

# Stop Docker Postgres:
docker-compose down

# Restart next time (just 2 commands):
docker-compose up -d
npm run dev
```
