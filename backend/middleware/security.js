const helmet = require('helmet');
const hpp = require('hpp');
const xss = require('xss');

// Express 5 exposes req.query as a getter that re-parses the URL on every
// access, so middleware cannot mutate it. Materialize it once as a writable
// own property before hpp/xss run.
const materializeQuery = (req, res, next) => {
  Object.defineProperty(req, 'query', {
    value: req.query,
    writable: true,
    configurable: true,
    enumerable: true,
  });
  next();
};

const xssOptions = {
  whiteList: {},
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script', 'style'],
};

// Fields that must never be altered (passwords are compared/hashed as-is).
const SKIPPED_FIELDS = new Set(['password']);

const sanitizeValue = (value, key) => {
  if (SKIPPED_FIELDS.has(key)) {
    return value;
  }
  if (typeof value === 'string') {
    return xss(value, xssOptions);
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item));
  }
  if (value && typeof value === 'object') {
    for (const [childKey, childValue] of Object.entries(value)) {
      value[childKey] = sanitizeValue(childValue, childKey);
    }
  }
  return value;
};

const xssSanitizer = (req, res, next) => {
  if (req.body) req.body = sanitizeValue(req.body);
  if (req.params) req.params = sanitizeValue(req.params);
  if (req.query) req.query = sanitizeValue(req.query);
  next();
};

// Order matters: materialize query -> dedupe query params -> strip HTML.
const securityMiddleware = [
  materializeQuery,
  helmet(),
  hpp(),
  xssSanitizer,
];

module.exports = {
  securityMiddleware,
  xssSanitizer,
};
