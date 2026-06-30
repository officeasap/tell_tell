/**
 * In-Memory Repository (Development/Testing Only)
 * 
 * TELL Platform — Deep Press Communication
 * 
 * Provides in-memory storage for authentication validation testing.
 * This is a minimal implementation to enable testing of AuthService
 * without requiring the full database layer.
 * 
 * WARNING: This is for development/testing only. Data does not persist.
 * This file should be replaced with proper database repositories when
 * Phase 2 (Database Layer) is implemented.
 * 
 * Marker: (fii-tell-create)
 * 
 * @file repositories/InMemoryRepository.js
 * @module repositories/InMemoryRepository
 */

const crypto = require('crypto');

/**
 * In-Memory User Repository
 * 
 * @class InMemoryUserRepository
 * @description Minimal in-memory user storage for testing
 */
class InMemoryUserRepository {
    constructor() {
        this.users = [];
        this.idCounter = 0;
    }

    generateId() {
        this.idCounter++;
        return `user-${this.idCounter}`;
    }

    async create(data) {
        const user = {
            id: data.uuid || this.generateId(),
            uuid: data.uuid || this.generateId(),
            tell_id: data.tellId || `TE-${String(this.idCounter).padStart(5, '0')}K`,
            email: data.email,
            password_hash: data.passwordHash,
            display_name: data.displayName,
            username: data.username || null,
            verified: data.verified || false,
            avatar_url: data.avatarUrl || null,
            bio: data.bio || null,
            phone: data.phone || null,
            last_login_at: null,
            last_activity_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            deleted_at: null,
            is_active: true,
            is_locked: false,
            failed_attempts: 0,
            preferred_language: 'en',
            timezone: 'UTC'
        };
        this.users.push(user);
        return user;
    }

    async findByEmail(email) {
        return this.users.find(u => u.email === email && !u.deleted_at) || null;
    }

    async findByUsername(username) {
        if (!username) return null;
        return this.users.find(u => u.username === username && !u.deleted_at) || null;
    }

    async findById(id) {
        return this.users.find(u => u.id === id && !u.deleted_at) || null;
    }

    async findByTellId(tellId) {
        return this.users.find(u => u.tell_id === tellId && !u.deleted_at) || null;
    }

    async updateLastLogin(id) {
        const user = this.users.find(u => u.id === id);
        if (user) {
            user.last_login_at = new Date().toISOString();
        }
        return user;
    }

    async incrementFailedAttempts(id) {
        const user = this.users.find(u => u.id === id);
        if (user) {
            user.failed_attempts = (user.failed_attempts || 0) + 1;
            if (user.failed_attempts >= 5) {
                user.is_locked = true;
            }
        }
        return user;
    }

    async resetFailedAttempts(id) {
        const user = this.users.find(u => u.id === id);
        if (user) {
            user.failed_attempts = 0;
            user.is_locked = false;
        }
        return user;
    }

    async lockAccount(id) {
        const user = this.users.find(u => u.id === id);
        if (user) {
            user.is_locked = true;
        }
        return user;
    }

    async verifyEmail(id) {
        const user = this.users.find(u => u.id === id);
        if (user) {
            user.verified = true;
        }
        return user;
    }

    async updatePassword(id, newHash) {
        const user = this.users.find(u => u.id === id);
        if (user) {
            user.password_hash = newHash;
            user.updated_at = new Date().toISOString();
        }
        return user;
    }

    async findAll() {
        return this.users.filter(u => !u.deleted_at);
    }

    async clear() {
        this.users = [];
        this.idCounter = 0;
    }
}

/**
 * In-Memory Session Repository
 * 
 * @class InMemorySessionRepository
 * @description Minimal in-memory session storage for testing
 */
class InMemorySessionRepository {
    constructor() {
        this.sessions = [];
    }

