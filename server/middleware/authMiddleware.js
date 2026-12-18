// Protects routes: checks the JWT and puts the user's id on req.userId.
const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized: token missing" });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id; // the ONLY source of the user id
    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized: invalid or expired token" });
  }
};

module.exports = { protect };
