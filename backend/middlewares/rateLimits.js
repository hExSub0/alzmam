const { rateLimit, ipKeyGenerator } = require("express-rate-limit");

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const SENSITIVE_REQUEST_LIMIT = 20;
const LOGIN_REQUEST_LIMIT = 8;
const PRODUCT_SEARCH_REQUEST_LIMIT = 120;
const RATE_LIMIT_RESPONSE = {
  error: {
    code: "RATE_LIMITED",
    message: "عدد الطلبات كبير. يرجى المحاولة مرة أخرى لاحقًا.",
  },
};

const createRateLimiter = ({ limit, keyGenerator }) => {
  return rateLimit({
    windowMs: RATE_LIMIT_WINDOW_MS,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    keyGenerator,
    message: RATE_LIMIT_RESPONSE,
  });
};

const getLoginRateLimitKey = (req) => {
  const ipAddress = ipKeyGenerator(req.ip);
  const normalizedEmail = String(req.body?.email || "").trim().toLowerCase();

  return `${ipAddress}:${normalizedEmail}`;
};

const sensitiveLimiter = createRateLimiter({
  limit: SENSITIVE_REQUEST_LIMIT,
});

const loginLimiter = createRateLimiter({
  limit: LOGIN_REQUEST_LIMIT,
  keyGenerator: getLoginRateLimitKey,
});

const productSearchLimiter = createRateLimiter({
  limit: PRODUCT_SEARCH_REQUEST_LIMIT,
});

module.exports = {
  sensitiveLimiter,
  loginLimiter,
  productSearchLimiter,
};
