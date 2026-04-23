import jwt from 'jsonwebtoken';

/**
 * JWT middleware for protected routes.
 * Usage: router.get('/protected', verifyJWT, handler)
 */
export const verifyJWT = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'No token provided' });
  try {
    const token = auth.split(' ')[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};
