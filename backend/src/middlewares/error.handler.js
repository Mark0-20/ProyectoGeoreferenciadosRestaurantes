"use strict";

const AppError = require("../utils/appError");

function notFoundHandler(req, res, next) {
    next(
        new AppError(
            404,
            `No existe la ruta ${req.method} ${req.originalUrl}`
        )
    );
}

function logErrors(err, req, res, next) {
    console.error("-----ERROR-----");
    console.error("Fecha", new Date().toISOString());
    console.error("Metodo", req.method);
    console.error("Ruta", req.originalUrl);
    console.error("Mensaje", err.message);
   
    if(err.stack){
        console.error("Stack", err.stack);
    }

    console.error("-----ERROR-----");
    next(err);
}


function errorHandler(err, req, res, next) {
   if(res.headerSent){
    return next(err);
   } 
   
   if(err instanceof SyntaxError && err.status === 400 && "body" in err){
   return res.status(400).json({
        error: {
            status: 400,
            message: "El cuerpo del Json tiene un error de sintaxsis",
            path: req.originalUrl,
            timestamp: new Date().toISOString()
        }
    });
   }


// Errores de Mongoose que en realidad son datos invalidos del cliente
if(err.name === "ValidationError"){
    return res.status(400).json({
        error: {
            status: 400,
            message: "Los datos enviados no son válidos",
            details: Object.values(err.errors).map(item => item.message),
            path: req.originalUrl,
            timestamp: new Date().toISOString()
        }
    });
}

if(err.name === "CastError"){
    return res.status(400).json({
        error: {
            status: 400,
            message: `El valor de ${err.path} no es válido`,
            details: null,
            path: req.originalUrl,
            timestamp: new Date().toISOString()
        }
    });
}

const statusCode = err.statusCode || 500;
const message =
    statusCode === 500
        ? "Ocurrio un error interno en el servidor"
        : err.message;
    
    res.status(statusCode).json({
        error: {
            status: statusCode,
            message,
            details: err.details || null,
            path: req.originalUrl,
            timestamp: new Date().toISOString()
        }
    });
}

module.exports = {
    notFoundHandler,
    logErrors,
    errorHandler
};