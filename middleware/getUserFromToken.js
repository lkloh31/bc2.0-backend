import { verifyToken } from "#utils/jwt";
import { getUserById } from "#db/queries/users";

/**
 * Middleware to extract user from JWT token
 * Sets req.user if valid token is provided, otherwise continues without user
 */
export default async function getUserFromToken(req, res, next) {
  const authorization = req.get("authorization");
  
  // No authorization header or invalid format
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return next();
  }
  
  const token = authorization.split(" ")[1];
  
  try {
    const { id } = verifyToken(token);
    const user = await getUserById(id);
    
    if (user) {
      req.user = user;
    }
    
    return next();
  } catch (error) {
    // If token is invalid, continue without setting req.user
    console.error("Invalid token:", error.message);
    return next();
  }
}
