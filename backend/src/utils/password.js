"use strict";

// Cifrado de contraseñas con scrypt (viene incluido en Node, no requiere instalar nada).
// Se guarda "salt:hash". Nunca se guarda la contraseña en texto plano.
const crypto = require("node:crypto");

const KEY_LENGTH = 64;

function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(password, salt, KEY_LENGTH).toString("hex");
    return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
    const [salt, hash] = String(stored || "").split(":");

    if (!salt || !hash) {
        return false;
    }

    const original = Buffer.from(hash, "hex");
    const candidate = crypto.scryptSync(password, salt, KEY_LENGTH);

    return original.length === candidate.length && crypto.timingSafeEqual(original, candidate);
}

module.exports = { hashPassword, verifyPassword };
