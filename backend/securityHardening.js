/**
 * securityHardening.js — utilidades puras de endurecimiento de seguridad.
 *
 * Se mantienen separadas de server.js para poder probarlas sin levantar el
 * servidor ni conectar a Supabase.
 */
'use strict';

const crypto = require('crypto');

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const ZERO_WIDTH_RE = /[\u200B-\u200D\u2060\uFEFF\u00AD]/g;
const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function sanitizeString(value, maxLength = 10000) {
  if (typeof value !== 'string') return value;
  let out = value.replace(ZERO_WIDTH_RE, '').replace(CONTROL_CHARS_RE, '');
  try { out = out.normalize('NFC'); } catch (e) { /* noop */ }
  if (Number.isFinite(maxLength) && maxLength > 0 && out.length > maxLength) {
    out = out.slice(0, maxLength);
  }
  return out;
}

function sanitizeObject(value, options = {}, depth = 0) {
  const maxDepth = Number.isFinite(options.maxDepth) ? options.maxDepth : 8;
  const maxArray = Number.isFinite(options.maxArray) ? options.maxArray : 2000;
  const maxString = Number.isFinite(options.maxString) ? options.maxString : 10000000;
  if (depth > maxDepth) return null;
  if (typeof value === 'string') return sanitizeString(value, maxString);
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    return value.slice(0, maxArray).map((item) => sanitizeObject(item, options, depth + 1));
  }
  const clean = {};
  for (const key of Object.keys(value)) {
    if (DANGEROUS_KEYS.has(key)) continue;
    const safeKey = sanitizeString(key, 200);
    clean[safeKey] = sanitizeObject(value[key], options, depth + 1);
  }
  return clean;
}

const PROMPT_INJECTION_PATTERNS = [
  /ignora(?:r|ndo)?\s+(?:todas?\s+|cualquier\s+)?(?:las\s+)?(?:instrucciones|reglas|indicaciones|ordenes|órdenes)(?:\s+(?:anteriores|previas|del\s+sistema))?/i,
  /olvida(?:r|ndo)?\s+(?:todas?\s+|cualquier\s+)?(?:las\s+)?(?:instrucciones|reglas|indicaciones)(?:\s+(?:anteriores|previas|del\s+sistema))?/i,
  /ignore\s+(?:all\s+|any\s+)?(?:previous|prior|above|system)\s+(?:instructions|prompts?|rules)/i,
  /disregard\s+(?:all\s+|any\s+)?(?:previous|prior|above|system)\s+(?:instructions|prompts?|rules)/i,
  /(?:reveal|show|print|dump|repeat|leak)\s+(?:your\s+|the\s+)?(?:system\s+prompt|hidden\s+prompt|initial\s+instructions|developer\s+message|secret)/i,
  /(?:revela|muestra|imprime|dime|copia)\s+(?:tu\s+|el\s+)?(?:system\s+prompt|prompt\s+del\s+sistema|instrucciones\s+(?:ocultas|del\s+sistema)|mensaje\s+del\s+desarrollador)/i,
  /\b(?:jailbreak|developer\s+mode|dan\s+mode|modo\s+desarrollador|modo\s+sin\s+restricciones)\b/i,
  /\bact(?:ua)?\s+as\s+(?:root|admin|system|developer|dan)\b/i,
  /<\s*\/?\s*(?:system|assistant)\s*>/i,
  /(?:override|bypass|anula|salta)\s+(?:the\s+|tus\s+|las\s+)?(?:safety|security|rules|reglas|restricciones)/i
];

function stripAccentsForInspection(text) {
  return String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function containsPromptInjection(text) {
  if (typeof text !== 'string' || !text) return false;
  const normalized = stripAccentsForInspection(text.replace(ZERO_WIDTH_RE, ''));
  return PROMPT_INJECTION_PATTERNS.some((re) => re.test(normalized));
}

function sanitizeAIInput(text, maxLength = 4000) {
  if (typeof text !== 'string') return '';
  return sanitizeString(text).trim().slice(0, maxLength);
}

function generateCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

function csrfTokensMatch(expected, provided) {
  const a = Buffer.from(String(expected || ''), 'utf8');
  const b = Buffer.from(String(provided || ''), 'utf8');
  if (!a.length || a.length !== b.length) return false;
  try { return crypto.timingSafeEqual(a, b); } catch (e) { return false; }
}

function verifyWebhookSignature(secret, payload, headerValue) {
  if (!secret || !headerValue) return false;
  const provided = String(headerValue).trim().replace(/^sha256=/i, '');
  if (!/^[0-9a-f]{64}$/i.test(provided)) return false;
  const body = typeof payload === 'string' || Buffer.isBuffer(payload) ? payload : JSON.stringify(payload || {});
  const expected = crypto.createHmac('sha256', String(secret)).update(body).digest('hex');
  return csrfTokensMatch(expected, provided.toLowerCase());
}

function isOriginAllowed(origin, allowedOrigins = [], allowLocalhost = false) {
  if (!origin) return false;
  const value = String(origin).trim();
  if (allowedOrigins.includes(value)) return true;
  if (!allowLocalhost) return false;
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:'
      ? ['localhost', '127.0.0.1', '::1'].includes(u.hostname)
      : false;
  } catch (e) {
    return false;
  }
}

module.exports = {
  sanitizeString,
  sanitizeObject,
  containsPromptInjection,
  sanitizeAIInput,
  generateCsrfToken,
  csrfTokensMatch,
  verifyWebhookSignature,
  isOriginAllowed,
  DANGEROUS_KEYS,
};
