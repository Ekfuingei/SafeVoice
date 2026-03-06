#!/usr/bin/env node
/**
 * Generate secure random ENCRYPTION_KEY and JWT_SECRET for .env
 * Run: node scripts/generate-secrets.js
 */

const crypto = require('crypto');

const ENCRYPTION_KEY = crypto.randomBytes(32).toString('hex'); // 64 chars
const JWT_SECRET = crypto.randomBytes(32).toString('hex');      // 64 chars

console.log('\n# Add these to your .env file (never commit real secrets to git):\n');
console.log(`ENCRYPTION_KEY="${ENCRYPTION_KEY}"`);
console.log(`JWT_SECRET="${JWT_SECRET}"`);
console.log('\n');
