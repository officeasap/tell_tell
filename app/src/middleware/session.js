
/**
 * Session Management Middleware
 * 
 * TELL Platform — Deep Press Communication
 * 
 * Provides session validation, management, and cleanup for authenticated requests.
 * Sessions are validated against the database for security.
 * 
 * Marker: (fii-tell-create)
 * 
 * @file middleware/session.js
 * @module middleware/session
 * @requires config/auth
 * @requires utils/errors
 * @requires utils/logger
 */

const config = require('../config/auth');
const { AppError, ErrorCodes } = require('../utils/errors');
const logger = require('../utils/logger').logger;

/**
 * Session store interface (to be implemented with database)
 * 
 * @interface SessionStore
 */
class SessionStore {
    /**
     * Get a session by token
     * 
     * @param {string} token - Session token
     * @returns {Promise<Object|null>} Session data or null
     */
    async getSession(token) {
        // To be implemented with database
        throw new Error('SessionStore.getSession must be implemented');
    }

    /**
     * Update session activity timestamp
     * 
     * @param {string} token - Session token
     * @returns {Promise<void>}
     */
    async updateActivity(token) {
        // To be implemented with database
        throw new Error('SessionStore.updateActivity must be implemented');
    }

    /**
     * Revoke a session
     * 
     * @param {string} token - Session token
     * @returns {Promise<void>}
     */
    async revokeSession(token) {
        // To be implemented with database
        throw new Error('SessionStore.revokeSession must be implemented');
    }

    /**
     * Revoke all sessions for a user
     * 
     * @param {string} userId - User ID
     * @returns {Promise<void>}
     */
    async revokeAllSessions(userId) {
        // To be implemented with database
        throw new Error('SessionStore.revokeAllSessions must be implemented');
    }

    /**
     * Clean up expired sessions
     * 
     * @returns {Promise<number>} Number of sessions cleaned
     */
    async cleanupExpired() {
        // To be implemented with database
        throw new Error('SessionStore.cleanupExpired must be implemented');
    }
}

// Singleton session store instance
let sessionStoreInstance = null;

/**
 * Get or create session store instance
 * 
 * @returns {SessionStore} Session store instance
 */
function getSessionStore() {
    if (!sessionStoreInstance) {
        sessionStoreInstance = new SessionStore();
    }
    return sessionStoreInstance;
}

/**
 * Validate session middleware
 * 
 * Validates that the session exists, is active, and hasn't expired.
 * Also updates session activity timestamp.
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next function
 */
async function validateSession(req, res, next) {
    try {
        // User must already be authenticated
        if (!req.user) {
            const error = AppError.fromCode(ErrorCodes.AUTH_REQUIRED);
            return res.status(error.statusCode).json(error.toJSON());
        }

        const token = req.token;
        if (!token) {
            const error = AppError.fromCode(ErrorCodes.AUTH_REQUIRED);
            return res.status(error.statusCode).json(error.toJSON());
        }

        const sessionStore = getSessionStore();

        // Check session in database
        const session = await sessionStore.getSession(token);
        if (!session) {
            const error = AppError.fromCode(ErrorCodes.INVALID_TOKEN, {
                reason: 'Session not found'
            });
            return res.status(error.statusCode).json(error.toJSON());
        }

        // Check if session is active
        if (session.revoked_at) {
            const error = AppError.fromCode(ErrorCodes.REVOKED_TOKEN);
            return res.status(error.statusCode).json(error.toJSON());
        }

        // Check if session has expired
        const now = new Date();
        if (new Date(session.expires_at) < now) {
            const error = AppError.fromCode(ErrorCodes.SESSION_EXPIRED);
            return res.status(error.statusCode).json(error.toJSON());
        }

        // Attach session data to request
        req.session = {
            id: session.id,
            deviceId: session.device_id,
            createdAt: session.created_at,
            expiresAt: session.expires_at
        };

        // Update activity timestamp (async, don't await)
        sessionStore.updateActivity(token).catch(err => {
            logger.warn('Failed to update session activity', {
                error: err.message,
                token: token.substring(0, 8) + '...',
                userId: req.user.id
            });
        });

        next();
    } catch (error) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json(error.toJSON());
        }

        logger.error('Session validation error', error, {
            userId: req.user?.id,
            path: req.path
        });

        const internalError = AppError.fromCode(ErrorCodes.INTERNAL_ERROR);
        return res.status(internalError.statusCode).json(internalError.toJSON());
    }
}

/**
 * Revoke session middleware
 * 
 * Revokes the current session on logout
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next function
 */
async function revokeCurrentSession(req, res, next) {
    try {
        const token = req.token;
        if (token) {
            const sessionStore = getSessionStore();
            await sessionStore.revokeSession(token);
            logger.info('Session revoked', {
                userId: req.user?.id,
                sessionId: req.session?.id
            });
        }
        next();
    } catch (error) {
        logger.error('Session revocation error', error, {
            userId: req.user?.id
        });
        // Continue even if revocation fails
        next();
    }
}

/**
 * Revoke all sessions middleware
 * 
 * Revokes all sessions for a user (except current one)
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next function
 */
async function revokeAllSessions(req, res, next) {
    try {
        if (req.user) {
            const sessionStore = getSessionStore();
            await sessionStore.revokeAllSessions(req.user.id);
            
            // Revoke current session as well
            if (req.token) {
                await sessionStore.revokeSession(req.token);
            }
            
            logger.info('All sessions revoked', {
                userId: req.user.id
            });
        }
        next();
    } catch (error) {
        logger.error('Revoke all sessions error', error, {
            userId: req.user?.id
        });
        // Continue even if revocation fails
        next();
    }
}

/**
 * Session cleanup service
 * 
 * Should be run periodically to clean up expired sessions
 * 
 * @returns {Promise<number>} Number of sessions cleaned
 */
async function cleanupExpiredSessions() {
    try {
        const sessionStore = getSessionStore();
        const count = await sessionStore.cleanupExpired();
        logger.info('Session cleanup completed', { cleaned: count });
        return count;
    } catch (error) {
        logger.error('Session cleanup failed', error);
        return 0;
    }
}

module.exports = {
    SessionStore,
    getSessionStore,
    validateSession,
    revokeCurrentSession,
    revokeAllSessions,
    cleanupExpiredSessions
};