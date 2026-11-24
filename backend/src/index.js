"use strict";

require("node:dns").setServers(["8.8.8.8", "1.1.1.1"]);

const app = require("./app");
const {
    connectDatabase,
    disconnectDatabase
} = require("./config/database");

const PORT = Number(process.env.PORT) || 3000;


async function startService() {
    try {
        // 1 Primero la conexionnn
        await connectDatabase();

        // 2 solo si se conecto, levantamos el servidor
        const server = app.listen(PORT, () => {
            console.log("");
            console.log("====================");
            console.log("  API RATING DE RESTAURANTES  ");
            console.log("====================");
            console.log(`Servidor: http://localhost:${PORT}`);
            console.log(`Health: http://localhost:${PORT}/api/health`);
            console.log(`Auth: http://localhost:${PORT}/api/auth`);
            console.log(`Restaurantes: http://localhost:${PORT}/api/places`);
            console.log(`Zonas: http://localhost:${PORT}/api/zones`);
            console.log("====================");
            console.log("");
        });

        //Cierre controlado, cuando el servidor lo quiera y corta la conexion a MongoDB
        function shutdown(signal) {
            console.log(`\nSe recibio ${signal}. Cerrando servidor...`)

            server.close(() => {
                console.log("Servidor cerrado correctamente");
                process.exit(0);
            });
        }


        process.on("SIGINT", () => shutdown("SIGINT"));
        process.on("SIGTERM", () => shutdown("SIGTERM"));
    } catch(error){
        console.error("No se pudo conectar a MongoDB", error.message);
        process.exit(1);
    }

}


startService();




