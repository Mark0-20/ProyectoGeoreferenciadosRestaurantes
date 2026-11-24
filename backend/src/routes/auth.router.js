"use strict";

const express = require("express");
const AuthService = require("../services/auth.service");
const { validateRegister, validateLogin } = require("../middlewares/validators");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();
const service = new AuthService();

router.post("/register", validateRegister, async (req, res) => {
    const session = await service.register(req.body);

    res.status(201).json({
        message: "Cuenta creada correctamente",
        ...session
    });
});

router.post("/login", validateLogin, async (req, res) => {
    const session = await service.login(req.body);

    res.status(200).json({
        message: "Sesión iniciada correctamente",
        ...session
    });
});

router.get("/me", requireAuth, async (req, res) => {
    const user = await service.me(req.user.id);

    res.status(200).json({ data: user });
});

module.exports = router;
