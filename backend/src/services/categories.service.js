"use strict";

const BaseService = require("./base.service");
const CategoryModel = require("../models/category.model");
const PlaceModel = require("../models/place.model");
const AppError = require("../utils/appError");

class CategoriesService extends BaseService {
    constructor() {
        super(CategoryModel, "la categoría");
    }

    async getAll() {
        return super.getAll({}, { name: 1 });
    }

    async assertUniqueName(name, ignoreId = null) {
        const found = await CategoryModel.findOne({
            name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i")
        });

        if (found && found.id !== ignoreId) {
            throw new AppError(400, `Ya existe la categoría "${found.name}"`);
        }
    }

    async create(data) {
        await this.assertUniqueName(data.name);
        return super.create(data);
    }

    async update(id, changes) {
        if (changes.name !== undefined) {
            await this.assertUniqueName(changes.name, id);
        }
        return super.update(id, changes);
    }

    async beforeDelete(category) {
        const inUse = await PlaceModel.countDocuments({ category: category._id });

        if (inUse > 0) {
            throw new AppError(
                400,
                `No se puede eliminar: ${inUse} restaurante(s) usan la categoría "${category.name}"`
            );
        }
    }
}

module.exports = CategoriesService;
