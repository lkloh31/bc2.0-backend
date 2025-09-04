/**
 * Middleware to validate required fields in request body
 * @param {string[]} fields - Array of required field names
 * @returns {Function} Express middleware function
 */
export default function requireBody(fields) {
  return (req, res, next) => {
    if (!req.body || typeof req.body !== 'object') {
      return res.status(400).json({
        error: "Bad Request",
        message: "Request body is required"
      });
    }

    const missing = fields.filter((field) => 
      !(field in req.body) || 
      req.body[field] === null || 
      req.body[field] === undefined ||
      (typeof req.body[field] === 'string' && req.body[field].trim() === '')
    );

    if (missing.length > 0) {
      return res.status(400).json({
        error: "Bad Request",
        message: `Missing required fields: ${missing.join(", ")}`
      });
    }

    next();
  };
}
