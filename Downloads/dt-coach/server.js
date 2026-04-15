require('dotenv').config();

const path = require('path');
const express = require('express');

const subscribeHandler = require('./api/subscribe.js');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files (HTML/CSS/JS) from project root.
app.use(express.static(__dirname));

// Provide Netlify-style function route during local dev too.
app.options('/api/subscribe', (req, res) => subscribeHandler(req, res));
app.post('/api/subscribe', (req, res) => subscribeHandler(req, res));

app.options('/.netlify/functions/subscribe', (req, res) => subscribeHandler(req, res));
app.post('/.netlify/functions/subscribe', (req, res) => subscribeHandler(req, res));

// Ensure /profile works (static folder exists, but keep explicit).
app.get('/profile', (req, res) => res.redirect(302, '/profile/'));

// Fallback to index.html for base.
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`dt-coach dev server running on http://127.0.0.1:${PORT}/`);
});

