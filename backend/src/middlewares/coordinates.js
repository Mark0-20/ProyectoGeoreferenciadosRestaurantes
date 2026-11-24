"use strict";

// Reglas compartidas para latitud y longitud (el servidor las guarda como [longitud, latitud]).
function validateLatLng(data, errors, isUpdate) {
    const hasLat = data.latitude !== undefined;
    const hasLng = data.longitude !== undefined;

    if (isUpdate && !hasLat && !hasLng) {
        return;
    }

    if (!hasLat || !hasLng) {
        errors.push("latitude y longitude deben enviarse juntas");
        return;
    }

    const latitude = Number(data.latitude);
    const longitude = Number(data.longitude);

    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
        errors.push("latitude debe ser un número entre -90 y 90");
    }
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
        errors.push("longitude debe ser un número entre -180 y 180");
    }

    data.latitude = latitude;
    data.longitude = longitude;
}

module.exports = { validateLatLng };
