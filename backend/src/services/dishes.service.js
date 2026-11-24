"use strict";

const BaseService = require("./base.service");
const DishModel = require("../models/dish.model");
const PlaceModel = require("../models/place.model");
const AppError = require("../utils/appError");

class DishesService extends BaseService {
    constructor() {
        super(DishModel, "el platillo", [{ path: "place", select: "name" }]);
    }

    async getAll({ place } = {}) {
        const query = place ? { place } : {};
        return super.getAll(query);
    }

    async assertPlace(placeId) {
        const exists = await PlaceModel.exists({ _id: placeId });

        if (!exists) {
            throw new AppError(404, `No se encontró el restaurante con el id ${placeId}`);
        }
    }

    async create(data) {
        await this.assertPlace(data.place);
        return super.create(data);
    }

    async update(id, data) {
        if (data.place !== undefined) {
            await this.assertPlace(data.place);
        }
        return super.update(id, data);
    }
}

module.exports = DishesService;
