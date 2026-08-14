# Pollin — Full-Stack Live Poll App

React (Vite) + Node.js/Express + Socket.IO

## Quick Start

### 1. Start the backend

```bash
cd server
npm install
npm start       # or: node index.js
# Runs on http://localhost:3001
```

### 2. Start the frontend (new terminal)

```bash
cd client
npm install
npm run dev
# Opens http://localhost:5173
```

Open http://localhost:5173 in your browser.

---

## Architecture

```
client/ (React + Vite, port 5173)
  src/
    App.jsx                  # Router + shell + theme
    socket.js                # Singleton Socket.IO client
    index.css                # Design system tokens
    components/
      CreatePoll.jsx          # Create screen
      VoteScreen.jsx          # Vote screen
      ResultsScreen.jsx       # Live results + Socket.IO listener
      ResultBar.jsx           # Animated percentage bar
      ActivityFeed.jsx        # Live voter activity log
      Confetti.jsx            # Confetti burst animation

server/ (Node.js + Express, port 3001)
  index.js                   # Express API + Socket.IO server
  store.js                   # In-memory poll store
```

## REST API

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/polls | List all polls |
| POST | /api/polls | Create poll |
| GET | /api/polls/:id | Get poll |
| POST | /api/polls/:id/vote | Cast vote |
| PATCH | /api/polls/:id/close | Close/reopen |

## Socket.IO Events

| Event | Direction | Description |
|-------|-----------|-------------|
| join-poll | Client→Server | Join a poll room |
| poll-updated | Server→Client | New poll state after any vote |
| new-activity | Server→Client | Voter activity item |

## Features

- Create polls with 3–4 options
- Real-time vote results via WebSocket (multiple tabs/users stay in sync)
- Animated percentage bars with spring easing
- Winner badge + glow effect
- Confetti burst on vote submission
- Simulated votes (auto every ~5.5s + manual button)
- Vote velocity stat
- Shareable results URL with copy button
- Close / Reopen voting control
- Session poll history (localStorage)
- Dark / Light theme toggle
- Fully responsive (mobile + desktop)
