"use strict";

const BaseService = require("./base.service");
const ZoneModel = require("../models/zone.model");
const PlaceModel = require("../models/place.model");
const AppError = require("../utils/appError");

class ZonesService extends BaseService {
    constructor() {
        super(ZoneModel, "la zona", [{ path: "createdBy", select: "name" }]);
    }

    async getAll() {
        return super.getAll({}, { createdAt: 1 });
    }

    // Convierte los vertices en un GeoJSON Polygon (el anillo debe cerrarse repitiendo el primer punto)
    buildPolygon(vertices) {
        const ring = [...vertices, vertices[0]];
        return { type: "Polygon", coordinates: [ring] };
    }

    async create(data, user) {
        try {
            return await super.create({
                name: data.name,
                color: data.color,
                createdBy: user.id,
                area: this.buildPolygon(data.vertices)
            });
        } catch (error) {
            // Mongo rechaza poligonos invalidos (por ejemplo, con lineas que se cruzan)
            if (error.code === 16755 || /geo keys|Loop is not valid/i.test(error.message)) {
                throw new AppError(400, "El polígono no es válido: revisa que sus lados no se crucen");
            }
            throw error;
        }
    }

    async update(id, data) {
        const changes = {};

        if (data.name !== undefined) {
            changes.name = data.name;
        }
        if (data.color !== undefined) {
            changes.color = data.color;
        }
        if (data.vertices !== undefined) {
            changes.area = this.buildPolygon(data.vertices);
        }

        return super.update(id, changes);
    }

    // Restaurantes que caen dentro de la zona ($geoWithin sobre el indice 2dsphere)
    async getPlacesInside(id) {
        const zone = await this.findOrFail(id, false);

        return PlaceModel.find({ location: { $geoWithin: { $geometry: zone.area } } })
            .populate("category", "name color")
            .sort({ name: 1 });
    }
}

module.exports = ZonesService;
