const { canUseAI } = require("../services/aiAccessService");

/**
 * Middleware that enforces AI access control on protected AI endpoints.
 * Returns HTTP 403 with coming_soon payload for non-allowlisted users.
 */
function requireAIAccess(req, res, next) {
  if (!canUseAI(req.user)) {
    return res.status(403).json({
      status: "unavailable",
      reason: "coming_soon",
      message: "AI Coach is coming soon for your account.",
    });
  }
  next();
}

module.exports = requireAIAccess;
