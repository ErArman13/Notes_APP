const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(401).json({ err: "no token recieved " });
  }
  try {
    const decoded = jwt.verify(token, "this is a secret");
    // Attach user info to request
    req.user = decoded;

    next(); // move to next middleware/route
  } catch (err) {
    return res.status(403).json({ error: "Invalid or expired token" });
  }
}
module.exports = authMiddleware;
