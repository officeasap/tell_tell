/**
 * Authentication Configuration
 * 
 * TELL Platform — Deep Press Communication
 * 
 * All authentication-related configuration values.
 * No hardcoded values in services — all configurable values read from here.
 * 
 * @file config/auth.js
 * @module config/auth
 */

/**
 * Authentication configuration
 */
const authConfig = {
    /**
     * JWT configuration
     */
    jwt: {
        /** JWT secret key — must be set in environment */
        secret: process.env.JWT_SECRET || 'tell-jwt-secret-change-in-production',
        /** Access token expiry */
        accessExpiry: process.env.JWT_ACCESS_EXPIRY || '1h',
        /** Refresh token expiry */
        refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',
        /** Session token expiry */
        sessionExpiry: process.env.JWT_SESSION_EXPIRY || '30d',
        /** Algorithm used for signing */
        algorithm: 'HS256'
    },

    /**
     * Password configuration
     */
    password: {
        /** BCrypt cost factor (4-31) */
        bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '12', 10),
        /** Minimum password length */
        minLength: 8,
        /** Require uppercase letters */
        requireUppercase: true,
        /** Require lowercase letters */
        requireLowercase: true,
        /** Require numbers */
        requireNumbers: true,
        /** Require special characters */
        requireSpecial: true
    },

    /**
     * Email verification configuration
     */
    verification: {
        /** Verification token expiry (in hours) */
        tokenExpiryHours: parseInt(process.env.VERIFICATION_EXPIRY_HOURS || '24', 10),
        /** Maximum resend attempts per hour */
        maxResendPerHour: 3,
        /** Resend cooldown (in seconds) */
        resendCooldown: 60
    },

    /**
     * Password reset configuration
     */
    reset: {
        /** Reset token expiry (in hours) */
        tokenExpiryHours: parseInt(process.env.RESET_EXPIRY_HOURS || '1', 10),
        /** Maximum requests per hour */
        maxRequestsPerHour: 3
    },

    /**
     * Session configuration
     */
    session: {
        /** Maximum concurrent sessions per user */
        maxConcurrent: parseInt(process.env.MAX_CONCURRENT_SESSIONS || '5', 10),
        /** Session cleanup interval (in hours) */
        cleanupIntervalHours: 1
    },

    /**
     * Device trust configuration
     */
    device: {
        /** Require verification for untrusted devices */
        requireVerification: true,
        /** Trust duration (in days) */
        trustDurationDays: 30
    },

    /**
     * Rate limiting for authentication endpoints
     */
    rateLimit: {
        /** Login attempts per minute */
        login: { window: 60, max: parseInt(process.env.RATE_LIMIT_LOGIN || '5', 10) },
        /** Signup attempts per hour */
        signup: { window: 3600, max: parseInt(process.env.RATE_LIMIT_SIGNUP || '3', 10) },
        /** Verification resend attempts per hour */
        verification: { window: 3600, max: parseInt(process.env.RATE_LIMIT_VERIFICATION || '3', 10) },
        /** Password reset requests per hour */
        reset: { window: 3600, max: parseInt(process.env.RATE_LIMIT_RESET || '3', 10) }
    },

    /**
     * Logging configuration
     */
    logging: {
        /** Log level: ERROR, WARN, INFO, DEBUG, TRACE */
        level: process.env.LOG_LEVEL || 'INFO'
    }
};

module.exports = authConfig;