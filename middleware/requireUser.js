/**
 * Middleware to require authenticated user
 * Returns 401 if no user is authenticated
 */
export default function requireUser(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ 
      error: "Unauthorized",
      message: "Authentication required" 
    });
  }
  
  return next();
}
