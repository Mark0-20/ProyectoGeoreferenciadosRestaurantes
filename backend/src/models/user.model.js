"use strict";

const mongoose = require("mongoose");
const { jsonOptions } = require("../utils/schema-options");

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxLength: 60 },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        // Solo se guarda el hash (salt:hash), nunca la contraseña. select:false = no sale en consultas.
        passwordHash: { type: String, required: true, select: false }
    },
    {
        timestamps: true,
        toJSON: {
            ...jsonOptions,
            transform(doc, ret) {
                delete ret.passwordHash;
                return jsonOptions.transform(doc, ret);
            }
        }
    }
);

module.exports = mongoose.model("User", userSchema);
