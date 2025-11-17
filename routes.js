const express = require('express');
const bcrypt = require('bcrypt');
const db = require('./db');

const router = express.Router();

// Register a new user
router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    await db.query('INSERT INTO users (username, password) VALUES ($1, $2)', [username, hashedPassword]);
    res.status(201).send('User registered successfully');
  } catch (err) {
    res.status(500).send('Error registering user');
  }
});

// Login a user
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await db.query('SELECT * FROM users WHERE username = $1', [username]);
    if (result.rows.length > 0) {
      const user = result.rows[0];
      const match = await bcrypt.compare(password, user.password);
      if (match) {
        res.status(200).send('Login successful');
      } else {
        res.status(401).send('Invalid credentials');
      }
    } else {
      res.status(401).send('Invalid credentials');
    }
  } catch (err) {
    res.status(500).send('Error logging in');
  }
});

// Update display name
router.put('/update-display-name', async (req, res) => {
  const { userId, newDisplayName } = req.body;
  try {
    await db.query('UPDATE users SET username = $1 WHERE id = $2', [newDisplayName, userId]);
    res.status(200).send('Display name updated successfully');
  } catch (err) {
    res.status(500).send('Error updating display name');
  }
});

module.exports = router;