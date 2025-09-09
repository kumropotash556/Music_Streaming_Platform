require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Database connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: 'music_player',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Register endpoint
app.post('/api/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validation for required fields
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.execute(
      'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
      [username, email, hashedPassword]
    );

    const token = jwt.sign({ id: result.insertId }, process.env.JWT_SECRET || 'your-secret-key');
    res.json({ token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login endpoint
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation for required fields
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const [users] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'your-secret-key');
    res.json({ token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Add song to liked songs
app.post('/api/liked-songs', authenticateToken, async (req, res) => {
  try {
    const { song_key, title, artist, image_url, url } = req.body;
    const user_id = req.user.id;

    // Check if the song is already liked by the user
    const [existing] = await pool.execute(
      'SELECT 1 FROM liked_songs WHERE user_id = ? AND song_key = ?',
      [user_id, song_key]
    );
    if (existing.length > 0) {
      // Update the existing entry with new details
      await pool.execute(
        'UPDATE liked_songs SET title = ?, artist = ?, image_url = ?, url = ? WHERE user_id = ? AND song_key = ?',
        [title, artist, image_url, url, user_id, song_key]
      );
      return res.json({ message: 'Song updated in liked songs' });
    }

    await pool.execute(
      'INSERT INTO liked_songs (user_id, song_key, title, artist, image_url, url) VALUES (?, ?, ?, ?, ?, ?)',
      [user_id, song_key, title, artist, image_url, url]
    );

    res.json({ message: 'Song added to liked songs' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to add song' });
  }
});

// Get user's liked songs
app.get('/api/liked-songs', authenticateToken, async (req, res) => {
  try {
    const [songs] = await pool.execute(
      'SELECT * FROM liked_songs WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(songs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch liked songs' });
  }
});

// Remove song from liked songs
app.delete('/api/liked-songs/:song_key', authenticateToken, async (req, res) => {
  try {
    await pool.execute(
      'DELETE FROM liked_songs WHERE user_id = ? AND song_key = ?',
      [req.user.id, req.params.song_key]
    );
    res.json({ message: 'Song removed from liked songs' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to remove song' });
  }
});

// Get current user info
app.get('/api/me', authenticateToken, async (req, res) => {
  try {
    const [users] = await pool.execute(
      'SELECT id, username, email FROM users WHERE id = ?',
      [req.user.id]
    );
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(users[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch user info' });
  }
});

// Logout endpoint
app.post('/api/logout', (req, res) => {
  // Optionally clear cookies or session here
  res.json({ message: 'Logged out' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}); 