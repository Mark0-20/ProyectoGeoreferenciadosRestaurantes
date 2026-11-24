"use strict";

// Opciones comunes de salida JSON: _id se expone como "id" y se quita __v.
const jsonOptions = {
    versionKey: false,
    transform(doc, ret) {
        if (ret._id) {
            ret.id = ret._id.toString();
            delete ret._id;
        }
        return ret;
    }
};

module.exports = { jsonOptions };
