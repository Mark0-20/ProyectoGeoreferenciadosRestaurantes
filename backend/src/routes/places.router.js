"use strict";

const PlacesService = require("../services/places.service");
const createCrudRouter = require("./crud.router");
const { validatePlace, validatePlaceQuery } = require("../middlewares/validators");

const service = new PlacesService();

const getFilters = (req) => ({
    search: req.query.search,
    category: req.query.category,
    price: req.query.price
});

module.exports = createCrudRouter({
    service,
    label: "Restaurante",
    validator: validatePlace,
    queryValidator: validatePlaceQuery,
    getFilters,
    before(router) {
        router.get("/geojson", validatePlaceQuery, async (req, res) => {
            const geoJson = await service.getGeoJson(getFilters(req));

            res.status(200).json(geoJson);
        });
    }
});
