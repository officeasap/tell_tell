/**
 * Email Service (Development/Testing Placeholder)
 * 
 * TELL Platform — Deep Press Communication
 * 
 * Placeholder email service for authentication validation.
 * Logs emails to console instead of sending them.
 * 
 * WARNING: This is for development/testing only. 
 * Production email service must be implemented with a proper email provider.
 * 
 * Marker: (fii-tell-create)
 * 
 * @file services/EmailService.js
 * @module services/EmailService
 */

const logger = require('../utils/logger').logger;

/**
 * Email Service class
 * 
 * @class EmailService
 * @description Placeholder email service for development
 */
class EmailService {
    constructor() {
        this.service = 'EmailService';
        this.logger = logger.child ? logger.child(this.service) : logger;
    }

    /**
     * Send a verification email
     * 
     * @param {string} email - Recipient email
     * @param {string} token - Verification token
     * @returns {Promise<boolean>} True if email was "sent"
     */
    async sendVerificationEmail(email, token) {
        const verificationUrl = `http://localhost:3010/verify-email?token=${token}`;
        const message = `
========================================
TELL — Verify Your Email
========================================

Hello,

Thank you for creating a TELL account.

Please verify your email address by clicking the link below:

${verificationUrl}

This link will expire in 24 hours.

If you did not create a TELL account, please ignore this email.

— The TELL Team
========================================
        `;

        this.logger.info('Verification email (placeholder)', {
            to: email,
            token: token,
            verificationUrl: verificationUrl,
            message: message.trim()
        });

        console.log('\x1b[33m%s\x1b[0m', '========================================');
        console.log('\x1b[33m%s\x1b[0m', '📧 VERIFICATION EMAIL (PLACEHOLDER)');
        console.log('\x1b[33m%s\x1b[0m', '========================================');
        console.log('\x1b[36m%s\x1b[0m', 'To: ' + email);
        console.log('\x1b[36m%s\x1b[0m', 'Token: ' + token);
        console.log('\x1b[36m%s\x1b[0m', 'Link: ' + verificationUrl);
        console.log('\x1b[33m%s\x1b[0m', '========================================\n');

        return true;
    }

    /**
     * Send a password reset email
     * 
     * @param {string} email - Recipient email
     * @param {string} token - Reset token
     * @returns {Promise<boolean>} True if email was "sent"
     */
    async sendPasswordResetEmail(email, token) {
        const resetUrl = `http://localhost:3010/reset-password?token=${token}`;
        const message = `
========================================
TELL — Reset Your Password
========================================

Hello,

You requested to reset your TELL account password.

Click the link below to create a new password:

${resetUrl}

This link will expire in 1 hour.

If you did not request a password reset, please ignore this email.

— The TELL Team
========================================
        `;

        this.logger.info('Password reset email (placeholder)', {
            to: email,
            token: token,
            resetUrl: resetUrl,
            message: message.trim()
        });

        console.log('\x1b[33m%s\x1b[0m', '========================================');
        console.log('\x1b[33m%s\x1b[0m', '🔐 PASSWORD RESET EMAIL (PLACEHOLDER)');
        console.log('\x1b[33m%s\x1b[0m', '========================================');
        console.log('\x1b[36m%s\x1b[0m', 'To: ' + email);
        console.log('\x1b[36m%s\x1b[0m', 'Token: ' + token);
        console.log('\x1b[36m%s\x1b[0m', 'Link: ' + resetUrl);
        console.log('\x1b[33m%s\x1b[0m', '========================================\n');

        return true;
    }
}

module.exports = { EmailService };