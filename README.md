# openclaw-node-free-starter

Node.js API starter to run on **Render free tier** with **Clever Cloud MySQL**.

## Endpoints
- `GET /` basic status
- `GET /health` checks MySQL connection
- `POST /messages` body `{ "text": "hello" }`
- `GET /messages` list latest messages

## Local run
```bash
cp .env.example .env
npm install
npm start
```

## Deploy on Render
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Add env vars from `.env.example` values (using Clever Cloud credentials)

