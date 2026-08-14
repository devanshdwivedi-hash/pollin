/**
 * In-memory poll store.
 * polls: Map<pollId, PollObject>
 *
 * PollObject {
 *   id, question, options: [{id, text, votes, color}],
 *   totalVotes, createdAt, isClosed
 * }
 */

const polls = new Map();

function createPoll({ question, options }) {
  const { v4: uuidv4 } = require("uuid");
  const COLORS = ["#7c6ffa", "#00d4aa", "#ff7b54", "#f050c8"];
  const id = uuidv4().slice(0, 8);
  const poll = {
    id,
    question,
    options: options.map((text, i) => ({
      id: `opt${i}`,
      text,
      votes: 0,
      color: COLORS[i] || COLORS[i % COLORS.length],
    })),
    totalVotes: 0,
    createdAt: new Date().toISOString(),
    isClosed: false,
  };
  polls.set(id, poll);
  return poll;
}

function getPoll(id) {
  return polls.get(id) || null;
}

function getAllPolls() {
  return Array.from(polls.values()).sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
}

function castVote(pollId, optionId) {
  const poll = polls.get(pollId);
  if (!poll) return { error: "Poll not found" };
  if (poll.isClosed) return { error: "Poll is closed" };
  const option = poll.options.find((o) => o.id === optionId);
  if (!option) return { error: "Option not found" };
  option.votes++;
  poll.totalVotes++;
  return { poll };
}

function toggleClose(pollId) {
  const poll = polls.get(pollId);
  if (!poll) return null;
  poll.isClosed = !poll.isClosed;
  return poll;
}

module.exports = { createPoll, getPoll, getAllPolls, castVote, toggleClose };
