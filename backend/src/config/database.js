"use strict"

"use strict"

require("node:dns").setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require('mongoose');

async function connectDatabase() {
    const uri = process.env.MONGODB_URI;

    if(!uri){
        throw new Error("Falta la variable MONGODB_URI en el archivo .env")
    }

    await mongoose.connect(uri);

    console.log(`MongoDB conectado a la base: ${mongoose.connection.name}`);
}

//Cierra la conexion (se usa al apagar el servidor en el seed 
async function disconnectDatabase() {
    await mongoose.disconnect();
}

module.exports = {
    connectDatabase,
    disconnectDatabase
};