"use strict";

const AppError = require("../utils/appError");
const { verifyToken } = require("../utils/token");

// Protege las rutas internas: exige "Authorization: Bearer <token>".
function requireAuth(req, res, next) {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");

    const payload = scheme === "Bearer" ? verifyToken(token) : null;

    if (!payload) {
        return next(new AppError(401, "Necesitas iniciar sesión para continuar"));
    }

    req.user = { id: payload.sub, name: payload.name, email: payload.email };
    next();
}

module.exports = { requireAuth };
