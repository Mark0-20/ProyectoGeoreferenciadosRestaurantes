"use strict";

const ReviewsService = require("../services/reviews.service");
const createCrudRouter = require("./crud.router");
const { validateReview } = require("../middlewares/validators");

module.exports = createCrudRouter({
    service: new ReviewsService(),
    label: "Reseña",
    validator: validateReview,
    getFilters: (req) => ({ place: req.query.place })
});
