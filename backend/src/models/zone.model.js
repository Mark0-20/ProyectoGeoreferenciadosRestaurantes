"use strict";

const mongoose = require("mongoose");
const { jsonOptions } = require("../utils/schema-options");

const zoneSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxLength: 60 },
        color: { type: String, default: "#155eef", match: /^#[0-9a-fA-F]{6}$/ },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        // GeoJSON Polygon: coordinates = [ anillo ], anillo = [[lng, lat], ...] cerrado
        area: {
            type: { type: String, enum: ["Polygon"], required: true },
            coordinates: { type: [[[Number]]], required: true }
        }
    },
    { timestamps: true, toJSON: jsonOptions }
);

zoneSchema.index({ area: "2dsphere" });

module.exports = mongoose.model("Zone", zoneSchema);
