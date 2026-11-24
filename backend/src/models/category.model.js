"use strict";

const mongoose = require("mongoose");
const { jsonOptions } = require("../utils/schema-options");

const categorySchema = new mongoose.Schema(
    {
        name: { type: String, required: true, unique: true, trim: true, maxLength: 40 },
        color: { type: String, default: "#667085", match: /^#[0-9a-fA-F]{6}$/ }
    },
    { timestamps: true, toJSON: jsonOptions }
);

module.exports = mongoose.model("Category", categorySchema);
