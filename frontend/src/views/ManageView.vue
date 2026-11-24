<script setup>
import { ref } from "vue";
import CrudPanel from "../components/CrudPanel.vue";
import { stars } from "../utils/placePopup";

// Tres CRUD completos. Cada uno se relaciona con otra entidad por referencia (ObjectId + populate):
//   Reseña -> Restaurante y Usuario  |  Platillo -> Restaurante  |  Restaurante -> Categoría
const configs = {
  categories: {
    title: "Categorías",
    singular: "Categoría",
    endpoint: "/categories",
    fields: [
      { key: "name", label: "Nombre", type: "text", required: true, maxlength: 40 },
      { key: "color", label: "Color en el mapa", type: "color", default: "#667085" }
    ],
    toForm: (item) => ({ name: item.name, color: item.color }),
    columns: [
      { label: "Nombre", value: (item) => item.name, color: (item) => item.color },
      { label: "Color", value: (item) => item.color }
    ]
  },
  dishes: {
    title: "Platillos",
    singular: "Platillo",
    endpoint: "/dishes",
    fields: [
      { key: "place", label: "Restaurante", type: "select", required: true, optionsFrom: "/places" },
      { key: "name", label: "Nombre del platillo", type: "text", required: true, maxlength: 80 },
      { key: "price", label: "Precio (MXN)", type: "number", required: true, min: 0, step: "0.5" },
      { key: "description", label: "Descripción", type: "textarea", maxlength: 200 }
    ],
    toForm: (item) => ({
      place: item.place?.id || "",
      name: item.name,
      price: item.price,
      description: item.description
    }),
    columns: [
      { label: "Restaurante", value: (item) => item.place?.name },
      { label: "Platillo", value: (item) => item.name },
      { label: "Precio", value: (item) => `$${item.price}` },
      { label: "Descripción", value: (item) => item.description, wide: true }
    ]
  },
  reviews: {
    title: "Reseñas",
    singular: "Reseña",
    endpoint: "/reviews",
    fields: [
      { key: "place", label: "Restaurante", type: "select", required: true, optionsFrom: "/places", lockOnEdit: true },
      {
        key: "rating",
        label: "Calificación",
        type: "select",
        required: true,
        options: [5, 4, 3, 2, 1].map((value) => ({ value, label: `${stars(value)} (${value})` }))
      },
      { key: "comment", label: "Comentario", type: "textarea", maxlength: 300 }
    ],
    toForm: (item) => ({ place: item.place?.id || "", rating: item.rating, comment: item.comment }),
    columns: [
      { label: "Restaurante", value: (item) => item.place?.name },
      { label: "Calificación", value: (item) => `${stars(item.rating)} ${item.rating}` },
      { label: "Comentario", value: (item) => item.comment, wide: true },
      { label: "Autor", value: (item) => item.user?.name }
    ]
  }
};

const tabs = [
  { key: "reviews", label: "Reseñas" },
  { key: "dishes", label: "Platillos" },
  { key: "categories", label: "Categorías" }
];

const active = ref("reviews");
</script>

<template>
  <main class="view-scroll">
    <div class="page-content">
      <div class="page-heading">
        <h1>Catálogo y reseñas</h1>
        <p>Administra las categorías de comida, los platillos de cada restaurante y las reseñas de la gente.</p>
      </div>

      <div class="tabs" role="tablist">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          role="tab"
          :aria-selected="active === tab.key"
          :class="{ active: active === tab.key }"
          @click="active = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- :key obliga a crear de nuevo el panel al cambiar de pestaña -->
      <CrudPanel :key="active" :config="configs[active]" />
    </div>
  </main>
</template>
