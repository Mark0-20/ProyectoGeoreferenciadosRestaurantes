"use strict";

const AppError = require("../utils/appError");
const { createValidator, OBJECT_ID } = require("./validator.factory");
const { validateLatLng } = require("./coordinates");

const PRICE_RANGES = ["$", "$$", "$$$"];

/* ---------- Autenticacion ---------- */
const validateRegister = createValidator("del registro", {
    name: { type: "text", required: true, max: 60, label: "El nombre" },
    email: { type: "email", required: true, label: "El correo" },
    password: { type: "password", required: true, min: 6, max: 72, label: "La contraseña" }
});

const validateLogin = createValidator("del inicio de sesión", {
    email: { type: "email", required: true, label: "El correo" },
    password: { type: "password", required: true, min: 1, label: "La contraseña" }
});

/* ---------- Restaurantes (ubicaciones) ---------- */
const validatePlace = createValidator(
    "del restaurante",
    {
        name: { type: "text", required: true, max: 80, label: "El nombre" },
        description: { type: "text", required: true, max: 250, label: "La descripción" },
        category: { type: "objectId", required: true, label: "La categoría" },
        priceRange: { type: "enum", required: true, values: PRICE_RANGES, label: "El rango de precio" },
        latitude: { type: "number", label: "latitude" },
        longitude: { type: "number", label: "longitude" }
    },
    { run: validateLatLng }
);

// Filtros: ?search=&category=&price=
function validatePlaceQuery(req, res, next) {
    const { search, category, price } = req.query;
    const errors = [];

    if (search !== undefined && typeof search !== "string") {
        errors.push("El parámetro search debe ser texto");
    }
    if (category !== undefined && category !== "all" && !OBJECT_ID.test(category)) {
        errors.push("El parámetro category no es un id válido");
    }
    if (price !== undefined && price !== "all" && !PRICE_RANGES.includes(price)) {
        errors.push("El parámetro price debe ser $, $$ o $$$");
    }

    if (errors.length > 0) {
        return next(new AppError(400, "Los parámetros de consulta no son válidos", errors));
    }

    next();
}

/* ---------- CRUD internos ---------- */
const validateCategory = createValidator("de la categoría", {
    name: { type: "text", required: true, max: 40, label: "El nombre" },
    color: { type: "color", label: "El color" }
});

const validateDish = createValidator("del platillo", {
    place: { type: "objectId", required: true, label: "El restaurante" },
    name: { type: "text", required: true, max: 80, label: "El nombre" },
    price: { type: "number", required: true, min: 0, label: "El precio" },
    description: { type: "text", max: 200, label: "La descripción" }
});

const validateReview = createValidator("de la reseña", {
    place: { type: "objectId", required: true, label: "El restaurante" },
    rating: { type: "number", required: true, integer: true, min: 1, max: 5, label: "La calificación" },
    comment: { type: "text", max: 300, label: "El comentario" }
});

/* ---------- Zonas (poligonos) ---------- */
// vertices = [[longitud, latitud], ...] con al menos 3 puntos
function validateVertices(data, errors, isUpdate) {
    if (data.vertices === undefined) {
        if (!isUpdate) {
            errors.push("vertices es obligatorio");
        }
        return;
    }

    if (!Array.isArray(data.vertices) || data.vertices.length < 3) {
        errors.push("vertices debe ser una lista de al menos 3 puntos [longitud, latitud]");
        return;
    }

    const valid = data.vertices.every(
        (point) =>
            Array.isArray(point) &&
            point.length === 2 &&
            point.every((value) => typeof value === "number" && Number.isFinite(value)) &&
            point[0] >= -180 && point[0] <= 180 &&
            point[1] >= -90 && point[1] <= 90
    );

    if (!valid) {
        errors.push("Cada vértice debe ser [longitud, latitud] dentro de los límites geográficos");
    }
}

const validateZone = createValidator(
    "de la zona",
    {
        name: { type: "text", required: true, max: 60, label: "El nombre" },
        color: { type: "color", label: "El color" }
    },
    { fields: ["vertices"], run: validateVertices }
);

module.exports = {
    PRICE_RANGES,
    validateRegister,
    validateLogin,
    validatePlace,
    validatePlaceQuery,
    validateCategory,
    validateDish,
    validateReview,
    validateZone
};
