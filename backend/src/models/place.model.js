"use strict";

const mongoose = require("mongoose");
const { jsonOptions } = require("../utils/schema-options");

const placeSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxLength: 80 },
        description: { type: String, required: true, trim: true, maxLength: 250 },
        // Relaciones por referencia (ObjectId + populate)
        category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        priceRange: { type: String, required: true, enum: ["$", "$$", "$$$"] },
        // GeoJSON Point: coordinates = [longitud, latitud]
        location: {
            type: { type: String, enum: ["Point"], required: true },
            coordinates: {
                type: [Number],
                required: true,
                validate: {
                    validator: (value) => value.length === 2,
                    message: "location.coordinates debe contener longitud y latitud"
                }
            }
        }
    },
    { timestamps: true, toJSON: jsonOptions }
);

placeSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Place", placeSchema);
