"use strict";

const DishesService = require("../services/dishes.service");
const createCrudRouter = require("./crud.router");
const { validateDish } = require("../middlewares/validators");

module.exports = createCrudRouter({
    service: new DishesService(),
    label: "Platillo",
    validator: validateDish,
    getFilters: (req) => ({ place: req.query.place })
});
