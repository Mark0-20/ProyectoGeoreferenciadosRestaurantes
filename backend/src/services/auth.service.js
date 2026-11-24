"use strict";

const UserModel = require("../models/user.model");
const AppError = require("../utils/appError");
const { hashPassword, verifyPassword } = require("../utils/password");
const { signToken } = require("../utils/token");

class AuthService {
    buildSession(user) {
        const token = signToken({ sub: user.id, name: user.name, email: user.email });
        return { token, user: user.toJSON() };
    }

    async register({ name, email, password }) {
        const exists = await UserModel.exists({ email });

        if (exists) {
            throw new AppError(400, "Ya existe una cuenta con ese correo");
        }

        const user = await UserModel.create({
            name,
            email,
            passwordHash: hashPassword(password)
        });

        return this.buildSession(user);
    }

    async login({ email, password }) {
        const user = await UserModel.findOne({ email }).select("+passwordHash");

        // Mismo mensaje para correo o contraseña incorrectos (no revela cual fallo)
        if (!user || !verifyPassword(password, user.passwordHash)) {
            throw new AppError(401, "Correo o contraseña incorrectos");
        }

        return this.buildSession(user);
    }

    async me(userId) {
        const user = await UserModel.findById(userId);

        if (!user) {
            throw new AppError(401, "La cuenta ya no existe");
        }

        return user;
    }
}

module.exports = AuthService;
