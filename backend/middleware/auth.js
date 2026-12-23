const jwt = require('jsonwebtoken');

function readToken(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  return scheme === 'Bearer' && token ? token : null;
}

function verify(token) {
  const payload = jwt.verify(token, process.env.JWT_SECRET);
  return payload && payload.role === 'admin';
}

const loginRequired = (res) => res.status(401).json({ message: 'Login required' });

// For writes (POST, PUT, PATCH, DELETE): a valid token is mandatory.
function requireAuth(req, res, next) {
  const token = readToken(req);
  if (!token || !process.env.JWT_SECRET) return loginRequired(res);
  try {
    if (!verify(token)) return loginRequired(res);
    req.isAdmin = true;
    next();
  } catch (err) {
    return loginRequired(res);
  }
}

// For public GETs: no token = visitor. A token that is sent but invalid gets 401
// so the admin panel can log the librarian out (FR-20).
function optionalAuth(req, res, next) {
  req.isAdmin = false;
  const token = readToken(req);
  if (!token) return next();
  try {
    if (!process.env.JWT_SECRET || !verify(token)) return loginRequired(res);
    req.isAdmin = true;
    next();
  } catch (err) {
    return loginRequired(res);
  }
}

module.exports = { requireAuth, optionalAuth };
