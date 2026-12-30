# PhishCheck

A learning-focused website that checks pasted email text for common phishing warning signs.
It explains possible warning signs and suggests safer next steps. It cannot prove that an
email is safe or malicious.

## Included in this version

- React + Vite frontend
- HTML, CSS and JavaScript
- Bootstrap styling
- Node.js + Express backend
- REST API: `POST /api/analyze`
- A simple rule-based educational analysis engine

MongoDB storage and JWT authentication are not included in this starter version.

## Requirements

- Node.js 18 or newer
- npm

## Setup

Open a terminal in the `PhishCheck` folder and run:

```bash
npm install
npm install --prefix server
npm install --prefix client
```

## Run both frontend and backend

```bash
npm run dev
```

Then open the frontend shown by Vite, usually:

`http://localhost:5173`

The Express API runs at:

`http://localhost:5000`

You can also run each part separately:

```bash
npm run server
npm run client
```

## How the connection works

1. The user pastes email text into the React page.
2. React sends it as JSON to `POST /api/analyze`.
3. Vite forwards `/api` requests to the Express server at port 5000.
4. Express validates the input and runs the rule-based analysis.
5. Express returns JSON.
6. React displays the result and recommended next steps.

## API example

Request:

```http
POST /api/analyze
Content-Type: application/json

{
  "emailText": "Your account will be blocked today. Verify your password immediately."
}
```

Response shape:

```json
{
  "success": true,
  "result": {
    "riskLevel": "High",
    "warningCount": 3,
    "warnings": [
      {
        "title": "Urgent or threatening language",
        "explanation": "The message pressures the reader to act quickly."
      }
    ],
    "nextSteps": [
      "Do not click links or open unexpected attachments.",
      "Do not share passwords, OTPs, or banking details.",
      "Verify the message through the organization's official website or phone number."
    ],
    "disclaimer": "This educational check cannot prove whether an email is safe or malicious."
  }
}
```

## Important limitations

This starter uses simple keyword rules. It does not verify sender identity, inspect actual
URLs, scan attachments, or use threat-intelligence services. A warning may be a false
positive, and no warning does not mean an email is safe. Avoid pasting real confidential
or sensitive email content into a demo application.
