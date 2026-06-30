/**
 * API Routes
 * 
 * TELL Platform — Deep Press Communication
 * 
 * Aggregates all API route modules.
 * 
 * Marker: (fii-tell-modify)
 * 
 * @file routes/api/index.js
 * @module routes/api/index
 * @requires express
 * @requires middleware/auth
 * @requires middleware/session
 */

const express = require('express');
const router = express.Router();
const { authenticate, optionalAuthenticate } = require('../../middleware/auth');
const { validateSession } = require('../../middleware/session');

/**
 * Initialize API routes
 * 
 * @param {Object} dependencies - Route dependencies
 * @param {Object} dependencies.authController - Authentication controller
 * @param {Object} dependencies.userController - User controller
 * @param {Object} dependencies.messageController - Message controller
 * @param {Object} dependencies.callController - Call controller
 * @param {Object} dependencies.contactController - Contact controller
 * @param {Object} dependencies.groupController - Group controller
 * @param {Object} dependencies.mediaController - Media controller
 * @param {Object} dependencies.settingsController - Settings controller
 * @param {Object} dependencies.adminController - Admin controller
 * @param {Object} dependencies.aiController - AI controller
 * @returns {express.Router} Configured router
 */
function createApiRoutes({
    authController,
    userController,
    messageController,
    callController,
    contactController,
    groupController,
    mediaController,
    settingsController,
    adminController,
    aiController
}) {
    // ============================================================
    // AUTHENTICATION ROUTES
    // ============================================================
    
    // Public auth routes
    router.post('/v1/auth/register', authController.register);
    router.post('/v1/auth/login', authController.login);
    router.post('/v1/auth/refresh', authController.refresh);
    router.post('/v1/auth/verify-email', authController.verifyEmail);
    router.post('/v1/auth/resend-verification', authController.resendVerification);
    router.post('/v1/auth/forgot-password', authController.forgotPassword);
    router.post('/v1/auth/reset-password', authController.resetPassword);
    
    // Protected auth routes
    router.post('/v1/auth/logout', authenticate, validateSession, authController.logout);
    router.get('/v1/auth/me', authenticate, validateSession, authController.getMe);

    // ============================================================
    // USER ROUTES (Protected)
    // ============================================================
    
    if (userController) {
        router.get('/v1/users/me', authenticate, validateSession, userController.getMe);
        router.put('/v1/users/me', authenticate, validateSession, userController.updateMe);
        router.delete('/v1/users/me', authenticate, validateSession, userController.deleteMe);
        router.get('/v1/users/search', authenticate, validateSession, userController.search);
        router.get('/v1/users/:id', authenticate, validateSession, userController.getUser);
    }

    // ============================================================
    // CONVERSATION ROUTES (Protected)
    // ============================================================
    
    if (messageController) {
        router.get('/v1/conversations', authenticate, validateSession, messageController.listConversations);
        router.post('/v1/conversations', authenticate, validateSession, messageController.createConversation);
        router.get('/v1/conversations/:id', authenticate, validateSession, messageController.getConversation);
        router.put('/v1/conversations/:id', authenticate, validateSession, messageController.updateConversation);
        router.delete('/v1/conversations/:id', authenticate, validateSession, messageController.deleteConversation);
        router.get('/v1/conversations/:id/messages', authenticate, validateSession, messageController.getMessages);
        router.post('/v1/conversations/:id/messages', authenticate, validateSession, messageController.sendMessage);
        router.post('/v1/conversations/:id/read', authenticate, validateSession, messageController.markRead);
    }

    // ============================================================
    // MESSAGE ROUTES (Protected)
    // ============================================================
    
    if (messageController) {
        router.put('/v1/messages/:id', authenticate, validateSession, messageController.editMessage);
        router.delete('/v1/messages/:id', authenticate, validateSession, messageController.deleteMessage);
        router.post('/v1/messages/:id/reactions', authenticate, validateSession, messageController.addReaction);
        router.delete('/v1/messages/:id/reactions', authenticate, validateSession, messageController.removeReaction);
    }

    // ============================================================
    // CONTACT ROUTES (Protected)
    // ============================================================
    
    if (contactController) {
        router.get('/v1/contacts', authenticate, validateSession, contactController.listContacts);
        router.post('/v1/contacts', authenticate, validateSession, contactController.addContact);
        router.put('/v1/contacts/:id', authenticate, validateSession, contactController.updateContact);
        router.delete('/v1/contacts/:id', authenticate, validateSession, contactController.removeContact);
    }

    // ============================================================
    // GROUP ROUTES (Protected)
    // ============================================================
    
    if (groupController) {
        router.get('/v1/groups', authenticate, validateSession, groupController.listGroups);
        router.post('/v1/groups', authenticate, validateSession, groupController.createGroup);
        router.get('/v1/groups/:id', authenticate, validateSession, groupController.getGroup);
        router.put('/v1/groups/:id', authenticate, validateSession, groupController.updateGroup);
        router.delete('/v1/groups/:id', authenticate, validateSession, groupController.deleteGroup);
        router.post('/v1/groups/:id/members', authenticate, validateSession, groupController.addMembers);
        router.delete('/v1/groups/:id/members/:userId', authenticate, validateSession, groupController.removeMember);
        router.put('/v1/groups/:id/members/:userId/role', authenticate, validateSession, groupController.updateRole);
        router.post('/v1/groups/:id/invitations', authenticate, validateSession, groupController.createInvitation);
        router.post('/v1/groups/invitations/:token/accept', authenticate, validateSession, groupController.acceptInvitation);
    }

    // ============================================================
    // CALL ROUTES (Protected)
    // ============================================================
    
    if (callController) {
        router.post('/v1/calls', authenticate, validateSession, callController.initiateCall);
        router.get('/v1/calls/:id', authenticate, validateSession, callController.getCall);
        router.put('/v1/calls/:id/status', authenticate, validateSession, callController.updateCallStatus);
        router.get('/v1/calls/history', authenticate, validateSession, callController.getCallHistory);
    }

    // ============================================================
    // MEDIA ROUTES (Protected)
    // ============================================================
    
    if (mediaController) {
        router.post('/v1/media/upload', authenticate, validateSession, mediaController.upload);
        router.get('/v1/media/:id', authenticate, validateSession, mediaController.getMedia);
        router.delete('/v1/media/:id', authenticate, validateSession, mediaController.deleteMedia);
    }

    // ============================================================
    // SETTINGS ROUTES (Protected)
    // ============================================================
    
    if (settingsController) {
        router.get('/v1/settings', authenticate, validateSession, settingsController.getSettings);
        router.put('/v1/settings', authenticate, validateSession, settingsController.updateSettings);
    }

    // ============================================================
    // NOTIFICATION ROUTES (Protected)
    // ============================================================
    
    // Notification routes will be added in Phase 11

    // ============================================================
    // SEARCH ROUTES (Protected)
    // ============================================================
    
    // Search routes will be added in Phase 12

    // ============================================================
    // AI ROUTES (Protected)
    // ============================================================
    
    if (aiController) {
        router.post('/v1/ai/assistant', authenticate, validateSession, aiController.assistant);
        router.post('/v1/ai/suggest-reply', authenticate, validateSession, aiController.suggestReply);
    }

    // ============================================================
    // ADMIN ROUTES (Protected + Admin Role)
    // ============================================================
    
    if (adminController) {
        router.get('/v1/admin/stats', authenticate, validateSession, adminController.getStats);
        router.get('/v1/admin/users', authenticate, validateSession, adminController.listUsers);
    }

    // ============================================================
    // HEALTH CHECK (Public)
    // ============================================================
    
    router.get('/v1/health', (req, res) => {
        res.status(200).json({
            success: true,
            data: {
                status: 'healthy',
                timestamp: new Date().toISOString()
            }
        });
    });

    return router;
}

module.exports = { createApiRoutes };