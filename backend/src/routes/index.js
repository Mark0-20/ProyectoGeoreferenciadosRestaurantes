"use strict";

const express = require("express");
const authRouter = require("./auth.router");
const placesRouter = require("./places.router");
const categoriesRouter = require("./categories.router");
const dishesRouter = require("./dishes.router");
const reviewsRouter = require("./reviews.router");
const zonesRouter = require("./zones.router");
const { requireAuth } = require("../middlewares/auth.middleware");

function routerApi(app) {
    const apiRouter = express.Router();

    app.use("/api", apiRouter);

    // Publica: registro e inicio de sesion
    apiRouter.use("/auth", authRouter);

    // Todo lo demas exige sesion iniciada
    apiRouter.use(requireAuth);
    apiRouter.use("/places", placesRouter);
    apiRouter.use("/categories", categoriesRouter);
    apiRouter.use("/dishes", dishesRouter);
    apiRouter.use("/reviews", reviewsRouter);
    apiRouter.use("/zones", zonesRouter);
}

module.exports = routerApi;
