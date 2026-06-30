/**
 * Authentication Redirect Middleware
 * 
 * TELL Platform — Deep Press Communication
 * 
 * Redirects unauthenticated users to login and authenticated users away from login.
 * 
 * Marker: (fii-tell-create)
 * 
 * @file middleware/redirect.js
 * @module middleware/redirect
 * @requires utils/logger
 */

const logger = require('../utils/logger').logger;

/**
 * Require authentication and redirect to login if not authenticated
 * 
 * @param {string} redirectTo - URL to redirect to if not authenticated
 * @returns {Function} Express middleware
 */
function requireAuthRedirect(redirectTo = '/login') {
    return function(req, res, next) {
        // Check if user is authenticated (from auth middleware)
        if (!req.user) {
            logger.debug('Unauthenticated access, redirecting', {
                path: req.path,
                redirectTo: redirectTo
            });
            return res.redirect(`${redirectTo}?redirect=${encodeURIComponent(req.originalUrl)}`);
        }
        next();
    };
}

/**
 * Redirect authenticated users away from login/signup pages
 * 
 * @param {string} redirectTo - URL to redirect to if authenticated
 * @returns {Function} Express middleware
 */
function redirectAuthenticated(redirectTo = '/home') {
    return function(req, res, next) {
        // Check if user is authenticated (from optional auth middleware)
        if (req.user) {
            logger.debug('Authenticated user on public page, redirecting', {
                path: req.path,
                redirectTo: redirectTo
            });
            return res.redirect(redirectTo);
        }
        next();
    };
}

/**
 * Optional authentication — proceed regardless, but attach user if available
 * 
 * @param {Function} next - Express next function
 * @returns {Function} Express middleware
 */
function optionalAuth(req, res, next) {
    // This is a pass-through middleware that works with optionalAuthenticate
    next();
}

module.exports = {
    requireAuthRedirect,
    redirectAuthenticated,
    optionalAuth
};