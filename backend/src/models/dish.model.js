"use strict";

const mongoose = require("mongoose");
const { jsonOptions } = require("../utils/schema-options");

const dishSchema = new mongoose.Schema(
    {
        place: { type: mongoose.Schema.Types.ObjectId, ref: "Place", required: true },
        name: { type: String, required: true, trim: true, maxLength: 80 },
        price: { type: Number, required: true, min: 0 },
        description: { type: String, trim: true, maxLength: 200, default: "" }
    },
    { timestamps: true, toJSON: jsonOptions }
);

module.exports = mongoose.model("Dish", dishSchema);
