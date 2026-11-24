"use strict";

require("dotenv").config();

const { connectDatabase, disconnectDatabase } = require("../config/database");
const UserModel = require("../models/user.model");
const CategoryModel = require("../models/category.model");
const PlaceModel = require("../models/place.model");
const ReviewModel = require("../models/review.model");
const DishModel = require("../models/dish.model");
const ZoneModel = require("../models/zone.model");
const { hashPassword } = require("../utils/password");
const data = require("./sample-data");

async function runSeed() {
    try {
        await connectDatabase();

        for (const model of [UserModel, CategoryModel, PlaceModel, ReviewModel, DishModel, ZoneModel]) {
            await model.deleteMany({});
        }

        const [demo, ana] = await UserModel.insertMany(
            [data.demoUser, data.otherUser].map(({ name, email, password }) => ({
                name,
                email,
                passwordHash: hashPassword(password)
            }))
        );
        console.log("Usuarios: 2 (demo@restaurantes.com / Demo1234)");

        const categories = await CategoryModel.insertMany(data.categories);
        const categoryId = Object.fromEntries(categories.map((item) => [item.name, item._id]));
        console.log(`Categorías: ${categories.length}`);

        const places = await PlaceModel.insertMany(
            data.places.map((item) => ({
                name: item.name,
                description: item.description,
                category: categoryId[item.category],
                priceRange: item.priceRange,
                createdBy: demo._id,
                location: { type: "Point", coordinates: item.coordinates }
            }))
        );
        const placeId = Object.fromEntries(places.map((item) => [item.name, item._id]));
        console.log(`Restaurantes: ${places.length}`);

        const authors = { demo: demo._id, ana: ana._id };
        const reviews = await ReviewModel.insertMany(
            data.reviews.map((item) => ({
                place: placeId[item.place],
                user: authors[item.user],
                rating: item.rating,
                comment: item.comment
            }))
        );
        console.log(`Reseñas: ${reviews.length}`);

        const dishes = await DishModel.insertMany(
            data.dishes.map((item) => ({ ...item, place: placeId[item.place] }))
        );
        console.log(`Platillos: ${dishes.length}`);

        const zones = await ZoneModel.insertMany(
            data.zones.map((item) => ({
                name: item.name,
                color: item.color,
                createdBy: demo._id,
                area: { type: "Polygon", coordinates: [[...item.vertices, item.vertices[0]]] }
            }))
        );
        console.log(`Zonas: ${zones.length}`);
    } catch (error) {
        console.error("Error al ejecutar el seed", error.message);
        process.exitCode = 1;
    } finally {
        await disconnectDatabase();
    }
}

runSeed();
