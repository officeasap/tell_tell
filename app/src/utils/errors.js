/**
 * Centralized Error Handling
 * 
 * TELL Platform — Deep Press Communication
 * 
 * Provides standardized error codes, error classes, and error handling middleware.
 * All errors should be routed through this system for consistency.
 * 
 * @file errors.js
 * @module utils/errors
 * @requires config/auth
 */

const logger = require('./logger').logger;

/**
 * Error codes from API Constitution
 * 
 * @see API Constitution — Part 4: Error Codes
 */
const ErrorCodes = {
    // Authentication Errors (4xxx)
    AUTH_REQUIRED: { code: 4001, statusCode: 401, message: 'Authentication required' },
    INVALID_TOKEN: { code: 4002, statusCode: 401, message: 'Invalid or expired token' },
    INVALID_CREDENTIALS: { code: 4003, statusCode: 401, message: 'Invalid credentials' },
    EMAIL_UNVERIFIED: { code: 4004, statusCode: 403, message: 'Email not verified' },
    ACCOUNT_LOCKED: { code: 4005, statusCode: 403, message: 'Account temporarily locked' },
    SESSION_EXPIRED: { code: 4006, statusCode: 401, message: 'Session expired' },
    REVOKED_TOKEN: { code: 4007, statusCode: 401, message: 'Token revoked' },
    DEVICE_UNTRUSTED: { code: 4008, statusCode: 403, message: 'Untrusted device' },

    // User Errors (41xx)
    USER_NOT_FOUND: { code: 4101, statusCode: 404, message: 'User not found' },
    EMAIL_TAKEN: { code: 4102, statusCode: 409, message: 'Email already registered' },
    USERNAME_TAKEN: { code: 4103, statusCode: 409, message: 'Username already taken' },
    INVALID_DISPLAY_NAME: { code: 4104, statusCode: 422, message: 'Invalid display name' },
    INVALID_USERNAME: { code: 4105, statusCode: 422, message: 'Invalid username format' },
    USER_DELETED: { code: 4106, statusCode: 410, message: 'User account deleted' },
    USER_SUSPENDED: { code: 4107, statusCode: 403, message: 'User account suspended' },

    // Resource Errors (42xx)
    RESOURCE_NOT_FOUND: { code: 4201, statusCode: 404, message: 'Resource not found' },
    RESOURCE_LOCKED: { code: 4202, statusCode: 409, message: 'Resource locked' },
    RESOURCE_DELETED: { code: 4203, statusCode: 410, message: 'Resource deleted' },
    RESOURCE_EXPIRED: { code: 4204, statusCode: 410, message: 'Resource expired' },

    // Permission Errors (43xx)
    PERMISSION_DENIED: { code: 4301, statusCode: 403, message: 'Permission denied' },
    NOT_OWNER: { code: 4302, statusCode: 403, message: 'Not resource owner' },
    NOT_PARTICIPANT: { code: 4303, statusCode: 403, message: 'Not conversation participant' },
    NOT_MEMBER: { code: 4304, statusCode: 403, message: 'Not group member' },

    // Conversation Errors (44xx)
    CONVERSATION_NOT_FOUND: { code: 4401, statusCode: 404, message: 'Conversation not found' },
    CONVERSATION_ARCHIVED: { code: 4402, statusCode: 409, message: 'Conversation archived' },
    CONVERSATION_DELETED: { code: 4403, statusCode: 410, message: 'Conversation deleted' },
    INSUFFICIENT_PARTICIPANTS: { code: 4404, statusCode: 422, message: 'Need 2+ participants' },
    MAX_PARTICIPANTS: { code: 4405, statusCode: 422, message: 'Max participants exceeded' },

    // Message Errors (45xx)
    MESSAGE_NOT_FOUND: { code: 4501, statusCode: 404, message: 'Message not found' },
    MESSAGE_TOO_LONG: { code: 4502, statusCode: 422, message: 'Message exceeds length limit' },
    MESSAGE_DELETED: { code: 4503, statusCode: 410, message: 'Message deleted' },
    MESSAGE_EDIT_EXPIRED: { code: 4504, statusCode: 422, message: 'Edit window expired' },
    DELETE_WINDOW_EXPIRED: { code: 4505, statusCode: 422, message: 'Delete window expired' },

    // Group Errors (46xx)
    GROUP_NOT_FOUND: { code: 4601, statusCode: 404, message: 'Group not found' },
    GROUP_FULL: { code: 4602, statusCode: 422, message: 'Group max members reached' },
    ALREADY_MEMBER: { code: 4603, statusCode: 409, message: 'Already in group' },
    NOT_MEMBER: { code: 4604, statusCode: 403, message: 'Not in group' },
    CANNOT_REMOVE_OWNER: { code: 4605, statusCode: 403, message: 'Cannot remove owner' },

    // Call Errors (47xx)
    CALL_NOT_FOUND: { code: 4701, statusCode: 404, message: 'Call not found' },
    CALL_ACTIVE: { code: 4702, statusCode: 409, message: 'Call already active' },
    USER_OFFLINE: { code: 4703, statusCode: 422, message: 'User offline' },
    USER_BUSY: { code: 4704, statusCode: 422, message: 'User busy' },
    CALL_TIMEOUT: { code: 4705, statusCode: 408, message: 'Call timed out' },

    // Media Errors (48xx)
    FILE_TOO_LARGE: { code: 4801, statusCode: 422, message: 'File too large' },
    INVALID_FILE_TYPE: { code: 4802, statusCode: 422, message: 'Invalid file type' },
    UPLOAD_FAILED: { code: 4803, statusCode: 500, message: 'Upload failed' },
    VIRUS_DETECTED: { code: 4804, statusCode: 422, message: 'Virus detected in file' },

    // Rate Limit Errors (49xx)
    RATE_LIMIT_EXCEEDED: { code: 4901, statusCode: 429, message: 'Rate limit exceeded' },
    REQUEST_TOO_FAST: { code: 4902, statusCode: 429, message: 'Requests too frequent' },

    // Server Errors (5xxx)
    INTERNAL_ERROR: { code: 5000, statusCode: 500, message: 'Internal server error' },
    DATABASE_ERROR: { code: 5001, statusCode: 500, message: 'Database error' },
    SERVICE_UNAVAILABLE: { code: 5002, statusCode: 503, message: 'Service unavailable' },

    // Validation Errors (6xxx)
    VALIDATION_ERROR: { code: 6000, statusCode: 422, message: 'Validation error' }
};

