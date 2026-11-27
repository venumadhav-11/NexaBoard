# NexaBoard

A responsive project management dashboard built with Node.js, Express, HTML, CSS and vanilla JavaScript.

## Features
- Dashboard statistics and weekly progress view
- Create, edit, delete and complete tasks
- Search and filter tasks
- Notes manager: create, edit, delete and search notes
- Browser localStorage keeps task and note changes in the same browser
- Express backend with `/api/health` and `/api/info` endpoints
- Dockerfile included for container deployment

## Run locally

1. Install Node.js 20 or later.
2. Open this folder in VS Code.
3. Open the VS Code terminal.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Start the application:

   ```bash
   npm start
   ```

6. Open http://localhost:3000 in your browser.

## Test the backend

Open http://localhost:3000/api/health. You should receive a JSON response with `"status": "healthy"`.

## Run with Docker

```bash
docker build -t nexaboard .
docker run -d --name nexaboard -p 3000:3000 nexaboard
```

Then open http://localhost:3000.

## Project structure

```text
nexaboard/
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── .dockerignore
├── .gitignore
├── Dockerfile
├── package.json
├── README.md
└── server.js
```

## Note
Task and note data are stored in browser localStorage for this first version. No database is required. Data stays in the same browser on the same device and is not shared between users.
