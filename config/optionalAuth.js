const passport = require("passport");

// Lets guests through, but if an Authorization header is sent it must be valid.
// An expired token returns 401 (so the client refreshes and retries) instead of
// silently continuing as a guest.
const optionalAuth = (req, res, next) => {
  if (!req.headers.authorization) return next();

  passport.authenticate("jwt", { session: false }, (err, user) => {
    if (err) return next(err);
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    req.user = user;
    next();
  })(req, res, next);
};

module.exports = optionalAuth;
