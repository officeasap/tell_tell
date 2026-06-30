/**
 * Centralized Logging Utility
 * 
 * TELL Platform — Deep Press Communication
 * 
 * Provides structured, consistent logging across all services.
 * Supports multiple log levels with contextual metadata.
 * 
 * @file logger.js
 * @module utils/logger
 * @requires config/auth
 */

const config = require('../config/auth');

/**
 * Log levels in order of severity
 */
const LOG_LEVELS = {
    ERROR: 0,
    WARN: 1,
    INFO: 2,
    DEBUG: 3,
    TRACE: 4
};

/**
 * Current log level from configuration
 */
const currentLevel = LOG_LEVELS[config.logging?.level?.toUpperCase()] ?? LOG_LEVELS.INFO;

/**
 * Format a log entry with timestamp and metadata
 * 
 * @param {string} level - Log level (ERROR, WARN, INFO, DEBUG, TRACE)
 * @param {string} message - Log message
 * @param {Object} context - Additional context metadata
 * @param {string} service - Service name
 * @param {Error} [error] - Optional error object
 * @returns {Object} Formatted log entry
 */
function formatLogEntry(level, message, context = {}, service = 'unknown', error = null) {
    const entry = {
        timestamp: new Date().toISOString(),
        level: level,
        service: service,
        message: message,
        context: context
    };

    if (error) {
        entry.error = {
            name: error.name || 'Error',
            message: error.message,
            stack: error.stack,
            code: error.code
        };
    }

    return entry;
}

/**
 * Write a log entry to the appropriate output
 * 
 * @param {Object} entry - Formatted log entry
 */
function writeLog(entry) {
    const isDevelopment = process.env.NODE_ENV !== 'production';
    
    // In development, pretty print
    if (isDevelopment) {
        const color = entry.level === 'ERROR' ? '\x1b[31m' :
                      entry.level === 'WARN' ? '\x1b[33m' :
                      entry.level === 'INFO' ? '\x1b[36m' :
                      entry.level === 'DEBUG' ? '\x1b[35m' : '\x1b[37m';
        const reset = '\x1b[0m';
        console.log(`${color}[${entry.timestamp}] ${entry.level} [${entry.service}] ${entry.message}${reset}`);
        if (entry.error) {
            console.error(entry.error);
        }
        if (Object.keys(entry.context).length > 0) {
            console.log('  Context:', entry.context);
        }
        return;
    }

    // In production, output JSON for structured logging
    console.log(JSON.stringify(entry));
}

/**
 * Check if a log level should be logged
 * 
 * @param {string} level - Log level to check
 * @returns {boolean} True if level should be logged
 */
function shouldLog(level) {
    return LOG_LEVELS[level] <= currentLevel;
}

/**
 * Logger class with methods for each log level
 * 
 * @class Logger
 * @description Centralized logging with structured output
 */
class Logger {
    /**
     * Create a logger instance for a service
     * 
     * @param {string} serviceName - Name of the service
     */
    constructor(serviceName = 'unknown') {
        this.service = serviceName;
    }

    /**
     * Log an error message
     * 
     * @param {string} message - Error message
     * @param {Error} [error] - Error object
     * @param {Object} [context] - Additional context
     */
    error(message, error = null, context = {}) {
        if (!shouldLog('ERROR')) return;
        const entry = formatLogEntry('ERROR', message, context, this.service, error);
        writeLog(entry);
    }

    /**
     * Log a warning message
     * 
     * @param {string} message - Warning message
     * @param {Object} [context] - Additional context
     */
    warn(message, context = {}) {
        if (!shouldLog('WARN')) return;
        const entry = formatLogEntry('WARN', message, context, this.service);
        writeLog(entry);
    }

    /**
     * Log an info message
     * 
     * @param {string} message - Info message
     * @param {Object} [context] - Additional context
     */
    info(message, context = {}) {
        if (!shouldLog('INFO')) return;
        const entry = formatLogEntry('INFO', message, context, this.service);
        writeLog(entry);
    }

    /**
     * Log a debug message
     * 
     * @param {string} message - Debug message
     * @param {Object} [context] - Additional context
     */
    debug(message, context = {}) {
        if (!shouldLog('DEBUG')) return;
        const entry = formatLogEntry('DEBUG', message, context, this.service);
        writeLog(entry);
    }

    /**
     * Log a trace message (most verbose)
     * 
     * @param {string} message - Trace message
     * @param {Object} [context] - Additional context
     */
    trace(message, context = {}) {
        if (!shouldLog('TRACE')) return;
        const entry = formatLogEntry('TRACE', message, context, this.service);
        writeLog(entry);
    }

    /**
     * Create a child logger with a specific service name
     * 
     * @param {string} serviceName - Service name for child logger
     * @returns {Logger} Child logger instance
     */
    child(serviceName) {
        return new Logger(serviceName);
    }
}

// Export singleton logger instance
module.exports = {
    Logger,
    /**
     * Default logger instance
     */
    logger: new Logger('tell'),
    /**
     * Create a logger for a specific service
     * 
     * @param {string} serviceName - Service name
     * @returns {Logger} Logger instance for the service
     */
    getLogger: (serviceName) => new Logger(serviceName)
};