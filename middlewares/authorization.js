exports.authorize = (...allowedRoles) => {
  return (req, res, next) => {
    // req.user was attached by authentication.js right before this
    if (!req.user) {
      return res.status(401).json({ message: "User not authenticated." });
    }

    // Check if the user's role is inside the allowedRoles list
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access forbidden. Only [${allowedRoles.join(", ")}] can access this resource.`,
      });
    }

    next(); // 👈 Role matches! Let them through
  };
};


