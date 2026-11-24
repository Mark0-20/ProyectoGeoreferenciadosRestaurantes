"use strict";

// Datos de ejemplo para la demo. Los restaurantes son ficticios; las coordenadas
// son aproximadas de la ciudad de León, Gto. y siguen el orden [longitud, latitud].

const demoUser = {
    name: "Usuario Demo",
    email: "demo@restaurantes.com",
    password: "Demo1234"
};

const otherUser = {
    name: "Ana Revisora",
    email: "ana@restaurantes.com",
    password: "Demo1234"
};

const categories = [
    { name: "Tacos", color: "#d92d20" },
    { name: "Mariscos", color: "#1570ef" },
    { name: "Cafetería", color: "#92400e" },
    { name: "Pizza", color: "#f79009" },
    { name: "Carnes", color: "#7a5af8" },
    { name: "Antojitos", color: "#12b76a" },
    { name: "Japonesa", color: "#ee46bc" }
];

const places = [
    { name: "Taquería La Esquina", category: "Tacos", priceRange: "$", coordinates: [-101.6813, 21.1241],
      description: "Tacos al pastor y de suadero, abierto hasta la madrugada." },
    { name: "Mariscos El Puerto Seco", category: "Mariscos", priceRange: "$$", coordinates: [-101.6755, 21.119],
      description: "Aguachiles, tostadas de pulpo y cócteles bien servidos." },
    { name: "Café Calle Real", category: "Cafetería", priceRange: "$$", coordinates: [-101.6842, 21.1228],
      description: "Café de especialidad y pan de la casa, ideal para trabajar." },
    { name: "Pizzería Don Massimo", category: "Pizza", priceRange: "$$", coordinates: [-101.6702, 21.1262],
      description: "Pizza al horno de leña con masa de fermentación lenta." },
    { name: "Asador El Fogón del Bajío", category: "Carnes", priceRange: "$$$", coordinates: [-101.664, 21.1305],
      description: "Cortes a la parrilla y guarniciones para compartir." },
    { name: "Antojitos Doña Lupe", category: "Antojitos", priceRange: "$", coordinates: [-101.688, 21.1275],
      description: "Gorditas, enchiladas mineras y atole por las mañanas." },
    { name: "Sakura Sushi Bar", category: "Japonesa", priceRange: "$$", coordinates: [-101.6721, 21.115],
      description: "Rollos y sashimi con opciones vegetarianas." },
    { name: "Birriería Los Compadres", category: "Tacos", priceRange: "$", coordinates: [-101.6668, 21.1205],
      description: "Birria de res en tacos y consomé, solo fines de semana." }
];

// rating por restaurante: [demo, ana]  (null = sin reseña de ese usuario)
const reviews = [
    { place: "Taquería La Esquina", user: "demo", rating: 5, comment: "El pastor es de lo mejor de la zona centro." },
    { place: "Taquería La Esquina", user: "ana", rating: 4, comment: "Rápido y barato, a veces hay mucha fila." },
    { place: "Mariscos El Puerto Seco", user: "demo", rating: 4, comment: "Los aguachiles están muy buenos." },
    { place: "Café Calle Real", user: "ana", rating: 5, comment: "Tranquilo y con buen wifi." },
    { place: "Pizzería Don Massimo", user: "demo", rating: 3, comment: "Buena masa, pero tardan en servir." },
    { place: "Asador El Fogón del Bajío", user: "ana", rating: 5, comment: "Cortes en su punto, vale lo que cuesta." },
    { place: "Antojitos Doña Lupe", user: "demo", rating: 4, comment: "Las gorditas de chicharrón, sin duda." },
    { place: "Birriería Los Compadres", user: "ana", rating: 5, comment: "El consomé es lo mejor." }
];

const dishes = [
    { place: "Taquería La Esquina", name: "Taco al pastor", price: 22, description: "Con piña y cilantro." },
    { place: "Taquería La Esquina", name: "Gringa", price: 48, description: "Tortilla de harina con queso y pastor." },
    { place: "Mariscos El Puerto Seco", name: "Aguachile verde", price: 185, description: "Camarón con limón y chile serrano." },
    { place: "Café Calle Real", name: "Flat white", price: 58, description: "Doble shot con leche vaporizada." },
    { place: "Pizzería Don Massimo", name: "Pizza margarita", price: 169, description: "Mozzarella fresca y albahaca." },
    { place: "Asador El Fogón del Bajío", name: "Ribeye 350 g", price: 480, description: "Con papa al horno." },
    { place: "Antojitos Doña Lupe", name: "Gordita de chicharrón", price: 32, description: "Hecha al momento." },
    { place: "Birriería Los Compadres", name: "Orden de birria", price: 95, description: "Con consomé y tortillas." }
];

// vertices en [longitud, latitud]
const zones = [
    { name: "Zona Centro", color: "#155eef",
      vertices: [[-101.69, 21.12], [-101.677, 21.12], [-101.677, 21.128], [-101.69, 21.128]] },
    { name: "Zona Este", color: "#f79009",
      vertices: [[-101.672, 21.112], [-101.66, 21.112], [-101.66, 21.133], [-101.672, 21.133]] }
];

module.exports = { demoUser, otherUser, categories, places, reviews, dishes, zones };
