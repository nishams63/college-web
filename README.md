# College Website Mini-Project

A simple multi-page college website built with HTML, CSS, JavaScript, Node.js, Express.js, and SQLite.

## Folder Structure

```text
college-website/
├── index.html
├── about.html
├── courses.html
├── contact.html
├── server.js
├── database.js
├── college.db        (created automatically when server starts)
├── package.json
├── .gitignore
└── README.md
```

## Installation

Make sure Node.js and npm are installed, then run:

```bash
npm install
```

## Run the Website

```bash
npm start
```

Open in your browser:

- Home: http://localhost:3000
- About: http://localhost:3000/about.html
- Courses: http://localhost:3000/courses.html
- Contact: http://localhost:3000/contact.html

## API Endpoints

- `GET /api/health` – Check server status.
- `POST /api/contact` – Validate and save a contact message (`name`, `email`, `message`) to SQLite.
- `GET /api/messages` – View all saved messages as JSON (restricted to localhost requests only).

## How to Verify Messages in SQLite

1. Submit a message through http://localhost:3000/contact.html.
2. Open http://localhost:3000/api/messages in your browser on the same computer to see the saved JSON records.
3. Or query `college.db` directly with Node.js:

```bash
node -e "const db = require('./database'); db.all('SELECT * FROM messages', (e, rows) => { console.log(rows); db.close(); });"
```

## How It Works

- `server.js` runs an Express server on port `3000`, serves the four HTML pages explicitly (so `college.db` and server files are never exposed), and provides the REST API.
- `database.js` connects to `college.db` and automatically creates the `messages` table (`id`, `name`, `email`, `message`, `created_at`).
- `contact.html` validates the form in JavaScript, sends the data using `fetch()` to `POST /api/contact`, and displays `"Message submitted successfully!"` only after the server confirms it was saved.
