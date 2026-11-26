const express = require('express');

const app = express();

app.get('/', (req, res) => {
  res.send('Hello from my Jenkins CI/CD pipeline!');
});

app.get('/about', (req, res) => {
  res.send('Sample Node.js web app built, tested and deployed by Jenkins.');
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

module.exports = app;
