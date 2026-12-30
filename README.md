# 2year-FSD-Harshit

Full Stack Development (2nd Year) coursework, experiments, assignments, and projects.

## Featured Project: PhishCheck

[`PhishCheck`](./PhishCheck) is a learning-focused web application that checks pasted email text for common phishing warning signs, explains possible risks, and suggests safer next steps.

> **Disclaimer:** PhishCheck uses a simple rule-based educational engine and cannot prove whether an email is safe or malicious.

### Tech Stack
- **Frontend:** React 18, Vite 6, Bootstrap 5, HTML, CSS, JavaScript
- **Backend:** Node.js, Express 4, CORS

### Setup & Run

Open a terminal in the `PhishCheck` folder and install dependencies:

```bash
cd PhishCheck
npm install
npm install --prefix server
npm install --prefix client
```

Run both frontend and backend together:

```bash
npm run dev
```

- **Frontend (Vite):** `http://localhost:5173` (proxies `/api` requests to port `5000`)
- **Backend (Express):** `http://localhost:5000`

You can also run them separately:

```bash
npm run server
npm run client
```

### API Endpoints
- `GET /api/health` — Server health check
- `POST /api/analyze` — Analyzes pasted email text (`{ "emailText": "..." }`, max 20,000 characters)

For full details and response format, see [PhishCheck/README.md](./PhishCheck/README.md).

---

## Repository Structure

| Folder / File | Description |
| :--- | :--- |
| [`PhishCheck/`](./PhishCheck) | React + Vite frontend & Express backend phishing email checker |
| [`assignment/`](./assignment) | HTML, CSS, and JavaScript assignments (including quiz app) |
| [`DATABASE/`](./DATABASE) | Database-related web app files (`studentApp.js`, HTML/CSS/JS) |
| [`day 3/`](./day%203) | Day 3 HTML & JavaScript practice |
| [`experiments/`](./experiments) | Node.js lab experiments (`experiment1.js`–`experiment9.js`, HTTP server, `experiment 5`) |
| [`fsmodule/`](./fsmodule) | Node.js `fs` module practice text files |
| [`module/`](./module) | Node.js module configuration |
| [`mt2practicles/`](./mt2practicles) | Midterm 2 practical files (`express.js`, `studentApp.js`, HTML pages) |
| [`studentinfo/`](./studentinfo) | Student info HTML, CSS, and JavaScript page |
| Root HTML/JS files | Event handling, DOM simulation, login/registration/dashboard, and JS basics exercises |

### Root Script

```bash
npm start
```

Runs `node experiments/experiment4.js` as configured in [`package.json`](./package.json).
