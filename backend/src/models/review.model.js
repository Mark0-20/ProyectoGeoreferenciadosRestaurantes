"use strict";

const mongoose = require("mongoose");
const { jsonOptions } = require("../utils/schema-options");

const reviewSchema = new mongoose.Schema(
    {
        place: { type: mongoose.Schema.Types.ObjectId, ref: "Place", required: true },
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        rating: { type: Number, required: true, min: 1, max: 5 },
        comment: { type: String, trim: true, maxLength: 300, default: "" }
    },
    { timestamps: true, toJSON: jsonOptions }
);

// Un usuario solo puede reseñar una vez cada restaurante
reviewSchema.index({ place: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);
