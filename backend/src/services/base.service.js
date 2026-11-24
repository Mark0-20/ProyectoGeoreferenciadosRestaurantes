"use strict";

const mongoose = require("mongoose");
const AppError = require("../utils/appError");

// Logica CRUD comun. Cada entidad tiene su propio servicio que hereda de esta clase
// (mismo patron que ResourceService del proyecto de incidentes).
class BaseService {
    constructor(model, label, populate = []) {
        this.model = model;
        this.label = label;
        this.populate = populate;
    }

    async getAll(query = {}, sort = { createdAt: -1 }) {
        return this.model.find(query).populate(this.populate).sort(sort);
    }

    async findOrFail(id, withPopulate = true) {
        if (!mongoose.isValidObjectId(id)) {
            throw new AppError(400, `El id ${id} no es válido`);
        }

        let query = this.model.findById(id);
        if (withPopulate) {
            query = query.populate(this.populate);
        }

        const item = await query;

        if (!item) {
            throw new AppError(404, `No se encontró ${this.label} con el id ${id}`);
        }

        return item;
    }

    async getById(id) {
        return this.findOrFail(id);
    }

    async create(data) {
        const created = await this.model.create(data);
        return this.findOrFail(created.id);
    }

    async update(id, changes) {
        const item = await this.findOrFail(id, false);

        item.set(changes);
        await item.save();

        return this.findOrFail(id);
    }

    // Se puede sobreescribir para bloquear el borrado o borrar datos relacionados
    async beforeDelete(item) {}

    async delete(id) {
        const item = await this.findOrFail(id);

        await this.beforeDelete(item);
        await item.deleteOne();

        return item;
    }
}

module.exports = BaseService;
