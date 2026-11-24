"use strict";

// Token de sesión firmado con HMAC-SHA256 (formato: datos.firma, ambos en base64url).
// Solo usa node:crypto. El secreto vive en JWT_SECRET (.env).
const crypto = require("node:crypto");

function getSecret() {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("Falta la variable JWT_SECRET en el archivo .env");
    }

    return secret;
}

function sign(data) {
    return crypto.createHmac("sha256", getSecret()).update(data).digest("base64url");
}

function signToken(payload) {
    const hours = Number(process.env.TOKEN_EXPIRES_HOURS) || 24;
    const body = { ...payload, exp: Date.now() + hours * 60 * 60 * 1000 };
    const data = Buffer.from(JSON.stringify(body)).toString("base64url");

    return `${data}.${sign(data)}`;
}

function verifyToken(token) {
    const [data, signature] = String(token || "").split(".");

    if (!data || !signature) {
        return null;
    }

    const expected = Buffer.from(sign(data));
    const received = Buffer.from(signature);

    if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) {
        return null;
    }

    try {
        const payload = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
        return payload.exp && payload.exp > Date.now() ? payload : null;
    } catch {
        return null;
    }
}

module.exports = { signToken, verifyToken };
