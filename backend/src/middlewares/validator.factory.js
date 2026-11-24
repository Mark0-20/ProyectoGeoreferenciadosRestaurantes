"use strict";

const AppError = require("../utils/appError");

const OBJECT_ID = /^[0-9a-fA-F]{24}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COLOR = /^#[0-9a-fA-F]{6}$/;

function isBlank(value) {
    return value === undefined || value === null || value === "";
}

// Revisa un campo segun su regla y regresa el valor normalizado (o agrega el error).
function checkField(field, value, rule, errors) {
    const label = rule.label || field;

    switch (rule.type) {
        case "text": {
            if (typeof value !== "string" || !value.trim()) {
                errors.push(`${label} debe ser un texto no vacío`);
                return value;
            }
            const text = value.trim();
            if (rule.min && text.length < rule.min) {
                errors.push(`${label} debe tener al menos ${rule.min} caracteres`);
            }
            if (rule.max && text.length > rule.max) {
                errors.push(`${label} no puede pasar de ${rule.max} caracteres`);
            }
            return text;
        }
        case "password": {
            if (typeof value !== "string" || value.length < (rule.min || 1)) {
                errors.push(`${label} debe tener al menos ${rule.min || 1} caracteres`);
            } else if (rule.max && value.length > rule.max) {
                errors.push(`${label} no puede pasar de ${rule.max} caracteres`);
            }
            return value;
        }
        case "email": {
            if (typeof value !== "string" || !EMAIL.test(value.trim())) {
                errors.push(`${label} no es un correo válido`);
                return value;
            }
            return value.trim().toLowerCase();
        }
        case "number": {
            const number = Number(value);
            const valid =
                (typeof value === "number" || (typeof value === "string" && value.trim() !== "")) &&
                Number.isFinite(number);

            if (!valid) {
                errors.push(`${label} debe ser un número`);
                return value;
            }
            if (rule.integer && !Number.isInteger(number)) {
                errors.push(`${label} debe ser un número entero`);
            }
            if (rule.min !== undefined && number < rule.min) {
                errors.push(`${label} debe ser mayor o igual a ${rule.min}`);
            }
            if (rule.max !== undefined && number > rule.max) {
                errors.push(`${label} debe ser menor o igual a ${rule.max}`);
            }
            return number;
        }
        case "objectId": {
            if (typeof value !== "string" || !OBJECT_ID.test(value)) {
                errors.push(`${label} no es un id válido`);
            }
            return value;
        }
        case "enum": {
            if (!rule.values.includes(value)) {
                errors.push(`${label} debe ser uno de: ${rule.values.join(", ")}`);
            }
            return value;
        }
        case "color": {
            if (typeof value !== "string" || !COLOR.test(value)) {
                errors.push(`${label} debe ser un color hexadecimal como #d92d20`);
            }
            return value;
        }
        default:
            return value;
    }
}

/**
 * Crea un middleware de validacion de body.
 *  - POST: valida los campos obligatorios.
 *  - PATCH: solo valida los campos que vengan, pero exige al menos uno.
 * `custom(data, errors, isUpdate)` sirve para reglas especiales (coordenadas, vertices).
 */
function createValidator(entityLabel, rules, custom) {
    return function validateBody(req, res, next) {
        const data = req.body;

        if (!data || typeof data !== "object" || Array.isArray(data)) {
            return next(new AppError(400, "El cuerpo de la solicitud debe ser un objeto JSON"));
        }

        const errors = [];
        const isUpdate = req.method === "PATCH";
        const allowed = new Set([...Object.keys(rules), ...(custom?.fields || [])]);

        for (const field of Object.keys(data)) {
            if (!allowed.has(field)) {
                errors.push(`${field} no es un campo permitido`);
            }
        }

        if (isUpdate && Object.keys(data).length === 0) {
            errors.push("Debe proporcionar al menos un campo para actualizar");
        }

        for (const [field, rule] of Object.entries(rules)) {
            if (isBlank(data[field])) {
                if (data[field] !== undefined && rule.required && isUpdate) {
                    errors.push(`${rule.label || field} no puede quedar vacío`);
                } else if (rule.required && !isUpdate) {
                    errors.push(`${rule.label || field} es obligatorio`);
                } else if (data[field] === "" || data[field] === null) {
                    data[field] = rule.type === "text" ? "" : undefined;
                }
                continue;
            }

            data[field] = checkField(field, data[field], rule, errors);
        }

        if (custom?.run) {
            custom.run(data, errors, isUpdate);
        }

        if (errors.length > 0) {
            return next(new AppError(400, `Los datos ${entityLabel} no son válidos`, errors));
        }

        next();
    };
}

module.exports = { createValidator, OBJECT_ID };
