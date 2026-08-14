const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const { createPoll, getPoll, getAllPolls, castVote, toggleClose } = require("./store");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    methods: ["GET", "POST", "PATCH"],
  },
});

const PORT = process.env.PORT || 3001;

// ── Middleware ──────────────────────────────────────────────────────
app.use(cors({ origin: ["http://localhost:5173", "http://127.0.0.1:5173"] }));
app.use(express.json());

// ── REST Routes ─────────────────────────────────────────────────────

// List all polls
app.get("/api/polls", (_req, res) => {
  res.json(getAllPolls());
});

// Get single poll
app.get("/api/polls/:id", (req, res) => {
  const poll = getPoll(req.params.id);
  if (!poll) return res.status(404).json({ error: "Poll not found" });
  res.json(poll);
});

// Create poll
app.post("/api/polls", (req, res) => {
  const { question, options } = req.body;
  if (!question || !question.trim())
    return res.status(400).json({ error: "Question is required" });
  if (!Array.isArray(options) || options.length < 3 || options.length > 4)
    return res.status(400).json({ error: "Provide 3–4 options" });

  const poll = createPoll({ question: question.trim(), options });
  res.status(201).json(poll);
});

// Cast vote
app.post("/api/polls/:id/vote", (req, res) => {
  const { optionId, voterName } = req.body;
  const result = castVote(req.params.id, optionId);
  if (result.error) return res.status(400).json({ error: result.error });

  const { poll } = result;
  const chosenOption = poll.options.find((o) => o.id === optionId);

  // Broadcast updated poll to everyone watching this room
  io.to(req.params.id).emit("poll-updated", poll);
  io.to(req.params.id).emit("new-activity", {
    name: voterName || "Anonymous",
    optText: chosenOption.text,
    color: chosenOption.color,
    ts: new Date().toISOString(),
  });

  res.json(poll);
});

// Close / reopen
app.patch("/api/polls/:id/close", (req, res) => {
  const poll = toggleClose(req.params.id);
  if (!poll) return res.status(404).json({ error: "Poll not found" });
  io.to(req.params.id).emit("poll-updated", poll);
  res.json(poll);
});

// ── Socket.IO ───────────────────────────────────────────────────────
io.on("connection", (socket) => {
  console.log(`[ws] connected: ${socket.id}`);

  socket.on("join-poll", (pollId) => {
    socket.join(pollId);
    console.log(`[ws] ${socket.id} joined room: ${pollId}`);
    const poll = getPoll(pollId);
    if (poll) socket.emit("poll-updated", poll);
  });

  socket.on("disconnect", () => {
    console.log(`[ws] disconnected: ${socket.id}`);
  });
});

// ── Start ────────────────────────────────────────────────────────────
server.listen(PORT, () => {
  console.log(`\n🚀 Pollin server running at http://localhost:${PORT}\n`);
});
