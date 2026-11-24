"use strict";

const BaseService = require("./base.service");
const ReviewModel = require("../models/review.model");
const PlaceModel = require("../models/place.model");
const AppError = require("../utils/appError");

class ReviewsService extends BaseService {
    constructor() {
        super(ReviewModel, "la reseña", [
            { path: "place", select: "name" },
            { path: "user", select: "name" }
        ]);
    }

    async getAll({ place } = {}) {
        const query = place ? { place } : {};
        return super.getAll(query);
    }

    async create(data, user) {
        const place = await PlaceModel.exists({ _id: data.place });

        if (!place) {
            throw new AppError(404, `No se encontró el restaurante con el id ${data.place}`);
        }

        const already = await ReviewModel.exists({ place: data.place, user: user.id });

        if (already) {
            throw new AppError(400, "Ya reseñaste este restaurante, edita tu reseña en lugar de crear otra");
        }

        return super.create({
            place: data.place,
            user: user.id,
            rating: data.rating,
            comment: data.comment || ""
        });
    }

    // El restaurante de una reseña no se puede cambiar, solo la calificación y el comentario
    async update(id, data) {
        const changes = {};

        if (data.rating !== undefined) {
            changes.rating = data.rating;
        }
        if (data.comment !== undefined) {
            changes.comment = data.comment;
        }

        return super.update(id, changes);
    }
}

module.exports = ReviewsService;
