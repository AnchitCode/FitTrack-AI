/**
 * aiAccessService.js
 *
 * Centralized service for evaluating AI access permissions.
 *
 * Rules:
 *   - AI_ENABLED=false always denies access.
 *   - AI_ACCESS_MODE disabled denies access.
 *   - AI_ACCESS_MODE allowlist permits users matching AI_ALLOWED_USER_IDS or AI_ALLOWED_EMAILS.
 *   - AI_ACCESS_MODE everyone permits all authenticated users.
 *   - User IDs are preferred first when available, with email as fallback.
 */

function parseList(envVal) {
  if (!envVal || typeof envVal !== "string") return [];
  return envVal
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * Evaluate whether a given user can access AI Coach features.
 *
 * @param {Object} user - Authenticated user object containing id and/or email.
 * @returns {boolean}
 */
function canUseAI(user) {
  const isEnabled = String(process.env.AI_ENABLED || "false").toLowerCase().trim() === "true";
  if (!isEnabled) {
    return false;
  }

  if (!user) {
    return false;
  }

  const accessMode = String(process.env.AI_ACCESS_MODE || "disabled").toLowerCase().trim();

  if (accessMode === "disabled") {
    return false;
  }

  if (accessMode === "everyone") {
    return true;
  }

  if (accessMode === "allowlist") {
    // 1. Check User ID first
    const userId = user.id || user._id ? String(user.id || user._id).trim() : null;
    if (userId && process.env.AI_ALLOWED_USER_IDS) {
      const allowedUserIds = parseList(process.env.AI_ALLOWED_USER_IDS);
      if (allowedUserIds.includes(userId)) {
        return true;
      }
    }

    // 2. Email fallback
    if (user.email && process.env.AI_ALLOWED_EMAILS) {
      const normalizedEmail = String(user.email).trim().toLowerCase();
      const allowedEmails = parseList(process.env.AI_ALLOWED_EMAILS).map((e) => e.toLowerCase());

      if (allowedEmails.includes(normalizedEmail)) {
        return true;
      }
    }

    return false;
  }

  return false;
}

/**
 * Get AI status response object for a given user.
 *
 * @param {Object} user
 * @returns {{ enabled: boolean, access: string, providerAvailable: boolean }}
 */
function getAIStatusForUser(user) {
  const isAllowed = canUseAI(user);
  if (isAllowed) {
    return {
      enabled: true,
      access: "allowed",
      providerAvailable: true,
    };
  }

  return {
    enabled: false,
    access: "coming_soon",
    providerAvailable: true,
  };
}

module.exports = {
  canUseAI,
  getAIStatusForUser,
};