/**
 * Application Error class
 * 
 * @extends Error
 * @class AppError
 * @description Standardized error with code, status, and details
 */
class AppError extends Error {
    /**
     * Create a new application error
     * 
     * @param {number} code - Error code
     * @param {string} message - Error message
     * @param {number} statusCode - HTTP status code
     * @param {Object} details - Additional error details
     * @param {string} [requestId] - Request ID for tracking
     */
    constructor(code, message, statusCode, details = {}, requestId = null) {
        super(message);
        this.name = 'AppError';
        this.code = code;
        this.statusCode = statusCode;
        this.details = details;
        this.timestamp = new Date().toISOString();
        this.requestId = requestId;
        
        // Capture stack trace
        Error.captureStackTrace(this, AppError);
    }

    /**
     * Convert error to JSON representation
     * 
     * @returns {Object} JSON representation of the error
     */
    toJSON() {
        return {
            success: false,
            error: {
                code: this.code,
                message: this.message,
                details: this.details,
                timestamp: this.timestamp,
                request_id: this.requestId
            }
        };
    }

    /**
     * Create an error from an ErrorCodes entry
     * 
     * @param {Object} errorCode - ErrorCodes entry
     * @param {Object} [details] - Additional details
     * @param {string} [requestId] - Request ID
     * @returns {AppError} AppError instance
     */
    static fromCode(errorCode, details = {}, requestId = null) {
        return new AppError(
            errorCode.code,
            errorCode.message,
            errorCode.statusCode,
            details,
            requestId
        );
    }

    /**
     * Create a validation error
     * 
     * @param {Array} errors - Validation error list
     * @param {string} [requestId] - Request ID
     * @returns {AppError} AppError instance
     */
    static validation(errors, requestId = null) {
        return new AppError(
            ErrorCodes.VALIDATION_ERROR.code,
            'Validation error',
            ErrorCodes.VALIDATION_ERROR.statusCode,
            { errors },
            requestId
        );
    }
}

/**
 * Express error handling middleware
 * 
 * @param {Error} err - Error object
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next function
 * @returns {Object} JSON error response
 */
function errorHandler(err, req, res, next) {
    const requestId = req.id || req.headers['x-request-id'] || null;
    const path = req.path || 'unknown';
    const method = req.method || 'unknown';
    const userId = req.user?.id || null;

    // Log the error
    if (err instanceof AppError) {
        logger.error(
            `[${err.code}] ${err.message}`,
            err,
            {
                path,
                method,
                userId,
                requestId,
                statusCode: err.statusCode,
                details: err.details
            },
            'error-handler'
        );
    } else {
        logger.error(
            `[UNHANDLED] ${err.message}`,
            err,
            {
                path,
                method,
                userId,
                requestId,
                stack: err.stack
            },
            'error-handler'
        );
    }

    // Handle AppError
    if (err instanceof AppError) {
        return res.status(err.statusCode).json(err.toJSON());
    }

    // Handle duplicate key errors (PostgreSQL)
    if (err.code === '23505') {
        const constraint = err.constraint || 'unknown';
        const detail = err.detail || '';
        const appErr = new AppError(
            ErrorCodes.EMAIL_TAKEN.code,
            ErrorCodes.EMAIL_TAKEN.message,
            ErrorCodes.EMAIL_TAKEN.statusCode,
            { constraint, detail },
            requestId
        );
        return res.status(appErr.statusCode).json(appErr.toJSON());
    }

    // Handle foreign key violations (PostgreSQL)
    if (err.code === '23503') {
        const table = err.table || 'unknown';
        const appErr = new AppError(
            ErrorCodes.RESOURCE_NOT_FOUND.code,
            `Related resource not found: ${table}`,
            ErrorCodes.RESOURCE_NOT_FOUND.statusCode,
            { table },
            requestId
        );
        return res.status(appErr.statusCode).json(appErr.toJSON());
    }

    // Handle generic internal error
    const internalError = new AppError(
        ErrorCodes.INTERNAL_ERROR.code,
        ErrorCodes.INTERNAL_ERROR.message,
        ErrorCodes.INTERNAL_ERROR.statusCode,
        { originalError: err.message, stack: err.stack },
        requestId
    );

    return res.status(internalError.statusCode).json(internalError.toJSON());
}

/**
 * Async error wrapper for route handlers
 * 
 * @param {Function} fn - Async route handler
 * @returns {Function} Wrapped route handler with error handling
 */
function asyncHandler(fn) {
    return function(req, res, next) {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}

module.exports = {
    AppError,
    ErrorCodes,
    errorHandler,
    asyncHandler
};