const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// ---- ADMIN PASSWORD (change only here if you want a new password) ----
const ADMIN_PASSWORD = 'school123'; // <--- use this in Admin Area input box

// file paths
const votesFile = path.join(__dirname, 'votes.json');
const usedIdsFile = path.join(__dirname, 'usedIds.json');

// load valid IDs from ids.txt
const allValidIds = fs.readFileSync('ids.txt', 'utf8')
  .split(/\r?\n/).filter(line => line.trim() !== '');

// create files if not exist
if (!fs.existsSync(votesFile)) fs.writeFileSync(votesFile, JSON.stringify([]));
if (!fs.existsSync(usedIdsFile)) fs.writeFileSync(usedIdsFile, JSON.stringify([]));

// middlewares
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---- Check Voter ID ----
app.post('/check-id', (req, res) => {
  const { voterId } = req.body;
  const usedIds = JSON.parse(fs.readFileSync(usedIdsFile));

  if (!allValidIds.includes(voterId)) {
    return res.status(400).json({ message: 'Invalid voter ID!' });
  }
  if (usedIds.includes(voterId)) {
    return res.status(400).json({ message: 'This ID has already voted.' });
  }

  res.json({ message: 'Valid ID' });
});

// ---- Submit Vote ----
app.post('/vote', (req, res) => {
  const { voterId, votes } = req.body;
  const usedIds = JSON.parse(fs.readFileSync(usedIdsFile));

  if (!allValidIds.includes(voterId)) {
    return res.status(400).json({ message: 'Invalid voter ID!' });
  }
  if (usedIds.includes(voterId)) {
    return res.status(400).json({ message: 'This ID has already voted.' });
  }

  const allVotes = JSON.parse(fs.readFileSync(votesFile));
  allVotes.push({ voterId, votes });
  fs.writeFileSync(votesFile, JSON.stringify(allVotes, null, 2));

  usedIds.push(voterId);
  fs.writeFileSync(usedIdsFile, JSON.stringify(usedIds, null, 2));

  res.json({ message: 'Vote submitted successfully!' });
});

// ---- Get Results (Admin) ----
app.post('/results-json', (req, res) => {
  const { password } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ message: 'Incorrect admin password' });
  }

  const allVotes = JSON.parse(fs.readFileSync(votesFile));
  const tallies = {};

  allVotes.forEach(voteObj => {
    for (const [category, candidate] of Object.entries(voteObj.votes)) {
      if (!tallies[category]) tallies[category] = {};
      if (!tallies[category][candidate]) tallies[category][candidate] = 0;
      tallies[category][candidate]++;
    }
  });

  res.json(tallies);
});

// ---- Reset Votes (Admin) ----
app.post('/reset', (req, res) => {
  const { password } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ message: 'Incorrect admin password' });
  }

  fs.writeFileSync(votesFile, JSON.stringify([], null, 2));
  fs.writeFileSync(usedIdsFile, JSON.stringify([], null, 2));
  res.json({ message: 'All votes have been reset!' });
});

// start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
