"use strict";

const express = require("express");

/**
 * Arma las 5 rutas CRUD de una entidad. Las rutas solo reciben la peticion,
 * llaman al servicio y responden con el codigo HTTP correcto.
 *  - before(router): permite registrar rutas extra ANTES de "/:id" (por ejemplo "/geojson").
 *  - getFilters(req): arma los filtros de la lista a partir de req.query.
 */
function createCrudRouter({ service, label, validator, queryValidator, getFilters, before }) {
    const router = express.Router();
    const listMiddlewares = queryValidator ? [queryValidator] : [];
    const filtersFrom = getFilters || (() => ({}));

    if (before) {
        before(router);
    }

    router.get("/", ...listMiddlewares, async (req, res) => {
        const items = await service.getAll(filtersFrom(req));

        res.status(200).json({
            count: items.length,
            data: items
        });
    });

    router.get("/:id", async (req, res) => {
        const item = await service.getById(req.params.id);

        res.status(200).json({ data: item });
    });

    router.post("/", validator, async (req, res) => {
        const item = await service.create(req.body, req.user);

        res.status(201).json({
            message: `${label} creado correctamente`,
            data: item
        });
    });

    router.patch("/:id", validator, async (req, res) => {
        const item = await service.update(req.params.id, req.body, req.user);

        res.status(200).json({
            message: `${label} actualizado correctamente`,
            data: item
        });
    });

    router.delete("/:id", async (req, res) => {
        const item = await service.delete(req.params.id);

        res.status(200).json({
            message: `${label} eliminado correctamente`,
            data: item
        });
    });

    return router;
}

module.exports = createCrudRouter;
