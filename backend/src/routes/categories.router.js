"use strict";

const CategoriesService = require("../services/categories.service");
const createCrudRouter = require("./crud.router");
const { validateCategory } = require("../middlewares/validators");

module.exports = createCrudRouter({
    service: new CategoriesService(),
    label: "Categoría",
    validator: validateCategory
});
