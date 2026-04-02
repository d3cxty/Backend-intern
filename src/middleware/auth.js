function requireAuth(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ message: 'Unauthorized. Please login first.' });
  }
  return next();
}

module.exports = { requireAuth };