    async create(data) {
        const session = {
            id: `session-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
            user_id: data.userId,
            token: data.token,
            device_id: data.deviceId || null,
            ip_address: data.ipAddress || null,
            user_agent: data.userAgent || null,
            created_at: new Date().toISOString(),
            expires_at: data.expiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            last_active_at: new Date().toISOString(),
            revoked_at: null,
            is_active: true
        };
        this.sessions.push(session);
        return session;
    }

    async findByToken(token) {
        return this.sessions.find(s => s.token === token && !s.revoked_at) || null;
    }

    async updateActivity(id) {
        const session = this.sessions.find(s => s.id === id);
        if (session) {
            session.last_active_at = new Date().toISOString();
        }
        return session;
    }

    async revoke(token) {
        const session = this.sessions.find(s => s.token === token);
        if (session) {
            session.revoked_at = new Date().toISOString();
            session.is_active = false;
        }
        return session;
    }

    async revokeAllForUser(userId) {
        this.sessions.forEach(s => {
            if (s.user_id === userId && !s.revoked_at) {
                s.revoked_at = new Date().toISOString();
                s.is_active = false;
            }
        });
    }

    async findByUserId(userId) {
        return this.sessions.filter(s => s.user_id === userId && !s.revoked_at);
    }

    async cleanupExpired() {
        const now = new Date();
        const expired = this.sessions.filter(s => new Date(s.expires_at) < now && !s.revoked_at);
        expired.forEach(s => {
            s.revoked_at = new Date().toISOString();
            s.is_active = false;
        });
        return expired.length;
    }

    async clear() {
        this.sessions = [];
    }
}

/**
 * In-Memory Device Repository
 * 
 * @class InMemoryDeviceRepository
 * @description Minimal in-memory device storage for testing
 */
class InMemoryDeviceRepository {
    constructor() {
        this.devices = [];
    }

    async create(data) {
        const device = {
            id: `device-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
            user_id: data.userId,
            device_name: data.deviceName || 'Unknown Device',
            device_type: data.deviceType || 'web',
            device_model: data.deviceModel || null,
            os_version: data.osVersion || null,
            fingerprint: data.fingerprint || null,
            trusted: data.trusted || false,
            last_seen_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            deleted_at: null
        };
        this.devices.push(device);
        return device;
    }

    async findByFingerprint(fingerprint) {
        if (!fingerprint) return null;
        return this.devices.find(d => d.fingerprint === fingerprint && !d.deleted_at) || null;
    }

    async findById(id) {
        return this.devices.find(d => d.id === id && !d.deleted_at) || null;
    }

    async findByUserId(userId) {
        return this.devices.filter(d => d.user_id === userId && !d.deleted_at);
    }

    async clear() {
        this.devices = [];
    }
}

/**
 * In-Memory Verification Repository
 * 
 * @class InMemoryVerificationRepository
 * @description Minimal in-memory verification storage for testing
 */
class InMemoryVerificationRepository {
    constructor() {
        this.verifications = [];
    }

    async create(data) {
        const verification = {
            id: `ver-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
            user_id: data.userId,
            token: data.token,
            expires_at: data.expiresAt || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            verified_at: data.verifiedAt || null,
            created_at: new Date().toISOString()
        };
        this.verifications.push(verification);
        return verification;
    }

    async findByToken(token) {
        return this.verifications.find(v => v.token === token) || null;
    }

    async markVerified(id) {
        const verification = this.verifications.find(v => v.id === id);
        if (verification) {
            verification.verified_at = new Date().toISOString();
        }
        return verification;
    }

    async findActiveByUserId(userId) {
        return this.verifications.find(v => 
            v.user_id === userId && 
            !v.verified_at && 
            new Date(v.expires_at) > new Date()
        ) || null;
    }

    async clear() {
        this.verifications = [];
    }
}

/**
 * In-Memory Password Reset Repository
 * 
 * @class InMemoryResetRepository
 * @description Minimal in-memory password reset storage for testing
 */
class InMemoryResetRepository {
    constructor() {
        this.resets = [];
    }

    async create(data) {
        const reset = {
            id: `reset-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
            user_id: data.userId,
            token: data.token,
            expires_at: data.expiresAt || new Date(Date.now() + 60 * 60 * 1000).toISOString(),
            used_at: data.usedAt || null,
            created_at: new Date().toISOString()
        };
        this.resets.push(reset);
        return reset;
    }

    async findByToken(token) {
        return this.resets.find(r => r.token === token) || null;
    }

    async markUsed(id) {
        const reset = this.resets.find(r => r.id === id);
        if (reset) {
            reset.used_at = new Date().toISOString();
        }
        return reset;
    }

    async clear() {
        this.resets = [];
    }
}

module.exports = {
    InMemoryUserRepository,
    InMemorySessionRepository,
    InMemoryDeviceRepository,
    InMemoryVerificationRepository,
    InMemoryResetRepository
};