"use strict";

const BaseService = require("./base.service");
const PlaceModel = require("../models/place.model");
const CategoryModel = require("../models/category.model");
const ReviewModel = require("../models/review.model");
const DishModel = require("../models/dish.model");
const AppError = require("../utils/appError");

class PlacesService extends BaseService {
    constructor() {
        super(PlaceModel, "el restaurante", [
            { path: "category", select: "name color" },
            { path: "createdBy", select: "name" }
        ]);
    }

    escapeRegex(value) {
        return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    // Filtros resueltos en MongoDB: ?search=&category=&price=
    buildQuery({ search = "", category = "all", price = "all" } = {}) {
        const query = {};

        if (category !== "all") {
            query.category = category;
        }
        if (price !== "all") {
            query.priceRange = price;
        }

        const text = String(search).trim();
        if (text) {
            query.name = new RegExp(this.escapeRegex(text), "i");
        }

        return query;
    }

    // Agrega promedio y numero de reseñas (agregacion sobre la coleccion de reseñas)
    async withRatings(places) {
        const stats = await ReviewModel.aggregate([
            { $match: { place: { $in: places.map((place) => place._id) } } },
            { $group: { _id: "$place", avg: { $avg: "$rating" }, count: { $sum: 1 } } }
        ]);

        const byPlace = new Map(stats.map((item) => [String(item._id), item]));

        return places.map((place) => {
            const stat = byPlace.get(String(place._id));
            return {
                ...place.toJSON(),
                avgRating: stat ? Math.round(stat.avg * 10) / 10 : null,
                reviewsCount: stat ? stat.count : 0
            };
        });
    }

    async getAll(filters = {}) {
        const places = await super.getAll(this.buildQuery(filters));
        return this.withRatings(places);
    }

    async getGeoJson(filters = {}) {
        const places = await this.getAll(filters);

        return {
            type: "FeatureCollection",
            features: places.map((place) => ({
                type: "Feature",
                properties: {
                    id: place.id,
                    name: place.name,
                    description: place.description,
                    category: place.category,
                    priceRange: place.priceRange,
                    avgRating: place.avgRating,
                    reviewsCount: place.reviewsCount
                },
                geometry: place.location
            }))
        };
    }

    async assertCategory(categoryId) {
        const exists = await CategoryModel.exists({ _id: categoryId });

        if (!exists) {
            throw new AppError(404, `No se encontró la categoría con el id ${categoryId}`);
        }
    }

    async create(data, user) {
        await this.assertCategory(data.category);

        return super.create({
            name: data.name,
            description: data.description,
            category: data.category,
            priceRange: data.priceRange,
            createdBy: user.id,
            location: {
                type: "Point",
                coordinates: [data.longitude, data.latitude]
            }
        });
    }

    async update(id, data) {
        const changes = {};

        for (const field of ["name", "description", "category", "priceRange"]) {
            if (data[field] !== undefined) {
                changes[field] = data[field];
            }
        }

        if (changes.category) {
            await this.assertCategory(changes.category);
        }

        if (data.latitude !== undefined && data.longitude !== undefined) {
            changes.location = { type: "Point", coordinates: [data.longitude, data.latitude] };
        }

        return super.update(id, changes);
    }

    // Al borrar un restaurante se borran sus reseñas y platillos
    async beforeDelete(place) {
        await ReviewModel.deleteMany({ place: place._id });
        await DishModel.deleteMany({ place: place._id });
    }
}

module.exports = PlacesService;
