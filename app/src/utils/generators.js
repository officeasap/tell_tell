/**
 * TELL ID and UUID Generator
 * 
 * TELL Platform — Deep Press Communication
 * 
 * Generates immutable identifiers for TELL accounts.
 * TELL IDs follow the format: XX-#####X where X = letter (A-Z excluding O,I)
 * and # = number (0-9).
 * 
 * @file generators.js
 * @module utils/generators
 * @requires uuid
 */

const { v4: uuidv4 } = require('uuid');

/**
 * Character set for TELL IDs
 * Excludes O and I to avoid confusion with 0 and 1
 */
const TELL_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const TELL_NUMBERS = '0123456789';

/**
 * Generate a TELL ID
 * 
 * Format: XX-#####X
 * Where X = letter (A-Z excluding O, I) and # = number (0-9)
 * 
 * Examples:
 *   YQ-12345K
 *   VJ-02917A
 *   DK-55319E
 *   TR-10234K
 *   HA-07923V
 *   ZX-77551N
 * 
 * @returns {string} TELL ID in XX-#####X format
 */
function generateTELLID() {
    // Generate 2 letters
    let letters = '';
    for (let i = 0; i < 2; i++) {
        const index = Math.floor(Math.random() * TELL_CHARS.length);
        letters += TELL_CHARS[index];
    }
    
    // Generate 5 numbers
    let numbers = '';
    for (let i = 0; i < 5; i++) {
        const index = Math.floor(Math.random() * TELL_NUMBERS.length);
        numbers += TELL_NUMBERS[index];
    }
    
    // Generate 1 letter
    const finalCharIndex = Math.floor(Math.random() * TELL_CHARS.length);
    const finalLetter = TELL_CHARS[finalCharIndex];
    
    return `${letters}-${numbers}${finalLetter}`;
}

/**
 * Generate a UUID v4
 * 
 * @returns {string} UUID v4 string
 */
function generateUUID() {
    return uuidv4();
}

/**
 * Generate a secure random token
 * 
 * @param {number} length - Token length in bytes
 * @returns {string} Hex-encoded token
 */
function generateToken(length = 32) {
    const crypto = require('crypto');
    return crypto.randomBytes(length).toString('hex');
}

/**
 * Generate a short code (for invitations, etc.)
 * 
 * @param {number} length - Code length
 * @param {string} [charset] - Character set to use
 * @returns {string} Short code
 */
function generateShortCode(length = 8, charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') {
    let code = '';
    for (let i = 0; i < length; i++) {
        const index = Math.floor(Math.random() * charset.length);
        code += charset[index];
    }
    return code;
}

module.exports = {
    generateTELLID,
    generateUUID,
    generateToken,
    generateShortCode
};