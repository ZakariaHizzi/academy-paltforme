const { rateLimit } = require("express-rate-limit");

/**
 * The API runs behind a reverse proxy (e.g. Vercel). Trust one hop so the
 * limiter keys on the real client IP instead of the proxy's address.
 */
const trustProxy = (req, res, next) => {
  req.app.set("trust proxy", 1);
  next();
};

// General API limit: 300 requests per 15 minutes per client IP.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later." },
});

// Stricter limit for authentication endpoints to slow down brute-force attempts.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many authentication attempts, please try again later.",
  },
});

module.exports = {
  trustProxy,
  apiLimiter,
  authLimiter,
};
