"use strict";

const ZonesService = require("../services/zones.service");
const createCrudRouter = require("./crud.router");
const { validateZone } = require("../middlewares/validators");

const service = new ZonesService();

module.exports = createCrudRouter({
    service,
    label: "Zona",
    validator: validateZone,
    before(router) {
        // Restaurantes que estan dentro de la zona
        router.get("/:id/places", async (req, res) => {
            const places = await service.getPlacesInside(req.params.id);

            res.status(200).json({
                count: places.length,
                data: places
            });
        });
    }
});
