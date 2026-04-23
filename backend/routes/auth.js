import { Router } from 'express';
import jwt from 'jsonwebtoken';
import db from '../db.js';

const router = Router();

/**
 * POST /api/auth/google
 * Accepts an access_token from @react-oauth/google (implicit flow).
 * Fetches user info from Google, upserts user in MySQL, returns a JWT.
 */
router.post('/google', async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ error: 'No token provided' });
    }

    // Fetch user info using the access token
    const googleRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!googleRes.ok) {
      return res.status(401).json({ error: 'Failed to fetch user info from Google' });
    }

    const payload = await googleRes.json();

    if (!payload.email) {
      return res.status(401).json({ error: 'Invalid Google token — no email returned' });
    }

    const { name, email, picture } = payload;

    // Check if user already exists
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    let user = rows[0];

    if (!user) {
      // Create new user
      const [result] = await db.query(
        `INSERT INTO users (name, email, profile_picture, auth_type)
         VALUES (?, ?, ?, 'google')`,
        [name, email, picture]
      );
      const [newRows] = await db.query('SELECT * FROM users WHERE id = ?', [result.insertId]);
      user = newRows[0];
    }

    // Sign JWT (7-day expiry)
    const jwtToken = jwt.sign(
      { id: user.id, email: user.email, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      jwt: jwtToken,
      user: {
        name:    user.name,
        email:   user.email,
        picture: user.profile_picture,
      },
    });

  } catch (err) {
    console.error('Google auth error:', err);
    return res.status(500).json({ error: 'Authentication failed' });
  }
});

export default router;
